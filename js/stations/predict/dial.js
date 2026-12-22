// Game 1: turn the temperature dial on GPT-2's real chances for our gap. Then spin the wheel and sample.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

const pct = (v) => (v >= 0.1 ? `${v.toFixed(1)}%` : v > 0 ? 'under 0.1%' : '0%');
const word = (t) => t.replace(/\n/g, '↵').trim() || '␣';

export const dial = (temps) => game({
  id: 'predict-dial', title: 'Turn the temperature dial',
  how: 'These are GPT-2’s real chances for the word after “…because it was too”. The [[temperature]] dial changes the scores before softmax. Do the four things below.',
  start({ body, right, finish }) {
    const at = (t) => temps.find((x) => Math.abs(x.t - t) < 1e-6);
    const TASKS = [
      ['sure', 'Make GPT-2 more than 90% sure of “scared”.', (d) => d.top[0][1] > 90, 'Cold: the favourite takes nearly everything. Text at this setting is safe, and often dull.'],
      ['flat', 'Push “scared” below 5%.', (d) => d.top[0][1] < 5, 'Hot: the chances flatten out, so unlikely words get picked more often.'],
      ['rest', 'Make “everything else” bigger than all ten words together.', (d) => d.rest > 50, 'At high temperature, the 50,247 other tokens together take over. That’s where hot text gets strange.'],
      ['real', 'Then set it back to 1.0, GPT-2’s own chances.', (d, t) => done.size === 3 && Math.abs(t - 1) < 1e-6, 'At 1.0 the scores are left as they are. Chatbots often run a little below 1.'],
    ];
    const done = new Set(), list = h('ul', { class: 'tasks' }), bars = h('ol', { class: 'bars wide' }), out = h('div', { class: 'after', role: 'status' });
    const shown = h('output', { for: 'temp' }), slider = h('input', { type: 'range', id: 'temp', min: 0.1, max: 2, step: 0.1, value: 1 });
    const draw = () => {
      const t = +(+slider.value).toFixed(1), d = at(t), most = Math.max(d.top[0][1], d.rest);
      shown.value = t.toFixed(1);
      bars.replaceChildren(...d.top.map(([w, v]) => h('li', {}, h('span', { text: word(w) }), h('i', { style: `--w:${v / most}` }), h('b', { text: pct(v) }))),
        h('li', { class: 'rest' }, h('span', { text: 'everything else' }), h('i', { style: `--w:${d.rest / most}` }), h('b', { text: pct(d.rest) })));
      for (const [id, , test, why] of TASKS) if (!done.has(id) && test(d, t)) { done.add(id); right(); out.replaceChildren(P(`**${why}**`)); }
      list.replaceChildren(...TASKS.map(([id, text]) => h('li', { class: done.has(id) ? 'done' : null, text })));
      if (done.size === TASKS.length && !out.querySelector('.go')) out.append(btn('Done', () => finish(3, 'You found what the dial does', 'Temperature divides every score before softmax. Below 1 the gaps grow and the favourite wins more; above 1 the gaps shrink and surprises creep in.'), 'go'));
    };
    slider.addEventListener('input', draw);
    body.replaceChildren(list, h('div', { class: 'knob' }, h('label', { for: 'temp' }, 'Temperature: ', shown), slider), bars, out);
    draw();
  },
});

// Sampling: pick the next word at random, following the chances at the chosen temperature.
export function wheel(temps) {
  const shown = h('output', { for: 'wheel-t' }), slider = h('input', { type: 'range', id: 'wheel-t', min: 0.1, max: 2, step: 0.1, value: 1 });
  const tally = h('ol', { class: 'bars wide' }), say = h('p', { class: 'readout', role: 'status' });
  let counts = null;
  const dist = () => temps.find((x) => Math.abs(x.t - +(+slider.value).toFixed(1)) < 1e-6);
  const draw = () => {
    shown.value = (+slider.value).toFixed(1);
    if (!counts) { tally.replaceChildren(); say.textContent = 'Press the button to let GPT-2 pick 20 times.'; return; }
    const d = dist(), names = [...d.top.map(([w]) => word(w)), 'something else'], most = Math.max(1, ...counts);
    tally.replaceChildren(...names.map((n, i) => (counts[i] ? h('li', { class: i === names.length - 1 ? 'rest' : null }, h('span', { text: n }), h('i', { style: `--w:${counts[i] / most}` }), h('b', { text: `${counts[i]}×` })) : null)).filter(Boolean));
    say.textContent = `20 picks at temperature ${(+slider.value).toFixed(1)}: “${names[0]}” came up ${counts[0]} ${counts[0] === 1 ? 'time' : 'times'}.`;
  };
  const spin = () => {
    const d = dist(), w = [...d.top.map(([, v]) => v), d.rest], total = w.reduce((a, b) => a + b, 0);
    counts = w.map(() => 0);
    for (let k = 0; k < 20; k++) { let r = Math.random() * total, i = 0; while (r > w[i] && i < w.length - 1) r -= w[i++]; counts[i]++; }
    draw();
  };
  slider.addEventListener('input', () => { counts = null; draw(); });
  draw();
  return h('div', { class: 'wheel' }, h('div', { class: 'knob' }, h('label', { for: 'wheel-t' }, 'Temperature: ', shown), slider), btn('Let GPT-2 pick 20 times', spin, 'go'), say, tally,
    P('The picks are random each time, but they follow GPT-2’s real chances. “Something else” means one of the other 50,247 tokens.', 'small'));
}
