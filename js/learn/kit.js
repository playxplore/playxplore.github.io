// Parts that several levels of this course share: a map of flowers, handles to drag, sliders, small drawings, and the frame of a game with parts.
import { h, P, btn, term, calm } from '../lib/ui.js';
import { flower, KINDS } from './flower.js';
import { clearing } from './jungle.js';
import { canopy } from './trail.js';
import { film } from '../lib/film.js';

export const PARTS = ['Sepal length', 'Sepal width', 'Petal length', 'Petal width'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 0 : ms));
export const cap = (s) => s[0].toUpperCase() + s.slice(1);

/* ---------- small drawings ---------- */
let count = 0;
export const pic = (label, inside) => `<svg viewBox="0 0 320 170" role="img" aria-label="${label}">${clearing(count++)}${inside}</svg>`;
export const at = (x, y, inside) => `<g transform="translate(${x} ${y})">${inside}</g>`;
export const tag = (x, y, text, w = 92) => `<g transform="translate(${x} ${y})"><rect class="gh-tag" x="${-w / 2}" y="-15" width="${w}" height="30" rx="4"/><text class="gh-tagged" y="6" text-anchor="middle">${text}</text></g>`;
export const arrow = (x, y, l = 44) => `<path class="gh-cut" d="M${x} ${y}h${l}m-11 -9l11 9l-11 9"/>`;
export const drawn = (cls, html) => { const d = h('div', { class: cls }); d.innerHTML = html; return d; };      // only for our own drawings
export const flow = (label, items) => h('ol', { class: 'flow', 'aria-label': label }, items.map(([name, art]) => h('li', {}, drawn('art', art), h('b', { text: name }))));
export const small = (f, size = 44, cm = 3) => `<svg viewBox="-26 -26 52 52" width="${size}" height="${size}" aria-hidden="true">${flower(f, cm)}</svg>`;
export const key = (extra) => h('p', { class: 'gh-key' }, KINDS.map((k, i) => h('span', { class: `k${i}` }, h('i'), k)), extra);
export const words = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(w)));

/* ---------- a page: something to try at the top, then the reading part ---------- */
export const opening = (title, lede, controls, right) => h('section', { class: 'gh-open' }, canopy(), h('div', {}, h('h1', { text: title }), P(lede, 'lede'), controls), h('div', {}, right));
// the film of a level (films/forest), the first thing after the opening
export const cinema = (id, name, seconds) => film(`learn-${id}`, name, seconds, '?v=1');
export const sheet = (...kids) => h('div', { class: 'gh-sheet' }, kids);
export function dial(name, lo, hi, step, value, says, oninput) {
  const v = h('b', { text: says(value) }), r = h('input', { type: 'range', min: lo, max: hi, step, 'aria-label': name, oninput: () => { v.textContent = says(+r.value); r.setAttribute('aria-valuetext', says(+r.value)); oninput(+r.value); } }); r.value = value; r.setAttribute('aria-valuetext', says(value));
  return Object.assign(h('label', { class: 'gh-dialrow' }, h('span', { text: name }), v, r), { set: (x) => { r.value = x; v.textContent = says(x); r.setAttribute('aria-valuetext', says(x)); }, input: r });
}
export const chips = (label, names, first, pick) => { const all = names.map((n, i) => h('button', { type: 'button', class: 'gh-chip', 'aria-pressed': String(i === first), text: n, onclick: () => { all.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); pick(i); } })); return h('div', { class: 'gh-chips', role: 'group', 'aria-label': label }, all); };

/* ---------- a map: two measurements, one flower for each example ---------- */
// view: [x0, x1, y0, y1] in cm. axes: what they are called. wide: for a game; without it, for the opening
export function map({ view, axes, wide = false, label = 'A map of flowers', ticks = [1, 0.5] }) {
  const slim = innerWidth < 640, W = slim ? 350 : wide ? 800 : 620, H = slim ? 340 : wide ? 440 : 430, m = slim ? { l: 34, r: 12, t: 14, b: 42 } : { l: 50, r: 18, t: 18, b: 48 };
  const [x0, x1, y0, y1] = view, X = (v) => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = (v) => H - m.b - (v - y0) / (y1 - y0) * (H - m.t - m.b);
  const run = (a, b, by) => { const out = []; for (let v = Math.ceil(a / by - 1e-9) * by; v <= b + 1e-9; v += by) out.push(+v.toFixed(1)); return out; }, id = `m${Math.random().toString(36).slice(2, 8)}`;
  const box = drawn('gh-plot', `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${label}"><clipPath id="${id}"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></clipPath>
    <path class="gh-grid" d="${run(x0, x1, ticks[0]).map((v) => `M${X(v)} ${m.t}V${H - m.b}`).join('')}${run(y0, y1, ticks[1]).map((v) => `M${m.l} ${Y(v)}H${W - m.r}`).join('')}"/>
    <g class="under" clip-path="url(#${id})"></g><g class="spots"></g><g class="over" clip-path="url(#${id})"></g><g class="top"></g>
    ${run(x0, x1, ticks[0]).map((v) => `<text class="gh-tick" x="${X(v)}" y="${H - m.b + 18}" text-anchor="middle">${v}</text>`).join('')}${run(y0, y1, ticks[1]).map((v) => `<text class="gh-tick" x="${m.l - 7}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}
    <text class="gh-name" x="${W - m.r}" y="${H - 7}" text-anchor="end">${axes[0]} in cm</text><text class="gh-name" x="${m.l + 8}" y="${m.t + 17}">${axes[1]} in cm</text></svg>`);
  const svg = box.firstChild, part = (c) => svg.querySelector(`.${c}`), cm = slim ? 1.05 : 1.6;
  const api = {
    box, svg, X, Y, view, under: part('under'), spots: part('spots'), over: part('over'), top: part('top'), slim,
    // flowers at the columns [a, b]. plain: without the colour of their kind
    put(flowers, [a, b], { plain = false } = {}) {
      const seen = {}; api.spots.classList.toggle('gh-plain', plain);
      api.at = flowers.map((f) => { const k = `${f[a]},${f[b]}`, n = seen[k] = (seen[k] ?? -1) + 1; return [X(f[a]) + (n ? Math.cos(n * 2.4) * 5 : 0), Y(f[b]) + (n ? Math.sin(n * 2.4) * 5 : 0)]; });      // several flowers can have the same two numbers
      api.spots.innerHTML = flowers.map((f, i) => `<g class="gh-spot" transform="translate(${api.at[i].map((v) => v.toFixed(1)).join(' ')})">${flower(f, cm)}</g>`).join(''); api.list = [...api.spots.children];
    },
    each(fn) { api.list.forEach((el, i) => fn(el, i)); },
    // where on the map a pointer is
    where(e) { const r = svg.getBoundingClientRect(); return [clamp(x0 + ((e.clientX - r.left) / r.width * W - m.l) / (W - m.l - m.r) * (x1 - x0), x0, x1), clamp(y0 + (H - m.b - (e.clientY - r.top) / r.height * H) / (H - m.t - m.b) * (y1 - y0), y0, y1)]; },
  };
  return api;
}
// something on a map that can be dragged, or moved with the arrow keys. face: what it looks like
export function handle(m, start, label, moved, face = '<circle r="11"/>', reach = 26) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); let pos = [...start]; const [x0, x1, y0, y1] = m.view;
  g.setAttribute('class', 'gh-hand'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', `${label}. Move it with the arrow keys.`); g.innerHTML = `<circle r="${reach}" class="gh-reach"/>${face}`; m.top.append(g);
  const draw = () => g.setAttribute('transform', `translate(${m.X(pos[0]).toFixed(1)} ${m.Y(pos[1]).toFixed(1)})`);
  const go = (p, quiet) => { pos = [clamp(p[0], x0, x1), clamp(p[1], y0, y1)]; draw(); if (!quiet) moved(pos); };
  g.addEventListener('pointerdown', (e) => { e.preventDefault(); g.focus({ preventScroll: true }); g.setPointerCapture(e.pointerId); g.classList.add('held'); });
  g.addEventListener('pointermove', (e) => { if (g.hasPointerCapture(e.pointerId)) go(m.where(e)); });
  for (const n of ['pointerup', 'pointercancel']) g.addEventListener(n, () => g.classList.remove('held'));
  g.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return; e.preventDefault(); go([pos[0] + d[0] * (x1 - x0) / 80, pos[1] + d[1] * (y1 - y0) / 80]); });
  draw(); return { el: g, get pos() { return pos; }, go, off: () => g.remove() };
}

/* ---------- the frame of a game with several parts ---------- */
export function frame({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), count = h('p', { class: 'gh-score no-voice', role: 'status' }), say = P('', 'say'), stage = h('div'), row = h('div', { class: 'row' }); let points = 0, tries = 0;
  body.append(h('div', { class: 'gh-top' }, hud, count), say, stage, row);
  const f = {
    stage, right, wrong, get points() { return points; }, add: (n) => { points += n; },
    part(n, text) { hud.textContent = `Part ${n} of ${parts}`; say.textContent = text; count.replaceChildren(); stage.replaceChildren(); row.replaceChildren(); tries = 0; },
    say: (t) => { say.textContent = t; }, show: (...k) => stage.replaceChildren(...k), tell: (big, rest) => count.replaceChildren(h('b', { text: String(big) }), ` ${rest}`),
    row: (...k) => row.replaceChildren(...k), next: (text, fn) => row.replaceChildren(btn(text, fn, 'go')),
    // the answer was good: full points on the first try, half after that
    win(text) { right(); points += tries ? 0.5 : 1; say.textContent = text; }, lose(text) { tries++; wrong(); say.textContent = text; },
    // one question with fixed answers and one try. opts: [text, is it right?]
    ask(opts, after, where = stage) {
      const all = opts.map(([text, ok]) => h('button', { type: 'button', class: 'opt', text, onclick: (e) => { all.forEach((b, i) => { b.disabled = true; if (opts[i][1]) b.classList.add('right'); }); if (ok) { right(); points++; } else { wrong(); e.currentTarget.classList.add('wrong'); } after(ok); } })); where.append(h('div', { class: 'opts' }, all));
    },
    // seeds: all points 3, more than half 2, otherwise 1
    end(max, best, other, lesson) { const n = points >= max - 0.5 ? 3 : points >= max / 2 ? 2 : 1; finish(n, n === 3 ? best : other, lesson); },
  };
  return f;
}
// cards to choose one from: [title, drawing, key]. After the choice, every card shows its result
export function cards(list, pick) {
  const all = list.map(([title, art], i) => h('button', { type: 'button', class: 'gh-card', onclick: () => { all.forEach((b, k) => { b.disabled = true; b.classList.toggle('mine', k === i); }); pick(i, (k, text, best) => { all[k].querySelector('.gh-got').textContent = text; all[k].classList.toggle('best', !!best); }); } }, h('b', { text: title }), drawn('gh-strip', art), h('span', { class: 'gh-got' })));
  return h('div', { class: 'gh-cards' }, all);
}
// all flowers along one measurement, one row for each kind. cut: where a question splits them
export function strip(flowers, c, cut) {
  const all = flowers.map((f) => f[c]), lo = Math.min(...all), hi = Math.max(...all), seen = {}, X = (v) => 14 + (v - lo) / (hi - lo || 1) * 272;
  return `<svg viewBox="0 0 300 96" aria-hidden="true">${cut == null ? '' : `<path class="gh-cut" d="M${X(cut).toFixed(1)} 4V92"/>`}${flowers.map((f) => { const k = `${f[4]}|${f[c]}`, n = seen[k] = (seen[k] ?? -1) + 1; return `<circle class="gh-dot k${f[4]}" cx="${X(f[c]).toFixed(1)}" cy="${20 + f[4] * 28 + (n % 2 ? 1 : -1) * Math.min(13, Math.ceil(n / 2) * 2)}" r="4"/>`; }).join('')}</svg>`;
}
