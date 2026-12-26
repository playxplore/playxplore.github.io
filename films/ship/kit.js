// The stage of the films of "How to build and ship an AI app": the hangar in the background, and in front of it the two programs that talk to each other.
// Every picture is worked out from the time alone, so pictures can be made in any order. films/ship.json has the words, films/ship/scenes.js says what happens.
import { clamp, mix, ease, go, pop, rnd } from '../space/kit.js';
import { clock, along, between } from '../rail/kit.js';
import { colours } from '../../js/python/desk.js';
export { clamp, mix, ease, go, pop, along, between };

export const W = 1280, H = 720, INK = '#fbf0dc', DARK = '#241508', GOLD = '#e9b567', SOFT = '#d3c1a2', RED = '#ff9f85', GREEN = '#9bdcae', PAPER = '#f7ecd6', MONO = 'Menlo, Consolas, monospace', HEAD = 'Josefin, sans-serif', SANS = 'Barlow, sans-serif', CH = 0.602;
const SHARP = 2, room = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let g = null, set = null, back = null;
export async function ready() {
  await Promise.all([['600', 'Barlow'], ['800', 'Barlow'], ['700', 'Josefin']].map(([w, f]) => document.fonts.load(`${w} 40px ${f}`)));
  const i = new Image(); i.src = 'art/ship/part-2.webp'; await i.decode(); const [c, q] = room(W, H), k = Math.max(W / i.width, H / i.height) * 1.06; q.filter = 'blur(5px)'; q.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); q.filter = 'none'; q.fillStyle = 'rgba(19,12,6,.66)'; q.fillRect(0, 0, W, H); back = c;
}

/* ---------- drawing ---------- */
export const fade = (o, f) => { if (o <= 0.004) return; const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, o); f(); g.globalAlpha = was; };
// f is drawn with (x, y) as its middle, k times as big
export const at = (x, y, k, f) => { if (k <= 0.01) return; g.save(); g.translate(x, y); g.scale(k, k); f(); g.restore(); };
export const text = (x, y, s, { size = 30, w = 600, f = INK, a = 'center', font = SANS, o = 1 } = {}) => fade(o, () => { g.font = `${w} ${size}px ${font}`; g.textAlign = a; g.fillStyle = f; g.fillText(s, x, y); });
export const width = (s, size, w = 600, font = SANS) => { const [, q] = (width.pen ||= room(4, 4)); q.font = `${w} ${size}px ${font}`; return q.measureText(s).width; };
export const box = (x, y, w, h, f, { r = 4, line = '', thick = 2, deep = 0 } = {}) => { g.save(); if (deep) { g.shadowColor = '#000b'; g.shadowBlur = deep; g.shadowOffsetY = deep / 2; } g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } g.restore(); if (line) { g.strokeStyle = line; g.lineWidth = thick; g.stroke(); } };
export const dot = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const path = (points, f, thick = 3) => { g.strokeStyle = f; g.lineWidth = thick; g.lineCap = g.lineJoin = 'round'; g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
export const oval = (x, y, a, b, f, { line = '', thick = 2, from = 0, to = 7 } = {}) => { g.beginPath(); g.ellipse(x, y, a, b, 0, from, to); if (f) { g.fillStyle = f; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = thick; g.stroke(); } };
// what f draws is only seen inside this box
export const cut = (x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(); g.restore(); };
const TINT = { 'k-text': '#ffd58f', 'k-word': '#ff9f85', 'k-num': '#cdb2f0', 'k-call': '#8fd8cf', 'k-note': SOFT }, known = {};
const tokens = (src) => (known[src] ||= (() => { const out = [], walk = (n, c) => { if (typeof n === 'string') out.push([n, c]); else if (n.nodeType === 3) out.push([n.data, c]); else for (const x of n.childNodes) walk(x, TINT[n.className] || c); }; colours(src).forEach((n) => walk(n, INK)); return out; })());
export function code(x, y, src, { size = 27, upto = 1e4, o = 1, caret = false } = {}) {
  let n = 0; fade(o, () => { g.font = `400 ${size}px ${MONO}`; g.textAlign = 'left'; for (const [s, c] of tokens(src)) { const part = s.slice(0, Math.max(0, Math.floor(upto) - n)); if (part) { g.fillStyle = c; g.fillText(part, x + n * size * CH, y); } n += s.length; } if (caret) { g.fillStyle = GOLD; g.fillRect(x + Math.min(n, Math.floor(upto)) * size * CH + 2, y - size * 0.8, 3, size); } });
}
export const typed = (x, y, src, t, from, long, more = {}) => { if (t < from) return; const n = clamp((t - from) / long) * src.length; code(x, y, src, { ...more, upto: n, caret: n < src.length }); };
// a term: a tag of brass, with a line to what it means. x, y: its middle
export function term(x, y, s, k, { to = null, o = 1, size = 32, from = null } = {}) {
  if (k <= 0) return; const w = width(s, size, 700, HEAD) + size * 1.1, h = size * 1.5; fade(o * clamp(k * 2), () => {
    if (to) { const a = from || [clamp(to[0], x - w / 2 + 14, x + w / 2 - 14), y + Math.sign(to[1] - y) * h / 2], u = clamp(k), b = [mix(a[0], to[0], u), mix(a[1], to[1], u)]; path([a, b], GOLD, 3); dot(b[0], b[1], 5.5, GOLD); }
    at(x, y, 0.7 + 0.3 * k, () => { box(-w / 2, -h / 2, w, h, GOLD, { r: 3, deep: 14 }); text(0, size * 0.3, s, { size, w: 700, f: DARK, font: HEAD }); }); });
}
// a request: its method and its path. hot: [method, path] how strongly each is marked, bad: 0 to 1, tail: how much of the path's end is still there
export const VERB = '#2b6ca3', askWidth = (p, size = 26) => 74 + p.length * size * CH + 30;
export function request(x, y, p, { k = 1, o = 1, hot = [0, 0], bad = 0, last = 0, tail = 1 } = {}) {
  const w = askWidth(p), h = 52; fade(o, () => at(x, y, k, () => {
    box(-w / 2, -h / 2, w, h, PAPER, { deep: 18, line: bad > 0.5 ? '#c5432c' : '', thick: 3 }); box(-w / 2 + 8, -h / 2 + 9, 62, h - 18, VERB, { r: 3 }); text(-w / 2 + 39, 7.5, 'GET', { size: 22, w: 800, f: '#fff' });
    if (hot[0] > 0) fade(hot[0], () => box(-w / 2 + 5, -h / 2 + 6, 68, h - 12, '', { line: '#ffb52e', thick: 4 })); if (hot[1] > 0) fade(hot[1], () => box(-w / 2 + 77, -h / 2 + 6, w - 84, h - 12, '#f4c876'));
    const cut = p.length - last, X = -w / 2 + 84; g.font = `700 26px ${MONO}`; g.textAlign = 'left'; g.fillStyle = DARK; g.fillText(p.slice(0, cut), X, 9); if (last) fade(tail, () => { g.fillStyle = bad > 0.5 ? '#b0301a' : DARK; g.fillText(p.slice(cut), X + cut * 26 * CH, 9); }); }));
}
// a response: its status, and what's in it
export function response(x, y, status, body, { k = 1, o = 1 } = {}) {
  const good = status < 300, s = good ? `${status} OK` : String(status), b = width(s, 21, 800) + 22, w = b + 26 + body.length * 20 * CH + 12, h = 50; fade(o, () => at(x, y, k, () => { box(-w / 2, -h / 2, w, h, PAPER, { deep: 18 }); box(-w / 2 + 8, -h / 2 + 8, b, h - 16, good ? '#1f7044' : '#a8341f', { r: 3 }); text(-w / 2 + 8 + b / 2, 7.5, s, { size: 21, w: 800, f: '#fff' }); g.font = `400 20px ${MONO}`; g.textAlign = 'left'; g.fillStyle = DARK; g.fillText(body, -w / 2 + b + 22, 7); }));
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
    g.setTransform(SHARP, 0, 0, SHARP, 0, 0); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; const z = 1.03 + 0.05 * t / one.length; g.drawImage(back, W / 2 - W * z / 2, H / 2 - H * z / 2 - 6, W * z, H * z);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const x = ((rnd(i + 40) * 1500 + t * (5 + 10 * rnd(i))) % 1500) - 100, y = 60 + 600 * rnd(i + 80) + 12 * Math.sin(t * 0.5 + i * 2); dot(x, y, 0.8 + 1.4 * rnd(i + 7), `rgba(255,214,150,${(0.08 + 0.18 * rnd(i + 3)).toFixed(2)})`); } g.restore();
    const o = go(t, 0.3, 0.5) - go(t, one.begin - 0.55, 0.35); if (o > 0) { text(640, 262, 'How to build and ship an AI app', { size: 29, f: GOLD, o }); text(640, 358, one.title, { size: Math.min(76, 76 * 980 / width(one.title, 76, 700, HEAD)), w: 700, font: HEAD, o }); text(640, 424, `Level ${one.n}`, { size: 27, f: SOFT, o }); }
    one.art(t); const lid = Math.max(1 - go(t, 0, 0.45), go(t, one.length - 0.45, 0.45)); if (lid > 0) { g.fillStyle = `rgba(19,12,6,${lid.toFixed(3)})`; g.fillRect(0, 0, W, H); }
  };
}
export const draw = (t) => set(t);
