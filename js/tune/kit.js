// What the levels of "How fine-tuning works" share: the top of a level, the frame of a game, the loss curve, pictures of matrices, and small drawings.
// The model behind them is real, and very small: js/tune/model.js
import { h, P, btn, calm, term } from '../lib/ui.js';
import { film } from '../lib/film.js';
import { T, py, listing } from '../python/desk.js';
import { ART } from './garden.js';
export { T, py, listing, ART };

export const cinema = (id, name, seconds) => film(`tune-${id}`, name, seconds);      // the film of a level (films/tune)
export const words = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(`ft ${w}`)));
export const sheet = (...kids) => h('div', { class: 'ft-sheet' }, kids);
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', { text: title }), lead && T(lead), ...kids);
export const real = (t) => T(t, 'source');
export const opening = ({ title, lede, desk }) => h('section', { class: 'ft-open' }, h('img', { class: 'ft-back', src: ART('wire'), alt: '' }), h('div', { class: 'ft-intro' }, h('h1', { text: title }), T(lede, 'lede')), desk);
export const notes = (code, list, more = {}) => { const fig = listing(code, more), rows = fig.querySelectorAll('.py-l'); if (more.plain) rows.forEach((x) => { x.textContent = x.textContent; }); list.forEach(([l], i) => rows[l - 1].prepend(h('i', { class: 'ft-mark', 'aria-hidden': 'true', text: String(i + 1) }))); return h('div', { class: 'ft-notes' }, fig, h('ol', {}, list.map(([, t]) => h('li', {}, T(t))))); };
export const picks = (name, list, go, now = 0) => { const all = list.map((t, i) => h('button', { type: 'button', class: 'ft-pick', 'aria-pressed': String(i === now), onclick: () => { set(i); go(i); } }, t)), set = (i) => all.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); return Object.assign(h('div', { class: 'ft-picks', role: 'group', 'aria-label': name }, all), { set, lock: (v) => all.forEach((b) => { b.disabled = v; }) }); };

/* ---------- the loss curve of a training, drawn while it runs ---------- */
export function curve({ steps = 100, top = 12 } = {}) {
  const N = 'http://www.w3.org/2000/svg', s = (t, a, ...k) => { const e = document.createElementNS(N, t); for (const x in a) e.setAttribute(x, a[x]); e.append(...k); return e; }, W = 420, H = 126, L = 34, B = 24, X = (i) => L + (W - L - 8) * i / steps, Y = (v) => 8 + (H - B - 8) * (1 - Math.min(v, top) / top);
  const old = s('path', { class: 'was' }), line = s('path', { class: 'now' }), new2 = s('path', { class: 'valid' }), dot = s('circle', { r: 4.5, class: 'dot', visibility: 'hidden' }), at = s('text', { class: 'at', 'text-anchor': 'middle' }); let pts = [], val = [];
  const el = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ft-curve', role: 'img', 'aria-label': 'The loss, step by step. It hasn’t started yet' }, ...[0, 1, 2, 3].map((k) => k * top / 3).map((v) => s('g', {}, s('path', { class: 'grid', d: `M${L} ${Y(v)}H${W - 8}` }), s('text', { x: L - 8, y: Y(v) + 5, 'text-anchor': 'end' }, String(Math.round(v * 100) / 100)))), ...[0, steps / 2, steps].map((i) => s('text', { x: X(i), y: H - 3, 'text-anchor': i === steps ? 'end' : i ? 'middle' : 'start' }, i ? String(i) : 'step 0')), old, new2, line, dot, at);
  const d = (p) => p.map(([i, v], k) => `${k ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  return { el, clear() { if (pts.length) old.setAttribute('d', d(pts)); pts = []; val = []; new2.setAttribute('d', ''); line.setAttribute('d', ''); dot.setAttribute('visibility', 'hidden'); at.textContent = ''; }, add(i, v, valid) { if (valid !== undefined) { val.push([i, valid]); new2.setAttribute('d', d(val)); } pts.push([i, v]); line.setAttribute('d', d(pts)); dot.setAttribute('visibility', 'visible'); dot.setAttribute('cx', X(i)); dot.setAttribute('cy', Y(v)); at.setAttribute('x', Math.min(X(i), W - 24)); at.setAttribute('y', Y(v) - 11); at.textContent = v.toFixed(2); el.setAttribute('aria-label', `The loss after step ${i} is ${v.toFixed(2)}. At step ${pts[0][0]} it was ${pts[0][1].toFixed(2)}`); } };
}

/* ---------- the numbers of a matrix as colours: rust red is above zero, blue is below ---------- */
export function matrix(w, rows, cols, { size = 4, flip = false, top = 0, label }) {
  const c = document.createElement('canvas'); c.width = flip ? rows : cols; c.height = flip ? cols : rows; const g = c.getContext('2d'), d = g.createImageData(c.width, c.height); let max = top; if (!max) for (const v of w) max = Math.max(max, Math.abs(v));
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const v = Math.max(-1, Math.min(1, w[i * cols + j] / max * 1.6)), k = 4 * (flip ? j * c.width + i : i * c.width + j), to = v > 0 ? [168, 58, 18] : [38, 86, 112], a = Math.abs(v) ** 0.8; for (let q = 0; q < 3; q++) d.data[k + q] = [251, 244, 232][q] * (1 - a) + to[q] * a; d.data[k + 3] = 255; }
  g.putImageData(d, 0, 0); c.style.cssText = `width:${c.width * size}px;aspect-ratio:${c.width}/${c.height}`; c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); c.className = 'ft-matrix'; return c;
}

/* ---------- the frame of a game with several parts ---------- */
export function frame({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), task = Object.assign(P('', 'say'), { tabIndex: -1 }), stage = h('div', { class: 'ft-stage' }), hint = h('div', { class: 'ft-hint', role: 'status' }), row = h('div', { class: 'row' }); let points = 0, tries = 0;
  const see = () => requestAnimationFrame(() => (row.childElementCount ? row : hint).scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' })), say = (t, cls = '') => { hint.className = `ft-hint ${cls}`; hint.replaceChildren(...(t ? [T(t)] : [])); if (t) see(); };
  body.append(hud, task, stage, hint, row);
  return {
    stage, say, part(n, t) { hud.textContent = `Part ${n} of ${parts}`; task.replaceChildren(...T(t).childNodes); say(''); tries = 0; stage.replaceChildren(); row.replaceChildren(); task.focus({ preventScroll: true }); },
    next: (t, fn) => { const b = btn(t, fn, 'go'); row.replaceChildren(b); b.focus({ preventScroll: true }); see(); }, buttons: (...b) => row.replaceChildren(...b),
    win(t) { right(); points += tries ? 0.5 : 1; say(t, 'yes'); }, lose(t) { tries++; wrong(); say(t, 'no'); }, get tries() { return tries; },
    end(headline, lesson) { finish(points >= parts - 0.5 ? 3 : points >= parts / 2 ? 2 : 1, headline, lesson); },
  };
}

// a table with a heading for each row. On a phone, each row becomes a small block, and each cell says which column it's from
export const table = (name, head, rows) => h('div', { class: 'ft-table ft-fold', tabindex: 0, role: 'region', 'aria-label': name }, h('table', {}, h('thead', {}, h('tr', {}, head.map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, rows.map(([a, ...b]) => h('tr', {}, h('th', { scope: 'row' }, [...T(a).childNodes]), b.map((t, i) => h('td', { 'data-head': head[i + 1] || '' }, [...T(t).childNodes])))))));
// a program in Python beside the same thing in TypeScript, or any two listings
export const two = (...list) => h('div', { class: 'ft-two' }, list.map(([name, code, ts]) => { const l = listing(code); if (ts) l.querySelectorAll('.py-l').forEach((x) => { x.textContent = x.textContent; }); return h('figure', {}, h('figcaption', { text: name }), l); }));
export const plain = (code) => { const l = listing(code); l.querySelectorAll('.py-l').forEach((x) => { x.textContent = x.textContent; }); return l; };

/* ---------- small drawings for the questions ---------- */
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const pic = (label, art) => `<svg viewBox="0 0 320 180" role="img" aria-label="${esc(label)}"><rect width="320" height="180" fill="#e9dcc6"/>${art}</svg>`;
export const slab = (x, y, w, t, fill = '#fffaf0', ink = '#26301f', high = 40) => `<rect x="${x}" y="${y}" width="${w}" height="${high}" rx="6" fill="${fill}" stroke="#26301f" stroke-opacity=".25"/>${t ? `<text x="${x + w / 2}" y="${y + high / 2 + 6}" font-size="17" font-weight="600" text-anchor="middle" fill="${ink}">${esc(t)}</text>` : ''}`;
export const label = (x, y, t, size = 16, fill = '#26301f', anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="600" text-anchor="${anchor}" fill="${fill}">${esc(t)}</text>`;
