// The paint box of "How APIs and MCP work": noise, colours, and everything that stands in the landscape. All drawings are our own, on canvas, in the style of an old railway poster.
export const random = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
export const blend = (a, b, t, o) => css(mix(hex(a), hex(b), clamp(t)), o);
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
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
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
export { poly };

/* ---------- the railway line ---------- */
// line: points [x, y, size]. Seen a little from above, so everything across the line is flatter than along it
const FLAT = 0.55;
const across = (line, i) => { const a = line[Math.max(0, i - 2)], b = line[Math.min(line.length - 1, i + 2)], dx = b[0] - a[0], dy = (b[1] - a[1]) / FLAT, l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l * FLAT]; };
export function track(g, line, y0 = -1e9, y1 = 1e9) {
  const near = (p) => p[1] > y0 - 60 && p[1] < y1 + 60, parts = []; let run = null;
  line.forEach((p, i) => { if (near(p)) (run ||= (parts.push([]), parts.at(-1))).push(i); else run = null; });
  for (const part of parts) {
    const sides = part.map((i) => across(line, i));
    const band = (w, c, off = 0, down = 0) => { const L = [], R = []; part.forEach((i, j) => { const [x, y, k] = line[i], [nx, ny] = sides[j]; L.push([x + nx * (off + w) * k, y + (ny * (off + w) + down) * k]); R.push([x + nx * (off - w) * k, y + (ny * (off - w) + down) * k]); }); g.fillStyle = c; poly(g, [...L, ...R.reverse()]); };
    band(43, '#1d3b32aa', 0, 8); band(38, '#a78c6c'); band(33, '#bfa27c');
    let last = -1e9; g.lineCap = 'butt';
    part.forEach((i, j) => { const [x, y, k, s] = line[i]; if (s - last < 15 * k) return; last = s; const [nx, ny] = sides[j]; g.strokeStyle = '#4b3a31'; g.lineWidth = 5.4 * k; g.beginPath(); g.moveTo(x - nx * 27 * k, y - ny * 27 * k); g.lineTo(x + nx * 27 * k, y + ny * 27 * k); g.stroke(); });
    for (const o of [-15, 15]) { band(2.6, '#2a2f36', o, -1); band(1.2, '#f4dcb4', o, -3); }
  }
}
// adds the length so far to every point, so that the sleepers have even gaps
export const measured = (pts) => { let s = 0; return pts.map((p, i) => { if (i) s += Math.hypot(p[0] - pts[i - 1][0], (p[1] - pts[i - 1][1]) / FLAT); return [p[0], p[1], p[2] ?? 1, s]; }); };

/* ---------- a stone bridge, seen from the side ---------- */
export function viaduct(g, { x0, x1, deck, foot, step = 84, k = 1, seed = 4 }) {
  const R = random(seed), half = step / 2, rad = half * 0.77, top = deck + 14 * k, cy = top + rad + 12 * k, hole = (x, dx = 0, dy = 0) => { g.moveTo(x + half - rad + dx, foot); g.lineTo(x + half - rad + dx, cy + dy); g.arc(x + half + dx, cy + dy, rad, Math.PI, 0); g.lineTo(x + half + rad + dx, foot); g.closePath(); };
  const stone = fade(g, top, foot, [0, '#e6bd8c'], [0.6, '#d7ab80'], [1, '#d2ab84']);
  for (let x = x0; x < x1; x += step) {
    const w = Math.min(step, x1 - x + 1); g.save(); g.beginPath(); g.rect(x, top, w, foot - top); g.clip();
    g.save(); g.beginPath(); hole(x); g.clip(); g.fillStyle = '#7d6666'; g.beginPath(); g.rect(x + half - rad, top, rad * 2, foot - top); hole(x, 11 * k, 3 * k); g.fill('evenodd'); g.restore();
    g.fillStyle = stone; g.beginPath(); g.rect(x, top, step, foot - top); hole(x); g.fill('evenodd');
    g.strokeStyle = '#a97d5f'; g.lineWidth = 1.4 * k; g.beginPath(); g.arc(x + half, cy, rad + 5 * k, Math.PI, 0); g.stroke();
    g.restore();
    g.fillStyle = '#a97d5f66'; for (let y = top + 8 * k; y < foot; y += 9 * k) for (let i = 0; i < 2; i++) { const s = x - (half - rad) + R() * 8 * k + i * 9 * k; if (R() > 0.35 && s > x0 && s < x1 - 8) g.fillRect(s, y, (6 + R() * 3) * k, 1.1 * k); }
    if (x > x0) { g.fillStyle = '#c99d72'; g.fillRect(x - (half - rad) - 2 * k, cy - 1, (half - rad) * 2 + 4 * k, 4 * k); }
  }
  const w = x1 - x0; g.fillStyle = '#f0cd9c'; g.fillRect(x0, deck + 4 * k, w, 6 * k); g.fillStyle = '#b98f6b'; g.fillRect(x0, deck + 10 * k, w, 5 * k);
}
export const wallOf = (g, x0, x1, deck, k = 1) => { g.fillStyle = '#e6bd8c'; g.fillRect(x0, deck - 3 * k, x1 - x0, 7 * k); g.fillStyle = '#a97d5f77'; for (let x = x0; x < x1; x += 14 * k) g.fillRect(x, deck - 3 * k, 1, 7 * k); };      // the low wall in front of the trains
// a steel bridge: the evening one
export function truss(g, { x0, x1, deck, foot, high = 74 }) {
  const n = Math.max(2, Math.round((x1 - x0) / 92)), s = (x1 - x0) / n; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 1; i < n; i += 2) { const x = x0 + i * s + (n % 2 ? 0 : s) * 0; g.fillStyle = '#8f7a70'; poly(g, [[x - 13, deck + 14], [x + 13, deck + 14], [x + 19, foot], [x - 19, foot]]); g.fillStyle = '#6c5a58'; poly(g, [[x + 5, deck + 14], [x + 13, deck + 14], [x + 19, foot], [x + 7, foot]]); g.fillStyle = '#a99184'; g.fillRect(x - 18, deck + 12, 36, 7); }
  const rods = (dy, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < n; i++) { const a = x0 + i * s, up = deck - high + dy; g.moveTo(a, deck + dy); g.lineTo(a + s / 2, up); g.lineTo(a + s, deck + dy); if (i < n - 1) { g.moveTo(a + s / 2, up); g.lineTo(a + s * 1.5, up); } } g.stroke(); };
  return { behind: () => rods(-12, '#5c2f2c', 5), front: () => { rods(10, '#8f3a30', 7); g.fillStyle = '#a5463a'; g.fillRect(x0, deck + 14, x1 - x0, 9); g.fillStyle = '#6d2a25'; g.fillRect(x0, deck + 23, x1 - x0, 4); g.fillStyle = '#e8a87c'; for (let i = 0; i <= n; i++) { g.beginPath(); g.arc(x0 + i * s, deck + 11, 3, 0, 7); g.fill(); } } };
}

/* ---------- trains, from the side. They look to the left, x is their front, y the top of the rails ---------- */
function carriage(g, x, y, l, c, R) {
  g.fillStyle = '#1c2430'; g.fillRect(x + 6, y - 5, l - 12, 4); for (const k of [14, 24, l - 24, l - 14]) { g.beginPath(); g.arc(x + k, y - 3.2, 3.4, 0, 7); g.fill(); }
  g.fillStyle = c; g.beginPath(); g.roundRect(x, y - 31, l, 26, [4, 4, 1, 1]); g.fill(); g.fillStyle = '#f3dcae'; g.fillRect(x, y - 25, l, 10);
  for (let k = 7; k < l - 10; k += 12) { g.fillStyle = '#3a3140'; g.fillRect(x + k, y - 24, 7.5, 8); if (R() > 0.4) { g.fillStyle = '#f4a83c'; g.fillRect(x + k + 1, y - 23, 5.5, 6); } }
  g.fillStyle = '#5b2c25'; g.beginPath(); g.roundRect(x - 1, y - 34, l + 2, 5, 3); g.fill(); g.fillStyle = '#ffffff30'; g.fillRect(x + 2, y - 33.4, l - 4, 1.3);
}
function engine(g, x, y, R) {
  g.fillStyle = '#17202c'; g.fillRect(x + 70, y - 24, 42, 19); g.fillStyle = '#0f151d'; g.beginPath(); g.moveTo(x + 72, y - 24); for (let k = 0; k <= 40; k += 5) g.lineTo(x + 72 + k, y - 25 - R() * 4); g.lineTo(x + 112, y - 24); g.fill();
  g.fillStyle = '#1f4d5c'; g.fillRect(x + 46, y - 35, 24, 30); g.fillStyle = '#17202c'; g.beginPath(); g.roundRect(x + 42, y - 39, 31, 5, 2); g.fill(); g.fillStyle = '#ffdf8e'; g.fillRect(x + 51, y - 31, 10, 9);
  g.fillStyle = '#1f4d5c'; g.beginPath(); g.roundRect(x + 4, y - 28, 44, 17, [7, 0, 0, 7]); g.fill(); g.fillStyle = '#2e6b79'; g.fillRect(x + 8, y - 26, 38, 3); g.fillStyle = '#c79a43'; for (const k of [14, 28, 40]) g.fillRect(x + k, y - 28, 1.8, 17); g.beginPath(); g.arc(x + 30, y - 29, 4, Math.PI, 0); g.fill();
  g.fillStyle = '#17202c'; g.fillRect(x + 9, y - 39, 7, 12); g.fillRect(x + 7, y - 41, 11, 3.5); g.fillRect(x + 2, y - 12, 66, 5); g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 5, y - 10); g.lineTo(x + 5, y); g.fill();
  for (const [k, r] of [[14, 3.6], [27, 6], [41, 6], [56, 6], [80, 3.8], [91, 3.8], [103, 3.8]]) { g.fillStyle = '#17202c'; g.beginPath(); g.arc(x + k, y - r + 0.4, r, 0, 7); g.fill(); g.fillStyle = '#b4483a'; g.beginPath(); g.arc(x + k, y - r + 0.4, r * 0.45, 0, 7); g.fill(); }
  g.strokeStyle = '#d9b878'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x + 27, y - 4); g.lineTo(x + 56, y - 4); g.stroke(); g.fillStyle = '#ffe9ad'; g.beginPath(); g.arc(x + 4, y - 22, 2.6, 0, 7); g.fill();
}
function truck(g, x, y, what = 'crates') {      // an open wagon with crates, or with a sign or papers on it
  g.fillStyle = '#1c2430'; g.fillRect(x + 4, y - 6, 44, 3.5); for (const k of [12, 40]) { g.beginPath(); g.arc(x + k, y - 3.4, 3.8, 0, 7); g.fill(); }
  if (what === 'sign') { g.fillStyle = '#1d1a14'; g.fillRect(x + 13, y - 28, 2, 14); g.fillRect(x + 37, y - 28, 2, 14); g.fillStyle = '#16130d'; g.fillRect(x + 6, y - 39, 40, 14); g.fillStyle = '#f5c431'; g.fillRect(x + 7.2, y - 37.8, 37.6, 11.6); g.fillStyle = '#16130d'; g.fillRect(x + 11, y - 35, 22, 2); g.fillRect(x + 11, y - 31, 14, 2); g.beginPath(); g.moveTo(x + 36, y - 35.5); g.lineTo(x + 41, y - 32); g.lineTo(x + 36, y - 28.5); g.fill(); }
  else if (what === 'papers') for (const [a, b, r] of [[8, 0, -0.08], [20, 2, 0.05], [32, 0, -0.03]]) { g.save(); g.translate(x + a + 6, y - 15); g.rotate(r); g.fillStyle = '#1d2b3f'; g.fillRect(-6.6, -20.6 + b, 13.2, 21); g.fillStyle = '#fffaf0'; g.fillRect(-5.8, -19.8 + b, 11.6, 20); g.fillStyle = '#1d2b3f'; for (const q of [4, 8, 12]) g.fillRect(-3.6, -19 + b + q, q === 12 ? 4 : 7.2, 1.3); g.restore(); }
  else { g.fillStyle = '#c98f4a'; g.fillRect(x + 9, y - 27, 15, 13); g.fillRect(x + 26, y - 24, 13, 10); g.strokeStyle = '#7b4e22'; g.lineWidth = 1.2; g.strokeRect(x + 9.6, y - 26.4, 13.8, 12); g.strokeRect(x + 26.6, y - 23.4, 11.8, 9); g.beginPath(); g.moveTo(x + 10, y - 26); g.lineTo(x + 23, y - 15); g.moveTo(x + 27, y - 23); g.lineTo(x + 38, y - 15); g.stroke(); }
  g.fillStyle = '#a5382a'; g.fillRect(x + 2, y - 17, 48, 11); g.fillStyle = '#7d281e'; for (let k = 8; k < 48; k += 8) g.fillRect(x + k, y - 17, 1.3, 11); g.fillStyle = '#f3dcae'; g.fillRect(x + 2, y - 17, 48, 1.6);
}
// cars: how many carriages. freight: how many open wagons instead
export function train(g, x, y, { cars = 0, freight = 0, k = 1, seed = 2, loads = [] } = {}) {
  const R = random(seed); g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = '#1c2430'; g.fillRect(100, -9, cars ? cars * 94 : freight * 54, 2.6);
  for (let i = 0; i < cars; i++) carriage(g, 118 + i * 94, 0, 90, '#a5382a', R); for (let i = 0; i < freight; i++) truck(g, 116 + i * 54, 0, loads[i]);
  engine(g, 0, 0, R); g.restore();
}
export const trainLength = ({ cars = 0, freight = 0, k = 1 }) => (112 + cars * 94 + freight * 54) * k;

/* ---------- trees, bushes, houses ---------- */
export function pine(g, x, y, h, c, R) {
  g.fillStyle = c; g.beginPath(); g.moveTo(x, y - h); const n = 5, w = (i) => h * 0.23 * (i / n) ** 0.85, wild = Array.from({ length: n * 2 + 2 }, R);
  for (let i = 1; i <= n; i++) { g.lineTo(x + w(i) * (0.9 + wild[i] * 0.3), y - h + h * (i / n) * 0.94); g.lineTo(x + w(i) * 0.52, y - h + h * (i / n) * 0.9); }
  g.lineTo(x + h * 0.03, y + 2); g.lineTo(x - h * 0.03, y + 2);
  for (let i = n; i >= 1; i--) { g.lineTo(x - w(i) * 0.52, y - h + h * (i / n) * 0.9); g.lineTo(x - w(i) * (0.9 + wild[i + n] * 0.3), y - h + h * (i / n) * 0.94); } g.closePath(); g.fill();
}
// a big pine has a light and a dark side
export function fir(g, x, y, h, t, R) {
  const s = R() * 1e6 | 0; pine(g, x, y, h, blend('#2a5a4c', '#1d4a45', t), random(s)); g.save(); g.beginPath(); g.rect(x - h, y - h, h - h * 0.012, h * 1.1); g.clip(); pine(g, x, y, h, blend('#5b8f63', '#3d7359', t), random(s)); g.restore();
}
export function oak(g, x, y, h, t, R) {
  g.fillStyle = '#4b3a31'; g.fillRect(x - h * 0.035, y - h * 0.42, h * 0.07, h * 0.44); const balls = Array.from({ length: 7 }, (_, i) => [x + (R() - 0.5) * h * 0.5, y - h * (0.5 + 0.38 * (i / 6)) + (R() - 0.5) * h * 0.1, h * (0.17 + R() * 0.07)]);
  for (const [c, dx, dy, k] of [[blend('#24564a', '#1b443f', t), 0.03, 0.03, 1.05], [blend('#4f8560', '#36705a', t), -0.02, -0.02, 0.92], [blend('#88ad6d', '#5c925f', t), -0.07, -0.07, 0.5]]) { g.fillStyle = c; for (const [a, b, r] of balls) { g.beginPath(); g.arc(a + dx * h, b + dy * h, r * k, 0, 7); g.fill(); } }
}
export function house(g, x, y, k, R, lit) {      // returns its windows, so that they can shine in the evening
  const w = (46 + R() * 26) * k, hgt = (24 + R() * 10) * k, d = w * 0.36, roof = 20 * k, wall = ['#f0dcb6', '#e8c9a0', '#dfd3bd'][R() * 3 | 0], top = ['#b1523a', '#9b4434', '#7a5a4c'][R() * 3 | 0], out = [];
  g.fillStyle = '#12302c55'; g.beginPath(); g.ellipse(x + w * 0.62, y + 1, w * 0.72, 7 * k, 0, 0, 7); g.fill();
  g.fillStyle = wall; g.fillRect(x, y - hgt, w, hgt); g.fillStyle = blend('#8a7a70', wall, 0.35); g.fillRect(x + w, y - hgt, d, hgt); poly(g, [[x + w, y - hgt], [x + w + d / 2, y - hgt - roof], [x + w + d, y - hgt]]);
  g.fillStyle = top; poly(g, [[x - 4 * k, y - hgt + 2 * k], [x + d / 2 - 3 * k, y - hgt - roof], [x + w + d / 2, y - hgt - roof], [x + w + 1, y - hgt + 2 * k]]); g.fillStyle = '#00000033'; g.fillRect(x - 4 * k, y - hgt + 1 * k, w + 5 * k, 1.8 * k);
  g.fillStyle = '#5b3a2c'; g.fillRect(x + w * 0.44, y - 15 * k, 8 * k, 15 * k); for (const q of [0.12, 0.72]) { const a = [x + w * q, y - hgt + 8 * k, 8 * k, 9 * k]; g.fillStyle = '#4b5a66'; g.fillRect(...a); out.push(a); } g.fillStyle = '#8a5a48'; g.fillRect(x + w * 0.76, y - hgt - roof - 7 * k, 6 * k, 12 * k); return lit ? out : [];
}
// tea bushes are stamped from a small sheet, there are thousands of them
let sheet = null;
export const BUSH = 6, SHADES = 6;
export function bushes() {
  if (sheet) return sheet; const S = 64, c = document.createElement('canvas'), g = (c.width = S * BUSH, c.height = S * SHADES, c.getContext('2d')), R = random(3);
  for (let q = 0; q < SHADES; q++) for (let i = 0; i < BUSH; i++) { const x = S * (i + 0.5), y = S * (q + 0.52), t = q / (SHADES - 1), w = 48 + R() * 8, j = (R() - 0.5) * 0.3; for (const [a, b, dx, dy, rx, ry, o] of [['#4b7659', '#17403a', 0, 8, 0.56, 0.4, 0.95], ['#7c9f68', '#2f6650', -2, 0, 0.5, 0.32, 1], ['#a9bd7c', '#4f8560', -6, -5, 0.28, 0.14, 0.75]]) { g.fillStyle = blend(a, b, t + (rx > 0.55 ? 0 : j * 0.5), o); g.beginPath(); g.ellipse(x + dx, y + dy, w * rx, w * ry, 0, 0, 7); g.fill(); } }
  return (sheet = c);
}
let dust = null;
export function grain(g, w, h) {      // the paper of the poster
  if (!dust) { dust = document.createElement('canvas'); dust.width = dust.height = 256; const d = dust.getContext('2d'), p = d.createImageData(256, 256), R = random(9); for (let i = 0; i < p.data.length; i += 4) { const v = R() > 0.5 ? 255 : 0; p.data[i] = p.data[i + 1] = p.data[i + 2] = v; p.data[i + 3] = R() * 9; } d.putImageData(p, 0, 0); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(dust, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
}
export function clouds(g, W, y0, y1, seed = 4) {      // long and flat, like cut from paper
  const n = noise(11), R = random(seed), many = 9; for (let k = 0; k < many; k++) { const y = y0 + (y1 - y0) * (k / many) + R() * 14, x = R() * W, w = 180 + R() * 380, top = [], low = []; for (let i = 0; i <= 40; i++) { const t = i / 40, e = Math.sin(Math.PI * t) ** 0.6; top.push([x - w / 2 + w * t, y - e * (5 + 9 * n(k * 7 + t * 6, 3))]); low.push([x - w / 2 + w * t, y + e * (2 + 4 * n(k * 5 + t * 7, 8))]); } g.fillStyle = css(hex(k < 4 ? '#eef0dc' : '#fde6bd'), 0.42); poly(g, [...top, ...low.reverse()]); }
}
// the mountains are a finished picture (tools/make_mountains.mjs draws it): 2560 x 540, its valley floor is at 430 and the highest peak at 1567
let peaks = null;
export const mountains = () => (peaks ||= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'art/rail/mountains.webp'; }));
