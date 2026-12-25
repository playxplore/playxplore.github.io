// The drawing kit of the railway films (levels 1 to 12 of "How APIs and MCP work").
// A film is one journey along the line: the camera goes with a train from sign to sign, and it ends at the board with the name of the level.
// Every frame is worked out from the time alone, so frames can be made in any order. Land, trains, houses and bridges are those of the course (js/rail/paint.js, js/rail/scene.js).
import { clamp, mix, ease, go, pop, rnd, seq } from '../space/kit.js';
import { random, noise, layers, blend, fade as shade, viaduct, wallOf, train, trainLength, pine, oak, house as cottage, grain, clouds, mountains } from '../../js/rail/paint.js';
import { SKY, house, tower, field, rails } from '../../js/rail/scene.js';
import { STATIONS } from '../../js/rail/stations.js';
import { TERMS, shown } from '../terms.js';
export { clamp, mix, ease, go, pop, rnd, seq };

export const W = 1280, H = 720, DECK = 566, BLACK = '#16130d', INK = '#1d2b3f', GOLD = '#f5c431', PAPER = '#fffaf0', CREAM = '#fff3da', RED = '#b03a2b', GREEN = '#2f7a55', TEAL = '#1f4d5c', DIM = '#8a7a5c', LAMP = ['#4fae6d', '#f5c431', '#d6432f'], MONO = 'Menlo, Cascadia Mono, Consolas, monospace';
const K = 1.62, n1 = (v) => v.toFixed(1), n = noise(53);
export const at = (x, y, s, k = 1, turn = 0) => (k <= 0 ? '' : `<g transform="translate(${n1(x)} ${n1(y)})${turn ? ` rotate(${turn.toFixed(2)})` : ''}${k === 1 ? '' : ` scale(${k.toFixed(3)})`}">${s}</g>`);
export const fade = (o, s) => (o <= 0.003 ? '' : o >= 0.997 ? s : `<g opacity="${o.toFixed(3)}">${s}</g>`);
export const between = (t, a, b, long = 0.35) => Math.min(go(t, a, long), 1 - go(t, b - long, long));      // 1 from a to b, soft at both ends
const glide = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
// a way: [first place, [when, where to, how long], …]
export const along = ([first, ...moves], t) => { let was = first, x = first; for (const [from, to, long] of moves) { x += (to - was) * glide((t - from) / long); was = to; } return x; };

/* ---------- time: when is which word said? L: a line begins, E: it ends, S: a word starts ---------- */
// rests: extra seconds before a line, because the camera moves on: { 2: 0.8 }
export function clock(lines, rests = {}, gap = 0.45, lead = 1) {
  const from = []; let x = lead; lines.forEach((l, i) => { x += rests[i] || 0; from.push(x); x += l.d + gap; });
  return { from, L: (i) => from[i], E: (i) => from[i] + lines[i].d, S: (i, word, k = 0) => { const hits = lines[i].w.filter(([w]) => w === word.toLowerCase()); if (!hits[k]) throw new Error(`line ${i} has no "${word}": ${lines[i].w.map((w) => w[0]).join(' ')}`); return from[i] + hits[k][1]; } };
}

/* ---------- words ---------- */
let pen, peaks; export async function ready() { await Promise.all([400, 600, 800].map((w) => document.fonts.load(`${w} 40px Barlow`))); pen = document.createElement('canvas').getContext('2d'); peaks = await mountains(); }
export const width = (s, size, w = 600, mono = false) => { pen.font = `${w} ${size}px ${mono ? MONO : 'Barlow'}`; return pen.measureText(s).width; };
const safe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const text = (x, y, s, { size = 30, w = 600, f = INK, a = 'middle', o = 1, mono = false } = {}) => (o <= 0 ? '' : `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" font-weight="${mono ? 400 : w}" fill="${f}" text-anchor="${a}"${mono ? ` font-family="${MONO}" xml:space="preserve"` : ''}${o < 1 ? ` opacity="${o.toFixed(3)}"` : ''}>${safe(s)}</text>`);
export const lines = (x, y, list, o = {}) => list.map((s, i) => text(x, y + i * (o.step || (o.size || 30) * 1.25), s, o)).join('');
export const wrap = (s, size, wide, w = 600) => { const out = []; let row = ''; for (const x of s.split(' ')) { if (row && width(`${row} ${x}`, size, w) > wide) { out.push(row); row = x; } else row = row ? `${row} ${x}` : x; } return [...out, row]; };

/* ---------- things that stand next to the line ---------- */
const rect = (x, y, w, h, f, r = 0, more = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${f}"${r ? ` rx="${r}"` : ''} ${more}/>`;
export { rect };
const FOOT = DECK - 10;
export const posts = (x, y, w, apart = 0.34) => [-1, 1].map((s) => rect(x + s * w * apart - 7, y, 14, FOOT - y, '#1d1a14') + rect(x + s * w * apart - 7, y, 4, FOOT - y, '#4a4334') + `<ellipse cx="${n1(x + s * w * apart)}" cy="${FOOT + 1}" rx="19" ry="4" fill="#12302c66"/>`).join('');
// a board of enamelled steel on two posts. x: its middle, y: its top edge. look: gold, dark or paper
const LOOK = { gold: [BLACK, GOLD], dark: [GOLD, '#1d1a14'], paper: [BLACK, PAPER], teal: [CREAM, TEAL], red: [CREAM, RED] };
export const plate = (x, y, w, h, look = 'paper') => rect(x - w / 2 - 3, y + 5, w + 6, h + 4, '#10161f66', 10) + rect(x - w / 2, y, w, h, LOOK[look][0], 9) + rect(x - w / 2 + 6, y + 6, w - 12, h - 12, LOOK[look][1], 5) + [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${n1(x + a * (w / 2 - 17))}" cy="${n1(y + 17 + b * (h - 34))}" r="3.2" fill="${LOOK[look][0]}" opacity=".55"/>`).join('');
export const board = (x, y, w, h, inside = '', look = 'paper', apart) => posts(x, y + h - 4, w, apart) + plate(x, y, w, h, look) + inside;
// a small sign with one line of words. mark: how strongly it glows
export function sign(x, y, s, { size = 30, look = 'gold', k = 1, mono = false, pad = 24, w = 800, wide, o = 1 } = {}) { const l = wide || width(s, size, w, mono) + pad * 2, h = size * 1.75; return k <= 0 ? '' : fade(o, at(x, y, plate(0, -h / 2, l, h, look) + text(0, size * 0.35, s, { size, w, mono, f: look === 'gold' || look === 'paper' ? BLACK : CREAM }), k)); }
export const wideSign = (s, { size = 30, mono = false, pad = 24, w = 800 } = {}) => width(s, size, w, mono) + pad * 2;
// letters that flip, as on the big board in a station hall. From the second `from` on, old turns into s
const ABC = 'ABCDEFGHIKLMNOPRSTUVWXYZ0123456789';
export function flaps(x, y, s, t, from, { old = '', size = 40, cells = Math.max(s.length, old.length), f = GOLD } = {}) {
  const w = size * 0.78, h = size * 1.38, left = x - (cells * w) / 2;
  return rect(left - 9, y - h / 2 - 9, cells * w + 18, h + 18, BLACK, 6) + seq(cells, (i) => {
    const a = old[i] || ' ', b = s[i] || ' ', d = t - from - i * 0.045, u = d / 0.07, spins = a === b ? 0 : 5, c = d <= 0 ? a : u >= spins ? b : ABC[Math.floor(rnd(i * 13 + Math.floor(u) * 7) * ABC.length)], turn = d > 0 && u < spins ? Math.abs(Math.cos(Math.PI * (u % 1))) : 1, X = left + i * w;
    return rect(X + 1.5, y - h / 2, w - 3, h, '#2b2820', 3) + (c === ' ' ? '' : `<g transform="translate(${n1(X + w / 2)} ${n1(y)}) scale(1 ${Math.max(0.08, turn).toFixed(2)})">${text(0, size * 0.36, c, { size, w: 800, f })}</g>`) + rect(X + 1.5, y - 1, w - 3, 2, '#0b0a07');
  });
}
// a signal with three lamps on a mast: 0 green, 1 yellow, 2 red
export const signal = (x, y, on, glow = 1) => rect(x - 7, y + 190, 14, FOOT - y - 190, '#1d1a14') + `<ellipse cx="${x}" cy="${FOOT + 1}" rx="24" ry="5" fill="#12302c66"/>` + rect(x - 45, y, 90, 214, '#10161f66', 22) + rect(x - 42, y - 4, 84, 208, BLACK, 20) + LAMP.map((c, i) => { const lit = i === on ? glow : 0, Y = y + 37 + i * 63; return (lit > 0 ? `<circle cx="${x}" cy="${Y}" r="${n1(46 * lit)}" fill="${c}" opacity="${(0.32 * lit).toFixed(2)}"/>` : '') + `<circle cx="${x}" cy="${Y}" r="25" fill="#3a3a36"/><circle cx="${x}" cy="${Y}" r="25" fill="${c}" opacity="${lit.toFixed(2)}"/><path d="M${x - 27} ${Y - 8}a27 27 0 0 1 54 0" fill="none" stroke="#000" stroke-width="6"/>`; }).join('');
// a big phone. inside: drawn in a room of 220 × 330, (0, 0) is its middle
export const phone = (x, y, inside = '', k = 1) => at(x, y, `${rect(-129, -199, 258, 410, '#10161f55', 34)}${rect(-126, -206, 252, 410, BLACK, 32)}${rect(-113, -193, 226, 384, PAPER, 21)}<rect x="-34" y="-186" width="68" height="13" rx="6.5" fill="${BLACK}"/>${inside}`, k);
export const onPosts = (x, y, w) => posts(x, y, w, 0.3);
// a speech bubble. from: where it points (-1 left, 1 right)
export function bubble(x, y, list, { size = 30, k = 1, from = -1, f = PAPER, ink = INK, o = 1, mono = false } = {}) { const all = [list].flat(), w = Math.max(...all.map((s) => width(s, size, 600, mono))) + 48, h = all.length * size * 1.26 + 32, q = from * (w / 2 - 34); return k <= 0 ? '' : fade(o, at(x, y, `<path d="M${n1(q - 16)} ${n1(h / 2 - 4)}L${n1(q + from * 22)} ${n1(h / 2 + 28)}L${n1(q + 18)} ${n1(h / 2 - 4)}Z" fill="${f}"/>${rect(-w / 2, -h / 2, w, h, f, 16)}${lines(0, -h / 2 + 16 + size * 0.95, all, { size, step: size * 1.26, f: ink, mono })}`, k)); }
export const key = (x, y, { c = GOLD, teeth = 1, k = 1, turn = 0 } = {}) => { const bits = teeth === 1 ? 'M66 0V22' : teeth === 2 ? 'M52 0V22M72 0V28' : 'M34 0V24M52 0V18M72 0V30'; return at(x, y, `<g fill="none"><circle r="21" stroke="${BLACK}" stroke-width="19"/><path stroke="${BLACK}" stroke-width="19" d="M19 0H86"/><path stroke="${BLACK}" stroke-width="17" d="${bits}"/><circle r="21" stroke="${c}" stroke-width="10"/><path stroke="${c}" stroke-width="10" d="M20 0H82"/><path stroke="${c}" stroke-width="8" d="${bits}"/></g>`, k, turn); };
export const lock = (x, y, open = 0, c = GOLD, k = 1) => at(x, y, `<g transform="rotate(${n1(-28 * open)} 15 -12)"><path d="M-15 -8V-24a15 15 0 0 1 30 0V-8" fill="none" stroke="${BLACK}" stroke-width="9"/></g>${rect(-26, -12, 52, 42, BLACK, 7)}${rect(-21, -7, 42, 32, c, 4)}<circle cy="6" r="5" fill="${BLACK}"/><path d="M0 6v10" stroke="${BLACK}" stroke-width="5"/>`, k);
export const tick = (x, y, k = 1, c = GREEN) => at(x, y, `<circle r="23" fill="${c}"/><path d="M-10 1l7 8 14-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, k);
export const cross = (x, y, k = 1, c = RED) => at(x, y, `<circle r="23" fill="${c}"/><path d="M-8 -8L8 8M8 -8L-8 8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`, k);
// a line that draws itself. d: [[x, y], …]
export function cable(pts, u, { c = INK, w = 5, dash = '' } = {}) { if (u <= 0) return ''; const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = len.reduce((a, b) => a + b, 0); let left = all * clamp(u), d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`; for (let i = 0; i < len.length && left > 0; i++) { const q = Math.min(1, left / len[i]); d += `L${n1(mix(pts[i][0], pts[i + 1][0], q))} ${n1(mix(pts[i][1], pts[i + 1][1], q))}`; left -= len[i]; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`; }
// a light frame around what is meant right now
export const mark = (x, y, w, h, o, c = '#d6432f', r = 9) => (o <= 0 ? '' : `<rect x="${n1(x - w / 2)}" y="${n1(y - h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="none" stroke="${c}" stroke-width="6" opacity="${clamp(o).toFixed(2)}"/>`);

/* ---------- trains ---------- */
// a flat wagon behind the engine, with a board on it. x: its front end, dir: where the train goes
export const wagonLength = (s, size = 28) => Math.max(150, width(s, size, 400, true) + 74);
function wagon(x, dir, s, { size = 28, f = PAPER, ink = INK, k = 1 } = {}, long) {
  const a = dir > 0 ? x - long : x, y = DECK, wheel = (p) => `<circle cx="${n1(p)}" cy="${y - 10}" r="10" fill="#17202c"/><circle cx="${n1(p)}" cy="${y - 10}" r="4.5" fill="#b4483a"/>`;
  return rect(dir > 0 ? a + long - 2 : a - 14, y - 18, 16, 5, '#1c2430') + [22, 48, long - 48, long - 22].map((p) => wheel(a + p)).join('') + rect(a + 2, y - 30, long - 4, 15, '#a5382a', 2) + rect(a + 2, y - 30, long - 4, 3, '#f3dcae') + [0.2, 0.8].map((q) => rect(a + long * q - 4, y - 50, 8, 22, '#1d1a14')).join('')
    + (k <= 0 ? '' : at(a + long / 2, y - 66, rect(-long / 2 + 12, -26, long - 24, 52, BLACK, 5) + rect(-long / 2 + 16, -22, long - 32, 44, f, 3) + text(0, size * 0.35, s, { size, mono: true, f: ink }), k));
}
const steam = (t, one) => { if (one.quiet) return ''; const out = []; for (let i = Math.floor((t - 2.2) / 0.03); i * 0.03 < t; i++) { const e = i * 0.03, d = t - e; if (e < -2) continue; const x = along(one.way, e), way = (along(one.way, e + 0.05) - x) / 0.05, f = clamp((Math.abs(way) - 25) / 160); if (f <= 0) continue; const u = Math.min(1, d / 2.2); out.push(`<circle cx="${n1(x - one.dir * (12.5 * K) - Math.sign(way) * 40 * u * f + 14 * (rnd(i) - 0.5))}" cy="${n1(DECK - 41 * K - 8 - 70 * Math.sqrt(u) - 16 * rnd(i + 40) * u)}" r="${n1((8 + 34 * u) * (0.75 + 0.5 * rnd(i + 9)))}" fill="#fff6e2" opacity="${(0.34 * f * (1 - u) ** 1.4).toFixed(3)}"/>`); } return out.join(''); };

/* ---------- the board at the end ---------- */
function last(t, ox, e) {
  const { n: no, name, teaches } = e, rows = wrap(teaches, 31, 550, 400), size = Math.min(62, 62 * 545 / width(name, 62, 800)), h = 172 + rows.length * 40, y = 96, o = go(t, e.at + 0.35, 0.4), u = go(t, e.at + 0.8, 0.25), x = ox + 742;
  const hang = go(t, e.at + 0.8, 0.45), rods = [-1, 1].map((q) => rect(x + q * 104 - 2.5, y + h, 5, 46 * hang, '#1d1a14')).join('');      // the small board hangs under the big one
  return rods + board(x, y, 740, h, rect(x - 370 + 6, y + 6, 118, h - 12, BLACK) + fade(o, text(x - 370 + 65, y + h / 2 + 27, no, { size: 78, w: 800, f: GOLD }) + text(x - 222, y + 86, name, { size, w: 800, f: BLACK, a: 'start' }) + lines(x - 222, y + 142, rows, { size: 31, step: 40, w: 400, f: BLACK, a: 'start' })), 'gold') + (hang > 0.2 ? sign(x, y + h + 20 + 48 * hang, 'Now it’s your turn', { size: 30, look: 'dark', o: u }) : '');
}

/* ---------- a film ---------- */
// made: { rests, sky, cam (a way), trains: [{ way, dir, load: [[when, words, look], …] }], land: [[what, x, …], …], art(t), sounds, poster, end: [when, x] }
export function film(id, make, script, times) {
  const probe = clock(times), made0 = make(probe), T = clock(times, made0.rests), made = make(T), no = STATIONS.findIndex((s) => s.id === (id === 'change' ? 'repeat' : id)) + 1, [when, ox] = made.end, e = { at: when, n: no, name: STATIONS[no - 1].name, teaches: STATIONS[no - 1].teaches }, length = Math.max(T.E(script.length - 1) + 1.6, when + 3.8);
  const cues = script.flatMap((l, i) => { const parts = l.match(/.+?(?:[.?!:](?=\s|$)|$)/g).map((s) => s.trim()).filter(Boolean); let k = 0; return parts.map((p) => { const w = times[i].w, a = T.L(i) + w[k][1]; k += p.split(/\s+/).length; return [a, k < w.length ? T.L(i) + w[k][1] : T.E(i) + 0.25, p]; }); });
  for (const tr of made.trains) { tr.dir ||= 1; tr.long = trainLength({ ...tr, k: K }); }
  const ride = made.trains.flatMap((tr) => tr.way.slice(1).filter(() => !tr.quiet).map(([a, to, long]) => ['chuff', a, 0.5, long]));
  return { ...made, id, length, cues, ox, e, words: (t) => shown(TERMS.rail[id], T, t, pop).map(([s, x, y, k]) => sign(x, y, s, { size: 38, look: 'gold', k })).join(''), voice: script.map((_, i) => T.L(i)), sounds: [...ride, ...made.sounds, ['bell', when + 0.35, 0.5]].filter(([, a]) => a < length - 0.3) };
}
const FAR = [0.05, 0.16, 0.34]; let set = null;
const canvas = (w) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = H; c.style.cssText = `position:absolute;left:0;top:0;width:${c.width}px;height:${H}px;will-change:transform`; return [c, c.getContext('2d')]; };
export function stage(box, one) {
  const xs = [one.cam[0], ...one.cam.slice(1).map((m) => m[1])], lo = Math.min(...xs) - 60, hi = Math.max(...xs) + W + 60, span = hi - lo, [cols, dark] = SKY[one.sky || 'morning'], night = one.sky === 'night', D = DECK, u = 1.15; box.replaceChildren();
  const add = (el) => { box.append(el); return el; }, Q = random(5);
  // the sky, and the mountains
  const [sky, g0] = canvas(W); g0.fillStyle = shade(g0, 0, D + 30, ...cols.map((c, i) => [[0, 0.3, 0.6, 0.82, 1][i], c])); g0.fillRect(0, 0, W, H); if (night) for (let i = 0; i < 90; i++) { g0.fillStyle = `rgba(255,243,207,${0.3 + Q() * 0.6})`; g0.fillRect(Q() * W, Q() * D * 0.6, 1.6, 1.6); } else clouds(g0, W, 40, D * 0.6); add(sky);
  const lays = FAR.map((q) => { const [c, g] = canvas(W + span * q + 20); add(c); return [c, g, q, c.width]; }), hill = (g, w, f, c, y0, y1) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= w; x += 3) g.lineTo(x, f(x)); g.lineTo(w, H); g.closePath(); g.fillStyle = shade(g, y0, y1, [0, c[0]], [1, c[1]]); g.fill(); };
  const wood = (g, w, f, step, a0, a1, c0, c1, gate, seed, down) => { for (let x = 0; x < w; x += step) { const a = a0 + Q() * a1; if (n(x / 50, seed) > gate) pine(g, x, f(x) + down, a * u, blend(c0, c1, Q()), Q); } }, mist = (g, w, y0, y1, a) => { g.fillStyle = shade(g, y0, y1, [0, `${cols[3]}00`], [1, `${cols[3]}${a}`]); g.fillRect(0, y0, w, H - y0); };
  { const [, g, , w] = lays[0], s = Math.max(w / 3840, 0.5); g.globalAlpha = night ? 0.8 : 0.95; g.drawImage(peaks, 0, D - 40 - 810 * s * 0.98, 3840 * s, 810 * s); g.globalAlpha = 1; mist(g, w, D - 170, D - 10, 'cc'); }
  { const [, g, , w] = lays[1], f = (x) => D - 44 + 22 * Math.sin(x / 260 + 2) + 60 * (layers(n, x / 150, 2) - 0.5); hill(g, w, f, ['#a9a58d', '#e2bf96'], D - 110, D + 30); wood(g, w, f, 5, 11, 12, '#a8a791', '#9aa08c', 0.42, 3, 2); mist(g, w, D - 70, D + 20, '99'); }
  { const [, g, , w] = lays[2], f = (x) => D - 14 + 22 * Math.sin(x / 190) + 56 * (layers(n, x / 100, 5) - 0.5); hill(g, w, f, ['#7f9a86', '#b9b28c'], D - 50, D + 70); wood(g, w, f, 6, 14, 16, '#6b8a79', '#86a083', 0.36, 11, 3); mist(g, w, D, D + 80, '88'); }
  // the ground with the line. Things are drawn at their place in the film
  const [ground, g] = canvas(span), R = random(8), lights = [], cuts = one.land.filter(([w]) => w === 'bridge').map(([, a, b]) => [a - lo, b - lo]); g.save();
  for (const [a, b] of cuts) viaduct(g, { x0: a - 30, x1: b + 30, deck: D, foot: H, k: 1.1, step: 96 });
  const sm = (a, b, x) => ease((x - a) / (b - a)), land = (x) => { let y = D - 4 + 3 * Math.sin(x / 70); for (const [a, b] of cuts) if (x > a - 40 && x < b + 40) y = Math.max(y, D + 3 + 170 * Math.min(sm(a - 24, a + 66, x), 1 - sm(b - 66, b + 24, x)) + 7 * (n(x / 9, 4) - 0.5)); return y; };
  field({ g, W: span, H, deck: D, phone: false, u: 1, Q }, land);
  for (const [what, x0, ...o] of one.land) { const x = x0 - lo; if (what === 'station') { house(g, x, D - 6, o[0] || 1.7, true); for (const a of [-86, -62, 58, 82]) lights.push([x + a * (o[0] || 1.7), D - 6 - 24 * (o[0] || 1.7), 12]); } else if (what === 'halt') { house(g, x, D - 6, o[0] || 1.7, false); for (const a of [-32, 32]) lights.push([x + a * (o[0] || 1.7), D - 6 - 22 * (o[0] || 1.7), 12]); } else if (what === 'tower') { tower(g, x, D - 6, o[0] || 1.8); lights.push([x, D - 6 - 74 * (o[0] || 1.8), 30]); } else if (what === 'trees') for (let i = 0; i < (o[0] || 5); i++) pine(g, x + (i - (o[0] || 5) / 2) * 27 + R() * 16, D - 7, 58 + R() * 66, blend('#2d5a4e', '#3f7259', R()), R); else if (what === 'oak') oak(g, x, D - 6, o[0] || 130, 0.2, R); else if (what === 'village') for (let i = 0; i < (o[0] || 3); i++) for (const [a, b, c, d] of cottage(g, x + i * 118, D - 6 - (i % 2) * 5, 1.25, R, true)) lights.push([a + c / 2, b + d / 2, 9]); }
  rails(g, span, D + 5, 0.5); for (const [a, b] of cuts) wallOf(g, a - 24, b + 24, D + 12, 1.1); g.restore();
  if (dark) for (const [, q, , w] of [...lays, [0, g, 0, span]]) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = dark; q.globalAlpha = night ? 0.5 : 0.32; q.fillRect(0, 0, w, H); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }
  if (night || one.sky === 'dusk') for (const [x, y, s] of lights) { const q = g.createRadialGradient(x, y, 0, x, y, s * 5); q.addColorStop(0, 'rgba(255,205,110,.75)'); q.addColorStop(1, 'rgba(255,205,110,0)'); g.fillStyle = q; g.fillRect(x - s * 5, y - s * 5, s * 10, s * 10); }
  grain(g0, W, H); add(ground);
  const svg = () => { const s = document.createElement('div'); s.style.cssText = 'position:absolute;inset:0'; add(s); return (inside) => { s.innerHTML = `<svg class="art" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${inside}</svg>`; }; };
  const behind = svg(), cars = one.trains.map((tr) => { const [c, q] = canvas(tr.long + 40); q.save(); if (tr.dir > 0) { q.translate(c.width, 0); q.scale(-1, 1); } train(q, 14, D, { ...tr, k: K }); q.restore(); if (dark) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = dark; q.globalAlpha = night ? 0.35 : 0.2; q.fillRect(0, 0, c.width, H); } add(c); return c; }), front = svg(), lid = add(document.createElement('div')); lid.style.cssText = 'position:absolute;inset:0;background:#fbf1dc';
  set = (t) => {
    const cx = along(one.cam, t) + 3 * Math.sin(t * 0.7); lays.forEach(([c, , q]) => { c.style.transform = `translate3d(${(-(cx - lo) * q).toFixed(2)}px,0,0)`; }); ground.style.transform = `translate3d(${(-(cx - lo)).toFixed(2)}px,0,0)`;
    const over = (s) => `<g transform="translate(${(-cx).toFixed(2)} 0)">${s}</g>`, [back, fore = ''] = [one.art(t)].flat(); behind(over(back + (Math.abs(cx - one.ox) < W + 100 ? last(t, one.ox, one.e) : '')));
    front(over(one.trains.map((tr, i) => {
      const [since, until] = tr.on || [-1, 1e9], c = cars[i]; c.style.display = t < since || t > until ? 'none' : ''; if (t < since || t > until) return ''; const x = along(tr.way, t), bob = 0.7 * Math.sin(t * 17) * clamp(Math.abs(along(tr.way, t + 0.05) - x) / 8); c.style.transform = `translate3d(${(tr.dir > 0 ? x - cx + 14 - c.width : x - cx - 14).toFixed(2)}px,${bob.toFixed(2)}px,0)`;
      let w = ''; if (tr.load) { let k = 0; tr.load.forEach(([from], j) => { if (t >= from) k = j; }); const [from, s, look = {}] = tr.load[k], long = Math.max(...tr.load.map(([, q, l = {}]) => wagonLength(q, l.size))), flip = k ? pop(t, from, 0.4) : 1; w = at(0, bob, wagon(x - tr.dir * (tr.long + 14), tr.dir, s, { ...look, k: s ? flip : 0 }, long)); } return w + steam(t, tr);
    }).join('') + fore) + one.words(t)); lid.style.opacity = Math.max(1 - go(t, 0, 0.45), go(t, one.length - 0.5, 0.5)).toFixed(3);
  };
}
export const draw = (t) => set(t);
// two sheets of rain, for the storm
export const rain = (t, cx, o = 1) => (o <= 0 ? '' : `<g stroke="#e6eef2" stroke-width="2" opacity="${(0.42 * o).toFixed(2)}">${seq(110, (i) => { const v = 900 + 500 * rnd(i), y = ((rnd(i + 200) * 900 + t * v) % 860) - 80, x = ((rnd(i + 400) * 1500 - t * v * 0.22) % 1500 + 1500) % 1500 - 60; return `<path d="M${n1(cx + x)} ${n1(y)}l${n1(-0.22 * (18 + 16 * rnd(i)))} ${n1(18 + 16 * rnd(i))}"/>`; })}</g>`);
