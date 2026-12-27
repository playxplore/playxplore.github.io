// The stage of the films of "How fine-tuning works": the bonsai in the background, and in front of it a layer of the tiny model with its real numbers.
// Every picture is worked out from the time alone, so pictures can be made in any order. films/tune.json has the words, films/tune/scenes.js says what happens.
import { clamp, mix, ease, go, pop, rnd } from '../space/kit.js';
import { clock, along, between } from '../rail/kit.js';
import { makeBrain, dice } from '../../js/tune/brain.js';
export { clamp, mix, ease, go, pop, rnd, along, between };

export const W = 1280, H = 720, INK = '#26301f', SOFT = '#4b5540', RUST = '#b4471d', PALE = '#f3cdb6', COLD = '#d5e0e2', BLUE = '#5f8ba0', PAPER = '#fffaf0', LINE = '#77765d', GREEN = '#3f6b2c', HEAD = 'Outfit, sans-serif', SANS = 'Barlow, sans-serif', MONO = 'Menlo, Consolas, monospace';
const SHARP = 2, room = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let g = null, set = null, back = null;
export const REAL = {};      // the numbers of one layer: W, and A and B of the LoRA that writes tickets, before (A0) and after the training
export async function ready() {
  await Promise.all([['600', 'Barlow'], ['600', 'Outfit']].map(([w, f]) => document.fonts.load(`${w} 40px ${f}`)));
  const i = new Image(); i.src = 'art/tune/wide.webp'; await i.decode(); const [c, q] = room(W, H), k = 1.36; q.filter = 'blur(3px)'; q.drawImage(i, -20, -230, i.width * k, i.height * k); q.filter = 'none'; q.fillStyle = 'rgba(247,239,226,.6)'; q.fillRect(0, 0, W, H); back = c;
  const get = async (f, how) => (await fetch(`data/${f}`))[how](), brain = makeBrain(await get('tune-model.json', 'json'), new Int16Array(await get('tune-model.dat', 'arrayBuffer'))), f = await get('tune-adapters.json', 'json'), raw = new Int16Array(await get('tune-adapters.dat', 'arrayBuffer')); let at = 0;
  brain.LAYERS.forEach((name, l) => { const [n, m] = brain.SHAPE[name], take = (len, s) => { const w = Float32Array.from(raw.subarray(at, at + len), (v) => v * s); at += len; return w; }, A = take(n * f.rank, f.jobs[0].scales[2 * l]), B = take(m * f.rank, f.jobs[0].scales[2 * l + 1]); if (name === '0.out') Object.assign(REAL, { n, m, rank: f.rank, scale: f.alpha / f.rank, W: brain.weights[name], A, B }); });
  const r = dice(4), { n, m, rank, A, B, scale } = REAL; REAL.A0 = Float32Array.from(A, () => r.bell() / Math.sqrt(n)); REAL.D = new Float32Array(n * m); for (let a = 0; a < n; a++) for (let k = 0; k < rank; k++) for (let b = 0; b < m; b++) REAL.D[a * m + b] += A[a * rank + k] * B[k * m + b] * scale; REAL.WD = REAL.W.map((v, j) => v + REAL.D[j]); const deep = Math.sqrt(REAL.W.reduce((s, v) => s + v * v, 0) / (n * m)); REAL.other = REAL.W.map((v) => v * 0.3 + deep * r.bell());
}

/* ---------- drawing ---------- */
export const fade = (o, f) => { if (o <= 0.004) return; const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, o); f(); g.globalAlpha = was; };
export const at = (x, y, k, f) => { if (k <= 0.01) return; g.save(); g.translate(x, y); g.scale(k, k); f(); g.restore(); };      // f is drawn with (x, y) as its middle, k times as big
export const text = (x, y, s, { size = 30, w = 600, f = INK, a = 'center', font = SANS, o = 1 } = {}) => fade(o, () => { g.font = `${w} ${size}px ${font}`; g.textAlign = a; g.fillStyle = f; g.fillText(s, x, y); });
export const width = (s, size, w = 600, font = SANS) => { const [, q] = (width.pen ||= room(4, 4)); q.font = `${w} ${size}px ${font}`; return q.measureText(s).width; };
export const box = (x, y, w, h, f, { r = 10, line = '', thick = 2, deep = 0 } = {}) => { g.save(); if (deep) { g.shadowColor = '#4b351966'; g.shadowBlur = deep; g.shadowOffsetY = deep / 2; } g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } g.restore(); if (line) { g.strokeStyle = line; g.lineWidth = thick; g.stroke(); } };
export const dot = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const path = (points, f, thick = 3) => { g.strokeStyle = f; g.lineWidth = thick; g.lineCap = g.lineJoin = 'round'; g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
export const cut = (x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(); g.restore(); };
// how far along a way: 0 is its beginning, 1 its end
export const on = (points, u) => { const d = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1])), all = d.reduce((a, b) => a + b, 0); let s = clamp(u) * all; for (let i = 0; i < d.length; i++) { if (s <= d[i] || i === d.length - 1) { const k = d[i] ? s / d[i] : 0; return [mix(points[i][0], points[i + 1][0], k), mix(points[i][1], points[i + 1][1], k)]; } s -= d[i]; } };
export const part = (points, u) => { if (u >= 1) return points; const out = [points[0]], end = on(points, u); let s = 0; const d = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1])), all = d.reduce((a, b) => a + b, 0); for (let i = 0; i < d.length; i++) { s += d[i]; if (s < u * all) out.push(points[i + 1]); } return [...out, end]; };
// a matrix with its real numbers as colours. get(i, j): the number that belongs to input i and output j. rows: outputs, cols: inputs
const pens = {};
export function cells(id, x, y, rows, cols, size, get, top) {
  const [c, q] = (pens[id] ||= room(cols, rows)), d = q.createImageData(cols, rows); for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const v = clamp(get(k, r) / top * 1.6, -1, 1), a = Math.abs(v) ** 0.8, to = v > 0 ? [168, 58, 18] : [38, 86, 112], z = 4 * (r * cols + k); for (let j = 0; j < 3; j++) d.data[z + j] = [251, 244, 232][j] * (1 - a) + to[j] * a; d.data[z + 3] = 255; }
  q.putImageData(d, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(c, x, y, cols * size, rows * size); g.imageSmoothingEnabled = true;
}
// a term: a tag with a line to what it means. x, y: its middle
export function term(x, y, s, k, { to = null, o = 1, size = 31 } = {}) {
  if (k <= 0) return; const w = width(s, size, 600, HEAD) + size * 1.15, h = size * 1.55; fade(o * clamp(k * 2), () => { if (to) { const a = [clamp(to[0], x - w / 2 + 16, x + w / 2 - 16), clamp(to[1], y - h / 2, y + h / 2)], u = clamp(k), b = [mix(a[0], to[0], u), mix(a[1], to[1], u)]; path([a, b], RUST, 3); dot(b[0], b[1], 5.5, RUST); } at(x, y, 0.7 + 0.3 * k, () => { box(-w / 2, -h / 2, w, h, RUST, { r: 10, deep: 10 }); text(0, size * 0.34, s, { size, f: '#fff6ea', font: HEAD }); }); });
}

/* ---------- one film ---------- */
export function film(id, make, { lines: script, n, title }, times) {
  const first = make(clock(times, {}, 0.6, 2)), T = clock(times, first.rests || {}, 0.6, 2), made = make(T), length = T.E(script.length - 1) + (made.after || 2.2);
  const cues = script.flatMap((l, i) => { const parts = l.match(/.+?(?:[.?!:](?=\s|$)|$)/g).map((s) => s.trim()).filter(Boolean); let k = 0; return parts.map((p) => { const w = times[i].w, a = T.L(i) + w[k][1]; k += p.split(/\s+/).length; return [a, k < w.length ? T.L(i) + w[k][1] : T.E(i) + 0.25, p]; }); });
  return { ...made, id, length, cues, n, title, begin: T.L(0), voice: script.map((_, i) => T.L(i)), sounds: made.sounds.filter(([, a]) => a < length - 0.3) };
}
export function stage(place, one) {
  const [c, q] = room(W * SHARP, H * SHARP); c.style.cssText = `width:${W}px;height:${H}px;display:block`; place.replaceChildren(c); g = q;
  set = (t) => {
    g.setTransform(SHARP, 0, 0, SHARP, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; const z = 1.03 + 0.05 * t / one.length; g.drawImage(back, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z);
    const o = go(t, 0.3, 0.5) - go(t, one.begin - 0.55, 0.35); if (o > 0) { text(640, 262, 'How fine-tuning works', { size: 30, f: RUST, o }); text(640, 366, one.title, { size: Math.min(104, 104 * 980 / width(one.title, 104, 600, HEAD)), font: HEAD, o }); text(640, 428, `Level ${one.n}`, { size: 27, f: SOFT, o }); }
    one.art(t); const lid = Math.max(1 - go(t, 0, 0.45), go(t, one.length - 0.45, 0.45)); if (lid > 0) { g.fillStyle = `rgba(246,238,224,${lid.toFixed(3)})`; g.fillRect(0, 0, W, H); }
  };
}
export const draw = (t) => set(t);
