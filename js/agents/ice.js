// The paint box of "How AI agents work": noise, colours, and everything that stands on the ice. All drawings are our own, on canvas.
export const random = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const blend = (a, b, t, o) => css(mix(hex(a), hex(b), clamp(t)), o);
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function noise(seed) {
  const r = random(seed), p = new Uint8Array(512), v = new Float32Array(256);
  for (let i = 0; i < 256; i++) { p[i] = i; v[i] = r(); }
  for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  return (x, y = 0) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, a = fx * fx * fx * (fx * (fx * 6 - 15) + 10), b = fy * fy * fy * (fy * (fy * 6 - 15) + 10), q = (i, j) => v[p[(i & 255) + p[j & 255]]]; return (q(X, Y) * (1 - a) + q(X + 1, Y) * a) * (1 - b) + (q(X, Y + 1) * (1 - a) + q(X + 1, Y + 1) * a) * b; };
}
export const layers = (n, x, y, o = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * n(x, y); t += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= 0.5; } return s / t; };
export const fade = (g, y0, y1, ...stops) => { const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([a, c]) => q.addColorStop(a, c)); return q; };
export const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
export const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
export const glow = (g, x, y, r, a, c = '255,190,96') => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.35, `rgba(${c},${a * 0.36})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };

/* ---------- snow: a real height map, lit from the upper right. The wind has combed it from left to right ---------- */
const N = noise(31), M = noise(64);
// size(y): how big the waves are there (far away: small). tone(y): the four colours from deep shadow to full light at this height. Drawn at half size, that's soft enough
export function snow(g, { x = 0, y0, w, h, size, tone, lift = null, calm = () => 1 }) {
  const D = 2, cw = Math.ceil(w / D), ch = Math.ceil(h / D), c = document.createElement('canvas'), q = (c.width = cw, c.height = ch, c.getContext('2d')), d = q.createImageData(cw, ch), p = d.data;
  const high = (X, Y, s) => { const u = (X * 0.985 + Y * 0.17) / s, v = (Y * 0.985 - X * 0.03) / s, b = (N(u / 420 + 3, v / 200) - 0.5) * 60, a = N((u + b) / 190, (v + b * 0.6) / 34 + 9) * 0.72 + N((u - b) / 83 + 40, (v + b) / 19 + 70) * 0.28, e = M((u + b * 2) / 74, (v + b) / 11 + 4), f = M(u / 21, v / 4.4 + 30); return (a * 15 + (1 - Math.abs(2 * e - 1)) ** 2 * 3.6 * smooth(0.3, 0.75, a) + f * 0.55) * s; };
  for (let j = 0; j < ch; j++) {
    const Y = y0 + j * D, s = size(Y), t = tone(Y), soft = calm(Y);
    for (let i = 0; i < cw; i++) {
      const X = x + i * D, a = high(X, Y, s), dx = high(X + 2 * s, Y, s) - a, dy = high(X, Y + 1.4 * s, s) - a, l = clamp(0.62 + (-dx * 0.16 + dy * 0.3) / s * 0.62 * soft + (lift ? lift(X, Y) : 0)), z = l * 3, k = Math.min(2, z | 0), m = z - k, o = (j * cw + i) * 4;
      p[o] = t[k][0] + (t[k + 1][0] - t[k][0]) * m; p[o + 1] = t[k][1] + (t[k + 1][1] - t[k][1]) * m; p[o + 2] = t[k][2] + (t[k + 1][2] - t[k][2]) * m; p[o + 3] = 255;
    }
  }
  q.putImageData(d, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, cw, ch, x, y0, cw * D, ch * D);
}

/* ---------- the sky ---------- */
// the sun with its ring: tiny crystals of ice in the air bend the light by 22 degrees, so there's a circle and two more suns beside it
export function halo(g, x, y, r, a = 1) {
  g.save(); const ring = (at, w, c) => { const q = g.createRadialGradient(x, y, at - w, x, y, at + w * 2); q.addColorStop(0, 'rgba(255,214,176,0)'); c.forEach(([s, v]) => q.addColorStop(s, v)); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, at + w * 2, 0, 7); g.arc(x, y, Math.max(1, at - w), 0, 7, true); g.fill(); };
  glow(g, x, y, r * 2.4, 0.42 * a, '255,247,226'); ring(r, r * 0.05, [[0.26, `rgba(255,205,160,${0.5 * a})`], [0.4, `rgba(255,246,222,${0.72 * a})`], [0.62, `rgba(255,255,255,${0.3 * a})`]]); ring(r * 2.08, r * 0.05, [[0.3, `rgba(255,222,190,${0.13 * a})`], [0.45, `rgba(255,250,236,${0.2 * a})`], [0.7, `rgba(255,255,255,${0.08 * a})`]]);
  for (const m of [-1, 1]) { const X = x + m * r * 1.03; g.save(); g.translate(X, y); g.scale(1, 1.7); glow(g, 0, 0, r * 0.2, 0.9 * a, '255,240,206'); g.restore(); const q = g.createLinearGradient(X, y, X + m * r * 0.8, y); q.addColorStop(0, `rgba(255,250,236,${0.5 * a})`); q.addColorStop(1, 'rgba(255,250,236,0)'); g.fillStyle = q; g.fillRect(Math.min(X, X + m * r * 0.8), y - 1.5, r * 0.8, 3); }
  glow(g, x, y, r * 0.5, 0.95 * a, '255,250,232'); g.fillStyle = '#fffef8'; g.beginPath(); g.arc(x, y, r * 0.085, 0, 7); g.fill(); g.restore();
}
// northern lights: curtains of thin vertical rays. curtains: [height of the lower edge, how tall, strength, seed]. flip: mirrored in water
export function aurora(g, { W, y, h, seed = 3, power = 1, flip = false }) {
  g.save(); g.globalCompositeOperation = 'lighter'; const n = noise(seed);
  for (const [at, tall, a, s, c0, c1] of [[0.52, 0.66, 0.16, 3, '40,190,170', '90,70,190'], [0.78, 0.78, 0.34, 11, '70,245,165', '110,80,210'], [0.96, 0.52, 0.2, 27, '120,255,190', '50,170,190']]) for (let x = -4; x < W + 4; x += 2) {
    const u = x / W * 3.2 + s, low = y + h * (at + 0.34 * (layers(n, u, s, 3) - 0.5) + 0.05 * Math.sin(u * 5)), ray = 0.35 + 0.65 * n(x / 9 + s * 40, 5), band = smooth(0.28, 0.62, n(u * 1.7, s + 9)), top = low - h * tall * (0.55 + 0.6 * n(x / 40 + s * 9, 8)), v = a * power * ray * band; if (v < 0.01) continue;
    const Y = (q) => (flip ? 2 * y + h - q : q), q = g.createLinearGradient(0, Y(low), 0, Y(top)); q.addColorStop(0, `rgba(${c0},0)`); q.addColorStop(0.05, `rgba(${c0},${v})`); q.addColorStop(0.32, `rgba(${c0},${v * 0.5})`); q.addColorStop(0.7, `rgba(${c1},${v * 0.24})`); q.addColorStop(1, `rgba(${c1},0)`); g.fillStyle = q; g.fillRect(x, Math.min(Y(low), Y(top)), 2.6, Math.abs(low - top));
  }
  g.restore();
}
export function stars(g, W, y0, y1, many, seed = 8) { const R = random(seed); for (let i = 0; i < many; i++) { const s = R() ** 5; g.fillStyle = `rgba(226,240,255,${0.25 + 0.6 * R()})`; g.beginPath(); g.arc(R() * W, y0 + R() * (y1 - y0), 0.5 + s * 1.3, 0, 7); g.fill(); } }

/* ---------- what people have brought along. x: the middle, y: the ground, k: the size ---------- */
const box = (g, x, y, k) => ({ B: (a, b, w, d, c) => { g.fillStyle = c; g.fillRect(x + a * k, y - (b + d) * k, w * k, d * k); }, T: (pts, c) => { g.fillStyle = c; poly(g, pts.map(([a, b]) => [x + a * k, y - b * k])); }, O: (a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x + a * k, y - b * k, r * k, 0, 7); g.fill(); }, S: (pts, c, w) => line(g, pts.map(([a, b]) => [x + a * k, y - b * k]), c, w * k) });
const outlines = new Map();
export function cast(g, x, y, w, h, draw, { a = 0.34, lean = 1.05, long = 0.5, key = '', color = '#2f5f9c' } = {}) {
  const id = key && key + color; let c = outlines.get(id); if (!id || !c) { c = document.createElement('canvas'); c.width = Math.ceil(w * 1.5); c.height = Math.ceil(h * 1.5); const q = c.getContext('2d'); q.scale(1.5, 1.5); flat = true; draw(q, w / 2, h - 2); flat = false; q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, w, h); if (id) outlines.set(id, c); }
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.transform(1, 0, lean, -long, 0, 0); g.drawImage(c, -w / 2, 2 - h, w, h); g.restore();
}
let flat = false;      // while an outline is made, the things leave out their soft shadow
const shade = (g, x, y, rx, ry, a = 0.3) => { if (flat) return; g.fillStyle = `rgba(38,74,124,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
// the vehicle that the agent steers: two cabins on tracks. It looks to the right. arm: how far its arm is up, lit: its lamps are on
export function rover(g, x, y, k = 1, { lit = false } = {}) {
  const { B, T, O, S } = box(g, x, y, k); shade(g, x - 10 * k, y + 1 * k, 88 * k, 5.5 * k, 0.34); g.lineCap = 'round'; g.lineJoin = 'round';
  const tracks = (a, w) => { g.fillStyle = '#182234'; g.beginPath(); g.roundRect(x + a * k, y - 15 * k, w * k, 15 * k, 7 * k); g.fill(); g.fillStyle = '#3a475e'; g.beginPath(); g.roundRect(x + (a + 2.4) * k, y - 12.6 * k, (w - 4.8) * k, 10.2 * k, 5 * k); g.fill(); for (let q = a + 7.5; q < a + w - 4; q += 9.6) { O(q, 7.4, 4, '#182234'); O(q, 7.4, 1.7, '#8d9ab0'); } g.fillStyle = '#0f1726'; for (let q = a + 3; q < a + w - 2; q += 4) g.fillRect(x + q * k, y - 0.9 * k, 1.6 * k, 1.9 * k); };
  tracks(-78, 66); tracks(4, 66); S([[-14, 20], [6, 20]], '#27344a', 5); S([[-14, 26], [6, 24]], '#5b6b84', 1.6);
  // the wagon with the workshop
  T([[-80, 15], [-80, 44], [-76, 48], [-16, 48], [-12, 44], [-12, 15]], '#e2562b'); T([[-80, 15], [-80, 24], [-12, 24], [-12, 15]], '#b43c1f'); B(-80, 24, 68, 1.6, '#f7e9d3'); B(-76, 47, 60, 2.2, '#f58a53'); for (const a of [-72, -56, -40]) { B(a, 30, 12, 10, '#13203a'); B(a, 35.4, 12, 4.6, lit ? '#ffd98a' : '#4b6c95'); } B(-25, 17, 10, 26, '#c5481f'); B(-24, 30, 8, 9, '#13203a'); B(-24, 34, 8, 5, lit ? '#ffd98a' : '#4b6c95');
  B(-74, 49, 40, 4, '#27344a'); B(-72, 53, 14, 5, '#e8dcc6'); B(-57, 53, 10, 4, '#7d8ba3'); B(-46, 53, 9, 6, '#3f7ea8');
  // the cabin
  T([[4, 15], [4, 46], [8, 50], [46, 50], [60, 34], [72, 31], [74, 26], [74, 15]], '#ee6433'); T([[4, 15], [4, 24], [74, 24], [74, 15]], '#b43c1f'); B(4, 24, 70, 1.6, '#f7e9d3'); T([[8, 50], [46, 50], [44, 52], [10, 52]], '#fba06b'); T([[45, 46], [57, 34], [45, 34]], '#13203a'); T([[45, 46], [57, 34], [51, 34], [45, 40]], lit ? '#ffe2a0' : '#6f93b8'); B(28, 34, 14, 12, '#13203a'); B(28, 40, 14, 6, lit ? '#ffe2a0' : '#6f93b8'); B(11, 34, 13, 12, '#13203a'); B(11, 40, 13, 6, lit ? '#ffd98a' : '#4b6c95'); S([[26, 17], [26, 47]], '#b43c1f', 1.1);
  O(71, 28.4, 2.8, '#fff5d8'); B(66, 15, 10, 4, '#27344a');
  // a mast with a camera and an antenna: the eyes and ears of the agent
  B(16, 52, 3, 15, '#27344a'); B(11, 66, 14, 8, '#f7e9d3'); B(22, 67.4, 4, 5.4, '#13203a'); O(24.2, 70, 1.7, '#8fd0ff'); S([[38, 52], [36, 80]], '#27344a', 1.1); O(36, 80.5, 1.6, '#ff5a36');
  if (lit) { g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createLinearGradient(x + 72 * k, 0, x + 210 * k, 0); q.addColorStop(0, 'rgba(255,226,160,.5)'); q.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = q; poly(g, [[x + 72 * k, y - 30 * k], [x + 210 * k, y - 46 * k], [x + 210 * k, y + 14 * k], [x + 72 * k, y - 26 * k]]); glow(g, x + 71 * k, y - 28 * k, 26 * k, 0.8); g.restore(); }
}
// the base: cabins on legs with skis, so that the snow can blow through below them. Returns its windows
export function base(g, x, y, k, lit = false) {
  const { B, T, O, S } = box(g, x, y, k), panes = []; g.lineCap = 'round'; shade(g, x - 14 * k, y + 2 * k, 236 * k, 9 * k, 0.26);
  const cabin = (a, w, d, up, c0, c1, c2) => {
    for (const q of [a + 9, a + w - 9]) { S([[q, up + 4], [q, 3]], '#3b4a63', 3.4); S([[q - 9, 2], [q + 9, 2]], '#27344a', 3.4); }
    T([[a, up + 10], [a, up + d - 10], [a + 12, up + d], [a + w - 12, up + d], [a + w, up + d - 10], [a + w, up + 10], [a + w - 12, up], [a + 12, up]], c0); T([[a, up + 10], [a + w, up + 10], [a + w - 12, up], [a + 12, up]], c1); T([[a, up + d - 10], [a + 12, up + d], [a + w - 12, up + d], [a + w, up + d - 10]], c2); S([[a + 12, up + d], [a + w - 12, up + d]], '#fff', 2.6);
  }, pane = (a, b, w, d) => { B(a - 1.4, b - 1.4, w + 2.8, d + 2.8, '#1b2a44'); B(a, b, w, d, lit ? '#ffdc93' : '#8fb4d2'); if (!lit) T([[a, b + d], [a + w * 0.6, b + d], [a, b + d * 0.2]], '#d5e8f4'); panes.push([x + (a + w / 2) * k, y - (b + d / 2) * k, Math.max(w, d) * k]); };
  for (const a of [-126, -44, 82]) B(a - 8, 30, 20, 20, '#27344a'); 
  for (const [a, w] of [[-206, 78], [-120, 74], [92, 78], [178, 40]]) { cabin(a, w, 46, 18, '#2f66a3', '#224b7c', '#4d86c2'); for (let q = a + 13; q < a + w - 16; q += 19) pane(q, 34, 11, 13); }
  cabin(-38, 122, 74, 18, '#dd4a2c', '#a83320', '#f27950'); T([[-18, 38], [-18, 74], [64, 74], [64, 38]], '#8f2a1b'); for (let i = 0; i < 4; i++) pane(-14 + i * 20, 42, 15, 28);
  S([[212, 64], [212, 118]], '#27344a', 1.6); T([[212, 118], [234, 112], [212, 106]], '#ff6a3d'); S([[-170, 64], [-170, 104]], '#27344a', 1.4); O(-170, 105, 2.4, '#ff5a36'); g.fillStyle = '#eef4f8'; g.beginPath(); g.arc(x - 92 * k, y - 66 * k, 11 * k, Math.PI, 0); g.fill(); S([[52, 92], [52, 122]], '#27344a', 1.6); S([[42, 112], [62, 112]], '#27344a', 1.4); S([[45, 105], [59, 105]], '#27344a', 1.4); return panes;
}
// a station far out: one cabin, a mast and a dish. on: it's sending
export function outpost(g, x, y, k, { lit = false, on = false } = {}) {
  const { B, T, O, S } = box(g, x, y, k), panes = []; g.lineCap = 'round'; shade(g, x, y + 1 * k, 92 * k, 5 * k, 0.28); const mast = [70, 0];
  S([[mast[0] - 9, 0], [mast[0], 128]], '#33425a', 2.4); S([[mast[0] + 9, 0], [mast[0], 128]], '#33425a', 2.4); for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9, w = (t) => 9 * (1 - t); S([[mast[0] - w(a), 128 * a], [mast[0] + w(b), 128 * b]], '#33425a', 1.1); S([[mast[0] + w(a), 128 * a], [mast[0] - w(b), 128 * b]], '#33425a', 1.1); } S([[mast[0], 128], [mast[0], 140]], '#33425a', 1.6); O(mast[0], 141, 2.6, on ? '#6dffb0' : '#ff5a36'); S([[mast[0], 120], [112, 0]], '#33425a88', 0.8); S([[mast[0], 120], [34, 0]], '#33425a88', 0.8);
  for (const q of [-50, 14]) { S([[q, 20], [q, 3]], '#3b4a63', 3.4); S([[q - 9, 2], [q + 9, 2]], '#27344a', 3.4); }
  T([[-64, 18], [-64, 58], [28, 58], [28, 18]], '#e2562b'); T([[-64, 18], [-64, 28], [28, 28], [28, 18]], '#b43c1f'); T([[-68, 58], [-60, 66], [24, 66], [32, 58]], '#f4f8fb'); B(-64, 40, 92, 2, '#f7e9d3'); B(8, 20, 14, 30, '#8f2a1b'); B(10, 22, 10, 26, '#a83320');
  for (const a of [-54, -32, -10]) { B(a - 1.4, 30.6, 14.8, 16.8, '#1b2a44'); B(a, 32, 12, 14, lit ? '#ffdc93' : '#8fb4d2'); if (!lit) T([[a, 46], [a + 7, 46], [a, 36]], '#d5e8f4'); panes.push([x + (a + 6) * k, y - 39 * k, 14 * k]); }
  S([[-46, 66], [-46, 78]], '#33425a', 2.4); g.save(); g.translate(x - 46 * k, y - 84 * k); g.rotate(-0.7); g.fillStyle = '#eef4f8'; g.beginPath(); g.ellipse(0, 0, 17 * k, 6 * k, 0, 0, 7); g.fill(); g.fillStyle = '#b8cbdc'; g.beginPath(); g.ellipse(0, -1.4 * k, 14 * k, 4 * k, 0, 0, 7); g.fill(); g.restore(); S([[-46, 84], [-38, 94]], '#33425a', 1.4); return panes;
}
// a pyramid tent, as polar expeditions have used it for a hundred years
export function tent(g, x, y, k, lit = false) {
  const { T, S } = box(g, x, y, k); shade(g, x - 16 * k, y + 1 * k, 44 * k, 5 * k, 0.32); S([[0, 58], [-46, 0]], '#7d8ba366', 0.8); S([[0, 58], [48, 1]], '#7d8ba366', 0.8);
  if (lit) glow(g, x, y - 22 * k, 70 * k, 0.4); T([[-30, 0], [-1, 60], [10, 0]], lit ? '#ffb45e' : '#f0713a'); T([[10, 0], [-1, 60], [30, 2]], lit ? '#f08a3e' : '#c14a22'); T([[-14, 0], [-6, 27], [0, 0]], lit ? '#ffe0a0' : '#7d2c17'); S([[-1, 60], [-1, 66]], '#33425a', 1.4); T([[-34, 0], [-28, 6], [10, 4], [34, 5], [36, 0]], lit ? '#8fb3d6' : '#f3f8fb');
}
// a flag on a bamboo pole: this is how routes are marked
export function flag(g, x, y, k, c = '#f2602f') { const { S, T } = box(g, x, y, k); shade(g, x - 7 * k, y + 1 * k, 12 * k, 2.4 * k, 0.3); S([[0, 0], [0, 66]], '#8a6a3f', 2.4); S([[0.7, 0], [0.7, 66]], '#d9b878', 0.8); T([[1, 66], [30, 60], [22, 53], [30, 45], [1, 42]], c); T([[1, 66], [8, 64.6], [8, 43], [1, 42]], '#00000022'); }
export function penguin(g, x, y, h, way = 1) { const { B, T, O } = box(g, x, y, h / 30); shade(g, x - 3 * way, y, h * 0.3, h * 0.05, 0.3); const e = (a, b, rx, ry, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + a * way * h / 30, y - b * h / 30, rx * h / 30, ry * h / 30, r * way, 0, 7); g.fill(); }; e(0, 13, 6.4, 12.5, '#1b2638', 0.05); e(2, 12, 4.4, 10.4, '#f7fafc', 0.05); e(1.2, 25.6, 3.9, 4.2, '#1b2638'); e(0.6, 21.4, 2.6, 1.6, '#f5b942'); e(5.2, 26, 2.6, 0.8, '#1b2638', -0.1); e(-3, 14, 2, 8, '#26344b', 0.14); }

// a weather mast: a wind cup, a small sun panel, a box for the records
export function mast(g, x, y, k) { const { B, S, O, T } = box(g, x, y, k); shade(g, x, y + 1 * k, 24 * k, 3 * k, 0.3); S([[0, 96], [-22, 0]], '#7d8ba377', 0.8); S([[0, 96], [24, 1]], '#7d8ba377', 0.8); S([[0, 0], [0, 100]], '#33425a', 2.6); S([[-13, 100], [13, 100]], '#33425a', 1.8); O(-14, 100, 4, '#27344a'); O(14, 100, 4, '#27344a'); O(0, 104, 2.4, '#27344a'); T([[2, 78], [22, 70], [22, 56], [2, 64]], '#2f66a3'); T([[2, 78], [22, 70], [22, 63], [2, 71]], '#5d8fc4'); B(-14, 22, 17, 22, '#f7e9d3'); B(-14, 22, 17, 4, '#d8c8ac'); B(-10, 34, 9, 6, '#27344a'); }
// a sledge with boxes. load: how many
export function sledge(g, x, y, k, load = 4) { const { B, S, T } = box(g, x, y, k); shade(g, x - 2 * k, y + 1 * k, 50 * k, 4 * k, 0.32); g.lineCap = 'round'; S([[-44, 1.6], [38, 1.6], [47, 8], [50, 15]], '#5a3d22', 3); S([[-40, 11], [46, 11]], '#8a6a3f', 3.4); for (const q of [-36, -12, 12, 34]) S([[q, 2], [q, 11]], '#5a3d22', 2.4); const all = [[-40, 13, 24, 17, '#2f66a3'], [-14, 13, 26, 14, '#e2562b'], [14, 13, 20, 20, '#e8dcc6'], [-34, 30, 20, 12, '#d9a441'], [-11, 27, 18, 13, '#3f7ea8'], [15, 33, 15, 10, '#b43c1f']]; for (const [a, b, w, d, c] of all.slice(0, load)) { B(a, b, w, d, c); B(a, b, w, 3, '#0000002a'); B(a, b + d - 2, w, 2, '#ffffff44'); B(a + w / 2 - 1.2, b, 2.4, d, '#00000022'); } }
export function drums(g, x, y, k, n = 3) { const { B } = box(g, x, y, k); shade(g, x - 4 * k, y + 1 * k, (12 + n * 9) * k, 4 * k, 0.32); for (let i = 0; i < n; i++) { const a = (i - n / 2) * 19, c = ['#d9a441', '#2f66a3', '#d9a441', '#b43c1f'][i % 4]; B(a, 0, 17, 26, c); B(a + 12, 0, 5, 26, '#0000002a'); B(a, 8, 17, 1.6, '#00000040'); B(a, 17, 17, 1.6, '#00000040'); B(a, 25, 17, 2.4, '#ffffff66'); } }
// signs to several places on one post
export function signpost(g, x, y, k, n = 4) { const { B, T, S } = box(g, x, y, k); shade(g, x, y + 1 * k, 16 * k, 3 * k, 0.3); S([[0, 0], [0, 92]], '#5a3d22', 4.4); S([[1.2, 0], [1.2, 92]], '#8a6a3f', 1.6); for (const [b, way, w, c] of [[74, 1, 44, '#e2562b'], [58, -1, 38, '#2f66a3'], [42, 1, 34, '#d9a441'], [27, -1, 42, '#f7e9d3']].slice(0, n)) { T([[-4 * way, b], [w * way, b], [(w + 9) * way, b + 6.5], [w * way, b + 13], [-4 * way, b + 13]], c); T([[-4 * way, b], [w * way, b], [(w + 1.5) * way, b + 2], [-4 * way, b + 2]], '#0000002a'); T([[6 * way, b + 5.6], [(w - 6) * way, b + 5.6], [(w - 6) * way, b + 7.6], [6 * way, b + 7.6]], '#00000055'); } }
// a wall of snow blocks, as shelter from the wind
export function wall(g, x, y, k, n = 7) { const { B } = box(g, x, y, k); shade(g, x - 8 * k, y + 1 * k, n * 11 * k, 4 * k, 0.3); for (let r = 0; r < 3; r++) for (let i = 0; i < n - r; i++) { const a = (i - (n - r) / 2) * 20 + 0.5, b = r * 12; B(a, b, 19, 11.4, '#dbe9f4'); B(a, b + 8.6, 19, 2.8, '#ffffff'); B(a, b, 3, 11.4, '#b4cfe6'); B(a, b, 19, 2, '#c4daec'); } }

/* ---------- the way: two pressed tracks in the snow. pts: [x, y, size] ---------- */
export function tread(g, pts, { dark = () => 0, y0 = -1e9, y1 = 1e9 } = {}) {
  let far = 0; g.lineCap = 'butt';
  for (let i = 2; i < pts.length - 2; i++) {
    const [x, y, k] = pts[i], [ax, ay] = pts[i - 2], [bx, by] = pts[i + 2], dx = bx - ax, dy = (by - ay) / 0.6, l = Math.hypot(dx, dy) || 1; far += Math.hypot(x - pts[i - 1][0], (y - pts[i - 1][1]) / 0.6); const gap = 6.4 * k; if (far < gap) continue; far %= gap; if (y < y0 - 20 || y > y1 + 20) continue;
    const nx = -dy / l, ny = dx / l * 0.6, d = dark(y); for (const s of [-1, 1]) { const a = 11 * k * s, w = 6.6 * k; for (const [o, c, t] of [[1.7, `rgba(255,255,255,${0.8 - d * 0.66})`, 2.2], [0, blend('#6f97c4', '#0c1a3a', d, 0.72), 2.7]]) line(g, [[x + nx * (a - w), y + ny * (a - w) + o * k], [x + nx * (a + w), y + ny * (a + w) + o * k]], c, t * k); }
  }
}
// a crack in the ice, from x0 to x1. mid(x): where it runs, wide(x): how wide it is
export function crack(g, { x0, x1, mid, wide, night = 0, seed = 5 }) {
  const n = noise(seed), up = [], low = []; for (let x = x0; x <= x1; x += 3) { const m = mid(x), w = wide(x); up.push([x, m - w * 0.5 + 5 * (n(x / 16, 2) - 0.5)]); low.push([x, m + w * 0.5 + 7 * (n(x / 22, 7) - 0.5)]); }
  g.save(); g.beginPath(); up.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); [...low].reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.clip(); const ys = [...up, ...low].map((p) => p[1]), a = Math.min(...ys), b = Math.max(...ys); g.fillStyle = blend('#0b3266', '#050d22', night); g.fillRect(x0, a, x1 - x0, b - a);
  for (let i = 0; i < up.length; i++) { const [x, y] = up[i], w = low[i][1] - y, h = w * (0.55 + 0.35 * n(x / 9, 40)), q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, blend('#d9f1fb', '#5c86b8', night)); q.addColorStop(0.25, blend('#7fc6e6', '#2f5c94', night)); q.addColorStop(0.65, blend('#2f86bf', '#173869', night)); q.addColorStop(1, blend('#0b3266', '#050d22', night, 0)); g.fillStyle = q; g.fillRect(x, y, 3.6, h); if (n(x / 5, 80) > 0.6) { g.fillStyle = blend('#ffffff', '#7fa6cd', night, 0.35); g.fillRect(x, y, 1.6, h * 0.7); } }
  g.restore(); line(g, low, blend('#ffffff', '#86a8d0', night), 3); line(g, up, blend('#b6d3e8', '#3f6596', night), 1.6);
}
let dust = null;
export function grain(g, w, h, a = 7) {
  if (!dust) { dust = document.createElement('canvas'); dust.width = dust.height = 256; const d = dust.getContext('2d'), p = d.createImageData(256, 256), R = random(9); for (let i = 0; i < p.data.length; i += 4) { const v = R() > 0.5 ? 255 : 30; p.data[i] = p.data[i + 1] = p.data[i + 2] = v; p.data[i + 3] = R() * a; } d.putImageData(p, 0, 0); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(dust, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}
// the mountains are a finished picture (tools/make_ice.mjs draws it): 2560 x 540, the plain is at 430, the highest peaks at 1480 and 1660
let peaks = null;
export const mountains = () => (peaks ||= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'art/agents/peaks.webp'; }));
