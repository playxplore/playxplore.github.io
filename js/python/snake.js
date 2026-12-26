// The python of this course. It lies along any line of points, its head is one shape with its neck, and its skin is painted scale by scale (js/python/gl.js).
import { studio, texture, begin, copy, set, full, ribbon } from './gl.js';
import { hex, mix, smooth, clamp } from './noise.js';

// the colours that paint() and band() know: the colour, and its light tone in the middle of a band
export const PAINT = { gold: ['#f6b42a', '#ffe08a'], yellow: ['#f2cf33', '#fff3a6'], orange: ['#ec7420', '#ffc07a'], red: ['#bf2b27', '#ee7f62'], pink: ['#e47c98', '#ffd3da'], purple: ['#6a3c93', '#b48ddb'], blue: ['#2a5fb2', '#8dc0f0'], turquoise: ['#1f9d96', '#9ae5d8'], green: ['#3b8a39', '#b2dc78'], olive: ['#75752f', '#c4c078'], brown: ['#784625', '#c7966a'], sand: ['#d3a96f', '#f2d9ab'], cream: ['#f0debb', '#fffbee'], white: ['#ebe8e1', '#ffffff'], silver: ['#b9c3d0', '#f0f5fa'], gray: ['#63656f', '#a7abb6'], black: ['#1b1622', '#2d2637'] };
const BARE = [['#b39a93', '#d3bfb6'], ['#a18783', '#bfa8a0']],      // no paint yet: the colour of dust, so that every paint can be seen on it
   UNIT = 52, NAPE = 121, NORM = (c) => c.map((v) => v / 255);
export const spline = (P, step = 4) => { const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c, m = Math.max(2, Math.hypot(c[0] - b[0], c[1] - b[1]) / step | 0); for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t3))); } } out.push(P.at(-1)); return out; };

/* ---------- the head: one closed outline that runs over into the neck, rounded by its distance from the edge ---------- */
const TOP = [[0, 4], [3, -16], [16, -33], [44, -45], [78, -57], [112, -66], [152, -70], [192, -64], [226, -53], [262, -45]], LOW = [[262, 33], [238, 34], [214, 38], [190, 49], [162, 56], [126, 51], [84, 42], [44, 35], [16, 28], [3, 17]], NECK = [[121, 0], [180, -6], [240, -6], [306, 18]];
let shape = null;
function form() {
  if (shape) return shape;
  const D = 2, w = 360 * D, h = 220 * D, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(D, 0, 0, D, 20 * D, 110 * D); g.fillStyle = g.strokeStyle = '#fff'; g.beginPath(); spline([...TOP, ...LOW, [0, 4]], 3).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.lineWidth = 84; g.beginPath(); spline([...NECK, [372, 52]], 3).forEach(([x, y]) => g.lineTo(x, y)); g.stroke();
  const mask = g.getImageData(0, 0, w, h).data, d = new Float32Array(w * h); for (let i = 0; i < w * h; i++) d[i] = mask[i * 4 + 3] > 127 ? 1e9 : 0;
  const pass = (at, step, len) => { const f = new Float32Array(len), v = new Int32Array(len), z = new Float32Array(len + 1); for (let i = 0; i < len; i++) f[i] = d[at + i * step]; let k = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = ((f[q] + q * q) - (f[r] + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[at + q * step] = (q - v[k]) ** 2 + f[v[k]]; } };
  for (let x = 0; x < w; x++) pass(x, w, h); for (let y = 0; y < h; y++) pass(y * w, 1, w);
  const R = 56 * D, z = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { const q = Math.min(1, Math.sqrt(d[i]) / R); z[i] = Math.sqrt(1 - (1 - q) ** 2) * R; }
  const r = 5, b = new Float32Array(w * h); for (let k = 0; k < 2; k++) { for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += z[y * w + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { b[y * w + x] = s / (2 * r + 1); s += z[y * w + Math.min(w - 1, x + r + 1)] - z[y * w + Math.max(0, x - r)]; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { z[y * w + x] = s / (2 * r + 1); s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } } }
  const out = new Float32Array(w * h * 4); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, a = (z[i - 1] - z[i + 1]) / 2, e = (z[i - w] - z[i + w]) / 2, l = 1 / Math.hypot(a, e, 1); out[i * 4] = a * l * 0.5 + 0.5; out[i * 4 + 1] = e * l * 0.5 + 0.5; out[i * 4 + 3] = mask[i * 4 + 3] / 255; }
  return (shape = { w, h, data: out });
}

/* ---------- a python ---------- */
// head: { x, y, turn, mirror }, size: 1 is a body about 90 px thick, points: where the body goes after the neck, tail: how long the thin end is (0: it leaves the picture)
export function python({ head, size = 1, points, tail = 0, from = 330, step = 4 }) {
  const k = size, m = head.mirror ? -1 : 1, turn = head.turn ?? -0.1, ca = Math.cos(turn), sa = Math.sin(turn), out = ([u, v]) => [head.x + m * (u * ca - v * sa) * k, head.y + (u * sa + v * ca) * k];
  const P = spline([...(head.none ? [] : NECK.map(out)), ...points], step * Math.max(0.5, k)), S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / k); const long = S.at(-1);
  const thick = (s) => k * (42 + 6 * smooth(150, 900, s) + 3 * smooth(900, 2200, s)) * (tail ? Math.max(0.03, Math.min(1, ((long - s) / tail)) ** 0.62) : 1);
  // nape: the first band begins right behind the head
  const nape = head.none ? 0 : NAPE, data = new Float32Array(P.length * 16); let v = 0; const V = P.map((_, i) => { if (i) v += (S[i] - S[i - 1]) * k / (0.18 * thick(S[i])); return v; });
  for (let j = 0; j < P.length; j++) { const i = P.length - 1 - j, a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = thick(S[i]), o = j * 16; for (let q = 0; q < 2; q++) data.set([P[i][0], P[i][1], dy / l, -dx / l, q ? 1 : -1, w, S[i] - nape, V[i]], o + q * 8); }
  const me = { P, S, long, nape, size: k, head, turn, m, thick, data, buffer: null, skin: { now: null, old: null, front: 1e6, shine: 0 }, from, at: (s) => { let a = 0, b = S.length - 1; while (b - a > 1) { const c = a + b >> 1; if (S[c] < s) a = c; else b = c; } return [...P[b], b]; }, near: (x, y, far) => { for (let i = 0; i < P.length; i += 12) if (Math.hypot(P[i][0] - x, P[i][1] - y) < far) return true; return false; } };
  return me;
}
// a skin: { list: [[colour, how many bands wide], …], over: does it start again from the front? }
export const skin = (list, over = false) => ({ list: list.map((x) => (Array.isArray(x) ? x : [x, 1])), over });
const LAST = { a: null, b: null, t: null };
function skins(s) {
  const { gl } = studio(); if (LAST.t && LAST.a === s.now && LAST.b === s.old && LAST.n === s.now?.list.length) return LAST;
  const W = 4096, px = new Uint8Array(W * 4 * 4).fill(255), put = (row, x, c) => { for (let e = 0; e < 2; e++) px.set(hex(c[e]), ((row + e) * W + x) * 4); }, many = [0, 0], over = [0, 0];
  [s.now, s.old].forEach((k, j) => { let x = 0; for (const [name, wide] of k?.list || []) for (let q = Math.max(1, Math.round(wide * 4)); q > 0 && x < 4090; q--) put(j * 2, x++, PAINT[name]); many[j] = x; over[j] = k?.over ? 1 : 0; put(j * 2, 4094, BARE[0]); put(j * 2, 4095, BARE[1]); });
  LAST.t = texture(gl.RGBA8, W, 4, gl.RGBA, gl.UNSIGNED_BYTE, px, true, LAST.ctx === gl ? LAST.t : null); LAST.ctx = gl; return Object.assign(LAST, { a: s.now, b: s.old, n: s.now?.list.length, many, over });
}
const lum = (c) => c[0] * 0.4 + c[1] * 0.5 + c[2] * 0.1;
// the head of a python that is painted all over: the lighter one of the first two colours as its ground, the darker one as its stripes. band() leaves the head alone
function mask(k) { const two = (k?.over ? k.list : []).slice(0, 2).map(([n]) => PAINT[n].map(hex)); if (!two.length) return [hex('#b39a93'), hex('#dccbc2'), hex('#8f7571')]; if (two.length < 2 || two[0][0].join() === two[1][0].join()) { const [a, b] = two[0]; return lum(a) < 60 ? [mix(a, b, 0.7), mix(b, [255, 255, 255], 0.2), a.map((v) => v * 0.6)] : [a, b, a.map((v, i) => v * [0.55, 0.45, 0.5][i])]; } const [a, b] = lum(two[0][0]) > lum(two[1][0]) ? two : [two[1], two[0]]; return [a[0], a[1], b[0]]; }

const LIGHT = [-0.5, -0.62, 0.61], SAND = NORM([236, 112, 64]);
function ready(me) { const S = studio(), { gl } = S; if (!me.buffer || me.ctx !== gl) { me.ctx = gl; me.buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, me.buffer); gl.bufferData(gl.ARRAY_BUFFER, me.data, gl.STATIC_DRAW); } if (!S.form) { const f = form(); S.form = texture(gl.RGBA16F, f.w, f.h, gl.RGBA, gl.FLOAT, f.data, false); } return S; }
// view: { x, y, w, h, dpr }, the part of the page that this canvas shows
export function shadow(g, me, view, { strength = 1, sun = [16, 20] } = {}) {
  const S = ready(me), { gl } = S, w = Math.round(view.w * view.dpr), h = Math.round(view.h * view.dpr), n = me.P.length * 2, k = me.size; begin(w, h); gl.blendEquation(gl.MAX);
  set(S.shade, { at: [view.x, view.y], size: [view.w, view.h], off: sun.map((v) => v * k), wide: 1.5, soft: 0.42, dark: 0.62 * strength, tint: NORM([76, 14, 46]), from: me.from - me.nape }); ribbon(me.buffer, 0, n);
  set(S.shade, { off: sun.map((v) => v * 0.36 * k), wide: 1.2, soft: 0.14, dark: 0.56 * strength, tint: NORM([60, 10, 38]), from: me.from - me.nape + 70 }); ribbon(me.buffer, 0, n); gl.blendEquation(gl.FUNC_ADD); copy(g, w, h);
}
export function body(g, me, view) {
  const S = ready(me), { gl } = S, w = Math.round(view.w * view.dpr), h = Math.round(view.h * view.dpr), s = me.skin, t = skins(s), k = me.size, { head } = me; begin(w, h);
  const all = { tab: S.tab, skin: t.t, many: t.many, over: t.over, front: s.front, unit: UNIT, L: LIGHT, sand: me.glow ? NORM(me.glow) : SAND, air: me.air || [1, 1, 1], at: [view.x, view.y], dpr: view.dpr, big: k };
  set(S.body, { ...all, size: [view.w, view.h], off: [0, 0], wide: 1.03, shine: s.shine }); ribbon(me.buffer, 0, me.P.length * 2);
  if (!head.none) { const on = smooth(-110, 20, s.front), a = mask(s.face || (s.now?.list.length && !s.now.over && s.old?.over ? s.old : s.now)), b = mask(s.face || s.old), [base, pale, dark] = a.map((c, i) => NORM(mix(b[i], c, on))); set(S.face, { ...all, high: h, spot: [head.x, head.y], turn: [Math.cos(me.turn), Math.sin(me.turn)], mirror: me.m, form: S.form, base, pale, dark, shine: s.shine * Math.exp(-(((s.front + 50) / 60) ** 2)) }); full(); }
  g.clearRect(0, 0, w, h); copy(g, w, h); if (!head.none) features(g, me, view);
}
const pose = (g, me, view) => { const d = view.dpr, k = me.size * d, c = Math.cos(me.turn), s = Math.sin(me.turn); g.setTransform(me.m * c * k, s * k, -me.m * s * k, c * k, (me.head.x - view.x) * d, (me.head.y - view.y) * d); };
// eye, mouth, nostril and the small pits that feel warmth
function features(g, me, view) {
  if (Math.abs(me.head.x + me.m * 125 * me.size - view.x - view.w / 2) > view.w / 2 + 170 * me.size || Math.abs(me.head.y - view.y - view.h / 2) > view.h / 2 + 90 * me.size) return;
  g.save(); pose(g, me, view); g.lineCap = g.lineJoin = 'round'; const line = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); }, dot = (c, x, y, a, b, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
  line('rgba(40,10,28,.92)', 3, () => { g.moveTo(2, 12); g.bezierCurveTo(40, 20, 96, 18, 140, 29); g.quadraticCurveTo(176, 37, 198, 22); }); line('rgba(255,226,150,.5)', 1.6, () => { g.moveTo(5, 15.5); g.bezierCurveTo(40, 23.5, 96, 21.5, 139, 32.5); });
  for (const [a, b] of [[15, 3], [29, 6], [43, 7.5], [57, 8.5]]) dot('rgba(44,12,26,.88)', a, b, 3, 4.6, 0.25); for (const [a, b] of [[112, 36], [126, 39], [140, 42], [154, 43]]) dot('rgba(44,12,26,.88)', a, b, 2.6, 3.6, 0.2); dot('rgba(44,12,26,.88)', 17, -17, 4.6, 3.2, -0.5);
  dot('#150f18', 88, -27, 16, 14.5, -0.08); const e = g.createRadialGradient(84, -31, 2, 88, -27, 13); e.addColorStop(0, '#fff0a8'); e.addColorStop(0.55, '#f0a21e'); e.addColorStop(1, '#a34f10'); g.fillStyle = e; g.beginPath(); g.arc(88, -27, 12, 0, 7); g.fill(); dot('#120b14', 88, -27, 2.9, 10.6); dot('rgba(255,255,255,.95)', 83, -32, 3.4, 2.6, -0.4); line('rgba(255,214,120,.75)', 2.2, () => g.arc(88, -26, 17, -2.7, -0.5)); g.restore();
}
// the tongue lies behind the head. out: 0 to 1
export function tongue(g, me, view, out = 1) { if (me.head.none || out <= 0) return; g.save(); pose(g, me, view); g.strokeStyle = '#4a1238'; g.lineCap = 'round'; const q = out; g.lineWidth = 4; g.beginPath(); g.moveTo(8, 14); g.quadraticCurveTo(-20 * q + 6 * (1 - q), 10, -40 * q, 19); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-39 * q, 19); g.quadraticCurveTo(-54 * q, 18, -66 * q, 5); g.moveTo(-39 * q, 19); g.quadraticCurveTo(-52 * q, 24, -64 * q, 35); g.stroke(); g.restore(); }
export function ground(g, view, { mid, horizon = 396, sand = ['#8f3249', '#df6038', '#ffb168', '#ffe0a4'], haze = '#f8d3a0' }) { const S = studio(), w = Math.round(view.w * view.dpr), h = Math.round(view.h * view.dpr), c = sand.map((x) => NORM(hex(x))); begin(w, h); set(S.ground, { tab: S.tab, at: [view.x, view.y], dpr: view.dpr, high: h, mid, horizon, S0: c[0], S1: c[1], S2: c[2], S3: c[3], haze: NORM(hex(haze)) }); full(); copy(g, w, h); }
// the visitor's own python: the colours they gave it last, on every page of the course
const KEY = 'playxplore-python-skin';
export const mine = { get() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.list?.length && s.list.every(([n, w]) => PAINT[n] && w > 0)) return s; } catch { /* private window */ } return skin(['gold', 'black'], true); }, set(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window */ } } };
export { studio, UNIT, NAPE };
