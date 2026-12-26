// The stage of the films of "Python, part 2": the board of slate in the stepwell and the empty tiles are computed by tools/light (films.js there).
// On the board stand code, strings with one tile for every character, brass labels, and names that are tied to their values.
// Every picture is worked out from the time alone. films/python2.json has the words, films/python2/scenes.js says what happens.
import { clamp, mix, ease, go, pop, rnd } from '../space/kit.js';
import { clock, along, between } from '../rail/kit.js';
import { colours } from '../../js/python/desk.js';
import { BOARD, TILE } from '../../tools/light/films.js';
export { clamp, mix, ease, go, pop, rnd, along, between };

export const W = 1280, H = 720, CREAM = '#f8f1e0', GOLD = '#ffcf5e', DIM = '#a9b3ad', RED = '#ff8a66', TEAL = '#7fe3d2', GREEN = '#a5dd8d', MONO = 'Menlo, Cascadia Mono, Consolas, monospace', HEAD = 'Optima, Candara, Outfit, sans-serif', SANS = 'Barlow, sans-serif', CH = 0.602;
const SHARP = 2, TALL = TILE.y / TILE.x, pic = {}, room = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext('2d')]; };
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`no ${src}`)); i.src = src; });
let g = null, set = null;      // g: the picture that's being drawn

/* ---------- what lies ready ---------- */
const PX = 200, blanks = { stone: [], brass: [] }, faces = {}, shades = [];
// where a point of the scene stands in the picture
export const seen = (x, y, z = 0) => { const k = 17 / (17 - z); return [640 + x * k * BOARD.unit, 360 - (4.2 + (y - 4.2) * k) * BOARD.unit]; };
export async function ready() {
  await Promise.all([[600, 'Barlow'], [700, 'Barlow'], [800, 'Barlow']].map(([w, f]) => document.fonts.load(`${w} 40px ${f}`)));
  [pic.board, pic.on, pic.tiles] = await Promise.all(['board', 'board-on', 'tiles'].map((n) => load(`films/python2/${n}.webp`)));
  const k = pic.tiles.width / (TILE.cols * TILE.w), w = TILE.x * 2, h = TILE.y * 2;
  for (const [row, kind] of ['stone', 'brass'].entries()) for (let i = 0; i < TILE.cols; i++) {
    const [c, q] = room(PX, PX * TALL); q.beginPath(); q.roundRect(1, 1, PX - 2, PX * TALL - 2, 9); q.clip();
    q.drawImage(pic.tiles, (i * TILE.w + (TILE.w - w) / 2) * k, (row * TILE.h + (TILE.h - h) / 2) * k, w * k, h * k, 0, 0, PX, PX * TALL); blanks[kind].push(c);
  }
  for (let i = 0; i <= 10; i++) { const [c, q] = room(140, 100 * TALL + 40); q.filter = `blur(${(1.2 + 1.1 * i).toFixed(1)}px)`; q.fillStyle = '#05080a'; q.beginPath(); q.roundRect(20, 20, 100, 100 * TALL, 5); q.fill(); shades.push(c); }
  // the places around the two lamps, lit by them, with a soft edge
  pic.lit = BOARD.lamps.map(([x, y]) => { const [cx, cy] = seen(x, y + 0.2, 0.3), r = 215, [c, q] = room(r * 4, r * 4), f = pic.on.width / W; q.drawImage(pic.on, (cx - r) * f, (cy - r) * f, 2 * r * f, 2 * r * f, 0, 0, r * 4, r * 4); q.globalCompositeOperation = 'destination-in'; const m = q.createRadialGradient(r * 2, r * 2, r * 0.7, r * 2, r * 2, r * 1.96); m.addColorStop(0, '#000'); m.addColorStop(1, '#0000'); q.fillStyle = m; q.fillRect(0, 0, r * 4, r * 4); return [c, cx - r, cy - r, r * 2]; });
}
// a tile with its letter cut into it. A space is an empty frame of brass
function face(kind, ch, nr) {
  const key = kind + ch + nr; if (faces[key]) return faces[key]; const [c, q] = room(PX, PX * TALL), h = PX * TALL;
  if (ch === ' ') {
    const pale = kind === 'brass' ? '#ffd97f' : '#d9a94a'; q.fillStyle = 'rgba(6,9,10,.34)'; q.fillRect(6, 6, PX - 12, h - 12); q.lineWidth = 9; q.strokeStyle = '#3a2a10'; q.strokeRect(11, 12, PX - 20, h - 20); q.strokeStyle = pale; q.lineWidth = 7; q.strokeRect(8, 8, PX - 18, h - 18);
  } else {
    q.drawImage(blanks[kind][nr % TILE.cols], 0, 0); q.font = `700 134px ${MONO}`; q.textAlign = 'center'; const y = h / 2 + 47;
    q.fillStyle = kind === 'brass' ? 'rgba(255,240,196,.75)' : 'rgba(255,252,240,.9)'; q.fillText(ch, PX / 2 + 4, y + 5); q.fillStyle = kind === 'brass' ? '#38210a' : '#2c1c12'; q.fillText(ch, PX / 2, y);
  }
  return (faces[key] = c);
}

/* ---------- drawing on the board ---------- */
// what's drawn in f is o as strong
export const fade = (o, f) => { if (o <= 0.004) return; const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, o); f(); g.globalAlpha = was; };
export const text = (x, y, s, { size = 30, w = 600, f = CREAM, a = 'center', font = SANS, o = 1 } = {}) => fade(o, () => { g.font = `${w} ${size}px ${font}`; g.textAlign = a; g.fillStyle = f; g.fillText(s, x, y); });
export const width = (s, size, w = 600, font = SANS) => { const [, q] = (width.pen ||= room(4, 4)); q.font = `${w} ${size}px ${font}`; return q.measureText(s).width; };
const TINT = { 'k-text': GOLD, 'k-word': '#ff9a6b', 'k-num': '#ffd98a', 'k-call': '#7fe3d2', 'k-note': DIM }, known = {};
const tokens = (src) => (known[src] ||= (() => { const out = [], walk = (n, c) => { if (typeof n === 'string') out.push([n, c]); else if (n.nodeType === 3) out.push([n.data, c]); else for (const x of n.childNodes) walk(x, TINT[n.className] || c); }; colours(src).forEach((n) => walk(n, CREAM)); return out; })());
// a line of code with the colours of the pages. upto: how many letters are typed already
export function code(x, y, src, { size = 36, upto = 1e4, o = 1, caret = false } = {}) {
  let n = 0; fade(o, () => { g.font = `400 ${size}px ${MONO}`; g.textAlign = 'left'; g.shadowColor = '#0009'; g.shadowBlur = 5; g.shadowOffsetY = 2; for (const [s, c] of tokens(src)) { const part = s.slice(0, Math.max(0, Math.floor(upto) - n)); if (part) { g.fillStyle = c; g.fillText(part, x + n * size * CH, y); } n += s.length; } g.shadowColor = '#0000'; if (caret) { g.fillStyle = GOLD; g.fillRect(x + Math.min(n, Math.floor(upto)) * size * CH + 2, y - size * 0.8, 3.5, size); } });
}
// typed: a line that somebody types from a moment on. Returns nothing before it
export const typed = (x, y, src, t, from, long, more = {}) => { if (t < from) return; const n = clamp((t - from) / long) * src.length; code(x, y, src, { ...more, upto: n, caret: n < src.length }); };

/* ---------- tiles ---------- */
// { c: its letter, x, y: its middle, s: how wide, kind: stone or brass, lift: how high above the board, turn, flip: 0 to 1 it turns over (then it shows to), o, hot: how strongly it glows, f: with which colour }
export function tiles(list) {
  const all = list.filter((q) => (q.o ?? 1) > 0.004), low = all.filter((q) => !(q.lift > 0.02)), high = all.filter((q) => q.lift > 0.02).sort((a, b) => a.lift - b.lift);
  const shade = (q) => { const l = q.lift || 0, d = q.s * (0.17 + 0.55 * l), e = 1 + 0.10 * l, k = q.s / 100 * e; if (q.c === ' ' && !l) return; g.save(); g.globalAlpha *= (q.o ?? 1) * (q.c === ' ' ? 0.22 : 0.62) * (1 - 0.35 * l); g.translate(q.x + d, q.y + d * 0.9); g.rotate(q.turn || 0); g.scale(k * Math.max(0.05, Math.abs(Math.cos(Math.PI * (q.flip || 0)))), k); g.drawImage(shades[Math.min(10, Math.round(l * 10))], -70, -50 * TALL - 20); g.restore(); };
  const top = (q, i) => {
    const l = q.lift || 0, e = 1 + 0.10 * l, u = q.flip || 0, c = u > 0.5 && q.to ? q.to : q.c, side = Math.abs(Math.cos(Math.PI * u)), h = q.s * TALL; g.save(); g.globalAlpha *= q.o ?? 1; g.translate(q.x, q.y); g.rotate(q.turn || 0); g.scale(e * Math.max(0.03, side), e); g.drawImage(face(q.kind || 'stone', c, q.nr ?? i), -q.s / 2, -h / 2, q.s, h);
    if (u > 0 && u < 1) { g.fillStyle = `rgba(20,12,6,${(0.45 * (1 - side)).toFixed(3)})`; g.fillRect(-q.s / 2, -h / 2, q.s, h); }
    if (q.hot > 0) { g.globalAlpha *= q.hot; if (c === ' ') { g.fillStyle = q.f || 'rgba(255,190,60,.72)'; g.fillRect(-q.s / 2 + 2, -h / 2 + 2, q.s - 4, h - 4); } else { g.globalCompositeOperation = 'multiply'; g.fillStyle = q.f || '#ffc24a'; g.beginPath(); g.roundRect(-q.s / 2, -h / 2, q.s, h, q.s * 0.045); g.fill(); g.globalCompositeOperation = 'source-over'; } g.strokeStyle = '#ffe39a'; g.lineWidth = 2; g.beginPath(); g.roundRect(-q.s / 2 - 1, -h / 2 - 1, q.s + 2, h + 2, q.s * 0.06); g.stroke(); }
    g.restore();
  };
  low.forEach(shade); low.forEach(top); high.forEach((q, i) => { shade(q); top(q, i); });
}
// where the characters of a string stand. x: the left edge of the first tile, y: the middle
export const STEP = 1.06, spots = (s, x, y, size) => [...s].map((c, i) => ({ c, nr: i * 3 + s.length, x: x + size * (0.5 + i * STEP), y, s: size }));
export const long = (n, size) => size * (n * STEP - (STEP - 1));      // how wide n tiles are
// a tile that comes from above and is set down
export const lands = (q, t, at, more = {}) => { const u = clamp((t - at) / 0.32), d = 1 - (1 - (1 - u) ** 3); return { ...q, o: clamp((t - at) / 0.12), lift: d * 0.9, y: q.y - d * 46, ...more }; };
// a tile that comes off the board and falls
export const falls = (q, t, at, way = 1) => { const u = t - at; return u <= 0 ? q : { ...q, y: q.y + 420 * u * u, x: q.x + way * 46 * u, turn: way * 1.5 * u, lift: clamp(0.15 + u), o: (q.o ?? 1) * clamp(1 - (u - 0.16) / 0.34) }; };
// a quotation mark, a bracket or a comma beside the tiles
export const mark = (x, y, s, size, { f = GOLD, o = 1 } = {}) => text(x, y + (s === '"' ? size * 0.50 : s === ',' ? size * 0.36 : size * 0.40), s, { size: size * (s === '"' ? 1.0 : 1.12), w: 700, font: MONO, f, o });
export const quotes = (a, b, y, size, o = 1) => { mark(a - size * 0.36, y, '"', size, { o }); mark(b + size * 0.36, y, '"', size, { o }); };

/* ---------- brass labels ---------- */
function metal(w, h) { const m = g.createLinearGradient(0, -h / 2, 0, h / 2); m.addColorStop(0, '#fbe3a0'); m.addColorStop(0.12, '#f0c568'); m.addColorStop(0.62, '#dda743'); m.addColorStop(1, '#b67c22'); g.save(); g.shadowColor = '#000b'; g.shadowBlur = 9; g.shadowOffsetX = 5 * SHARP / 2; g.shadowOffsetY = 6 * SHARP / 2; g.fillStyle = m; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 4); g.fill(); g.restore(); g.strokeStyle = '#7d5412'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(-w / 2 + 5.5, -h / 2 + 5.5, w - 11, h - 11, 2); g.stroke(); g.strokeStyle = '#fff0c4aa'; g.lineWidth = 1; g.beginPath(); g.roundRect(-w / 2 + 6.6, -h / 2 + 6.6, w - 13, h - 13, 2); g.stroke(); }
const rod = (a, b, c, d, u = 1) => { const x = mix(a, c, u), y = mix(b, d, u); g.lineCap = 'round'; for (const [w, f, o] of [[8, '#0007', 3], [5.5, '#7d5412', 0], [3, '#f3cd78', -0.6]]) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.moveTo(a + o, b + o); g.lineTo(x + o, y + o); g.stroke(); } };
// the real term, tied to the thing that it names. k: 0 to 1 while it comes. to: where its rod ends
export function label(x, y, s, k, { to = null, size = 44, mono = false, o = 1, from = null } = {}) {
  if (k <= 0 || o <= 0) return; const font = mono ? MONO : HEAD, w = width(s, size, 700, font) + size * 1.15, h = size * 1.55, u = clamp(k);
  fade(o, () => { if (to) { const [a, b] = from || [clamp(to[0], x - w / 2 + 16, x + w / 2 - 16), y + Math.sign(to[1] - y) * (h / 2 - 3)]; rod(a, b, to[0], to[1], ease(u)); g.fillStyle = '#7d5412'; g.beginPath(); g.arc(mix(a, to[0], ease(u)), mix(b, to[1], ease(u)), 7, 0, 7); g.fill(); g.fillStyle = '#ffdf92'; g.beginPath(); g.arc(mix(a, to[0], ease(u)) - 0.8, mix(b, to[1], ease(u)) - 0.8, 4.6, 0, 7); g.fill(); } g.save(); g.translate(x, y); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.globalAlpha *= clamp(k * 2); metal(w, h); g.font = `700 ${size}px ${font}`; g.textAlign = 'center'; g.fillStyle = '#fff3cfb0'; g.fillText(s, 1, size * 0.34 + 1.4); g.fillStyle = '#2b1a08'; g.fillText(s, 0, size * 0.34); g.restore(); });
}
// the name of a variable: a small label that hangs on its value. x: its left edge, y: its middle
export function name(x, y, s, { o = 1, size = 28, down = 19, k = 1, lift = 0 } = {}) { const w = size * CH * s.length + 30, h = size * 1.5; fade(o * clamp(k * 2), () => { if (down) rod(x + 22, y + h / 2 - 4, x + 22, y + h / 2 + down, clamp(k)); g.save(); g.translate(x + w / 2, y); g.scale(1 + 0.12 * lift, 1 + 0.12 * lift); metal(w, h); g.font = `700 ${size}px ${MONO}`; g.textAlign = 'center'; g.fillStyle = '#2b1a08'; g.fillText(s, 0, size * 0.35); g.restore(); }); return w; }

/* ---------- slabs, frames, arrows and light: for everything that isn't a string ---------- */
// a slab of stone or brass in any size: its ends come from a tile, and the middle is stretched
const skins = {};
function skin(kind, w, h, nr) {
  const key = [kind, Math.round(w), Math.round(h), nr % TILE.cols].join(); if (skins[key]) return skins[key]; const [c, q] = room(w * SHARP, h * SHARP), b = blanks[kind][nr % TILE.cols], k = c.height / b.height, cap = 44, e = cap * k; q.beginPath(); q.roundRect(0, 0, c.width, c.height, 9); q.clip();
  q.drawImage(b, 0, 0, cap, b.height, 0, 0, e, c.height); q.drawImage(b, cap, 0, b.width - cap * 2, b.height, e - 0.5, 0, c.width - 2 * e + 1, c.height); q.drawImage(b, b.width - cap, 0, cap, b.height, c.width - e, 0, e, c.height); return (skins[key] = c);
}
// a value, a file, a class: x, y: its middle. k: 0 to 1 while it comes, hot: how strongly it glows, f: with which colour, small: a second line
export function slab(x, y, s, { size = 32, kind = 'stone', w = 0, h = 0, k = 1, o = 1, hot = 0, f = '#ffc24a', mono = true, lift = 0, nr = 0, small = '', turn = 0 } = {}) {
  const font = mono ? MONO : HEAD, W0 = w || width(s, size, 700, font) + size * 1.15, H0 = h || size * (small ? 2.3 : 1.72); if (k <= 0 || o <= 0) return W0; const e = (0.62 + 0.38 * k) * (1 + 0.07 * lift), d = 6 + 16 * lift;
  fade(o * clamp(k * 2.4), () => { g.save(); g.translate(x, y - lift * 12); g.rotate(turn); g.scale(e, e); g.save(); g.shadowColor = '#000c'; g.shadowBlur = 8 + 16 * lift; g.shadowOffsetX = d; g.shadowOffsetY = d; g.fillStyle = '#5a4630'; g.beginPath(); g.roundRect(-W0 / 2 + 1, -H0 / 2 + 1, W0 - 2, H0 - 2, 4); g.fill(); g.restore(); g.drawImage(skin(kind, W0, H0, nr), -W0 / 2, -H0 / 2, W0, H0);
    if (hot > 0.01) { g.save(); g.globalAlpha *= clamp(hot); g.globalCompositeOperation = 'multiply'; g.fillStyle = f; g.beginPath(); g.roundRect(-W0 / 2, -H0 / 2, W0, H0, 4); g.fill(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#ffe39a'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(-W0 / 2 - 1, -H0 / 2 - 1, W0 + 2, H0 + 2, 5); g.stroke(); g.restore(); }
    const base = small ? -size * 0.12 : size * 0.35; g.textAlign = 'center'; g.font = `700 ${size}px ${font}`; g.fillStyle = kind === 'brass' ? '#fff3cf99' : '#fffbeeb0'; g.fillText(s, 1.1, base + 1.6); g.fillStyle = kind === 'brass' ? '#2b1a08' : '#2c1c12'; g.fillText(s, 0, base); if (small) { g.font = `600 ${size * 0.68}px ${SANS}`; g.fillText(small, 0, size * 0.72); } g.restore(); }); return W0;
}
// a place for things: a folder, a list, the memory. x, y: its left upper corner
export function frame(x, y, w, h, { title = '', o = 1, k = 1, f = '#d9a94a', hot = 0, size = 24, mono = true, dash = false, deep = 0.34 } = {}) {
  if (k <= 0 || o <= 0) return; fade(o * clamp(k * 2), () => { g.save(); g.translate(x + w / 2, y + h / 2); g.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); g.translate(-w / 2, -h / 2); g.fillStyle = `rgba(6,9,10,${deep})`; g.beginPath(); g.roundRect(0, 0, w, h, 5); g.fill(); if (hot > 0.01) { g.save(); g.globalAlpha *= clamp(hot); g.fillStyle = 'rgba(255,190,60,.20)'; g.fill(); g.restore(); } g.strokeStyle = f; g.lineWidth = 2 + 2 * clamp(hot); if (dash) g.setLineDash([9, 8]); g.stroke(); g.setLineDash([]); if (title) { g.font = `700 ${size}px ${mono ? MONO : SANS}`; g.textAlign = 'left'; g.fillStyle = f === '#d9a94a' ? GOLD : f; g.fillText(title, 14, size * 1.28); } g.restore(); });
}
// from a to b. u: how far it has come. bend: how far its middle lies beside the straight line
export function arrow(a, b, u, { f = GOLD, bend = 0, w = 4.5, o = 1, head = true, dash = false } = {}) {
  if (u <= 0 || o <= 0) return; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, m = [(a[0] + b[0]) / 2 - dy / L * bend * 2, (a[1] + b[1]) / 2 + dx / L * bend * 2], P = (s) => [(1 - s) ** 2 * a[0] + 2 * s * (1 - s) * m[0] + s * s * b[0], (1 - s) ** 2 * a[1] + 2 * s * (1 - s) * m[1] + s * s * b[1]], e = ease(u), n = 28;
  fade(o, () => { const [ex, ey] = P(e), [px, py] = P(Math.max(0, e - 0.03)), q = Math.atan2(ey - py, ex - px), size = head ? w * 3.4 : 0, back = Math.min(1, size / L), stop = Math.max(0, e - back * 0.75); for (const [c, wide, off] of [['#0008', w + 1.5, 3], [f, w, 0]]) { g.strokeStyle = c; g.fillStyle = c; g.lineWidth = wide; g.lineCap = 'round'; if (dash) g.setLineDash([2, 13]); g.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = P(stop * i / n); i ? g.lineTo(x + off, y + off) : g.moveTo(x + off, y + off); } g.stroke(); g.setLineDash([]); if (head) { g.beginPath(); g.moveTo(ex + off, ey + off); for (const s of [-1, 1]) g.lineTo(ex + off - size * Math.cos(q + s * 0.46), ey + off - size * Math.sin(q + s * 0.46)); g.closePath(); g.fill(); } } });
}
// a bar of light, for example behind a line of code
export const light = (x, y, w, h, o, f = '255,190,60') => fade(o, () => { const m = g.createLinearGradient(x, 0, x + w, 0); m.addColorStop(0, `rgba(${f},.42)`); m.addColorStop(1, `rgba(${f},.10)`); g.fillStyle = m; g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill(); });
// several lines of code. at: when they're typed, one time for each line, or one for all of them. lit: [[line, from, to, colour], …]. x: left, y: the first line
export function block(x, y, lines, t, { at = 0, size = 28, gap = 1.52, pace = 0.028, lit = [], wide = 0, o = 1 } = {}) {
  const W0 = wide || Math.max(...lines.map((s) => s.length)) * size * CH + 28; fade(o, () => { for (const [i, a, b, f] of lit) light(x - 14, y + i * size * gap - size * 1.06, W0, size * 1.46, between(t, a, b, 0.22), f); let from = Array.isArray(at) ? 0 : at; lines.forEach((s, i) => { const a = Array.isArray(at) ? at[i] : from, long = Math.max(0.12, s.trim().length * pace); if (t >= a) typed(x, y + i * size * gap, s, t, a, long, { size }); from += long + 0.06; }); });
}
// yes or no: a tick or a cross, drawn like with chalk
export const tick = (x, y, yes, k, { size = 26, o = 1 } = {}) => { if (k <= 0) return; const u = clamp(k), way = yes ? [[-0.9, 0.05], [-0.25, 0.7], [1, -0.8]] : null; fade(o, () => { for (const [c, w, off] of [['#0009', size * 0.32, 3], [yes ? GREEN : RED, size * 0.26, 0]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); if (yes) { const [a, b, d] = way.map(([p, q]) => [x + p * size + off, y + q * size + off]); g.moveTo(...a); const v = clamp(u * 2.4), z = clamp((u - 0.42) / 0.58); g.lineTo(mix(a[0], b[0], v), mix(a[1], b[1], v)); if (z > 0) g.lineTo(mix(b[0], d[0], z), mix(b[1], d[1], z)); } else { const s = size * 0.72, v = clamp(u * 2), z = clamp(u * 2 - 1); g.moveTo(x - s + off, y - s + off); g.lineTo(x - s + 2 * s * v + off, y - s + 2 * s * v + off); if (z > 0) { g.moveTo(x + s + off, y - s + off); g.lineTo(x + s - 2 * s * z + off, y - s + 2 * s * z + off); } } g.stroke(); } }); };
// a clock without numbers. h, m: where its hands stand
export const dial = (x, y, r, h, m, { o = 1, k = 1, f = '#f3e6c8' } = {}) => { if (k <= 0) return; fade(o * clamp(k * 2), () => { g.save(); g.translate(x, y); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); g.shadowColor = '#000b'; g.shadowBlur = 12; g.shadowOffsetX = 8; g.shadowOffsetY = 8; g.fillStyle = '#b67c22'; g.beginPath(); g.arc(0, 0, r + 7, 0, 7); g.fill(); g.shadowColor = '#0000'; g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#4a3320'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 2.5 : 5; g.beginPath(); g.moveTo(Math.sin(a) * r * 0.86, -Math.cos(a) * r * 0.86); g.lineTo(Math.sin(a) * r * 0.94, -Math.cos(a) * r * 0.94); g.stroke(); } for (const [a, l, w, c] of [[(h + m / 60) * Math.PI / 6, 0.52, r * 0.1, '#2c1c12'], [m * Math.PI / 30, 0.8, r * 0.065, '#a33d1c']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * r * l, -Math.cos(a) * r * l); g.stroke(); } g.fillStyle = '#2c1c12'; g.beginPath(); g.arc(0, 0, r * 0.08, 0, 7); g.fill(); g.restore(); }); };
// a ring of light around something round
export const ring = (x, y, r, o) => fade(o, () => { g.save(); g.shadowColor = '#ffb73a'; g.shadowBlur = 34; g.strokeStyle = '#ffdc86'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore(); });
export const pen = () => g;      // for a drawing of your own
// something moves from a to b in an arc. Gives where it is, how high, and how far it has come
export const fly = (t, from, long, a, b, up = 40) => { const u = ease((t - from) / long), v = Math.sin(Math.PI * u); return { x: mix(a[0], b[0], u), y: mix(a[1], b[1], u) - up * v, lift: 0.7 * v, u }; };
// plain text with letters of the same width, for letters that somebody wrote and for what a program prints
export const plain = (x, y, s, { size = 32, f = CREAM, o = 1, a = 'left', upto = 1e4 } = {}) => text(x, y, s.slice(0, Math.max(0, Math.floor(upto))), { size, w: 400, f, a, font: MONO, o });
// the place of a letter in a line of code
export const inCode = (x, n, size) => x + n * size * CH;
// a line under or through something
export const stroke = (x1, x2, y, u, { f = GOLD, w = 4, o = 1 } = {}) => { if (u <= 0) return; fade(o, () => { g.strokeStyle = f; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y); g.lineTo(mix(x1, x2, ease(u)), y); g.stroke(); }); };

/* ---------- a film ---------- */
// the camera of most films: it comes a little closer when the first word is said. moves: [[when, x, y, zoom], …]
export const calm = (T, moves = []) => { const all = [[T.L(0) - 0.3, 600, 322, 1.12, 1.2], ...moves.map((m) => [...m, 1])], of = (i, from) => [from, ...all.map((m) => [m[0], m[i], m[4]])]; return [of(1, 640), of(2, 360), of(3, 1)]; };
// moments for a film: S(i, word) a word is said, P it pops up then, G it comes slowly, H(a, b) from one moment to another
export const beat = (T) => (t) => { const S = (i, w, n) => T.S(i, w, n) - 0.08; return { S, P: (i, w, d = 0, n) => pop(t, S(i, w, n) + d, 0.42), G: (i, w, d = 0, long = 0.45, n) => go(t, S(i, w, n) + d, long), H: (a, b) => between(t, a, b, 0.24), act: (from, to) => between(t, from == null ? -9 : T.L(from) - 0.42, to == null ? 1e4 : T.L(to) - 0.42 + 0.02, 0.32) }; };
// sounds: [kind, when, how loud, how long, how many]. stones: something is set down at each of these moments
export const stones = (list, v = 0.5) => list.map((a) => ['stone', a + 0.22, v]), keys = (at, letters) => ['keys', at, 0.55, Math.max(0.3, letters * 0.028), Math.max(4, Math.round(letters / 2.4))], slide = (at, d = 0.6) => ['slide', at, 0.5, d];
// made: { cam: [ways of x, y and zoom], licks: [when, …], art(t), sounds, poster, after }
export function film(id, make, { lines: script, n, title }, times) {
  const first = make(clock(times, {}, 0.9, 2)), T = clock(times, first.rests || {}, 0.9, 2), made = make(T), length = T.E(script.length - 1) + (made.after || 2.4);
  const cues = script.flatMap((l, i) => { const parts = l.match(/.+?(?:[.?!:](?=\s|$)|$)/g).map((s) => s.trim()).filter(Boolean); let k = 0; return parts.map((p) => { const w = times[i].w, a = T.L(i) + w[k][1]; k += p.split(/\s+/).length; return [a, k < w.length ? T.L(i) + w[k][1] : T.E(i) + 0.25, p]; }); });
  return { under: 18, licks: [], ...made, id, length, cues, n, title, begin: T.L(0), voice: script.map((_, i) => T.L(i)), sounds: made.sounds.filter(([, a]) => a < length - 0.3) };
}
const flicker = (t, i) => 0.86 + 0.08 * Math.sin(t * 11.3 + i * 2.1) + 0.05 * Math.sin(t * 17.9 + i) + 0.03 * Math.sin(t * 29.7 + 4 * i);
function flame(t, i) {
  const [x, y] = seen(BOARD.lamps[i][0] + 0.152, BOARD.lamps[i][1] + 0.135, 0.34), f = flicker(t, i), tip = 25 * (0.86 + 0.2 * f), sway = 2.2 * Math.sin(t * 3.1 + i * 3) + 1.2 * Math.sin(t * 7.7 + i); g.save(); g.globalCompositeOperation = 'lighter';
  const m = g.createRadialGradient(x, y - 12, 2, x, y - 12, 92); m.addColorStop(0, `rgba(255,170,70,${(0.42 * f).toFixed(3)})`); m.addColorStop(0.35, `rgba(255,130,40,${(0.13 * f).toFixed(3)})`); m.addColorStop(1, 'rgba(255,110,20,0)'); g.fillStyle = m; g.fillRect(x - 92, y - 104, 184, 184); g.restore();
  const drop = (w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - w, y - h * 0.12, x - w * 0.85, y - h * 0.5, x + sway, y - h); g.bezierCurveTo(x + w * 0.85, y - h * 0.5, x + w, y - h * 0.12, x, y); g.fill(); }; drop(6.6, tip, '#ff9d2e'); drop(4.8, tip * 0.82, '#ffd05a'); drop(2.7, tip * 0.55, '#fff6d8');
}
// the tongue of the python. u: how far it is out
function tongue(t, u) {
  const [x, y] = [1169, 592], L = 58 * u, wave = (s) => Math.sin(t * 34 - s * 3) * 5.5 * s, P = (s) => [x + L * s, y + 3 * s + wave(s)], line = (dy, dx, a) => { g.strokeStyle = a; g.lineCap = 'round'; g.beginPath(); const [a0, b0] = P(0); g.moveTo(a0 + dx, b0 + dy); for (let s = 0.1; s <= 0.62; s += 0.1) { const q = P(s); g.lineTo(q[0] + dx, q[1] + dy); } const m = P(0.62); for (const side of [-1, 1]) { g.moveTo(m[0] + dx, m[1] + dy); const e = P(1); g.quadraticCurveTo(m[0] + L * 0.2 + dx, m[1] + side * 2 + dy, e[0] + dx, e[1] + side * 8.5 * u + dy); } g.stroke(); };
  g.lineWidth = 3.4; g.save(); g.filter = 'blur(2px)'; line(26, 14, 'rgba(70,30,20,.30)'); g.restore(); g.lineWidth = 3; line(0, 0, '#241016'); g.lineWidth = 1.1; line(-0.8, 0, '#6d2a30');
}
export function stage(box, one) {
  const [c, q] = room(W * SHARP, H * SHARP); c.style.cssText = `width:${W}px;height:${H}px;display:block`; box.replaceChildren(c); g = q;
  set = (t) => {
    const z = along(one.cam[2], t) * (1 + 0.003 * Math.sin(t * 0.35)), vw = W / z, vh = H / z, cx = clamp(along(one.cam[0], t) - vw / 2, 0, W - vw), cy = clamp(along(one.cam[1], t) - vh / 2, 0, H - vh);
    g.setTransform(SHARP * z, 0, 0, SHARP * z, -cx * SHARP * z, -cy * SHARP * z); g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.drawImage(pic.board, 0, 0, W, H);
    pic.lit.forEach(([p, x, y, r], i) => fade(clamp(flicker(t, i) * 1.04), () => g.drawImage(p, x, y, r, r))); [0, 1].forEach((i) => flame(t, i));
    // the name of the level, before the first word
    const o = go(t, 0.35, 0.5) - go(t, one.begin - 0.5, 0.35), big = Math.min(82, 82 * 860 / width(one.title, 82, 400, HEAD)); if (o > 0) { text(640, 216, 'Python, part 2', { size: 31, f: GOLD, o }); text(640, 308, one.title, { size: big, w: 400, font: HEAD, o }); text(640, 372, `Level ${one.n}`, { size: 29, f: DIM, o }); }
    one.art(t); const l = one.licks.map((a) => (t - a) / 0.85).find((u) => u > 0 && u < 1); if (l) tongue(t, Math.min(1, Math.sin(l * Math.PI) * 1.4));
    // a little dust in the sun
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const v = 6 + 13 * rnd(i), x = ((rnd(i + 40) * 1500 + t * v) % 1500) - 100, y = 90 + 600 * rnd(i + 80) + 14 * Math.sin(t * 0.5 + i * 2) - t * 2.2 * rnd(i + 9); g.fillStyle = `rgba(255,222,160,${(0.10 + 0.20 * rnd(i + 3)).toFixed(2)})`; g.beginPath(); g.arc(x, y, 0.8 + 1.3 * rnd(i + 7), 0, 7); g.fill(); } g.restore();
    const lid = Math.max(1 - go(t, 0, 0.5), go(t, one.length - 0.45, 0.45)); if (lid > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(20,15,11,${lid.toFixed(3)})`; g.fillRect(0, 0, W * SHARP, H * SHARP); }
  };
}
export const draw = (t) => set(t);
