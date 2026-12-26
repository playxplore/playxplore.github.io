// The stage of the films of "How AWS, Azure and Google Cloud work": a quay in the evening, a crane beam above it, and pieces computed by tools/light (scene "piece" in cloud.js there).
// On it stand server cabinets and data centers. Signs hang from the beam, boards show code, lists and curves. Every picture is worked out from the time alone.
import { clamp, mix, ease, go, pop, rnd } from '../space/kit.js';
import { clock, along, between } from '../rail/kit.js';
import { PIECES, LEAN, seen, UNITS, unit } from '../../js/cloud/stage.js';
export { clamp, mix, ease, go, pop, rnd, along, between };

export const W = 1280, H = 720, M = 80, GROUND = 596, BEAM = 40, CREAM = '#f8f1e8', INK = '#17203a', ORANGE = '#ff9d4d', DIM = '#b4bfd8', RED = '#ff8a66', GREEN = '#7fe0b0', BLUE = '#8fc1ff', MONO = 'Menlo, Cascadia Mono, Consolas, monospace', SANS = 'Barlow, sans-serif';
const SHARP = 2, pic = {}, room = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext('2d')]; }, load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`no ${src}`)); i.src = src; });
let g = null, set = null, now = 0; export const pen = () => g;
export async function ready() {
  await Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 40px Barlow`))); const names = Object.keys(PIECES), all = await Promise.all([load('art/cloud/head-wide.webp'), ...names.map((n) => load(`films/cloud/${n}.webp`))]);
  names.forEach((n, i) => { const p = all[i + 1], [c, q] = room(p.width, p.height); q.imageSmoothingQuality = 'high'; q.setTransform(1, LEAN, 0, 1, 0, -LEAN * p.width / 2); q.drawImage(p, 0, 0); pic[n] = c; });
  const [c, q] = room(W, H); q.filter = 'blur(7px) brightness(.72) saturate(.9)'; q.drawImage(all[0], -330, -120, 1700, 957); q.filter = 'none'; const m = q.createLinearGradient(0, 0, 0, H); m.addColorStop(0, '#0a1122b8'); m.addColorStop(0.45, '#0a112255'); m.addColorStop(1, '#0a112299'); q.fillStyle = m; q.fillRect(0, 0, W, H); pic.back = c;
}
/* ---------- pieces ---------- */
export const fade = (o, f) => { if (o <= 0.004) return; const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, o); f(); g.globalAlpha = was; };
const put = (n, x, y, s = 1) => { const { w, h, mid } = PIECES[n], [, up] = seen(0, mid), W1 = w * M * s, H1 = h * M * s; g.drawImage(pic[n], x - W1 / 2, y - H1 / 2 - up * M * s, W1, H1); }, spot = (x, y, s, a, b, c) => { const [u, v] = seen(a, b, c); return [x + u * M * s, y - v * M * s]; };
const ground = (x, w, d, o) => fade(o, () => { g.save(); g.filter = 'blur(7px)'; g.fillStyle = '#0a0c16'; g.beginPath(); g.ellipse(x + w * 0.1, GROUND - 3, w, d, 0, 0, 7); g.fill(); g.restore(); });
// a cabinet full of servers. s: size, lift: metres above the ground, on: 0 to 1, its lights, warn: they are red, hang: it hangs on the crane (0 to 1, how visible that is)
export function cabinet(x, { s = 1, lift = 0, on = 1, warn = 0, o = 1, hang = 0, units = UNITS, y = GROUND } = {}) {
  if (o <= 0) return; const Y = y - lift * M; if (y === GROUND) ground(x, 58 * s, 11 * s, o * 0.75 * clamp(1 - lift / 3.2)); if (hang > 0) hook(x, Y - spot(0, 0, s, 0, -2.3, 0)[1] - 7 * s, s, hang);
  fade(o, () => { put('cabinet', x, Y, s); for (let i = 0; i < units; i++) for (let k = 0; k < 3; k++) { const lit = clamp(on * UNITS * 1.4 - i) * (k === 1 ? 0.35 + 0.65 * (Math.sin(now * (5 + 4 * rnd(i + x)) + 9 * rnd(i * 3 + x)) > -0.2) : 1), [a, b] = spot(x, Y, s, -0.385 + k * 0.085, unit(i), 0.46); g.fillStyle = '#1b2436'; g.beginPath(); g.arc(a, b, 2.3 * s, 0, 7); g.fill(); if (lit > 0.02) fade(lit, () => { const c = warn > 0.5 ? '#ff6a45' : k === 2 ? ORANGE : GREEN; g.save(); g.shadowColor = c; g.shadowBlur = 12 * s; g.fillStyle = c; g.beginPath(); g.arc(a, b, 2.4 * s, 0, 7); g.fill(); g.restore(); }); } });
}
export const top = (s = 1, lift = 0) => GROUND - lift * M - seen(0, 2.3)[1] * M * s;      // how high the top of a cabinet is
// the lifting gear with its ropes. y: its lower edge
export const hook = (x, y, s = 1, o = 1) => fade(o, () => { const w = 0.13 * M * s; g.strokeStyle = '#10141f'; g.lineWidth = 3; g.beginPath(); for (const d of [-w, w]) { g.moveTo(x + d, BEAM); g.lineTo(x + d, y - 38 * s); } g.stroke(); g.strokeStyle = '#8d93a3'; g.lineWidth = 1.2; g.stroke(); put('hook', x, y - 9 * s, s); });
export const center = (x, { s = 1, o = 1, y = GROUND } = {}) => { if (y === GROUND) ground(x, 182 * s, 22 * s, o * 0.7); fade(o, () => put('center', x, y, s)); };
/* ---------- signs, boards and lines ---------- */
export const text = (x, y, s, { size = 30, w = 600, f = CREAM, a = 'center', font = SANS, o = 1 } = {}) => fade(o, () => { g.font = `${w} ${size}px ${font}`; g.textAlign = a; g.fillStyle = f; g.fillText(s, x, y); });
export const width = (s, size, w = 600, font = SANS) => { const [, q] = (width.pen ||= room(4, 4)); q.font = `${w} ${size}px ${font}`; return q.measureText(s).width; };
const plate = (x, y, w, h, c, edge) => { g.save(); g.shadowColor = '#0009'; g.shadowBlur = 22; g.shadowOffsetY = 9; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill(); g.restore(); g.strokeStyle = edge; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5, 4.5); g.stroke(); };
// a sign with a real term. It comes down from the beam. k: 0 to 1 how far, hot: in orange, x, y: its middle
export function sign(x, y, s, k = 1, { size = 38, hot = true, sub = '', w = 0 } = {}) {
  if (k <= 0) return; const wide = w || Math.max(width(s, size, 800), sub ? width(sub, size * 0.58) : 0) + size * 1.3, h = size * (sub ? 2.35 : 1.62), Y = mix(-h, y, k) + (k >= 1 ? 1.2 * Math.sin(now * 0.9 + x) : 0), ink = hot ? '#1b1220' : CREAM;
  g.lineWidth = 2.5; g.strokeStyle = '#1a2032'; g.beginPath(); for (const d of [-1, 1]) { const a = x + d * (wide / 2 - 22); g.moveTo(a, BEAM); g.lineTo(a, Math.max(BEAM, Y - h / 2 + 4)); } g.stroke(); plate(x - wide / 2, Y - h / 2, wide, h, hot ? ORANGE : '#182444', hot ? '#ffc48c' : '#56668f');
  text(x, Y + (sub ? -size * 0.13 : size * 0.34), s, { size, w: 800, f: ink }); if (sub) text(x, Y + size * 0.72, sub, { size: size * 0.58, f: ink });
}
// a dark board that stands free. art(x, y) draws on it, from its upper left corner
export function board(x, y, w, h, o, art, { title = '' } = {}) { fade(o, () => { const d = (1 - clamp(o)) * 14; plate(x, y + d, w, h, '#0f1730f2', '#4b5b86'); if (title) { g.fillStyle = '#1f2c52'; g.beginPath(); g.roundRect(x + 2, y + d + 2, w - 4, 44, [4, 4, 0, 0]); g.fill(); text(x + 20, y + d + 32, title, { size: 24, w: 700, a: 'left' }); } art?.(x, y + d); }); }
// a line of code that's being typed from a moment on
export const typed = (x, y, s, t, from, long = 0.8, { size = 27, f = CREAM } = {}) => { if (t < from) return; const n = Math.round(clamp((t - from) / long) * s.length); text(x, y, s.slice(0, n), { size, f, a: 'left', w: 500, font: MONO }); if (n < s.length || t < from + long + 0.3) { g.fillStyle = ORANGE; g.fillRect(x + n * size * 0.602 + 3, y - size * 0.78, size * 0.5, size * 0.96); } };
export const rows = (x, y, list, step = 50) => list.forEach(([s, k, { f = CREAM, dot = ORANGE, size = 29 } = {}], i) => fade(k, () => { const Y = y + i * step, d = (1 - clamp(k)) * 16; g.fillStyle = dot; g.fillRect(x + d, Y - size * 0.55, 11, 11); text(x + 28 + d, Y, s, { size, a: 'left', f }); }));
// a cable along points, drawn up to u, with small lights that run along it
export function cable(p, { u = 1, o = 1, c = '#8d99bb', run = 0, w = 4, hue = ORANGE, back = false, speed = 260 } = {}) {
  if (u <= 0) return; fade(o, () => { const legs = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1])), all = legs.reduce((a, b) => a + b, 0), at = (d) => { let i = 0; while (i < legs.length - 1 && d > legs[i]) d -= legs[i++]; const k = clamp(d / (legs[i] || 1)); return [mix(p[i][0], p[i + 1][0], k), mix(p[i][1], p[i + 1][1], k)]; };
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; const way = () => { g.beginPath(); g.moveTo(...p[0]); let d = 0; for (let i = 0; i < legs.length; i++) { if (d + legs[i] <= all * u) g.lineTo(...p[i + 1]); else { g.lineTo(...at(all * u)); break; } d += legs[i]; } }; g.strokeStyle = '#0a1020cc'; g.lineWidth = w + 5; way(); g.stroke(); g.strokeStyle = c; g.lineWidth = w; way(); g.stroke();
    if (run > 0 && u >= 1) { g.globalAlpha *= run; g.fillStyle = hue; g.shadowColor = hue; g.shadowBlur = 14; for (let d = ((back ? -now : now) * speed % 90 + 90) % 90; d < all; d += 90) { const [a, b] = at(d); g.beginPath(); g.arc(a, b, 5.5, 0, 7); g.fill(); } } g.restore(); });
}
export const mark = (x, y, yes, k = 1, s = 1) => fade(k, () => { g.save(); g.lineWidth = 6 * s; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = yes ? GREEN : RED; g.beginPath(); if (yes) { g.moveTo(x - 12 * s, y + 1 * s); g.lineTo(x - 3 * s, y + 11 * s); g.lineTo(x + 14 * s, y - 11 * s); } else { g.moveTo(x - 11 * s, y - 11 * s); g.lineTo(x + 11 * s, y + 11 * s); g.moveTo(x + 11 * s, y - 11 * s); g.lineTo(x - 11 * s, y + 11 * s); } g.stroke(); g.restore(); });
// a window of an app, with a simple shop in it
export function app(x, y, w, h, o, title = 'Your app') { board(x, y, w, h, o, (a, b) => { const p = 18, c = (w - 4 * p) / 3; for (let i = 0; i < 3; i++) { const X = a + p + i * (c + p), Y = b + 62; g.fillStyle = ['#c8541f', '#1f7a68', '#3f6ea8'][i]; g.beginPath(); g.roundRect(X, Y, c, h - 128, 4); g.fill(); g.fillStyle = '#f8f1e8cc'; g.fillRect(X, Y + h - 118, c * 0.8, 8); g.fillStyle = '#f8f1e866'; g.fillRect(X, Y + h - 102, c * 0.5, 8); } }, { title }); }
/* ---------- the film ---------- */
export function film(id, make, { lines: script, n, title }, times) {
  const first = make(clock(times, {}, 0.9, 2)), T = clock(times, first.rests || {}, 0.9, 2), made = make(T), length = T.E(script.length - 1) + (made.after || 2.4);
  const cues = script.flatMap((l, i) => { const parts = l.match(/.+?(?:[.?!:](?=\s|$)|$)/g).map((s) => s.trim()).filter(Boolean); let k = 0; return parts.map((p) => { const w = times[i].w, a = T.L(i) + w[k][1]; k += p.split(/\s+/).length; return [a, k < w.length ? T.L(i) + w[k][1] : T.E(i) + 0.25, p]; }); });
  return { under: 18, ...made, id, length, cues, n, title, begin: T.L(0), voice: script.map((_, i) => T.L(i)), sounds: made.sounds.filter(([, a]) => a < length - 0.3) };
}
export function stage(box, one) {
  const [c, q] = room(W * SHARP, H * SHARP); c.style.cssText = `width:${W}px;height:${H}px;display:block`; box.replaceChildren(c); g = q;
  set = (t) => {
    now = t; g.setTransform(SHARP, 0, 0, SHARP, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; const d = 1.02 + 0.0009 * t; g.drawImage(pic.back, W / 2 - W * d / 2, H / 2 - H * d / 2, W * d, H * d); put('floor', 640, GROUND + 20);
    const o = go(t, 0.35, 0.5) - go(t, one.begin - 0.5, 0.35); if (o > 0) { const big = Math.min(84, 84 * 1000 / width(one.title, 84, 800)); text(640, 246, 'How AWS, Azure and Google Cloud work', { size: 29, f: '#ffc48c', o }); text(640, 336, one.title, { size: big, w: 800, o }); text(640, 396, `Level ${one.n}`, { size: 29, f: DIM, o }); }
    one.art(t); put('beam', 640, BEAM - 12); const lid = Math.max(1 - go(t, 0, 0.5), go(t, one.length - 0.45, 0.45)); if (lid > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(10,17,34,${lid.toFixed(3)})`; g.fillRect(0, 0, W * SHARP, H * SHARP); }
  };
}
export const draw = (t) => set(t);
// a frame with a name, for example a zone or an account. dark: it has failed
export const zone = (x, y, w, h, name, o, { dark = 0, c = '#1f2c52' } = {}) => fade(o, () => { g.fillStyle = dark > 0.5 ? '#5a1f16ee' : `${c}ee`; g.strokeStyle = dark > 0.5 ? RED : '#8fa3d6'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x, y, w, h, 6); g.fill(); g.stroke(); text(x + w / 2, y + 36, name, { size: 26, w: 700 }); });
// a small sign that stands on its own: hot 0 to 1 makes it orange
export const tag = (x, y, s, o = 1, { hot = 0, w = 250, sub = '', size = 29, h = sub ? 92 : 66 } = {}) => fade(o, () => { g.fillStyle = hot > 0.5 ? ORANGE : '#1f2c52'; g.strokeStyle = hot > 0.5 ? '#ffc48c' : '#8fa3d6'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 6); g.fill(); g.stroke(); text(x, y + (sub ? -4 : 10), s, { size, w: 800, f: hot > 0.5 ? '#1b1220' : CREAM }); if (sub) text(x, y + 30, sub, { size: 23, w: 600, f: hot > 0.5 ? '#1b1220' : DIM }); });
// a door: closed (0) to open (1)
export const door = (x, y, w, h, open, o = 1, { c = '#2f4b73', name = '' } = {}) => fade(o, () => { g.fillStyle = '#080e20'; g.fillRect(x, y, w, h); if (open > 0.02) { g.fillStyle = `rgba(255, 190, 120, ${0.75 * open})`; g.fillRect(x, y, w, h); } const v = w * (1 - 0.78 * open), s = 16 * open; g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + v, y + s); g.lineTo(x + v, y + h - s * 0.4); g.lineTo(x, y + h); g.closePath(); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.arc(x + v - 14 * (1 - 0.5 * open), y + h * 0.54, 5, 0, 7); g.fill(); g.strokeStyle = '#8fa3d6'; g.lineWidth = 5; g.strokeRect(x, y, w, h); if (name) text(x + w / 2, y - 16, name, { size: 24, w: 700 }); });
// an access key, drawn once with its shaft to the right
export const key = (x, y, s = 1, c = RED, o = 1) => fade(o, () => { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = c; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.moveTo(20, 0); g.lineTo(92, 0); g.moveTo(66, 0); g.lineTo(66, 23); g.moveTo(87, 0); g.lineTo(87, 19); g.stroke(); g.restore(); });
// a person as a card with a name
export const card = (x, y, name, o = 1, { c = '#e8641b', w = 150, sub = '' } = {}) => fade(o, () => { const h_ = sub ? 176 : 150; plate(x - w / 2, y - h_ / 2, w, h_, '#f8f1e8', '#8fa3d6'); g.fillStyle = c; g.beginPath(); g.arc(x, y - h_ / 2 + 40, 20, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 36, y - h_ / 2 + 100); g.quadraticCurveTo(x - 34, y - h_ / 2 + 66, x, y - h_ / 2 + 66); g.quadraticCurveTo(x + 34, y - h_ / 2 + 66, x + 36, y - h_ / 2 + 100); g.closePath(); g.fill(); text(x, y - h_ / 2 + 132, name, { size: 26, w: 800, f: INK }); if (sub) text(x, y - h_ / 2 + 160, sub, { size: 21, f: '#4a5470' }); });
