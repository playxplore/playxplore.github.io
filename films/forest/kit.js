// The drawing kit of the rainforest films (levels 1 to 11 of "How supervised and unsupervised learning work").
// A film is one long look down a liana. It grows, the camera follows it from stop to stop, and it ends at the leaf of the level, as on the course page.
// Every frame is worked out from the time alone, so frames can be made in any order. Leaves, flowers, colours and machines are those of the lessons (js/learn, css/learn.css).
import { clamp, mix, ease, go, pop, rnd, seq } from '../space/kit.js';
import { lesson, leaf, symbols, blade, jaguar } from '../../js/learn/jungle.js';
import { P, swing, tuft, onTwig, whole } from '../../js/learn/liana.js';
import { monstera } from '../../js/learn/monstera.js';
import { flower, bud } from '../../js/learn/flower.js';
import { STATIONS } from '../../js/learn/stations.js';
export { clamp, mix, ease, go, pop, rnd, seq, leaf, whole };

export const W = 1280, H = 720, STEP = 880, INK = '#f7f1d8', BARK = '#0b2a24', GOLD = '#ffc53d', LIME = '#cfe264', BAD = '#ff5a3c', SOFT = '#c6d9bb', K = ['#d98613', '#4b99f4', '#e14fa3'], PALE = '#8fb3a3';
const X = swing(92, 11), n1 = (v) => v.toFixed(1);
export const at = (x, y, s, k = 1, turn = 0) => (k <= 0 ? '' : `<g transform="translate(${n1(x)} ${n1(y)})${turn ? ` rotate(${turn.toFixed(2)})` : ''}${k === 1 ? '' : ` scale(${k.toFixed(3)})`}">${s}</g>`);
export const fade = (o, s) => (o <= 0.003 ? '' : o >= 0.997 ? s : `<g opacity="${o.toFixed(3)}">${s}</g>`);
export const between = (t, a, b, long = 0.35) => Math.min(go(t, a, long), 1 - go(t, b - long, long));      // 1 from a to b, soft at both ends

/* ---------- time: when is which word said? L: a line begins, E: it ends, S: a word starts ---------- */
// rests: before these lines the camera moves on, so there's a longer pause: the last word needs time, too
export function clock(lines, rests = lines.rests || [], gap = 0.45, lead = 1.15) {
  const from = []; let x = lead; lines.rests = rests; lines.forEach((l, i) => { if (rests.includes(i)) x += 0.6; from.push(x); x += l.d + gap; });
  return { L: (i, part = 0) => from[i] + part * lines[i].d, E: (i) => from[i] + lines[i].d, S: (i, word, n = 0) => { const hits = lines[i].w.filter(([w]) => w === word.toLowerCase()); if (!hits[n]) throw new Error(`line ${i} has no "${word}": ${lines[i].w.map((w) => w[0]).join(' ')}`); return from[i] + hits[n][1]; } };
}

/* ---------- words ---------- */
let pen; export async function ready() { await Promise.all([400, 600, 800].map((w) => document.fonts.load(`${w} 40px Barlow`))); pen = document.createElement('canvas').getContext('2d'); }
export const width = (s, size, w = 600) => { pen.font = `${w} ${size}px Barlow`; return pen.measureText(s).width; };
export const text = (x, y, s, { size = 28, w = 600, f = INK, a = 'middle', o = 1 } = {}) => (o <= 0 ? '' : `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" font-weight="${w}" fill="${f}" text-anchor="${a}"${o < 1 ? ` opacity="${o.toFixed(3)}"` : ''}>${s}</text>`);
// a big number, and what it means next to it or below it
export const score = (x, y, n, rest, { size = 92, f = INK, a = 'middle', o = 1, below = true } = {}) => text(x, y, n, { size, w: 800, f, a, o }) + (below ? [rest].flat().map((r, i) => text(x, y + 38 + i * 32, r, { size: 27, a, o })).join('') : text(x + width(n, size, 800) + 14, y, rest, { size: 27, a: 'start', o }));
export const wide = (s, size = 26, dot = false) => width(s, size) + size * (dot ? 2.1 : 1.15);
// things side by side, centred on x: [how wide, (x) => its picture]
export const beside = (x, items, gap = 12) => { let from = x - items.reduce((s, [w]) => s + w + gap, -gap) / 2; return items.map(([w, art]) => { const s = art(from + w / 2); from += w + gap; return s; }).join(''); };
// a cream tag. x, y: its middle (or its left end: from = true). dot: the colour of a kind in front of the words
export function tag(x, y, s, { size = 26, k = 1, o = 1, turn = 0, dot, f = '#f6eecb', ink = BARK, from = false } = {}) {
  if (k <= 0 || o <= 0) return ''; const d = dot == null ? 0 : size * 0.95, w = wide(s, size, dot != null), h = size * 1.62; if (from) x += w / 2;
  return fade(o, at(x, y, `<rect x="${n1(-w / 2)}" y="${n1(-h / 2 + 4)}" width="${n1(w)}" height="${n1(h)}" rx="5" fill="#0415148c"/><rect x="${n1(-w / 2)}" y="${n1(-h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="5" fill="${f}"/>${dot == null ? '' : `<circle cx="${n1(-w / 2 + size * 0.95)}" r="${n1(size * 0.32)}" fill="${K[dot]}"/>`}${text(d / 2, size * 0.34, s, { size, f: ink })}`, k, turn));
}
// something that's hidden: dark, with a gold edge
export const cover = (x, y, w, h, s = '?', { k = 1, o = 1, size = h * 0.62 } = {}) => fade(o, at(x, y, `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="8" fill="#04161a" stroke="${GOLD}" stroke-width="3"/>${text(0, size * 0.35, s, { size, w: 800, f: GOLD })}`, k));
export const tick = (x, y, k = 1, r = 17) => at(x, y, `<circle r="${r}" fill="#3c7a2b" stroke="${LIME}" stroke-width="3"/><path d="M${-r * 0.45} ${r * 0.04}L${-r * 0.1} ${r * 0.4}L${r * 0.5} ${-r * 0.36}" fill="none" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round" stroke-linejoin="round"/>`, k);

/* ---------- what grows ---------- */
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), kept = new Map();
export const blend = (a, b, u) => { const p = hex(a), q = hex(b); return `#${p.map((v, i) => Math.round(mix(v, q[i], clamp(u))).toString(16).padStart(2, '0')).join('')}`; };
// a real flower. hue: 0 without the colour of its kind, 1 with it. to: the kind whose colour it gets
let nod = 0;      // degrees: big flowers swing and settle after every move of the camera
export function bloom(f, cm, { hue = 1, to = f[4], fine = false, turn = 0 } = {}) {
  if (fine) turn += nod;
  const u = Math.round(clamp(hue) * 20) / 20, key = [f.slice(0, 4), cm, u, to, fine, turn.toFixed(1)].join(); if (kept.has(key)) return kept.get(key);
  const s = flower(f, cm, { fine, turn }).replace(/class="gh-flower k\w+"/, `class="gh-flower" style="--k:${blend(PALE, K[to] || PALE, u)}"`); if (kept.size > 9000) kept.clear(); kept.set(key, s); return s;
}
export const wrong = (cm) => `<circle r="${n1(cm * 1.75)}" fill="${BAD}" stroke="#fff" stroke-width="1.8"/>`;
// many flowers. place: where number i is. u: how big it is (0 to 1). off: is it wrong?
export const flock = (list, place, { cm = 2.7, u = () => 1, hue = () => 1, off = () => 0, dim = () => 1 } = {}) => list.map((f, i) => { const k = u(i); if (k <= 0) return ''; const [x, y] = place(i), bad = off(i); return fade(dim(i), at(x, y, bloom(f, cm, { hue: hue(i) }) + (bad ? at(0, 0, wrong(cm), bad) : ''), k)); }).join('');
const stroke = (d, w) => `<path d="${d}" stroke="#04161599" stroke-width="${w * 1.5}"/><path d="${d}" stroke="#5c9a35" stroke-width="${w}"/><path d="${d}" stroke="#b9da62" stroke-width="${n1(w * 0.26)}"/>`;
// a twig or a stalk along a line of points: it always joins what it holds
export const twig = (d, w = 9) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${stroke(d, w)}</g>`;
const curve = ([a, b, c, d], u) => [0, 1].map((k) => (1 - u) ** 3 * a[k] + 3 * (1 - u) ** 2 * u * b[k] + 3 * (1 - u) * u * u * c[k] + u ** 3 * d[k]), slope = ([a, b, c, d], u) => { const [x, y] = [0, 1].map((k) => 3 * (1 - u) ** 2 * (b[k] - a[k]) + 6 * (1 - u) * u * (c[k] - b[k]) + 3 * u * u * (d[k] - c[k])); return Math.atan2(y, x) * 180 / Math.PI; };
// a film begins with a liana that grows. What hangs on it grows when the liana has passed: tip(t) is how far it is, born(y) when something at the height y has grown
const REST = 676, tip0 = (t) => mix(-40, REST, ease(t / 0.95)), pass = (y) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (tip0(m) < y) a = m; else b = m; } return a; };
let grown = () => 1; export const born = (y) => pass(y) + 0.5;
const first = ([a, b, c, d], u) => { const m = (p, q) => [mix(p[0], q[0], u), mix(p[1], q[1], u)], ab = m(a, b), bc = m(b, c), cd = m(c, d), l = m(ab, bc), r = m(bc, cd); return [a, ab, l, m(l, r)]; };
const along = (p) => `M${P(...p[0])}C${P(...p[1])} ${P(...p[2])} ${P(...p[3])}`, big = blade({ len: 118, up: 30, down: 26, bend: 12, veins: 9, rib: 3 }), sprout = (p, u, turn, k, far) => { k *= clamp((far - u) / 0.12 + (u === 1 && far === 1 ? 1 : 0)); if (k <= 0) return ''; const [x, y] = curve(p, u); return `<g class="gh-tuft" transform="translate(${P(x, y)}) rotate(${n1(slope(p, u) + turn)}) scale(${k.toFixed(3)})">${big}</g>`; };
// from the liana (at the height y) to something at its right
const shoot = (p, w, y) => { const u = grown(y); return u <= 0 ? '' : twig(along(first(p, u)), w); };
export const hang = (v, y, x2, y2) => shoot([[v(y), y], [v(y) + 8, y + 26], [x2 - 60, y2], [x2, y2]], 9, y);
// a stalk with two leaves: it leaves the liana at the height y1 and carries a flower at x, y
const stem = (v, y1, x, y, side) => [[v(y1), y1], [v(y1) + (x - v(y1)) * 0.42, y1 + 96], [x - 10 * side, y1 + 40], [x, y]];
export const knot = (v, y1, x, y, side, u) => curve(stem(v, y1, x, y, side), u);      // a point on a stalk, to tie something to
export const stalk = (v, y1, x, y, side = 1) => { const p = stem(v, y1, x, y, side); return `${sprout(p, 0.5, 38, 0.8, grown(y1))}${sprout(p, 0.7, side > 0 ? -44 : 44, 0.9, grown(y1))}${shoot(p, 10, y1)}`; };
// a branch across the picture, for things that hang
export const bough = (v, y, x2, y2) => { const p = [[v(y), y], [mix(v(y), x2, 0.3), y - 34], [mix(v(y), x2, 0.7), y2 + 40], [x2, y2]]; return `${[[0.18, -38, 0.6], [0.31, 34, 0.55], [0.62, -34, 0.66], [0.97, 30, 0.6], [1, -12, 0.82]].map(([u, turn, k]) => sprout(p, u, turn, k, grown(y))).join('')}${shoot(p, 12, y)}`; };

// the height of a bough at x, and a board that hangs from it on two strings
const over = (v, y, x2, y2, x) => { const p = [[v(y), y], [mix(v(y), x2, 0.3), y - 34], [mix(v(y), x2, 0.7), y2 + 40], [x2, y2]]; let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (curve(p, m)[0] < x) a = m; else b = m; } return curve(p, a)[1]; };
export const strings = (v, [y, x2, y2], xs, to) => `<path d="${xs.map((x) => `M${P(x, over(v, y, x2, y2, x))}V${n1(to)}`).join('')}" stroke="${BARK}" stroke-width="4"/>`;
export const board = (v, branch, x, y, w, h, u = 1) => `${u > 0 ? strings(v, branch, [x + 70, x + w - 70], y + 4) : ''}${bough(v, ...branch)}<path d="${u > 0.12 ? corners(x, y, w, h * u) : ''}" fill="#0a2f2a" stroke="#ffffff24" stroke-width="1.5"/>`;
// a thread that grows from one point to another, with a small bend
export const thread = (x1, y1, x2, y2, u, w = 5) => { if (u <= 0) return ''; const mx = (x1 + x2) / 2 - (y2 - y1) * 0.12, my = (y1 + y2) / 2 + (x2 - x1) * 0.12, k = clamp(u), a = [mix(x1, mx, k), mix(y1, my, k)], b = [mix(a[0], mix(mx, x2, k), k), mix(a[1], mix(my, y2, k), k)]; return twig(`M${P(x1, y1)}Q${P(...a)} ${P(...b)}`, w); };
// a line that shows how long something is
export const size = (x1, y1, x2, y2, u, w = 4) => { if (u <= 0) return ''; const k = clamp(u), x = mix(x1, x2, k), y = mix(y1, y2, k), d = Math.hypot(x2 - x1, y2 - y1), a = -(y2 - y1) / d * 10, b = (x2 - x1) / d * 10; return `<path d="M${P(x1 + a, y1 + b)}L${P(x1 - a, y1 - b)}M${P(x1, y1)}L${P(x, y)}M${P(x + a, y + b)}L${P(x - a, y - b)}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`; };
// a soft area around flowers that belong together
export const around = (pts, wide = 2.4) => { const n = pts.length, [mx, my] = [0, 1].map((k) => pts.reduce((s, p) => s + p[k], 0) / n), [a, b, c] = pts.reduce((s, [x, y]) => [s[0] + (x - mx) ** 2, s[1] + (x - mx) * (y - my), s[2] + (y - my) ** 2], [0, 0, 0]).map((s) => s / n), d = Math.sqrt((a - c) ** 2 / 4 + b * b), turn = Math.atan2(2 * b, a - c) / 2; return { x: mx, y: my, rx: wide * Math.sqrt((a + c) / 2 + d) + 14, ry: wide * Math.sqrt(Math.max(0, (a + c) / 2 - d)) + 14, turn: turn * 180 / Math.PI }; };

// a lantern that hangs. on: how bright it is, from 0 to 1
export const lantern = (on) => `<g transform="scale(1.16)"><path d="M0 0V44M-34 76C-34 34 34 34 34 76" stroke="${BARK}" stroke-width="6" fill="none"/><path d="M-52 98L-30 70H30L52 98Z" fill="#16323a"/><rect x="-46" y="98" width="92" height="124" fill="${on > 0.5 ? '#ffe39a' : '#21545a'}"/><rect x="-46" y="98" width="92" height="124" fill="#ffcf5c" opacity="${(on * 0.6).toFixed(2)}"/><path d="M0 214C-24 214 -22 184 -2 154C2 178 24 184 22 198C20 210 12 214 0 214Z" fill="#fff6d2" opacity="${on.toFixed(2)}"/><path d="M-46 98V222M46 98V222M-15 98V222M15 98V222M-46 160H46" stroke="#16323a" stroke-width="5"/><path d="M-58 222H58L48 244H-48Z" fill="#16323a"/></g>`;
export const glow = (x, y, r, on) => (on <= 0 ? '' : `<defs><radialGradient id="glow"><stop stop-color="#ffd978" stop-opacity=".85"/><stop offset=".45" stop-color="#ffc53d" stop-opacity=".28"/><stop offset="1" stop-color="#ffc53d" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#glow)" opacity="${on.toFixed(3)}"/>`);
// flowers in a bunch: where number i stands, seen from the middle
export const spiral = (i, c = 10.4) => { const r = c * Math.sqrt(i + 0.5), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a)]; };
// a value that moves from key to key: [[when, value], …]
export const keys = (t, list) => { let i = 0; while (i < list.length - 1 && t >= list[i + 1][0]) i++; const [a, x] = list[i], [b, y] = list[i + 1] || [a + 1, x]; return t <= a ? x : mix(x, y, ease((t - a) / (b - a))); };
// where somebody looks: the eyes jump to each new place. [[when, [x, y]], …]
export const watch = (...list) => (t) => list.reduce((s, [q, p], i) => (i ? s.map((v, k) => mix(v, p[k], go(t, q, 0.2))) : p), list[0][1]);
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// the same picture over and over, from close up to very small: z is how big it is
export const wall = (id, tile, w, h, x, y, z, o) => `<defs><pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="translate(${x} ${n1(y)}) scale(${z.toFixed(5)})">${tile}</pattern></defs><rect x="206" y="138" width="1006" height="520" fill="url(#${id})" opacity="${o.toFixed(3)}"/>`;

/* ---------- a chart ---------- */
const corners = (x, y, w, h, a = 6, b = 34) => `M${x + a} ${y}H${x + w - b}A${b} ${b} 0 0 1 ${x + w} ${y + b}V${y + h - a}A${a} ${a} 0 0 1 ${x + w - a} ${y + h}H${x + b}A${b} ${b} 0 0 1 ${x} ${y + h - b}V${y + a}A${a} ${a} 0 0 1 ${x + a} ${y}Z`;
export const panel = (v, x, y, w, h) => `${hang(v, y + 12, x + 8, y + 58)}<path d="${corners(x, y, w, h)}" fill="#0a2f2a" stroke="#ffffff24" stroke-width="1.5"/>`;
const run = (a, b, by) => { const out = []; for (let i = Math.ceil(a / by - 1e-6); i * by <= b + 1e-6; i++) out.push(+(i * by).toFixed(2)); return out; };
let clips = 0;
export function chart(v, view, { x = 206, y = 138, w = 1006, h = 484, axes = ['petal length', 'petal width'], steps = [1, 0.5] } = {}) {
  const [x0, x1, y0, y1] = view, l = x + 60, r = x + w - 22, top = y + 20, b = y + h - 56, X1 = (q) => l + (q - x0) / (x1 - x0) * (r - l), Y1 = (q) => b - (q - y0) / (y1 - y0) * (b - top), id = `clip${clips++ % 40}`;
  const back = `${panel(v, x, y, w, h)}<clipPath id="${id}"><rect x="${l}" y="${top}" width="${r - l}" height="${b - top}"/></clipPath><path d="${run(x0, x1, steps[0]).map((q) => `M${n1(X1(q))} ${top}V${b}`).join('')}${run(y0, y1, steps[1]).map((q) => `M${l} ${n1(Y1(q))}H${r}`).join('')}" stroke="#ffffff1c" stroke-width="1.5"/>${run(x0, x1, steps[0]).map((q) => text(X1(q), b + 26, q, { size: 21, w: 400, f: SOFT })).join('')}${run(y0, y1, steps[1]).map((q) => text(l - 10, Y1(q) + 7, q, { size: 21, w: 400, f: SOFT, a: 'end' })).join('')}${text(r, y + h - 8, `${axes[0]} in cm`, { size: 23, a: 'end' })}`, name = `${axes[1]} in cm`;
  return { X: X1, Y: Y1, l, r, top, b, back, front: `<rect x="${l + 4}" y="${top + 2}" width="${n1(width(name, 23) + 16)}" height="33" rx="4" fill="#0a2f2ad9"/>${text(l + 12, top + 25, name, { size: 23, a: 'start' })}`, inside: (s) => `<g clip-path="url(#${id})">${s}</g>` };
}
// flowers with the same two numbers stand next to each other, as in the lessons
export const spots = (flowers, a, b) => { const seen = {}; return flowers.map((f) => { const k = `${f[a]},${f[b]}`, n = seen[k] = (seen[k] ?? -1) + 1; return n ? [Math.cos(n * 2.4) * 8, Math.sin(n * 2.4) * 8] : [0, 0]; }); };
export const cut = (c, a, b, o = 1) => fade(o, c.inside(`<path d="M${n1(c.X(a[0]))} ${n1(c.Y(a[1]))}L${n1(c.X(b[0]))} ${n1(c.Y(b[1]))}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`));

/* ---------- a film ---------- */
// stops: { at: when the camera arrives, signs: [[from, words], …], art: (t, v) => what is there }. v(y): where the liana is at the height y of this stop
// end: { at, say, now, f }: the leaf of the level, its flower opens
// here: true when everything has grown before the film begins. night(t): how dark the forest is, from 0 to 1. A stop can have a cat: the jaguar looks over the edge of its board (see peek)
export function film(id, { stops, end, sounds, poster, here = false, night = () => 0 }, lines, times) {
  const T = clock(times), n = STATIONS.findIndex((s) => s.id === id) + 1, all = [...stops, { at: end.at, end: { ...end, n, name: STATIONS[n - 1].name } }], length = Math.max(T.E(lines.length - 1) + 1.5, end.at + 3.6), glide = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); }, eye = (t) => all.reduce((s, p, i) => s + (i ? STEP * glide((t - p.at + 0.95) / 1.5) : 0), 0);
  const cues = lines.flatMap((l, i) => { const parts = l.match(/[^.?!:]+[.?!:]+/g).map((s) => s.trim()); let k = 0; return parts.map((p) => { const w = times[i].w, a = T.L(i) + w[k][1]; k += p.split(/\s+/).length; return [a, k < w.length ? T.L(i) + w[k][1] : T.E(i) + 0.25, p]; }); });
  return { all, length, eye, cues, poster, here, night, voice: lines.map((_, i) => T.L(i)), sounds: [...all.slice(1).map((p) => ['leaves', p.at - 0.75, 0.5]), ['leaves', 0.15, 0.4], ...sounds, ['open', end.at + 1.05, 0.55]].filter(([, t]) => t < length - 0.3) };
}
function sign(t, p, y) {      // a cream board on the liana. It swings when it arrives, turns over for new words, and folds away for ''
  if (!p.signs?.length) return ''; const [first] = p.signs[0], dt = t - first; if (dt <= 0) return ''; let k = 0; p.signs.forEach(([from], i) => { if (t >= from) k = i; }); if (!p.signs[k][1]) { if (t > p.signs[k][0] + 0.17) return ''; k--; }
  const flip = Math.min(1, ...p.signs.slice(1).map(([from]) => Math.abs(t - from) / 0.17)), size = 38, s = whole(p.signs[k][1]), w = width(s, size, 800) + 56, tilt = 8 * Math.exp(-2.7 * dt) * Math.cos(8 * dt), x = X(y + 86);
  return at(x, 86, `<g transform="scale(1 ${Math.max(0.02, flip).toFixed(3)})"><rect x="${n1(40 - x)}" y="-25" width="${n1(w)}" height="66" rx="6" fill="#0415148c"/><rect x="${n1(40 - x)}" y="-33" width="${n1(w)}" height="66" rx="6" fill="#f6eecb"/>${text(68 - x, 13, s, { size, w: 800, f: BARK, a: 'start' })}</g>`, pop(t, first, 0.45), tilt);
}
function vine(y, tip) {      // the liana, as far as it has grown
  const a = Math.max(-30, y - 40), b = Math.min(tip, y + H + 40); if (b <= a) return ''; const way = (f) => { let d = `M${P(f(a), a)}`; for (let v = Math.ceil(a / 9 + 0.01) * 9; v < b; v += 9) d += `L${P(f(v), v)}`; return `${d}L${P(f(b), b)}`; };
  const main = way(X), out = [`<path class="liana edge" d="${main}"/><path class="liana live" d="${main}"/><path class="liana sun" d="${way((v) => X(v) + 3)}"/><path class="liana twist" d="${way((v) => X(v) + 10 * Math.sin(v / 31))}"/>`];
  for (let j = 0, v = 214; v < b; v += 236, j++) if (v > y - 90) out.push(tuft(X(v), v, j, clamp((tip - v) / 150)));
  if (tip < y + H + 60) out.push(['24', '86', '148'].map((turn, i) => `<g class="gh-tuft" transform="translate(${P(X(tip), tip - 2)}) rotate(${turn}) scale(${i === 1 ? 0.95 : 0.7})">${blade({ len: 44, up: 13, down: 12, bend: 4, veins: 5, rib: 2 })}</g>`).join(''));
  return out.join('');
}
function last(t, e, y) {      // the leaf at the end, in its true shape, with the flower of the level
  const u = pop(t, e.at + 0.12, 0.8), o = go(t, e.at + 0.55, 0.45), k = 1.36, mid = 268, open = go(t, e.at + 1.05, 0.7), f = e.f, size = pop(t, e.at + 1.05, 0.8);
  const head = open > 0 ? bloom(f, 7.6, { fine: true, turn: (1 - open) * -50 + e.n * 17 }) : `<g transform="rotate(-12)">${bud(60, 0)}</g>`, lines = []; let row = ''; for (const w of e.say.split(' ')) { if (width(`${row} ${w}`, 26, 400) > 470 && row) { lines.push(row); row = w; } else row = row ? `${row} ${w}` : w; } lines.push(row);
  const left = 92 + 156 * k, rib = mid * k, base = rib - 30 - lines.length * 32;
  return `<g class="done">${u > 0 ? `<g transform="translate(92 0) scale(${k})">${onTwig({ from: (X(y + (mid - 62) * k) - 92) / k, y: mid, base: 136, k: u, bloom: `<g transform="scale(${(open > 0 ? 0.35 + 0.65 * size : clamp(u)).toFixed(3)})">${head}</g>`, open: true })}</g>` : ''}</g>${fade(o, `${text(left, base, `<tspan font-weight="600">${e.n}</tspan>  ${e.name}`, { size: Math.min(37, 37 * 412 / width(`${e.n}  ${e.name}`, 37, 800)), w: 800, f: '#0a2a1e', a: 'start' })}${lines.map((l, i) => text(left, base + 37 + i * 32, l, { size: 26, w: 400, f: '#0a2a1e', a: 'start' })).join('')}`)}${at(left, rib + 40, `<rect x="0" y="-25" width="${n1(width(e.now, 26, 800) + 36)}" height="48" rx="7" fill="${BARK}"/>${text(18, 8, e.now, { size: 26, w: 800, f: '#ffe27a', a: 'start' })}`, pop(t, e.at + 1.35, 0.45))}`;
}

/* ---------- the black jaguar looks over the edge of a board ---------- */
// It follows what happens with its eyes: see(t) gives the place it looks at. hops: when it's surprised. First only the eyes come up, then the head, and its paws hold the edge
const back = (x) => { x = clamp(x) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; }, paw = '<path d="M-27 9C-30 -13 -15 -21 0 -21C15 -21 30 -13 27 9C25 20 -25 20 -27 9Z" fill="#0c1517" stroke="#3d6365" stroke-width="2.5"/><path d="M-9 16V3M9 16V3" stroke="#3d6365" stroke-width="3" stroke-linecap="round"/>';
const startle = (d) => (d < -0.16 ? 0 : d < 0 ? 9 * ease((d + 0.16) / 0.14) : d < 0.12 ? mix(9, -27, ease(d / 0.12)) : -27 * Math.exp(-3.6 * (d - 0.12)) * Math.cos(8 * (d - 0.12)));
export function peek(t, { x, y = 138, from, to = 1e9, see, hops = [], tilt = () => 0 }) {
  const a = t - from, b = t - to; if (a <= 0 || b >= 0.42) return ['', ''];
  const k = 0.62, jump = hops.reduce((s, q) => s + startle(t - q), 0), rise = 88 - 98 * back(a / 0.5) - 17 * ease((a - 0.95) / 0.5) + (b > 0 ? 125 * ease((b - 0.12) / 0.28) - 7 * Math.sin(Math.PI * clamp(b / 0.14)) : 0), cy = y + rise + jump, wide = Math.max(0, ...hops.map((q) => (t < q ? 0 : Math.exp(-1.5 * (t - q)) * clamp((t - q) / 0.1))));
  const gaze = (q) => { const [px, py] = see(q); return [clamp((px - x) / 840 + 0.5) * 2 - 1, clamp((py - y) / 600 + 0.5) * 2 - 1]; }, [gx, gy] = gaze(t + 0.06), [hx] = gaze(t - 0.2), shut = Math.min(1, Math.abs(((t + x * 0.013) % 3.9) - 0.12) / 0.09), open = Math.max(0.04, shut) * (1 + 0.16 * wide), tall = 1 - jump * 0.0022; let side = -1;
  const art = jaguar().replace(/<path class="j-back"[^>]*\/>/, '').replaceAll('class="j-eye"', `class="j-eye" transform="scale(1 ${open.toFixed(3)})"`).replace(/<ellipse class="j-pupil" cx="1" cy="-1" rx="6.5" ry="9.5"\/><circle class="j-glint" cx="5" cy="-6" r="2.6"\/>/g, (m) => { const s = side; side = 1; return `<g transform="translate(${(s * gx * 13).toFixed(1)} ${(gy * 5 + 1).toFixed(1)}) scale(${(1 + 0.4 * wide).toFixed(2)})">${m}</g>`; });
  const hold = (s) => { const u = back((a - 0.6 - (s > 0 ? 0.09 : 0)) / 0.35) * (1 - ease((b + 0.02) / 0.16)); return a < 0.6 || u <= 0 ? '' : at(x + s * 74 + hx * 4, y + 2 - 20 * (1 - u), paw, 0.62 * clamp(0.5 + u / 2), s * -4); };
  return [`<g transform="translate(${n1(x + hx * 7)} ${n1(cy)}) rotate(${(hx * 5 + tilt(t)).toFixed(2)}) scale(${(k / tall).toFixed(3)} ${(k * tall).toFixed(3)})">${art}</g>`, hold(-1) + hold(1)];
}

/* ---------- the forest around it. Layers further away move less ---------- */
const FAR = [0.3, 0.42, 0.66, 0.86], NEAR = 1.45; let set = null;
const pollen = (t, y) => seq(26, (i) => { const x = rnd(i) * 1300 + 14 * Math.sin(t * 0.5 + i), q = ((rnd(i + 60) * 860 - y * 0.93 - t * (5 + 7 * rnd(i + 9))) % 860 + 860) % 860 - 70; return `<circle cx="${n1(x)}" cy="${n1(q)}" r="${(1.1 + 1.9 * rnd(i + 30)).toFixed(1)}" fill="#fdf3b4" opacity="${(0.16 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.1 + i * 2))).toFixed(2)}"/>`; });
export function stage(box, one) {
  const n = one.all.length, tall = (k) => Math.round((n - 1) * STEP * k + H + 60), art = (k, pick) => { const d = document.createElement('div'); d.innerHTML = lesson(W, tall(k), 700, 190, 1210); return d.children[pick].outerHTML; };
  // leaves close to the eye, in the corners of every stop
  const kinds = ['banana', 'broad', 'split', 'heart'], close = [['split', 1352, -84, 146, 1.02, 't2'], ['banana', 800, -52, 36, 0.72, 't3'], ['broad', 1200, -66, 112, 0.66, 't1'], ['banana', 1330, one.all[0].chart ? 830 : 770, one.all[0].chart ? 196 : 206, one.all[0].chart ? 0.7 : 0.92, 't4']]; for (let i = 1; i < n; i++) { const r = (q) => rnd(i * 7 + q), Y = i * STEP * NEAR, low = one.all[i].chart; close.push([kinds[Math.floor(r(1) * 4)], 1330, Y + (low ? 800 : 790) + r(2) * 40, (low ? 196 : 214) + r(3) * 16, low ? 0.72 : 0.95 + r(4) * 0.2, i % 2 ? 't3' : 't4'], [kinds[Math.floor(r(5) * 4)], 1330, Y - 60 - r(6) * 60, (low ? 160 : 150) + r(7) * 18, low ? 0.6 : 0.8 + r(8) * 0.2, 't4'], [kinds[Math.floor(r(9) * 4)], 1340, Y - 330 + r(10) * 60, 176 + r(11) * 20, 1.2, 't5'], ['banana', -60, Y - 340 + r(12) * 60, -12 + r(13) * 24, 1.15, 't5']); }
  box.innerHTML = `${symbols()}${monstera()}<div class="lay gh-wild" style="height:${tall(FAR[0])}px"></div><div class="lay">${art(FAR[1], 0)}</div><div class="lay">${art(FAR[2], 1)}</div><div class="lay">${art(FAR[3], 2)}</div><div class="shade"></div><svg class="art" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"></svg>${close.map(([kind, x, y, turn, k, tone]) => `<svg class="close" width="2" height="2" data-y="${y}">${leaf(kind, 0, 0, turn, k, tone)}</svg>`).join('')}<div class="lid"></div>`;
  const lay = [...box.querySelectorAll('.lay')], near = [...box.querySelectorAll('.close')], main = box.querySelector('.art'), lid = box.querySelector('.lid');
  set = (t) => {
    const y = one.eye(t), dark = one.night(t), far = one.eye(t + 0.4) + (one.here ? REST : tip0(t)) + 7 * Math.sin(t * 0.8), tip = t > one.all.at(-1).at - 0.6 ? Math.min(far, (n - 1) * STEP + 560) : far;
    lay.forEach((l, i) => { l.style.transform = `translate3d(0,${(-y * FAR[i]).toFixed(2)}px,0)`; });
    near.forEach((l, i) => { const q = +l.dataset.y - y * NEAR, on = q > -520 && q < H + 520; l.style.display = on ? '' : 'none'; l.style.opacity = (1 - dark).toFixed(3); if (!on) return; const shut = i < 4 && t < 1.6 ? 1 - back((t - 0.12 - i * 0.07) / 1.15) : 0, [, x] = close[i];      // at the beginning, the leaves in front part
      l.style.transform = `translate3d(${(x + (600 - x) * 0.62 * shut).toFixed(1)}px,${(q + (340 - q) * 0.5 * shut).toFixed(2)}px,0) rotate(${(1.1 * Math.sin(t * 0.7 + i * 1.7) + 22 * shut * (i % 2 ? 1 : -1)).toFixed(3)}deg) scale(${(1 + 0.7 * shut).toFixed(3)})`; });
    main.innerHTML = pollen(t, y) + `<g transform="translate(0 ${(-y).toFixed(2)})">${vine(y, tip)}${dark > 0 ? `<rect y="${y.toFixed(1)}" width="${W}" height="${H}" fill="#020b0a" opacity="${dark.toFixed(3)}"/>` : ''}${one.all.map((p, i) => { const Y = i * STEP; if (Math.abs(y - Y) > H + 40) return ''; grown = i || one.here ? () => 1 : (q) => ease((t - pass(q)) / 0.5);
      const d = t - p.at - 0.2; nod = !i ? 0 : d < 0 ? -7 * Math.sin(Math.PI * clamp((d + 0.95) / 0.95)) : 7.5 * Math.exp(-2.1 * d) * Math.sin(6.4 * d); if (p.end) return `<g transform="translate(0 ${Y})">${last(t, { ...p.end, at: p.at }, Y)}</g>`;
      const cats = [p.cat || []].flat().map((c) => peek(t, c)), [head, paws] = [0, 1].map((k) => cats.map((c) => c[k]).join('')); return `<g transform="translate(0 ${Y})">${head}${p.art(t, (q) => X(Y + q))}${paws}${sign(t, p, Y)}</g>`; }).join('')}</g>`;
    lid.style.opacity = Math.max(1 - go(t, 0, 0.45), go(t, one.length - 0.5, 0.5)).toFixed(3);
  };
}
export const draw = (t) => set(t);
