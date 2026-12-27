// What the films of "Data collection and preparation" have in common: tables, cards, arrows, papers, small figures, and the times of the lines.
import { mix, ease, go, pop, rnd, fade, at, text, width, box, path, show, term, cell, cross, tick, INK, DARK, GREEN, LEAF, SOFT, AMBER, MONO, SANS } from './kit.js';

// f gets: S(line, word, k) when a word is said, L(line) when a line begins, seg(t, i, draw, j) shows something from line i to the end of line j
export const scene = (f, rests = {}) => (T) => { const n = T.from.length, S = (i, w, k = 0) => T.S(i, w, k) - 0.1, L = (i) => (i >= n ? 1e9 : T.L(i) - 0.3), seg = (t, i, draw, j = i) => show(t, L(i) + 0.12, draw, L(j + 1) - 0.12); return { rests, under: 18, ...f({ S, L, seg, E: (i) => T.E(i) }) }; };
export const fit = (s, size, most, font = MONO, w = 700) => Math.min(size, (size * most) / Math.max(1, width(s, size, w, font)));
export const title = (s, { y = 128, size = 42, f = INK, x = 640, most = 1140, o = 1 } = {}) => text(x, y, s, { size: fit(s, size, most), w: 700, font: MONO, f, o });
export const small = (s, y = 606, { x = 640, f = SOFT, size = 26, o = 1, a = 'center' } = {}) => text(x, y, s, { size, f, o, a });
export const ring = (x, y, r, f, thick = 4, part = 1, fill = '') => { const p = []; for (let i = 0; i <= 40 * part + 0.01; i++) { const a = -Math.PI / 2 + (i / 40) * Math.PI * 2; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } if (fill) disc(x, y, r, fill); if (p.length > 1) path(p, f, thick); };
export const disc = (x, y, r, f) => path([[x, y], [x + 0.01, y]], f, r * 2);
export const arrow = (a, b, k = 1, f = GREEN, thick = 4) => { if (k <= 0.02) return; const x = mix(a[0], b[0], k), y = mix(a[1], b[1], k), w = Math.atan2(b[1] - a[1], b[0] - a[0]), h = 13; path([a, [x, y]], f, thick); path([[x - Math.cos(w - 0.6) * h, y - Math.sin(w - 0.6) * h], [x, y], [x - Math.cos(w + 0.6) * h, y - Math.sin(w + 0.6) * h]], f, thick); };
// a bike as a drawing of a few lines, s: how wide. It looks to the right
export const bike = (x, y, s = 160, f = GREEN, thick = 5) => at(x, y, s / 160, () => { ring(-46, 18, 31, f, thick); ring(46, 18, 31, f, thick); path([[-46, 18], [-20, -26], [30, -26], [-4, 18], [-46, 18]], f, thick); path([[-26, -40], [-20, -26], [-4, 18]], f, thick); path([[-40, -41], [-14, -41]], f, thick + 2); path([[46, 18], [28, -40], [44, -46]], f, thick); });
export const person = (x, y, s = 60, f = SOFT) => at(x, y, s / 60, () => { disc(0, -20, 11, f); path([[-14, 22], [-12, 6], [0, 0], [12, 6], [14, 22]], f, 9); path([[-8, 20], [-7, 10], [7, 10], [8, 20]], f, 9); });
export const sheet = (x, y, w, h, { line = '#2c8a57', f = '#001a0f', deep = 20, thick = 2.5 } = {}) => box(x, y, w, h, f, { line, thick, deep });
// several lines of code or text on a dark sheet
export const paper = (x, y, w, list, { size = 25, high = 38, line = '#2c8a57', font = MONO, name = '' } = {}) => { sheet(x, y, w, list.length * high + 36 + (name ? 36 : 0), { line }); if (name) { text(x + 22, y + 34, name, { size: 22, a: 'left', f: SOFT }); } list.forEach((l, i) => { const [s, f = INK, o = 1] = Array.isArray(l) ? l : [l]; text(x + 22, y + 44 + (name ? 36 : 0) + i * high, s, { size: fit(s, size, w - 44, font, 600), a: 'left', f, font, o }); }); };
// cols: [[name, width, 'r' for right]], rows: the values. look(i, k, value) → { v, hot, f, ink, line, o }, lift(i) → [dx, dy, opacity]
export function table(t, from, x, y, cols, rows, { h = 52, size = 25, step = 0.08, look = () => ({}), lift = () => [0, 0, 1], top = true, headO = 1, colO = () => 1 } = {}) {
  let cx = x; const X = cols.map(([, w]) => { const was = cx; cx += w; return was; });
  if (top) fade(go(t, from, 0.3) * headO, () => cols.forEach(([c, w], k) => fade(colO(k), () => cell(X[k], y, w - 5, h, c, { head: true, size: fit(c, size, w - 26) }))));
  rows.forEach((r, i) => { const [dx, dy, o] = lift(i), on = go(t, from + 0.1 + i * step, 0.3) * o; if (on <= 0.004) return; fade(on, () => cols.forEach(([, w, a], k) => { const l = look(i, k, r[k]) || {}, v = 'v' in l ? l.v : r[k]; fade((l.o ?? 1) * colO(k), () => cell(X[k] + dx, y + (i + (top ? 1 : 0)) * (h + 5) + dy, w - 5, h, v, { size: v ? fit(String(v), size, w - 26, MONO, 600) : size, a: a === 'r' ? 'right' : 'left', ...l })); })); });
  return { X, Y: (i) => y + (i + (top ? 1 : 0)) * (h + 5), end: cx - 5 };
}
export const BAD = { f: '#4a2f00', ink: '#ffc870', line: AMBER }, NEW = { f: '#e9fff2', ink: DARK }, OK = { f: '#0b6a3c', ink: '#fff', line: GREEN };
// a sign that lights up
export const tile = (x, y, w, h, s, on = 1, { line = GREEN, size = 32, sub = '', f = '#001a0f' } = {}) => fade(0.34 + 0.66 * on, () => { box(x, y, w, h, on > 0.5 ? '#00301b' : f, { line: on > 0.5 ? line : '#1c5a3a', thick: 3, deep: 14 }); text(x + w / 2, y + (sub ? h * 0.44 : h / 2 + size * 0.34), s, { size: fit(s, size, w - 24), w: 700, font: MONO }); if (sub) text(x + w / 2, y + h * 0.44 + size * 1.05, sub, { size: fit(sub, 23, w - 20, SANS, 600), f: SOFT }); });
export const bar = (x, y, w, h, k, f = LEAF) => { box(x, y, w, h, '#ffffff14'); box(x, y, Math.max(0, w * k), h, f); };
export const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length, middle = (l) => { const s = [...l].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export { mix, ease, go, pop, rnd, fade, at, text, width, box, path, show, term, cell, cross, tick, INK, DARK, GREEN, LEAF, SOFT, AMBER, MONO, SANS };
