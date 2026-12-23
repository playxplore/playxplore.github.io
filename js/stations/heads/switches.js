// Game 2: switch heads off, one at a time, and find one that really matters.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

const shade = (v, base) => (v < base ? `color-mix(in srgb, #dedcf5, #d6336c ${Math.min(100, (base - v) / base * 100)}%)` : `color-mix(in srgb, #dedcf5, #0f8fb8 ${Math.min(100, (v - base) / 6 * 100)}%)`);
export const switches = (d, all) => game({
  id: 'heads-switches', title: 'Pull the plug',
  how: `Our sentence, all 144 heads on: “scared” gets ${d.base.toFixed(1)}%. Tap a head to switch only that one off. You have ten tries. Find one that hurts “scared” the most.`,
  start({ body, finish, right, wrong }) {
    let left = 10, best = null; const hud = h('p', { class: 'hud' }), say = h('p', { class: 'say', role: 'status', text: 'Pink: “scared” gets less likely. Blue: more likely.' }), after = h('div', { class: 'after' });
    const cells = d.off.map((r, L) => r.map(([v, w], H) => h('button', { type: 'button', class: 'cell', 'aria-label': `Floor ${L + 1}, head ${H + 1}`, onclick: (e) => {
      if (!left || e.currentTarget.dataset.off) return; left--; mark(e.currentTarget, v); if (best == null || v < best) best = v;
      say.textContent = `Floor ${L + 1}, head ${H + 1} off: “scared” gets ${v.toFixed(1)}%. ${w === 'scared' ? 'It’s still GPT-2’s favourite.' : `Now the favourite is “${w}”.`}${left === 5 && best > 8 ? ' Hint: try the lowest floors.' : ''}`; (v < d.base - 5 ? right : () => {})(); count(); if (!left) end();
    } })));
    const mark = (c, v) => { c.dataset.off = '1'; c.style.background = shade(v, d.base); c.textContent = Math.round(v); };
    const count = () => { hud.textContent = `${left} ${left === 1 ? 'try' : 'tries'} left${best == null ? '' : ` · lowest so far: ${best.toFixed(1)}%`}`; };
    const end = () => {
      cells.forEach((r, L) => r.forEach((c, H) => { const seen = c.dataset.off; mark(c, d.off[L][H][0]); c.disabled = true; if (seen) c.classList.add('mine'); }));
      const calm = all.filter((x) => Math.abs(x.v - d.base) < 1).length, rank = all.filter((x) => x.v < best).length + 1, b = btn('See how you did', () => finish(rank <= 3 ? 3 : rank <= 15 ? 2 : 1, `Your best find is number ${rank} of 144`, `Switched off alone, ${calm} of the 144 heads change “scared” by less than one point. Others can often fill in. But a few carry a lot, and some even push “scared” down.`), 'go');
      after.replaceChildren(P(`**Here’s the whole board.** Your ten have a dark ring. The most important one for this sentence is head ${all[0].H + 1} on floor ${all[0].L + 1}: without it, “scared” gets ${all[0].v.toFixed(1)}%.`), b); b.focus({ preventScroll: true });
    };
    body.replaceChildren(hud, h('div', { class: 'cells', role: 'group', 'aria-label': 'All 144 heads, floor 12 at the top' }, cells.map((r, L) => h('div', { class: 'cellrow' }, h('small', { text: L + 1 }), r)).reverse()), h('p', { class: 'small', text: 'Each row is a floor, with floor 1 at the bottom. Each square is one head.' }), say, after); count();
  },
});
