// The stage of the films of "Machine learning, part 2": a polished plate with turning gears, and in front of it white boards with real numbers from js/models/.
// Every picture is worked out from the time alone, so pictures can be made in any order. films/models.json has the words, films/models/scenes*.js say what happens.
import { clamp, mix, ease, go, pop, rnd } from '../space/kit.js';
import { clock, along, between } from '../rail/kit.js';
export { clamp, mix, ease, go, pop, rnd, along, between };
export const W = 1280, H = 720, INK = '#14213a', SOFT = '#54627a', BLUE = '#1c3f9e', PALE = '#dbe4f8', RUBY = '#b0123c', PINK = '#f6d8e0', GOLD = '#c79a3f', SAND = '#f5e6c6', GREEN = '#1f7a55', MINT = '#d5eadf', GREY = '#8a97a8', LINE = '#c5ced8', PAPER = '#ffffff', HEAD = "Didot, 'EB Garamond', serif", SANS = 'Barlow, sans-serif', MONO = 'Menlo, monospace';
const SHARP = 2, room = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let g = null, set = null, back = null; const art = {};
export async function ready() {
  await Promise.all([['600', 'Barlow'], ['500', 'Barlow'], ['600', 'EB Garamond']].map(([w, f]) => document.fonts.load(`${w} 40px ${f}`)));
  await Promise.all([16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 60, 'plate'].map(async (n) => { const i = new Image(); i.src = `art/models/${n === 'plate' ? n : `g${n}`}.webp`; await i.decode(); art[n] = i; }));
  const [c, q] = room(W, H); q.drawImage(art.plate, 0, 0, 1640, 922, -60, -60, 1500, 843); q.fillStyle = 'rgba(233,237,241,.28)'; q.fillRect(0, 0, W, H); back = c;
}

/* ---------- drawing ---------- */
export const fade = (o, f) => { if (o <= 0.004) return; const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, o); f(); g.globalAlpha = was; };
export const at = (x, y, k, f, turn = 0) => { if (k <= 0.01) return; g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(k, k); f(); g.restore(); };
export const text = (x, y, s, { size = 28, w = 600, f = INK, a = 'center', font = SANS, o = 1 } = {}) => fade(o, () => { g.font = `${w} ${size}px ${font}`; g.textAlign = a; g.fillStyle = f; g.fillText(s, x, y); });
export const width = (s, size, w = 600, font = SANS) => { const [, q] = (width.pen ||= room(4, 4)); q.font = `${w} ${size}px ${font}`; return q.measureText(s).width; };
export const box = (x, y, w, h, f, { r = 8, line = '', thick = 2, deep = 0 } = {}) => { if (w <= 0 || h <= 0) return; g.save(); if (deep) { g.shadowColor = '#14213a55'; g.shadowBlur = deep * SHARP; g.shadowOffsetY = deep; } g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); if (f) { g.fillStyle = f; g.fill(); } g.restore(); if (line) { g.strokeStyle = line; g.lineWidth = thick; g.stroke(); } };
export const dot = (x, y, r, f, ring = '') => { if (r <= 0) return; g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (ring) { g.strokeStyle = ring; g.lineWidth = 3; g.stroke(); } };
export const path = (p, f, thick = 3, dash = []) => { if (p.length < 2) return; g.strokeStyle = f; g.lineWidth = thick; g.lineCap = dash.length ? 'butt' : 'round'; g.lineJoin = 'round'; g.setLineDash(dash); g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.setLineDash([]); };
export const area = (p, f) => { g.fillStyle = f; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
export const ring = (x, y, a, b, f, thick = 4, turn = 0, u = 1) => { g.strokeStyle = f; g.lineWidth = thick; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, a, b, turn, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); g.stroke(); };
export const cut = (x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(); g.restore(); };
export const part = (p, u) => { u = clamp(u); if (u >= 1) return p; if (u <= 0) return []; const d = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), all = d.reduce((a, b) => a + b, 0); let s = u * all; const out = [p[0]]; for (let i = 0; i < d.length; i++) { if (s <= d[i]) { const k = d[i] ? s / d[i] : 0; out.push([mix(p[i][0], p[i + 1][0], k), mix(p[i][1], p[i + 1][1], k)]); break; } out.push(p[i + 1]); s -= d[i]; } return out; };
export const arrow = (x1, y1, x2, y2, u = 1, f = INK, thick = 5) => { if (u <= 0.02) return; const x = mix(x1, x2, u), y = mix(y1, y2, u), a = Math.atan2(y2 - y1, x2 - x1), s = thick * 3; path([[x1, y1], [x - s * 0.7 * Math.cos(a), y - s * 0.7 * Math.sin(a)]], f, thick); area([[x, y], [x - s * Math.cos(a - 0.5), y - s * Math.sin(a - 0.5)], [x - s * Math.cos(a + 0.5), y - s * Math.sin(a + 0.5)]], f); };
export const gear = (n, x, y, turn = 0, k = 1) => { const i = art[n], w = i.width * k; g.save(); g.translate(x, y); g.rotate(turn); g.shadowColor = '#14213a44'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.drawImage(i, -w / 2, -w / 2, w, w); g.restore(); };
export const board = (x = 110, y = 66, w = 1060, h = 512, k = 1) => fade(clamp(k * 1.6), () => at(x + w / 2, y + h / 2, 0.96 + 0.04 * k, () => box(-w / 2, -h / 2, w, h, PAPER, { r: 12, deep: 20 })));
// a box with a word in it. x, y: its middle
export const label = (x, y, s, { f = PALE, ink = INK, size = 27, w = 0, h = 0, line = '', k = 1, font = SANS, deep = 0, r = 7 } = {}) => { const a = w || width(s, size, 600, font) + size * 1.1, b = h || size * 1.75; at(x, y, k, () => { box(-a / 2, -b / 2, a, b, f, { r, line, deep }); text(0, size * 0.35, s, { size, f: ink, font }); }); };
// a term: a dark tag, and a line to what it means
export const term = (x, y, s, k, { to = null, o = 1, size = 34 } = {}) => { if (k <= 0) return; const w = width(s, size, 600, HEAD) + size * 1.3, h = size * 1.6; fade(o * clamp(k * 2), () => { if (to) { const a = [clamp(to[0], x - w / 2 + 14, x + w / 2 - 14), clamp(to[1], y - h / 2, y + h / 2)], u = clamp(k), b = [mix(a[0], to[0], u), mix(a[1], to[1], u)]; path([a, b], GOLD, 4); dot(b[0], b[1], 6, GOLD); } at(x, y, 0.75 + 0.25 * k, () => { box(-w / 2, -h / 2, w, h, INK, { r: 7, deep: 8 }); text(0, size * 0.32, s, { size, f: '#fff', font: HEAD }); }); }); };
// a chart: X and Y turn numbers into places
export const chart = (x, y, w, h, [a, b], [c, d]) => ({ x, y, w, h, X: (v) => x + (v - a) / (b - a) * w, Y: (v) => y + h - (v - c) / (d - c) * h });
export const axes = (c, { xn = '', yn = '', xt = [], yt = [], xs = String, ys = String, u = 1 } = {}) => { yt.forEach((v) => { path([[c.x, c.Y(v)], [c.x + c.w * u, c.Y(v)]], '#e4e8ed', 2); text(c.x - 14, c.Y(v) + 8, ys(v), { size: 23, w: 500, f: SOFT, a: 'right', o: u }); }); xt.forEach((v) => text(c.X(v), c.y + c.h + 32, xs(v), { size: 23, w: 500, f: SOFT, o: u })); path([[c.x, c.y], [c.x, c.y + c.h], [c.x + c.w * u, c.y + c.h]], GREY, 3); if (xn) text(c.x + c.w, c.y + c.h + (xt.length ? 64 : 34), xn, { size: 25, a: 'right', o: u }); if (yn) text(c.x - 4, c.y - 18, yn, { size: 25, a: 'left', o: u }); };
export const bar = (x, y, w, h, u, f, name, value) => { box(x, y, w, h, '#e9edf1', { r: 5 }); box(x, y, Math.max(0.01, w * u), h, f, { r: 5 }); if (name) text(x - 20, y + h / 2 + 9, name, { size: 27, a: 'right' }); if (value) text(x + w + 18, y + h / 2 + 10, value, { size: 30, a: 'left' }); };
// a watch. h: hours that it shows. kind 1: a diver
export const watch = (x, y, r, { kind = 0, time = 10.15, sec = null, tone = '', o = 1 } = {}) => fade(o, () => at(x, y, r / 50, () => {
  box(-17, -76, 34, 152, kind ? '#22303f' : '#7a4a2c', { r: 6 }); box(44, -7, 11, 14, '#aeb7c2', { r: 3 }); dot(0, 0, 50, '#c9ced6'); ring(0, 0, 50, 50, '#7d8794', 1.6); dot(0, 0, 44, kind ? '#10233f' : '#eef0f2'); dot(0, 0, 41, tone || (kind ? '#17335c' : '#fbfbf9')); const c = kind ? '#f4f6fa' : INK;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; path([[Math.sin(a) * 37, -Math.cos(a) * 37], [Math.sin(a) * (i % 3 ? 32 : 28), -Math.cos(a) * (i % 3 ? 32 : 28)]], c, 2.6); } const hand = (a, l, w, f) => path([[-Math.sin(a) * 6, Math.cos(a) * 6], [Math.sin(a) * l, -Math.cos(a) * l]], f, w); hand(time / 12 * 2 * Math.PI, 21, 5, kind ? c : BLUE); hand((time % 1) * 2 * Math.PI, 31, 3.6, kind ? c : BLUE); if (sec !== null) hand(sec / 60 * 2 * Math.PI, 35, 1.7, kind ? '#f0a03c' : RUBY); dot(0, 0, 3.6, kind ? '#f0a03c' : RUBY); }));
export const person = (x, y, s, f = BLUE) => at(x, y, s, () => { dot(0, -22, 17, f); g.fillStyle = f; g.beginPath(); g.moveTo(-30, 32); g.bezierCurveTo(-30, -4, 30, -4, 30, 32); g.closePath(); g.fill(); });
export const tick = (x, y, k = 1, f = GREEN) => at(x, y, k, () => { dot(0, 0, 19, f); path([[-8, 0], [-2, 7], [9, -7]], '#fff', 5); });
export const cross = (x, y, k = 1) => at(x, y, k, () => { dot(0, 0, 19, RUBY); path([[-7, -7], [7, 7]], '#fff', 5); path([[7, -7], [-7, 7]], '#fff', 5); });
export const tint = (x, y, w, h, n, m, f) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const c = f((i + 0.5) / n, (j + 0.5) / m); if (c) { g.fillStyle = c; g.fillRect(x + i * w / n, y + j * h / m, w / n + 0.6, h / m + 0.6); } } };
export const said = (n, k = 1) => n.toFixed(k);

/* ---------- one film ---------- */
export function film(id, make, { lines: script, n, title }, times) {
  const first = make(clock(times, {}, 0.6, 2)), T = clock(times, first.rests || {}, 0.6, 2), made = make(T), length = T.E(script.length - 1) + (made.after || 2.2);
  const cues = script.flatMap((l, i) => { const parts = l.match(/.+?(?:[.?!:](?=\s|$)|$)/g).map((s) => s.trim()).filter(Boolean); let k = 0; return parts.map((p) => { const w = times[i].w, a = T.L(i) + w[k][1]; k += p.split(/\s+/).length; return [a, k < w.length ? T.L(i) + w[k][1] : T.E(i) + 0.25, p]; }); });
  return { ...made, under: 0, id, length, cues, n, title, begin: T.L(0), voice: script.map((_, i) => T.L(i)), sounds: made.sounds.filter(([, a]) => a < length - 0.3) };
}
export function stage(place, one) {
  const [c, q] = room(W * SHARP, H * SHARP); c.style.cssText = `width:${W}px;height:${H}px;display:block`; place.replaceChildren(c); g = q;
  set = (t) => {
    g.setTransform(SHARP, 0, 0, SHARP, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.drawImage(back, 0, 0);
    // two pairs of gears at the edges. Their speeds fit their teeth, so they really mesh
    const v = t * 0.16; fade(0.85, () => { gear(60, 1196, 62, v, 0.72); gear(24, 1196 - 188, 62 + 85, -v * 2.5 + 0.13, 0.72); gear(48, 62, 664, -v, 0.72); gear(20, 62 + 172, 664 + 13, v * 2.4 + 0.1, 0.72); });
    const o = go(t, 0.3, 0.5) - go(t, one.begin - 0.55, 0.35); if (o > 0) { text(640, 262, 'Machine learning, part 2', { size: 30, f: BLUE, o }); text(640, 366, one.title, { size: Math.min(100, 100 * 1000 / width(one.title, 100, 600, HEAD)), font: HEAD, o }); text(640, 428, `Level ${one.n}`, { size: 27, f: SOFT, o }); }
    if (t > one.begin - 0.4) one.art(t); const lid = Math.max(1 - go(t, 0, 0.45), go(t, one.length - 0.45, 0.45)); if (lid > 0) { g.fillStyle = `rgba(233,237,241,${lid.toFixed(3)})`; g.fillRect(0, 0, W, H); }
  };
}
export const draw = (t) => set(t);
