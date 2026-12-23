// All 72 rooms of the hotel as a picture: a key rack, or the front of the house with its windows. light([312, …]) shows which rooms an answer found.
import { h, calm } from '../lib/ui.js';
export function wall({ skin = 'keys', tap = null, label = 'The 72 rooms, six floors with twelve rooms each', away = [] } = {}) {
  const cells = new Map(), root = h('div', { class: `hh-wall72 ${skin} no-voice`, role: tap ? 'group' : 'img', 'aria-label': label });
  for (let f = 6; f; f--) { root.append(h('b', { class: 'fl', 'aria-hidden': 'true', text: String(f) })); for (let n = 1; n <= 12; n++) { const room = f * 100 + n, c = h(tap ? 'button' : 'span', { type: tap ? 'button' : null, class: `c ${n === 12 ? 'suite' : n % 3 ? 'double' : 'single'}`, 'aria-label': tap ? `Room ${room}` : null, onclick: tap ? () => tap(room, c) : null }, h('i'), h('small', { text: String(room) })); cells.set(room, c); root.append(c); } }
  root.append(h('b'), ...Array.from({ length: 12 }, (_, i) => h('b', { class: 'rm', 'aria-hidden': 'true', text: String(i + 1).padStart(2, '0') }))); away.forEach((r) => cells.get(r).classList.add('away'));
  root.cells = cells;
  root.light = (rooms, cls = 'lit') => { const on = new Set(rooms); let k = 0; cells.forEach((c, r) => { const yes = on.has(r); c.style.setProperty('--d', `${yes && !calm() ? Math.min(900, k++ * 26) : 0}ms`); c.classList.toggle(cls, yes); }); root.classList.toggle('asked', true); };
  root.dark = () => { cells.forEach((c) => c.classList.remove('lit', 'good', 'bad')); root.classList.remove('asked'); }; return root;
}
