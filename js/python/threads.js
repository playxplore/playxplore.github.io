// Names on tags, values beside them, and a thread from each name to the value it refers to. Used by the levels about variables and about mutable values.
import { h, calm } from '../lib/ui.js';
import { colours } from './desk.js';

const NS = 'http://www.w3.org/2000/svg', s = (tag, more) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(more)) e.setAttribute(k, v); return e; };
const SKINS = { '"gold"': 'gold', '"red"': 'red', '"black"': 'black', '"blue"': 'blue', '"white"': 'white', '"green"': 'green' };      // these values look like what they mean
// tap: { name(n), value(i) } makes buttons out of them. hidden: values that aren't there yet
export function threads({ names, values, tap, label = 'Names on tags, and the values they refer to', hidden = [] }) {
  const art = s('svg', { 'aria-hidden': 'true' }), kind = tap ? 'button' : 'div', more = tap ? { type: 'button' } : {};
  const tags = new Map(names.map((n) => { const line = s('path', { fill: 'none', stroke: '#2a1126', 'stroke-width': 3, 'stroke-linecap': 'round' }); art.append(line); return [n, { n, line, to: null, end: null, el: h(kind, { ...more, class: 'py-name', onclick: tap && (() => tap.name(n)) }, h('span', { text: n })) }]; }));
  const vals = values.map((v, i) => ({ v, el: h(kind, { ...more, class: `py-val ${SKINS[v] ? `skin c-${SKINS[v]}` : ''}`, hidden: hidden.includes(i), onclick: tap && (() => tap.value(i)) }, h('span', {}, colours(v))) }));
  const el = h('div', { class: 'py-threads', role: 'group', 'aria-label': label }, art, h('div', { class: 'py-tags' }, [...tags.values()].map((t) => t.el)), h('div', { class: 'py-vals' }, vals.map((v) => v.el)));
  const spot = (e, right) => { const a = e.getBoundingClientRect(), b = el.getBoundingClientRect(); return [(right ? a.right + 10 : a.left - 1) - b.left, a.top + a.height / 2 - b.top]; };
  const rope = (t, end = t.end) => { if (!end) return t.line.setAttribute('d', ''); const [x, y] = spot(t.el, true), [a, b] = end, far = Math.max(20, Math.min(56, (a - x) * 0.45)), sag = 24 - Math.min(18, Math.abs(b - y) / 6); t.line.setAttribute('d', `M${x} ${y}C${x + far} ${y + sag} ${a - far} ${b + sag} ${a} ${b}`); };
  let been = false; const place = () => { if (!el.isConnected) { if (been) watch.disconnect(); return; } been = true; for (const t of tags.values()) if (t.to !== null) { t.end = spot(vals[t.to].el); rope(t); } else rope(t); }, watch = new ResizeObserver(place); watch.observe(el);
  // a value that nobody refers to any more gets pale
  const pale = () => vals.forEach((v, i) => { const on = [...tags.values()].some((t) => t.to === i); if (on) v.used = true; v.el.classList.toggle('free', !on && !!v.used); });
  const tell = () => tags.forEach((t) => t.el.setAttribute('aria-label', t.to === null ? `${t.n}, no value yet` : `${t.n}, refers to ${values[t.to]}`));
  let turn = 0; tell();
  return Object.assign(el, {
    to: (n) => tags.get(n).to,
    choose(n) { tags.forEach((t) => t.el.classList.toggle('on', t.n === n)); if (tap) tags.forEach((t) => t.el.setAttribute('aria-pressed', String(t.n === n))); },
    // the loose end of the thread goes to its new value and stays there
    tie(n, i) { const t = tags.get(n), me = ++turn; vals[i].el.hidden = false; const from = t.end || spot(t.el, true), to = spot(vals[i].el), t0 = performance.now(), ms = calm() ? 1 : 600; t.to = i; t.end = to; pale(); tell(); return new Promise((ok) => { const move = (now) => { const k = me === turn && el.isConnected ? Math.min(1, (now - t0) / ms) : 1, e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; rope(t, [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e - Math.sin(Math.PI * k) * 14]); k < 1 ? requestAnimationFrame(move) : ok(); }; requestAnimationFrame(move); }); },
    loose(n) { const t = tags.get(n); t.to = t.end = null; rope(t); pale(); tell(); },
    // another value at the same place: the object itself has changed
    change(i, v) { values[i] = v; vals[i].el.firstChild.replaceChildren(...colours(v)); vals[i].el.classList.remove('hop'); void vals[i].el.offsetWidth; vals[i].el.classList.add('hop'); tell(); requestAnimationFrame(place); },
    mark(i, cls) { vals.forEach((v, j) => { v.el.classList.toggle('right', j === i && cls === 'right'); v.el.classList.toggle('wrong', j === i && cls === 'wrong'); }); },
    fresh() { vals.forEach((v) => { v.used = false; v.el.classList.remove('free'); }); }, lock(on) { [...tags.values(), ...vals].forEach((x) => { x.el.disabled = on; }); },
  });
}
