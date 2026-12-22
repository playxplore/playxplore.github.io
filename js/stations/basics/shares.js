// Game 2: share out 100% with softmax. First four things to try, then match three target shares.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

export const softmax = (xs) => { const m = Math.max(...xs), e = xs.map((x) => Math.exp(x - m)), t = e.reduce((a, b) => a + b, 0); return e.map((x) => x / t); };
const pct = (p) => `${(p * 100).toFixed(p >= 0.1 ? 0 : 1)}%`;
const one = (x) => x.toFixed(1).replace('-', '−');

const START = [2, 1, 1, 0.5, 0];
const TRY = [
  ['half', 'Give the first word more than half of the 100%.', 'A bigger score gives a bigger share, but every word still gets a little.'],
  ['even', 'Share it out evenly: 20% each.', 'Equal scores, equal shares, whatever the scores are.'],
  ['plus', 'Press “Add 1 to every score”. What happens to the shares?', 'Nothing! Softmax only cares how far apart the scores are, not how big they are.'],
  ['all', 'Make one word take more than 95%.', 'A lead of a few points is enough: every extra point makes the leader about 2.7 times as likely as the next word.'],
];
// Targets come from scores we chose, so each one can be matched exactly.
const TARGETS = [[1, 1, 0, 0, 0], [3, 0, 0, 0, 0], [2, 1, 0, -1, -2]].map(softmax);
const CLOSE = 0.02;

export const shares = (words) => game({
  id: 'basics-shares', title: 'Share out 100%',
  how: 'Each word has a [[score]]. [[softmax|Softmax]] turns the scores into shares of 100%. Move the scores and watch the shares. The words are GPT-2’s favourites for our gap; the scores are ours, to play with.',
  start({ body, right, wrong, finish }) {
    let scores = [...START], target = null, phase = 'try';
    const done = new Set();
    const hud = h('p', { class: 'hud' }), list = h('ul', { class: 'tasks' }), rows = h('div', { class: 'shares' }), out = h('div', { class: 'after', role: 'status' });
    const sliders = [], bars = [], ghosts = [], outs = [], notes = [];
    words.forEach((w, i) => {
      const s = h('input', { type: 'range', min: -5, max: 10, step: 0.1, 'aria-label': `Score for “${w}”`, oninput: () => { scores[i] = +s.value; update(); } });
      sliders.push(s); bars.push(h('i')); ghosts.push(h('u', { hidden: true })); outs.push(h('output')); notes.push(h('small'));
      rows.append(h('div', { class: 'share' }, h('span', { class: 'word', text: w }), h('span', { class: 'bar' }, bars[i], ghosts[i]), outs[i], s, notes[i]));
    });
    // Only when every score has room: a score stuck at the top would change the gaps, and then the shares really move.
  const plus = btn('Add 1 to every score', () => {
    if (Math.max(...scores) > 9) { out.replaceChildren(P('**A score is already near the top of its slider** (10), so it can’t go up by 1. Lower the scores a little first, then try again.')); return; }
    scores = scores.map((x) => x + 1); update(true);
  });
    const again = btn('Start again', () => { scores = phase === 'try' ? [...START] : [0, 0, 0, 0, 0]; update(); });
    const skip = btn('Skip this one', () => next(false)); skip.hidden = true;
    body.replaceChildren(hud, list, rows, h('div', { class: 'btns' }, plus, again, skip), out);

    const tick = (id) => { if (done.has(id)) return; done.add(id); right(); const [, , why] = TRY.find((t) => t[0] === id); out.replaceChildren(P(`**${why}**`)); };
    function update(pressed = false) {
      const p = softmax(scores), total = scores.reduce((a, x) => a + Math.exp(x), 0);
      p.forEach((v, i) => {
        bars[i].style.width = `${v * 100}%`; outs[i].value = pct(v); sliders[i].value = scores[i];
        notes[i].textContent = `e^${one(scores[i])} = ${Math.exp(scores[i]).toFixed(2)}, ÷ ${total.toFixed(2)} = ${pct(v)}`;
      });
      if (phase === 'try') {
        if (p[0] > 0.5) tick('half');
        if (Math.max(...p) - Math.min(...p) < 0.001) tick('even');
        if (pressed) tick('plus');
        if (Math.max(...p) > 0.95) tick('all');
        list.replaceChildren(...TRY.map(([id, text]) => h('li', { class: done.has(id) ? 'done' : null, text })));
        hud.textContent = `Part 1 of 2 · ${done.size} of ${TRY.length} found`;
        if (done.size === TRY.length && !out.querySelector('.go')) out.append(btn('Now a challenge', challenge, 'go'));
      } else if (target && p.every((v, i) => Math.abs(v - target[i]) < CLOSE)) {
        right(); const t = target; target = null; next(true, t);
      }
    }
    let at = 0, matched = 0;
    function challenge() {
      phase = 'match'; plus.hidden = true; skip.hidden = false; list.replaceChildren();
      ghosts.forEach((g) => { g.hidden = false; });
      show();
    }
    function show() {
      target = TARGETS[at]; scores = [0, 0, 0, 0, 0];
      ghosts.forEach((g, i) => { g.style.left = `${target[i] * 100}%`; });
      hud.textContent = `Part 2 of 2 · target ${at + 1} of ${TARGETS.length} · ${matched} matched`;
      out.replaceChildren(P(`Set the scores so the shares match the gold marks: ${words.map((w, i) => `${w} ${pct(target[i])}`).join(', ')}. Each must be within 2 points.`));
      skip.disabled = false; update();
    }
    function next(ok) {
      if (ok) matched++; else wrong();
      target = null; skip.disabled = true; at++;
      const more = at < TARGETS.length;
      const go = btn(more ? 'Next target' : 'See how you did', () => (more ? show() : finish(Math.max(1, matched), `You matched ${matched} of ${TARGETS.length}`,
        'Softmax keeps the order of the scores, makes every share bigger than zero, and makes them add up to 100%. Only the gaps between the scores matter.')), 'go');
      out.replaceChildren(P(ok ? '**Matched.** To get the shares you want, you only had to get the gaps between the scores right.' : '**Skipped.** Tip: start from the smallest share and work up; only the gaps count.'), go);
      go.focus({ preventScroll: true });
    }
    update();
  },
});
