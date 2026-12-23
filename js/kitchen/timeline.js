// What happened when: one row for the cook, one for every order. It grows together with the kitchen above it.
import { h } from '../lib/ui.js';

const SAYS = { work: 'working', stand: 'standing around', boil: 'boiling by itself', ready: 'ready, but nobody comes', ice: 'frozen', no: 'refused' };
// long: how many seconds fit in. cook: also show what the cook does
export function timeline(names, long, { cook = true, kinds = ['work', 'stand', 'boil', 'ready'] } = {}) {
  const W = (s) => `${(s / long * 100).toFixed(3)}%`, step = long > 14 ? 4 : long > 7 ? 2 : 1, lane = () => h('div', { class: 'kn-lane' }), rows = [lane(), ...names.map(lane)], line = h('i', { class: 'kn-now' });
  const box = h('div', { class: 'kn-time no-voice', role: 'img', 'aria-label': 'What the cook and every order do, second by second' },
    rows.map((r, i) => h('div', { class: `kn-row${i ? '' : ' cook'}`, hidden: !i && !cook }, h('b', { text: i ? names[i - 1] : 'Cook' }), r)), h('div', { class: 'kn-row axis' }, h('b'), h('div', { class: 'kn-lane' }, Array.from({ length: Math.floor(long / step) + 1 }, (_, i) => h('span', { style: `left:${W(i * step)}`, text: i ? `${i * step} s` : '0' })), line)),
    h('p', { class: 'kn-legend' }, Object.entries(SAYS).filter(([k]) => kinds.includes(k)).map(([k, t]) => h('span', {}, h('i', { class: `kn-bar ${k}` }), t))));
  let plan = null, bars = [];
  const lay = (p) => { plan = p; rows.forEach((r) => r.replaceChildren()); bars = p.bars.flatMap((b) => [b.order + 1, ...(['work', 'stand', 'ice'].includes(b.kind) ? [0] : [])].map((row) => { const el = h('i', { class: `kn-bar ${b.kind}`, style: `left:${W(b.from)}` }); rows[row].append(el); return [el, b]; })); };
  return { box, show(t, p) { if (p !== plan) lay(p); for (const [el, b] of bars) { const s = Math.min(t, b.to) - b.from; el.style.width = s > 0 ? W(s) : '0'; el.hidden = s <= 0; } line.style.left = W(Math.min(t, long)); line.hidden = t <= 0; } };
}
