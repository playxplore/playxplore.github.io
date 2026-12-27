// Pieces that the films of "How fine-tuning works" share: cards, a model, tokens, bars, a curve. x, y are always the middle, k is how far something has appeared (0 to 1)
import { clamp, mix, go, pop, between, fade, at, text, width, box, dot, path, on, part, cells, term, REAL, INK, SOFT, RUST, PALE, COLD, BLUE, PAPER, LINE, GREEN, HEAD, SANS, MONO } from './kit.js';
export const EDGE = '#cdbf9f', LIGHT = '#dfead2', PINK = '#f6d9cc', SAND = '#e6dcc6';
export const show = (t, a, b = 1e9, d = 0.35) => go(t, a, d) * (1 - go(t, b, d));
const most = (w) => { let m = 0; for (const v of w) m = Math.max(m, Math.abs(v)); return m; };
export function card(x, y, lines, { w = 0, h = 0, head = '', size = 26, hot = 0, fill = PAPER, k = 1, o = 1, font = SANS, a = 'center', f = INK, line = EDGE, weight = 600, pad = 22 } = {}) {
  if (k <= 0 || o <= 0) return; const lh = size * 1.3, wide = w || Math.max(head ? width(head, 21) : 0, ...lines.map((l) => width(l, size, weight, font))) + 2 * pad, all = (head ? 31 : 0) + lines.length * lh, high = h || all + 2 * pad - 12, tx = a === 'left' ? -wide / 2 + pad : 0;
  fade(o * clamp(k * 2), () => at(x, y, 0.8 + 0.2 * k, () => { box(-wide / 2, -high / 2, wide, high, fill, { r: 13, deep: 14, line: hot > 0.3 ? RUST : line, thick: hot > 0.3 ? 3.5 : 2 }); let q = -all / 2; if (head) { text(tx, q + 20, head, { size: 21, f: SOFT, a }); q += 31; } lines.forEach((l, i) => text(tx, q + (i + 0.5) * lh + size * 0.34, l, { size, a, font, f, w: weight })); }));
}
// the model: one of its real matrices. learned: how much of the change is in it
export function model(x, y, { s = 3.4, k = 1, o = 1, name = '', cold = 0, hot = 0, learned = 0, noise = 0, bits = 0, id = 'model' } = {}) {
  if (k <= 0 || o <= 0) return; const S = 64 * s, { W, WD, other, n, m } = REAL, top = most(W);
  fade(o * clamp(k * 2), () => at(x, y, 0.8 + 0.2 * k, () => { box(-S / 2 - 7, -S / 2 - 7, S + 14, S + 14, cold > 0.5 ? COLD : PAPER, { r: 9, deep: 18, line: hot > 0.3 ? RUST : cold > 0.5 ? BLUE : EDGE, thick: hot > 0.3 ? 4 : 3 }); cells(id, -S / 2, -S / 2, m, n, s, (i, j) => { const q = i * m + j; let v = learned ? mix(W[q], WD[q], learned) : W[q]; if (noise) v = mix(v, other[q] * 3, noise); if (bits) { const z = top / 2 ** (bits - 1); v = Math.max(-top, Math.min(top - z, Math.round(v / z) * z)); } return v; }, top); if (name) text(0, S / 2 + 40, name, { size: 26 }); }));
}
export function arrow(points, u, { f = LINE, thick = 4, head = true, o = 1 } = {}) { if (u <= 0.01 || o <= 0) return; fade(o, () => { const p = part(points, clamp(u)); path(p, f, thick); if (head && u > 0.05) { const [x, y] = p.at(-1), [a, b] = on(points, clamp(u) - 0.03), q = Math.atan2(y - b, x - a); path([[x - 15 * Math.cos(q - 0.5), y - 15 * Math.sin(q - 0.5)], [x, y], [x - 15 * Math.cos(q + 0.5), y - 15 * Math.sin(q + 0.5)]], f, thick); } }); }
export const flow = (points, t, a, long = 1, f = INK, many = 5) => { for (let i = 0; i < many; i++) { const u = (t - a - i * 0.11) / long; if (u > 0 && u < 1) { const [x, y] = on(points, u); dot(x, y, 7, f); } } };
export const mark = (x, y, ok, k = 1, r = 20) => at(x, y, k, () => { dot(0, 0, r, ok ? GREEN : RUST); if (ok) path([[-r * 0.42, 0], [-r * 0.1, r * 0.34], [r * 0.45, -r * 0.34]], '#fff', r * 0.2); else { path([[-r * 0.34, -r * 0.34], [r * 0.34, r * 0.34]], '#fff', r * 0.2); path([[r * 0.34, -r * 0.34], [-r * 0.34, r * 0.34]], '#fff', r * 0.2); } });
// a bar with its name above and its number at the right. x: the left end
export function bar(x, y, w, name, v, { max = 100, f = GREEN, say = String(Math.round(v)), o = 1, size = 25, h = 24 } = {}) { if (o <= 0) return; fade(o, () => { text(x, y - 13, name, { size, a: 'left' }); text(x + w, y - 13, say, { size: size + 3, a: 'right' }); box(x, y, w, h, SAND, { r: h / 2 }); if (v > 0) box(x, y, Math.max(h, w * clamp(v / max)), h, f, { r: h / 2 }); }); }
// a row of tokens. list: [text, sort]. sort: '' normal, 'mark' special token, 'ans' the answer. Gives back where each one is
export function tokens(y, list, { x = 640, size = 27, gap = 9, k = () => 1, fill = () => null, o = 1 } = {}) {
  const ws = list.map(([s, kind]) => width(s, size, 600, kind === 'mark' ? MONO : SANS) + size), all = ws.reduce((a, b) => a + b, 0) + gap * (list.length - 1), out = []; let q = x - all / 2;
  list.forEach(([s, kind], i) => { const c = q + ws[i] / 2, u = k(i); out.push([c, ws[i]]); fade(o * clamp(u * 2), () => at(c, y, 0.7 + 0.3 * u, () => { box(-ws[i] / 2, -size * 0.95, ws[i], size * 1.9, fill(i) || (kind === 'mark' ? INK : kind === 'ans' ? LIGHT : PAPER), { r: 9, deep: 8, line: kind === 'mark' ? INK : EDGE }); text(0, size * 0.34, s, { size, font: kind === 'mark' ? MONO : SANS, f: kind === 'mark' ? '#fff6ea' : INK }); })); q += ws[i] + gap; }); return out;
}
export const panel = (x, y, w, h, o = 1) => fade(o, () => box(x - w / 2, y - h / 2, w, h, PAPER, { r: 18, deep: 18, line: EDGE }));
// a curve that is drawn from left to right. points: [0 to 1, 0 to 1], x, y: the left bottom corner
export const curve = (x, y, w, h, points, u, f, thick = 5) => { if (u > 0.01) path(part(points.map(([a, b]) => [x + a * w, y - b * h]), clamp(u)), f, thick); };
export const axes = (x, y, w, h, down, up, o = 1) => fade(o, () => { path([[x, y - h - 10], [x, y], [x + w + 10, y]], LINE, 3); text(x + w, y + 34, down, { size: 22, a: 'right', f: SOFT }); text(x + 12, y - h - 2, up, { size: 22, a: 'left', f: SOFT }); });
export const lamp = (x, y, k = 1) => at(x, y, k, () => { path([[0, 26], [0, -4]], INK, 5); path([[-16, 28], [16, 28]], INK, 6); path([[-13, -28], [13, -28], [24, -2], [-24, -2], [-13, -28]], RUST, 5); });
// every scene is made from these: s(i, word, k) is the moment when a word of line i is said, a little early
export const scene = (make, { rests = {}, after = 2.2 } = {}) => (T) => { const s = (i, w, k = 0) => T.S(i, w, k) - 0.1, { art, sounds, poster } = make(s, T); return { rests, after, under: 0, poster: poster ?? T.E(2), sounds, art: (t) => { if (t < T.L(0) - 0.4) return; fade(go(t, T.L(0) - 0.35, 0.45), () => art(t)); } }; };
