// The cars of the Lantern Ring. Blender drew each one from 48 sides (tools/blender/cars.py), so here they can drive over any picture that is seen from the same angle.
// Places are in units of the model world: x to the right, y away from the viewer. A car is about 1.25 long.
const SIN = 0.74314, FW = 144, FH = 120, UNIT = 75, FRAMES = 48, SHEETS = {};      // UNIT: pixels per unit in the car sheets
export const COLORS = ['red', 'blue', 'yellow', 'mint', 'cream'];
const sheet = (name) => (SHEETS[name] ||= (() => { const i = new Image(); i.src = `art/evals/car-${name}.webp`; return i; })());
export const cars = (names = COLORS, times = ['dusk', 'night']) => Promise.all(names.flatMap((n) => times.map((t) => sheet(`${n}-${t}`).decode().catch(() => {}))));
export const soon = (name, night) => { sheet(`${name}-dusk`); if (night) sheet(`${name}-night`); };      // a car that comes into view in a moment
const ok = (i) => i.complete && i.naturalWidth;

// draws a car at the pixel (x, y). a: its direction in the world, u: pixels per unit, dark: 0 evening to 1 night
export function car(g, color, x, y, a, u, { dark = 0, alpha = 1, tilt = 0 } = {}) {
  const f = ((Math.round((a / (Math.PI * 2)) * FRAMES) % FRAMES) + FRAMES) % FRAMES, k = u / UNIT, w = FW * k, h = FH * k, sx = (f % 8) * FW, sy = Math.floor(f / 8) * FH; g.save(); g.translate(x, y - 0.034 * u); if (tilt) g.rotate(tilt);
  const lay = (t, al) => { const i = al > 0.01 && sheet(`${color}-${t}`); if (i && ok(i)) { g.globalAlpha = al * alpha; g.drawImage(i, sx, sy, FW, FH, -w / 2, -h / 2, w, h); } }; if (dark < 0.99) lay('dusk', 1); lay('night', dark); g.restore();
}
// the light in front of a car, for the night
export function beam(g, x, y, a, u, power = 1) {
  const dx = Math.cos(a), dy = -Math.sin(a) * SIN, X = x + dx * u * 1.75, Y = y + dy * u * 1.75; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(X, Y); g.rotate(Math.atan2(dy, dx)); g.scale(1.5, 0.72); const r = u * 0.95, q = g.createRadialGradient(-r * 0.3, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(255,205,120,${0.42 * power})`); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
}
// a line of places with even steps between them. at(d, off): the place at the distance d, off units to the left of the middle
export function way(points, closed = false) {
  const len = [0]; for (let i = 1; i < points.length; i++) len.push(len[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])); const long = len.at(-1);
  const at = (d, off = 0) => { if (closed) d = ((d % long) + long) % long; else d = Math.max(0, Math.min(long, d)); let lo = 0, hi = len.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= d) lo = m; else hi = m; } const k = (d - len[lo]) / (len[hi] - len[lo] || 1), p = points[lo], q = points[hi], n = points.length, o = closed ? points[(lo - 1 + n - 1) % (n - 1)] : points[Math.max(0, lo - 1)], r = closed ? points[(hi + 1) % (n - 1)] : points[Math.min(n - 1, hi + 1)], a0 = Math.atan2(q[1] - o[1], q[0] - o[0]), a1 = Math.atan2(r[1] - p[1], r[0] - p[0]); let da = a1 - a0; da -= Math.round(da / (Math.PI * 2)) * Math.PI * 2; const a = a0 + da * k; return { x: p[0] + (q[0] - p[0]) * k - Math.sin(a) * off, y: p[1] + (q[1] - p[1]) * k + Math.cos(a) * off, a }; };
  return { at, long, points };
}
export const bendAt = (w, d) => { let q = w.at(d + 1.1).a - w.at(d - 0.4).a; q -= Math.round(q / (Math.PI * 2)) * Math.PI * 2; return Math.abs(q); };      // how sharp the road turns there
export { SIN };
