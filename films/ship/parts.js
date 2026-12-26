// What stands in the pictures of the films of "How to build and ship an AI app": pages, code, tables, databases, messages on their way. Everything is measured from its upper left corner.
import { clamp, mix, ease, go, pop, between, fade, at, text, box, dot, path, code, width, oval, cut, CH, INK, DARK, GOLD, SOFT, RED, GREEN, PAPER, MONO, HEAD } from './kit.js';
export const BLUE = '#2b6ca3', LEAF = '#1f7044', RUST = '#a8341f', SAND = '#dcc59b', NIGHT = '#120b05', EDGE = '#6d5334';

// f is there from a to b. It comes from a little below, and fades away
export const show = (t, a, f, b = 1e9, rise = 16) => { const o = Math.min(go(t, a, 0.32), 1 - go(t, b, 0.28)); if (o > 0.004) fade(o, () => at(0, (1 - go(t, a, 0.45)) * rise, 1, f)); };
// where something is on its way: [x, y, how far from 0 to 1]
export const fly = (t, when, long, [x0, y0], [x1, y1], lift = 0) => { const u = ease((t - when) / long); return [mix(x0, x1, u), mix(y0, y1, u) - lift * Math.sin(Math.PI * u), u]; };
export const tick = (x, y, good = true, k = 1, r = 15) => at(x, y, k * r / 15, () => { dot(0, 0, 15, good ? LEAF : RUST); if (good) path([[-7, 0.5], [-2, 6], [7, -5.5]], '#fff', 3.4); else { path([[-5.5, -5.5], [5.5, 5.5]], '#fff', 3.4); path([[5.5, -5.5], [-5.5, 5.5]], '#fff', 3.4); } });

// a page in the browser
export function web(x, y, w, h, title, { url = false } = {}) { box(x, y, w, h, PAPER, { r: 6, deep: 26 }); box(x, y, w, 46, SAND, { r: 6 }); [0, 1, 2].forEach((i) => dot(x + 22 + i * 18, y + 23, 5.5, '#a98650')); if (url) { box(x + 80, y + 8, w - 94, 30, '#fffaf0', { r: 4 }); text(x + 92, y + 30, title, { size: 21, w: 400, f: DARK, a: 'left', font: MONO }); } else text(x + 84, y + 31, title, { size: 23, w: 800, f: DARK, a: 'left' }); }
// a dark window for code, or for a program on the server
export function win(x, y, w, h, name = '', { file = '', line = EDGE, thick = 2 } = {}) { box(x, y, w, h, NIGHT, { r: 6, deep: 26, line, thick }); if (name) text(x + 22, y + 35, name, { size: 23, w: 800, a: 'left' }); if (file) text(x + (name ? 40 + width(name, 23, 800) : 22), y + 35, file, { size: 20, w: 400, f: SOFT, a: 'left', font: MONO }); }
// lines of code, one below the other. hot: [[line, from, to, colour]]
export function lines(x, y, list, { size = 25, gap = 1.6, hot = [], upto = null, t = 0, from = 0, pace = 30 } = {}) { const C = size * CH, G = size * gap; for (const [i, a, b, f, o = 1] of hot) fade(o, () => box(x + a * C - 5, y + i * G - size * 0.95, (b - a) * C + 10, size * 1.34, f, { r: 3 })); let n = 0; list.forEach((s, i) => { const k = upto === null ? 1e4 : (t - from) * pace - n; if (k > 0) code(x, y + i * G, s, { size, upto: k, caret: upto !== null && k < s.length }); n += s.length; }); }
// what somebody writes in a chat. s: one or more lines
export const say = (x, y, s, me = false, { size = 23, w = 0 } = {}) => { const L = [].concat(s), W = w || Math.max(...L.map((q) => width(q, size))) + 34, H = L.length * size * 1.32 + 20; box(me ? x - W : x, y, W, H, me ? '#c98f3c' : '#e6d3ae', { r: 10 }); L.forEach((q, i) => text((me ? x - W : x) + 17, y + 10 + size * (0.98 + i * 1.32), q, { size, f: me ? '#2a1705' : DARK, a: 'left' })); return H; };
// a small paper with a word on it. x, y: its middle
export function card(x, y, s, { size = 24, f = PAPER, ink = DARK, w = 600, font = SANSY, k = 1, o = 1, line = '', wide = 0, deep = 12 } = {}) { const W = wide || width(s, size, w, font) + size * 1.1, H = size * 1.72; fade(o, () => at(x, y, k, () => { box(-W / 2, -H / 2, W, H, f, { r: 4, deep, line }); text(0, size * 0.35, s, { size, w, f: ink, font }); })); return W; }
const SANSY = 'Barlow, sans-serif';
// a database: a drum of brass
export function drum(x, y, w, h, label = '', { glow = 0 } = {}) { const a = w / 2, b = w * 0.13; box(x, y + b, w, h - 2 * b, '#5a4024', { r: 0 }); oval(x + a, y + h - b, a, b, '#5a4024', { line: GOLD, from: 0, to: Math.PI }); path([[x, y + b], [x, y + h - b]], GOLD, 2); path([[x + w, y + b], [x + w, y + h - b]], GOLD, 2); [0.36, 0.67].forEach((k) => oval(x + a, y + b + (h - 2 * b) * k, a, b, '', { line: '#a8803f', from: 0, to: Math.PI })); oval(x + a, y + b, a, b, '#8a6433', { line: GOLD }); if (glow > 0) fade(glow, () => oval(x + a, y + b, a, b, '#ffcf7d')); if (label) text(x + a, y + h + 32, label, { size: 25, w: 800 }); }
// a table: cols [[name, width]], rows [[…]]. hot(i, j) gives the colour of a cell, on(i) how much of a row is there, ink(i, j) its writing
export function table(x, y, cols, rows, { size = 22, rh = 40, name = '', hot = () => '', on = () => 1, col = () => 1, ink = () => DARK } = {}) {
  const full = cols.reduce((s, c, j) => s + c[1] * col(j), 0); if (name) text(x, y - 14, name, { size: 23, w: 800, a: 'left' }); box(x, y, full, rh * (rows.length + 1), '#fffaf0', { r: 3, deep: 20 }); box(x, y, full, rh, SAND, { r: 3 }); let X = x;
  cols.forEach(([c, w], j) => { const W = w * col(j); if (W > 8) cut(X, y, W, rh * (rows.length + 1), () => { text(X + 12, y + rh * 0.67, c, { size: size * 0.95, w: 800, f: DARK, a: 'left' }); rows.forEach((r, i) => fade(on(i), () => { const f = hot(i, j); if (f) box(X, y + rh * (i + 1) + 1, W, rh - 2, f, { r: 0 }); text(X + 12, y + rh * (i + 1.66), String(r[j] ?? ''), { size, w: 600, f: ink(i, j), a: 'left' }); })); }); X += W; if (j < cols.length - 1 && W > 8) path([[X, y + rh], [X, y + rh * (rows.length + 1)]], '#e4d3b0', 1.5); }); rows.forEach((_, i) => i && path([[x, y + rh * (i + 1)], [x + full, y + rh * (i + 1)]], '#e4d3b0', 1.5));
}
// a line between two things, drawn as time passes, and small lights that run along it
export const wire = (t, when, a, b, { f = '#a8803f', thick = 3, long = 0.5 } = {}) => { const u = ease((t - when) / long); if (u > 0) path([a, [mix(a[0], b[0], u), mix(a[1], b[1], u)]], f, thick); };
export const bar = (x, y, w, h, v, f = GOLD, back = '#ffffff24') => { box(x, y, w, h, back, { r: 3 }); if (v > 0.004) box(x, y, Math.max(3, w * clamp(v)), h, f, { r: 3 }); };
export const key = (x, y, k = 1, f = GOLD) => at(x, y, k, () => { oval(-15, 0, 11, 11, '', { line: f, thick: 6 }); path([[-4, 0], [26, 0]], f, 6); path([[24, 0], [24, 11]], f, 6); path([[13, 0], [13, 9]], f, 6); });
export const person = (x, y, k = 1, f = SOFT) => at(x, y, k, () => { dot(0, -17, 12, f); cut(-26, -4, 52, 27, () => oval(0, 23, 23, 25, f)); });
export const file = (x, y, name, { k = 1, f = PAPER, o = 1, w = 0 } = {}) => fade(o, () => at(x, y, k, () => { const W = w || width(name, 22, 600) + 58; box(-W / 2, -24, W, 48, f, { r: 4, deep: 12 }); path([[-W / 2 + 15, -12], [-W / 2 + 15, 13], [-W / 2 + 33, 13], [-W / 2 + 33, -6], [-W / 2 + 27, -12], [-W / 2 + 15, -12]], '#8a6433', 2.4); text(-W / 2 + 45, 8, name, { size: 22, f: DARK, a: 'left' }); }));
export const machine = (x, y, w, h, label, { line = EDGE, f = '#2b1c10' } = {}) => { box(x, y, w, h, f, { r: 8, deep: 22, line, thick: 2.5 }); if (label) text(x + w / 2, y + 35, label, { size: 24, w: 800 }); };
// the model at a provider: always the same violet box
export const model = (x, y, w, h, name = 'Model', sub = '') => { box(x, y, w, h, '#3a2a55', { r: 10, deep: 22, line: '#b79be6' }); text(x + w / 2, y + 42, name, { size: 28, w: 800 }); if (sub) text(x + w / 2, y + 76, sub, { size: 22, f: '#d9c9f5' }); };
// a ring that fills up, from 0 to 1
export const clock = (x, y, r, u, f = GOLD) => { oval(x, y, r, r, '#1d130b', { line: '#6d5334', thick: 4 }); if (u > 0) oval(x, y, r, r, '', { line: f, thick: 7, from: -Math.PI / 2, to: -Math.PI / 2 + Math.PI * 2 * clamp(u) }); };
export { clamp, mix, ease, go, pop, between, fade, at, text, box, dot, path, code, width, oval, cut };
