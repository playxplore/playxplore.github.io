// Two books side by side, and golden ribbons between the rows that belong together. Used in the levels about joins.
import { h, calm } from '../lib/ui.js';
const NS = 'http://www.w3.org/2000/svg';
// left, right: { name, cols, rows, key: number of the column that has to fit }
export function pairs(left, right, { tapL = null, tapR = null } = {}) {
  const side = (s, tap, where) => { const rows = s.rows.map((r, i) => { const el = h(tap ? 'button' : 'div', { type: tap ? 'button' : null, class: 'hh-prow', onclick: tap ? () => tap(i, el) : null }, r.map((v, k) => h('span', { class: k === s.key ? 'k' : null, text: v === null ? 'NULL' : String(v) }))); return el; }), box = h('div', { class: `hh-pside ${where}`, style: `--c:${s.cols.length}` }, h('b', { text: s.name }), h('div', { class: 'hh-prow head' }, s.cols.map((c) => h('span', { text: c }))), rows); box.rows = rows; return box; };
  const L = side(left, tapL, 'l'), R = side(right, tapR, 'r'), svg = document.createElementNS(NS, 'svg'), root = h('div', { class: 'hh-pairs no-voice' }, L, R); svg.setAttribute('aria-hidden', 'true'); root.append(svg); const lines = [];
  const place = (l) => { const o = root.getBoundingClientRect(), a = L.rows[l.a].getBoundingClientRect(), b = R.rows[l.b].getBoundingClientRect(), x1 = a.right - o.left, y1 = a.top + a.height / 2 - o.top, x2 = b.left - o.left, y2 = b.top + b.height / 2 - o.top, m = (x1 + x2) / 2; l.el.setAttribute('d', `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`); };
  const all = () => { svg.setAttribute('viewBox', `0 0 ${root.clientWidth} ${root.clientHeight}`); lines.forEach(place); }; new ResizeObserver(all).observe(root);
  Object.assign(root, { L, R, tie(a, b, cls = '') { const el = document.createElementNS(NS, 'path'); el.setAttribute('pathLength', '1'); el.setAttribute('class', cls); svg.append(el); const l = { a, b, el }; lines.push(l); all(); if (!calm()) el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 420, easing: 'ease-out' }); L.rows[a].classList.add('tied'); R.rows[b].classList.add('tied'); return el; }, loose() { lines.splice(0).forEach((l) => l.el.remove()); [...L.rows, ...R.rows].forEach((x) => x.classList.remove('tied', 'pick', 'alone')); } });
  return root;
}
