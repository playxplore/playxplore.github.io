// Game 2: does GPT-2 survive when we take a part out? And a board to try every cut.
import { h, P, btn, shuffle, percent } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

const NAMES = { attention: 'attention', feed: 'the small network', shortcut: 'the shortcut', norm: 'normalising' };
export const result = (d, part, floor) => { const r = d.cuts[part][floor], w = r.top && r.top[0][0]; return { chance: r.scared, says: !r.top ? 'random pieces of words' : !/[a-z0-9]/i.test(w) ? 'only a sign, not a word' : `“${w}”` }; };
export const wreck = (d) => game({
  id: 'block-wreck', title: 'Will it survive?',
  how: `We take one part out of one floor. Does GPT-2 still know what’s going on? With everything in place, “scared” gets ${d.base.scared.toFixed(1)}%.`,
  start({ body, finish, right, wrong }) {
    const bad = shuffle([['shortcut', 5], ['shortcut', 10], ['norm', 3], ['norm', 8], ['feed', 0]]), good = shuffle([['attention', 3], ['attention', 6], ['attention', 10], ['feed', 4], ['feed', 9], ['feed', 11]]), rounds = shuffle([...bad.slice(0, 3), ...good.slice(0, 3)]); let at = 0, hits = 0;
    const play = () => {
      const [part, floor] = rounds[at], r = result(d, part, floor), breaks = r.chance < 0.1, out = h('div', { class: 'after', role: 'status' });
      const row = h('div', { class: 'row' }, [['It survives', false], ['It falls apart', true]].map(([t, v]) => btn(t, () => {
        const ok = v === breaks; if (ok) hits++; (ok ? right : wrong)(); at++; row.remove();
        const next = btn(at < 6 ? 'Next cut' : 'See how you did', () => (at < 6 ? play() : finish(hits === 6 ? 3 : hits >= 4 ? 2 : 1, `${hits} of 6 right`, 'Attention and the network each **add** a bit, so one missing piece often does little harm. The [[shortcut]] and [[normalising]] hold everything together. Without them, nothing works.')), 'go');
        out.replaceChildren(P(`**${ok ? 'Right.' : 'No.'} It ${breaks ? 'falls apart' : 'survives'}.** Its best guess is now ${r.says}. The chance of “scared” is ${percent(r.chance)}.`), ...(part === 'feed' && floor === 0 ? [P('Surprising? The network on floor 1 matters far more than the ones above it.')] : []), next); next.focus({ preventScroll: true });
      })));
      body.replaceChildren(h('p', { class: 'hud', text: `Cut ${at + 1} of 6` }), h('p', { class: 'cutline' }, 'We take out ', h('b', { text: NAMES[part] }), ' on ', h('b', { text: `floor ${floor + 1}` }), '.'), row, out);
    };
    play();
  },
});
export function cutter(d) {
  let part = 'shortcut'; const floor = h('input', { type: 'range', id: 'cut-floor', min: 1, max: 12, value: 6 }), name = h('b'), out = h('p', { class: 'say', role: 'status' }), meter = h('div', { class: 'fill-bar' }, h('i'));
  const tell = () => { const f = +floor.value, r = result(d, part, f - 1); name.textContent = f; out.textContent = `GPT-2’s best guess: ${r.says}. The chance of “scared”: ${percent(r.chance)}.`; meter.firstChild.style.width = `${r.chance / 20 * 100}%`; picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.part === part))); };
  const picks = Object.entries(NAMES).map(([k, n]) => h('button', { type: 'button', class: 'key', style: '--c:#d42f4a', 'data-part': k, text: n[0].toUpperCase() + n.slice(1), onclick: () => { part = k; tell(); } }));
  floor.addEventListener('input', tell); tell();
  return h('div', { class: 'panel' }, h('div', { class: 'row' }, picks), h('label', { for: 'cut-floor', style: 'display:block;margin-top:18px' }, 'Floor ', name), floor, meter, out);
}
