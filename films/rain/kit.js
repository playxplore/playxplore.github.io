// The stage of the films of "Data collection and preparation": code rain in the background, and in front of it tables, walls of signs and small papers.
// Every picture is worked out from the time alone, so pictures can be made in any order. films/rain.json has the words, films/rain/scenes.js says what happens.
import { clamp, mix, ease, go, pop, rnd } from '../space/kit.js';
import { clock, along, between } from '../rail/kit.js';
export { clamp, mix, ease, go, pop, rnd, along, between };

export const W = 1280, H = 720, INK = '#e9fff2', DARK = '#00190b', GREEN = '#4dff97', LEAF = '#2fd873', DEEP = '#0d5230', SOFT = '#a9d6bd', AMBER = '#ffb13d', NIGHT = '#000703', MONO = '"Rain Mono", monospace', SANS = 'Barlow, sans-serif';
const SHARP = 2, SIGNS = '0123456789€.,:;/=+-<>#%&*0123456789', room = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let g = null, set = null, back = null; const sheets = {};
export async function ready() {
  await Promise.all([['600', 'Barlow'], ['800', 'Barlow'], ['600', '"Rain Mono"'], ['700', '"Rain Mono"']].map(([w, f]) => document.fonts.load(`${w} 40px ${f}`)));
  for (const [name, color] of Object.entries({ data: LEAF, head: '#e6fff0', white: '#fff', amber: AMBER })) { const [c, q] = room(SIGNS.length * 24, 32); q.fillStyle = color; q.font = '700 27px "Rain Mono"'; q.textAlign = 'center'; q.textBaseline = 'middle'; [...SIGNS].forEach((s, i) => q.fillText(s, i * 24 + 12, 17)); sheets[name] = c; }
  const i = new Image(); i.src = 'art/rain/level.webp'; await i.decode(); const [c, q] = room(W, H), k = Math.max(W / i.width, H / i.height) * 1.06; q.filter = 'blur(7px)'; q.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); q.filter = 'none'; q.fillStyle = 'rgba(0,5,3,.70)'; q.fillRect(0, 0, W, H); back = c;
}

/* ---------- drawing ---------- */
export const fade = (o, f) => { if (o <= 0.004) return; const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, o); f(); g.globalAlpha = was; };
// f is drawn with (x, y) as its middle, k times as big
export const at = (x, y, k, f) => { if (k <= 0.01) return; g.save(); g.translate(x, y); g.scale(k, k); f(); g.restore(); };
// only what's inside of the box can be seen
export const inside = (x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(); g.restore(); };
// f is turned by some degrees, and mirrored if side is -1
export const spin = (deg, side, f) => { g.save(); g.rotate(deg * Math.PI / 180); g.scale(side, 1); f(); g.restore(); };
export const text = (x, y, s, { size = 30, w = 600, f = INK, a = 'center', font = SANS, o = 1 } = {}) => fade(o, () => { g.font = `${w} ${size}px ${font}`; g.textAlign = a; g.textBaseline = 'alphabetic'; g.fillStyle = f; g.fillText(s, x, y); });
export const width = (s, size, w = 600, font = SANS) => { const [, q] = (width.pen ||= room(4, 4)); q.font = `${w} ${size}px ${font}`; return q.measureText(s).width; };
export const box = (x, y, w, h, f, { line = '', thick = 2, deep = 0, dash = null } = {}) => { g.save(); if (deep) { g.shadowColor = '#000c'; g.shadowBlur = deep; g.shadowOffsetY = deep / 3; } g.beginPath(); g.rect(x, y, w, h); if (f) { g.fillStyle = f; g.fill(); } g.restore(); if (line) { g.save(); if (dash) g.setLineDash(dash); g.strokeStyle = line; g.lineWidth = thick; g.stroke(); g.restore(); } };
export const path = (points, f, thick = 3, dash = null) => { g.save(); if (dash) g.setLineDash(dash); g.strokeStyle = f; g.lineWidth = thick; g.lineCap = dash ? 'butt' : 'round'; g.lineJoin = 'round'; g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore(); };
export const show = (t, a, f, b = 1e9, rise = 14) => { const o = Math.min(go(t, a, 0.35), 1 - go(t, b, 0.3)); if (o > 0.004) fade(o, () => at(0, (1 - go(t, a, 0.5)) * rise, 1, f)); };
export const cross = (x, y, k = 1) => at(x, y, k, () => { path([[-13, -13], [13, 13]], AMBER, 6); path([[13, -13], [-13, 13]], AMBER, 6); }), tick = (x, y, k = 1) => at(x, y, k, () => path([[-14, 1], [-4, 11], [15, -12]], GREEN, 6));
// the real word on a sign, with a line to the thing it means
export function term(x, y, s, k, { o = 1, to = null, size = 32 } = {}) {
  if (k <= 0.01) return; fade(o * Math.min(1, k * 1.5), () => { const w = width(s, size, 700, MONO) + 40, h = size * 1.75; if (to) path([[x, y + (to[1] > y ? h / 2 : -h / 2)], to], GREEN, 2.5); at(x, y, 0.8 + 0.2 * k, () => { box(-w / 2, -h / 2, w, h, GREEN, { deep: 16 }); text(0, size * 0.33, s, { size, w: 700, f: DARK, font: MONO }); }); });
}
// one cell of a table. s === null: a gap
export function cell(x, y, w, h, s, { size = 26, f = '#03331c', ink = INK, hot = 0, a = 'left', head = false, line = '' } = {}) {
  if (s === null) { box(x, y, w, h, `rgba(70,42,0,${0.55 + 0.35 * hot})`, { line: AMBER, thick: 2 + 2 * hot, dash: [8, 6] }); text(x + w / 2, y + h / 2 + size * 0.34, 'NaN', { size, w: 700, f: '#ffc870', font: MONO }); return; }
  box(x, y, w, h, head ? DEEP : f, { line, thick: 2.5 }); text(a === 'left' ? x + 14 : a === 'right' ? x + w - 14 : x + w / 2, y + h / 2 + size * 0.34, s, { size, w: head ? 700 : 600, f: head ? '#fff' : ink, a, font: MONO });
}
// a column of signs that flows down. h: its height. kind: data, white (a guess)
export function column(x, base, w, h, seed, t, { kind = 'data', o = 1 } = {}) {
  const cw = Math.min(17, w + 2), rh = cw * 1.25, n = Math.max(1, Math.round(h / rh)); g.imageSmoothingQuality = 'high'; const was = g.globalAlpha;
  for (let r = 0; r < n; r++) { const flow = (r + t * (1.4 + rnd(seed + 3) * 2.2) + rnd(seed) * 97) / 11, p = flow - Math.floor(flow), last = r === n - 1, s = Math.floor(rnd(seed * 3.1 + r * 3.7 + Math.floor(t * (0.35 + 0.7 * rnd(r + seed)))) * SIGNS.length); g.globalAlpha = was * o * (last ? 1 : 0.42 + 0.58 * Math.pow(1 - p, 1.4)); g.drawImage(sheets[kind === 'white' ? 'white' : last || p < 0.06 ? 'head' : 'data'], s * 24, 0, 24, 32, x + (w - cw) / 2, base - (r + 1) * rh, cw, rh); }
  g.globalAlpha = was; if (kind === 'white') fade(o, () => box(x + 1, base - n * rh - 1, w - 2, n * rh + 1, '', { line: '#fff', thick: 1.5 })); return n * rh;
}
export const gap = (x, base, w, high, o = 1) => fade(o, () => { path([[x + w / 2, base - 38], [x + w / 2, base - high]], AMBER, 2, [5, 6]); ['N', 'a', 'N'].forEach((c, i) => text(x + w / 2, base - 27 + i * 13, c, { size: 14, w: 700, f: AMBER, font: MONO })); });

/* ---------- one film ---------- */
export function film(id, make, { lines: script, n, title }, times) {
  const first = make(clock(times, {}, 0.9, 2)), T = clock(times, first.rests || {}, 0.9, 2), made = make(T), length = T.E(script.length - 1) + (made.after || 2.2);
  const cues = script.flatMap((l, i) => { const parts = l.match(/.+?(?:[.?!:](?=\s|$)|$)/g).map((s) => s.trim()).filter(Boolean); let k = 0; return parts.map((p) => { const w = times[i].w, a = T.L(i) + w[k][1]; k += p.split(/\s+/).length; return [a, k < w.length ? T.L(i) + w[k][1] : T.E(i) + 0.25, p]; }); });
  return { ...made, id, length, cues, n, title, begin: T.L(0), voice: script.map((_, i) => T.L(i)), sounds: made.sounds.filter(([, a]) => a < length - 0.3) };
}
export function stage(place, one) {
  const [c, q] = room(W * SHARP, H * SHARP); c.style.cssText = `width:${W}px;height:${H}px;display:block`; place.replaceChildren(c); g = q;
  set = (t) => {
    g.setTransform(SHARP, 0, 0, SHARP, 0, 0); g.globalAlpha = 1; const z = 1.02 + 0.05 * t / one.length; g.drawImage(back, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z);
    // the rain: thin and dark, so that nothing in front of it gets lost
    for (let i = 0; i < 46; i++) { const x = rnd(i + 5) * 1300 - 20, v = 26 + 60 * rnd(i + 60), long = 7 + Math.floor(12 * rnd(i + 90)), y = ((rnd(i + 30) * 1500 + t * v) % (H + long * 20 + 60)) - 30, s = 9 + 7 * rnd(i + 12); for (let r = 0; r < long; r++) { const k = Math.floor(rnd(i * 7 + r + Math.floor(t * 0.8 + rnd(r))) * SIGNS.length); g.globalAlpha = (r === 0 ? 0.34 : 0.20 * (1 - r / long)) * (0.4 + 0.6 * rnd(i + 77)); g.drawImage(sheets[r === 0 ? 'head' : 'data'], k * 24, 0, 24, 32, x, y - r * s * 1.3, s, s * 1.33); } } g.globalAlpha = 1;
    const o = go(t, 0.3, 0.5) - go(t, one.begin - 0.55, 0.35); if (o > 0) { text(640, 262, 'Data collection & preparation', { size: 28, f: LEAF, o, font: MONO }); text(640, 356, one.title, { size: Math.min(76, 76 * 1000 / width(one.title, 76, 700, MONO)), w: 700, font: MONO, o }); text(640, 420, `Level ${one.n}`, { size: 27, f: SOFT, o }); }
    one.art(t); const lid = Math.max(1 - go(t, 0, 0.45), go(t, one.length - 0.45, 0.45)); if (lid > 0) { g.globalAlpha = 1; g.fillStyle = `rgba(0,3,1,${lid.toFixed(3)})`; g.fillRect(0, 0, W, H); }
  };
}
export const draw = (t) => set(t);
