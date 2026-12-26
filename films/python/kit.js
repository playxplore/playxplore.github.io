// The drawing kit of the films of "Python basics": the desert and the python of the course (js/python), and a big sandstone with a screen, where the code runs.
// Every picture is worked out from the time alone. films/python.json has the words, films/python/scenes.js says what happens.
import { clamp, mix, ease, go, pop, rnd, seq, at, fade, between, along, clock, text, lines, wrap, width, rect, ready as pens } from '../rail/kit.js';
import { python, studio, shadow, body, tongue, skin, PAINT, UNIT } from '../../js/python/snake.js';
import { picture, LIGHTS } from '../../js/python/stage.js';
import { colours } from '../../js/python/desk.js';
import { rng, n2, fbm, mix as blend, hex, css } from '../../js/python/noise.js';
export { clamp, mix, ease, go, pop, rnd, seq, at, fade, between, along, text, lines, wrap, width, rect, skin, PAINT, UNIT };

export const W = 1280, H = 720, INK = '#2a1126', GOLD = '#ffb42e', SUN = '#ffd166', CREAM = '#fff3df', PAPER = '#fff8ec', RED = '#b3261e', ROSE = '#ffb3a1', GREEN = '#1a6f4c', DIM = '#a78aa2', MINT = '#8fe6d4', MONO = 'Menlo, Cascadia Mono, Consolas, monospace';
const n1 = (v) => v.toFixed(1), HZ = 396, WIDE = 2560, HIGH = 930, SKYLINE = 292, SHARP = 2;      // of the wide picture: where its horizon is, and its size. SKYLINE: where the horizon is in the film
export const ready = async () => { await pens(); await Promise.all([700, 800].map((w) => document.fonts.load(`${w} 40px Barlow`))); };
const canvas = (w, h, k = SHARP) => { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;transform-origin:0 0`; const g = c.getContext('2d'); g.scale(k, k); return [c, g]; };

/* ---------- code ---------- */
const TINT = { 'k-text': SUN, 'k-word': '#ff9f7f', 'k-num': '#d3bcff', 'k-call': MINT, 'k-note': '#c2a5ba', 'k-gap': '#ffffff' }, seen = {};
// the same colours as on the pages: [[text, colour], …]
export const tokens = (src) => (seen[src] ||= (() => { const out = [], walk = (n, c) => { if (typeof n === 'string') out.push([n, c]); else if (n.nodeType === 3) out.push([n.data, c]); else for (const x of n.childNodes) walk(x, TINT[n.className] || c); }; colours(src).forEach((n) => walk(n, '#ffffff')); return out; })());
const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const CH = 0.602;      // how wide a letter of the code is, for a type of size 1
// a line of code. upto: how many letters are typed already
export const code = (x, y, src, { size = 34, upto = 1e4, o = 1, f = null } = {}) => { if (o <= 0 || upto <= 0) return ''; let n = 0; const s = tokens(src).map(([t, c]) => { const part = t.slice(0, Math.max(0, upto - n)); n += t.length; return part ? `<tspan fill="${f || c}">${safe(part)}</tspan>` : ''; }).join(''); return `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" font-family="${MONO}" xml:space="preserve"${o < 1 ? ` opacity="${o.toFixed(3)}"` : ''}>${s}</text>`; };

/* ---------- the screen in the stone: code above, and what Python prints below ---------- */
// at: { x, y, w, h } of the whole screen, low: how high the light part is, size: of the type, gap: from line to line
export function desk({ x, y, w, h, low = 128, size = 34, gap = 54, top = 30 }) {
  const X = x + 74, Y = (i) => y + top + gap * (i + 0.5), R = 12, dark = (u = 1) => h - low * u;
  return { x, y, w, h, low, size, gap, X, Y, dark,
    // u: how far the light part has come up
    frame: (u = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${R}" fill="${INK}"/>` + (u > 0 ? `<path d="M${x} ${n1(y + dark(u))}H${x + w}V${y + h - R}a${R} ${R} 0 0 1 ${-R} ${R}H${x + R}a${R} ${R} 0 0 1 ${-R} ${-R}z" fill="${PAPER}"/>` : ''),
    // one line with its number. i can lie between two rows, while lines change places
    row: (i, src, { n = Math.round(i) + 1, upto = 1e4, o = 1, hot = 0, card = 0, c = GOLD } = {}) => { const m = Y(i), base = m + size * 0.35; return (hot > 0 ? `<rect x="${x + 10}" y="${n1(m - gap / 2 + 2)}" width="${w - 20}" height="${gap - 4}" rx="7" fill="${c}" opacity="${(0.2 * hot).toFixed(3)}"/>` : '') + (card > 0 ? `<rect x="${X - 14}" y="${n1(m - gap / 2 + 3)}" width="${n1(src.length * size * CH + 28)}" height="${gap - 6}" rx="8" fill="#573049" stroke="${SUN}" stroke-width="2.5" opacity="${card.toFixed(3)}"/>` : '') + (n ? text(X - 24, base, String(n), { size: size * 0.82, mono: true, a: 'end', f: DIM, o }) : '') + code(X, base, src, { size, upto, o }); },
    // the pointer that shows which line runs
    pointer: (i, o = 1, c = GOLD) => (o <= 0 ? '' : `<path d="M${x - 15} ${n1(Y(i) - 17)}l31 17-31 17z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" opacity="${clamp(o).toFixed(3)}"/>`),
    caret: (i, chars, on = true) => (on ? rect(X + chars * size * CH + 3, Y(i) - size * 0.56, 4, size * 1.12, SUN, 1) : ''),
    // the lines that Python prints
    out: (list, { s = size * 0.86 } = {}) => list.map(([t, o = 1, f = INK], i) => text(x + 28, y + dark() + 16 + s * 1.36 * (i + 0.68), t, { size: s, mono: true, a: 'start', f, o })).join(''),
    run: (press = 0, o = 1, u = 1) => fade(o, at(x + w - 76, y + dark(u) - 28, `<rect x="-60" y="-19" width="120" height="44" rx="8" fill="#120610"/><g transform="translate(0 ${n1(4 * press)})"><rect x="-60" y="-23" width="120" height="44" rx="8" fill="${GOLD}"/><path d="M-38 -12l19 11-19 11z" fill="${INK}"/>${text(16, 8, 'Run', { size: 26, w: 700, f: INK })}</g>`)),
    title: (n, name, o, over = 'Python basics') => { const s = Math.min(68, 68 * (w - 90) / width(name, 68, 800)); return fade(o, text(x + w / 2, y + h / 2 - 48, over, { size: 30, w: 600, f: SUN }) + text(x + w / 2, y + h / 2 + 26, name, { size: s, w: 800, f: '#ffffff' }) + (n ? text(x + w / 2, y + h / 2 + 82, n, { size: 30, w: 600, f: '#e3c9d6' }) : '')); },
  };
}
// a sign of the code that flies out of its line. k: its size
export const loose = (x, y, s, size, turn = 0) => at(x, y, `<text font-size="${n1(size)}" font-family="${MONO}" font-weight="700" text-anchor="middle" y="${n1(size * 0.36)}" fill="${SUN}" stroke="${INK}" stroke-width="${n1(size * 0.09)}" paint-order="stroke" stroke-linejoin="round">${s}</text>`, 1, turn);
// a brace on the right of some lines, with its point to the outside. u: how far it is drawn
export const brace = (x, y0, y1, u = 1, c = GOLD) => { if (u <= 0) return ''; const m = (y0 + y1) / 2, a = mix(m, y0, ease(clamp(u))), b = mix(m, y1, ease(clamp(u))), r = Math.min(16, (b - a) / 4); return `<path d="M${x} ${n1(a)}q${r} 0 ${r} ${n1(r)}V${n1(m - r)}q0 ${n1(r)} ${r} ${n1(r)}q${-r} 0 ${-r} ${n1(r)}V${n1(b - r)}q0 ${n1(r)} ${-r} ${n1(r)}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`; };
// the real term, tied to the thing it names. to: where its line ends
export function tag(x, y, s, k, { to = null, size = 46, dark = true, o = 1 } = {}) { if (k <= 0 || o <= 0) return ''; const w = width(s, size, 800) + 56, h = size * 1.62, u = clamp(k); return fade(o, (to ? `<path d="M${n1(x - w / 2 + 12)} ${n1(y)}L${n1(mix(x - w / 2 + 12, to[0], u))} ${n1(mix(y, to[1], u))}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${n1(x - w / 2 + 12)} ${n1(y)}L${n1(mix(x - w / 2 + 12, to[0], u))} ${n1(mix(y, to[1], u))}" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/><circle cx="${n1(mix(x - w / 2 + 12, to[0], u))}" cy="${n1(mix(y, to[1], u))}" r="8" fill="${SUN}" stroke="${INK}" stroke-width="3"/>` : '') + at(x, y, rect(-w / 2 + 3, -h / 2 + 6, w, h, '#5a1b2c55', 12) + `<rect x="${n1(-w / 2)}" y="${n1(-h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="11" fill="${dark ? INK : PAPER}" stroke="${dark ? SUN : INK}" stroke-width="4"/>` + text(0, size * 0.35, s, { size, w: 800, f: dark ? SUN : INK }), k)); }

/* ---------- the stone ---------- */
const STONE = { x: 52, y: 40, w: 712, h: 552 };      // its front
export const SCREEN = { x: 94, y: 84, w: 628, h: 426 };
function outline({ x, y, w, h }, seed) {
  const p = [], N = (s, side) => (fbm(n2, s * 0.0062 + seed * 7.3, side * 9.1 + 3, 3) - 0.5) * 2, C = 38, step = 9, turn = (cx, cy, a) => { for (let k = 1; k < 5; k++) { const q = a + k / 5 * Math.PI / 2, r = C * (0.9 + 0.22 * rnd(seed * 31 + a * 9 + k)); p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
  for (let s = x + C; s < x + w - C; s += step) p.push([s, y + 13 * N(s, 1) + 0.9 * (rnd(s) - 0.5)]); turn(x + w - C, y + C, -Math.PI / 2);
  for (let s = y + C; s < y + h - C; s += step) p.push([x + w + 8 * N(s, 2) + 0.9 * (rnd(s + 5) - 0.5), s]); turn(x + w - C, y + h - C, 0);
  for (let s = x + w - C; s > x + C; s -= step) p.push([s, y + h]); turn(x + C, y + h - C, Math.PI / 2);
  for (let s = y + h - C; s > y + C; s -= step) p.push([x + 8 * N(s, 4) + 0.9 * (rnd(s + 9) - 0.5), s]); turn(x + C, y + C, Math.PI); return p;
}
function slab(g, S, hole, seed, look) {
  const p = outline(S, seed), r = rng(90 + seed), { x, y, w, h } = S, path = (dx = 0, dy = 0) => { g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a + dx, b + dy) : g.moveTo(a + dx, b + dy))); g.closePath(); }, deep = 30;
  for (let k = deep; k > 0; k--) { g.fillStyle = css(blend(hex('#b9603f'), hex('#6f2a38'), k / deep)); path(k, k * 0.1); g.fill(); }
  const f = g.createLinearGradient(x, y, x + w, y + h); f.addColorStop(0, '#ffe2b2'); f.addColorStop(0.55, '#f8c78c'); f.addColorStop(1, '#e39f67'); path(); g.fillStyle = f; g.fill(); g.save(); path(); g.clip();
  // layers of old sand, grains, and small holes that the wind has made
  for (let k = 0; k < 15; k++) { const q = y + h * (k + r()) / 15, b = (r() - 0.5) * 24, d = r(); g.strokeStyle = d < 0.6 ? `rgba(178,92,56,${0.07 + 0.12 * r()})` : `rgba(255,244,214,${0.16 + 0.2 * r()})`; g.lineWidth = 3 + 13 * r() ** 2; g.beginPath(); g.moveTo(x - 20, q); g.bezierCurveTo(x + w * 0.3, q + b, x + w * 0.66, q - b, x + w + 20, q + b * 0.5); g.stroke(); }
  for (let k = 0; k < w * h / 62; k++) { const z = 0.4 + 1.3 * r() ** 3; g.fillStyle = r() < 0.55 ? 'rgba(160,78,52,.2)' : 'rgba(255,248,224,.42)'; g.beginPath(); g.ellipse(x + r() * w, y + r() * h, z * 1.5, z, r() * 3, 0, 7); g.fill(); }
  for (let k = 0; k < 26; k++) { const a = x + r() * w, b = y + r() * h, z = 1.6 + 3.4 * r() ** 2; g.fillStyle = 'rgba(128,56,44,.42)'; g.beginPath(); g.ellipse(a, b, z * 1.5, z, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,246,220,.55)'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(a + 0.6, b + 1, z * 1.5, z, 0, 0.2, 2.6); g.stroke(); }
  for (const [a, b, dir, long] of [[x + w * 0.985, y + h * 0.3, 2.5, 40], [x + 4, y + h * 0.72, 0.35, 34], [x + w * 0.72, y + 6, 1.9, 34]]) { let X = a, Y = b, q = dir; const l = [[X, Y]]; for (let k = 0; k < 5; k++) { q = dir + (r() - 0.5) * 1.3; X += Math.cos(q) * long / 5; Y += Math.sin(q) * long / 5; l.push([X, Y]); } for (const [c, o, d] of [['rgba(104,40,40,.72)', 0, 2.4], ['rgba(255,246,220,.7)', 1.8, 1.4]]) { g.strokeStyle = c; g.lineWidth = d; g.lineJoin = 'round'; g.beginPath(); l.forEach(([i, j], k) => (k ? g.lineTo(i + o, j + o) : g.moveTo(i + o, j + o))); g.stroke(); } }
  const low = g.createLinearGradient(0, y + h - 190, 0, y + h); low.addColorStop(0, css(look.glow || [236, 112, 64], 0)); low.addColorStop(1, css(look.glow || [236, 112, 64], 0.5)); g.fillStyle = low; g.fillRect(x, y + h - 190, w, 190);
  for (const [wide, o, a] of [[12, 0.16, 5], [6, 0.26, 2.6], [2.6, 0.62, 1]]) { g.lineWidth = wide; g.strokeStyle = `rgba(255,250,232,${o})`; path(a, a * 1.2); g.stroke(); } for (const [wide, o, a] of [[14, 0.1, -6], [6, 0.2, -2]]) { g.lineWidth = wide; g.strokeStyle = `rgba(150,66,50,${o})`; path(a, a); g.stroke(); } g.restore();
  if (look.air) { g.globalCompositeOperation = 'multiply'; g.fillStyle = css(look.air.map((v) => v * 255)); path(); g.fill(); g.globalCompositeOperation = 'source-over'; }
  // the screen is let into the stone
  const { x: a, y: b, w: c, h: d } = hole, e = g.createLinearGradient(a, b, a + c, b + d); e.addColorStop(0, '#5e2430'); e.addColorStop(0.6, '#8a4236'); e.addColorStop(1, '#ffe9c2'); g.fillStyle = e; g.beginPath(); g.roundRect(a - 8, b - 8, c + 16, d + 16, 18); g.fill(); g.fillStyle = '#1d0a19'; g.beginPath(); g.roundRect(a - 3, b - 3, c + 5, d + 5, 14); g.fill();
}

/* ---------- the python: its body stays where it lies on the sand, only the neck gives way when the head moves ---------- */
const HOME = { x: 800, y: 214, turn: 0.03, size: 0.86, rest: [[1122, 268, 1], [1178, 330, 0.8], [1206, 416, 0.42], [1190, 510, 0], [1118, 594, 0], [990, 640, 0], [800, 656, 0], [600, 636, 0], [400, 652, 0], [220, 634, 0], [96, 652, 0]], tail: 620, hold: 4 };
export function lying(o = {}) {
  const S = { ...HOME, ...o }, place = (dx, dy, turn) => python({ head: { x: S.x + dx, y: S.y + dy, turn: S.turn + turn }, size: S.size, points: S.rest.map(([x, y, w]) => [x + dx * w, y + dy * w]), tail: S.tail, from: 520 });
  const mark = (p) => { const [x, y] = S.rest[S.hold]; let best = 0, d = 1e9; p.P.forEach(([a, b], i) => { const q = Math.hypot(a - x, b - y); if (q < d) { d = q; best = i; } }); return best; }, home = place(0, 0, 0), m0 = mark(home), s0 = home.S[m0], n = home.P.length, v0 = home.data[(n - 1 - m0) * 16 + 7];
  // the bands must not slide over the sand: before the place where the body touches the ground, the skin is stretched a little, behind it nothing moves
  return { home, long: home.long - home.nape, at: (dx, dy, turn) => { const p = place(dx, dy, turn), m = mark(p), N = p.P.length, s1 = p.S[m], v1 = p.data[(N - 1 - m) * 16 + 7]; for (let i = 0; i < N; i++) { const at = (N - 1 - i) * 16, s = i < m ? p.S[i] * s0 / s1 : p.S[i] + s0 - s1, v = p.data[at + 7], q = i < m ? v * v0 / v1 : v + v0 - v1; p.data[at + 6] = p.data[at + 14] = s - p.nape; p.data[at + 7] = p.data[at + 15] = q; } return p; } };
}

/* ---------- a film ---------- */
// made: { light, mid (which part of the desert), desk, cam: [ways of x, y and zoom], head: [ways of dx, dy and turn], licks: [when, …], skins: [[from, to, old, now, front at the beginning, at the end], …], art(t): [on the stone, in front of all], sounds, poster }
export function film(id, make, { lines: script, n, title }, times) {
  const made0 = make(clock(times, {}, 0.9, 2)), T = clock(times, made0.rests || {}, 0.9, 2), made = make(T), length = T.E(script.length - 1) + (made.after || 2.4);
  const cues = script.flatMap((l, i) => { const parts = l.match(/.+?(?:[.?!:](?=\s|$)|$)/g).map((s) => s.trim()).filter(Boolean); let k = 0; return parts.map((p) => { const w = times[i].w, a = T.L(i) + w[k][1]; k += p.split(/\s+/).length; return [a, k < w.length ? T.L(i) + w[k][1] : T.E(i) + 0.25, p]; }); });
  return { light: 'morning', mid: 640, under: 18, ...made, id, length, cues, n, title, voice: script.map((_, i) => T.L(i)), sounds: made.sounds.filter(([, a]) => a < length - 0.3) };
}
let set = null;
export async function load(light) { await picture(light).done; }
export function stage(box, one) {
  const look = LIGHTS[one.light], art = picture(one.light), add = (el) => { box.append(el); return el; }, x0 = one.mid - WIDE / 2, y0 = SKYLINE - HZ, F = STONE.y + STONE.h; box.replaceChildren();
  const back = art.cloneNode(); back.style.cssText = `position:absolute;left:0;top:0;width:${WIDE}px;height:${HIGH}px;transform-origin:0 0`; add(back);
  const layer = () => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0'; add(d); return (inside) => { d.innerHTML = `<svg class="art" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${inside}</svg>`; }; }, air = layer();
  const [still, g] = canvas(1000, 720); g.save(); g.filter = 'blur(9px)'; g.fillStyle = 'rgba(70,14,44,.58)'; g.beginPath(); g.moveTo(STONE.x + 30, F - 8); g.lineTo(STONE.x + STONE.w, F - 10); g.lineTo(STONE.x + STONE.w + 240, F - 74); g.lineTo(STONE.x + STONE.w + 60, F - 96); g.lineTo(STONE.x + 60, F - 60); g.fill(); g.restore(); slab(g, STONE, SCREEN, 3, look);
  // the sand lies against the foot of the stone
  const sand = (lift, o) => { g.save(); g.globalAlpha = o; g.beginPath(); g.moveTo(STONE.x - 70, F + 40); for (let x = STONE.x - 70; x <= STONE.x + STONE.w + 90; x += 8) { const u = (x - STONE.x + 70) / (STONE.w + 160), edge = Math.min(1, u * 9, (1 - u) * 8); g.lineTo(x, F + 5 - lift - edge * (9 + 26 * fbm(n2, x * 0.008 + 4, 2.5, 3) + 16 * (Math.exp(-(((u - 0.1) / 0.07) ** 2)) + 1.3 * Math.exp(-(((u - 0.93) / 0.06) ** 2))))); } g.lineTo(STONE.x + STONE.w + 90, F + 40); g.closePath(); g.clip(); g.drawImage(art, x0, y0, WIDE, HIGH); g.restore(); };
  g.save(); g.globalCompositeOperation = 'source-atop'; const wet = g.createLinearGradient(0, F - 62, 0, F - 14); wet.addColorStop(0, 'rgba(96,30,44,0)'); wet.addColorStop(1, 'rgba(96,30,44,.42)'); g.fillStyle = wet; g.fillRect(STONE.x - 10, F - 62, STONE.w + 60, 62); g.restore(); sand(3, 0.4); sand(0, 1); add(still);
  const face = layer(), [low, gl] = canvas(W, H), [mouth, gm] = canvas(W, H), [high, gh] = canvas(W, H), front = layer(); front.box = box.lastChild; box.insertBefore(low, front.box); box.insertBefore(mouth, front.box); box.insertBefore(high, front.box);
  const lid = add(document.createElement('div')); lid.style.cssText = 'position:absolute;inset:0;background:#2a1126'; const me = lying(one.python), clean = (c) => c.setTransform(1, 0, 0, 1, 0, 0);
  // the skin at a moment: which colours are new, which are old, and how far the brush has come
  const wear = (t) => { let now = one.skins[0]; for (const s of one.skins) if (t >= s[0]) now = s; const [a, b, old, next, from = -130, to = me.long + 200] = now, u = clamp((t - a) / Math.max(0.01, b - a)); return { old, now: next, front: mix(from, to, ease(u)), shine: u > 0 && u < 1 ? 0.7 : 0, face: one.face }; };
  const dust = (t, cx) => seq(34, (i) => { const v = 20 + 46 * rnd(i), x = (((rnd(i + 40) * 1500 + t * v - cx * 0.5) % 1500) + 1500) % 1500 - 100, y = 330 + 380 * rnd(i + 80) + 9 * Math.sin(t * 0.8 + i * 2); return `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(0.9 + 1.7 * rnd(i + 7))}" fill="#ffe9c4" opacity="${(0.16 + 0.34 * rnd(i + 3)).toFixed(2)}"/>`; });
  set = (t) => {
    const z = along(one.cam[2], t) * (1 + 0.004 * Math.sin(t * 0.35)), vw = W / z, vh = H / z, cx = clamp(along(one.cam[0], t) - vw / 2, x0, x0 + WIDE - vw), cy = clamp(along(one.cam[1], t) - vh / 2, y0, y0 + HIGH - vh), put = (el, x, y) => { el.style.transform = `translate3d(${((x - cx) * z).toFixed(3)}px,${((y - cy) * z).toFixed(3)}px,0) scale(${z.toFixed(5)})`; }; put(back, x0, y0); put(still, 0, 0);
    const over = (s) => `<g transform="scale(${z.toFixed(5)}) translate(${(-cx).toFixed(3)} ${(-cy).toFixed(3)})">${s}</g>`, [stone, fore = '', top = ''] = one.art(t);
    air(dust(t, cx)); face(over(stone)); front(over(fore) + top);
    const p = me.at(along(one.head[0], t) + 4 * Math.sin(t * 0.7), along(one.head[1], t) + 5 * Math.sin(t * 0.9 + 1), along(one.head[2], t) + 0.016 * Math.sin(t * 0.63)), view = { x: cx, y: cy, w: vw, h: vh, dpr: z * SHARP }; Object.assign(p, { air: look.air, glow: look.glow }); p.skin = wear(t);
    for (const c of [gl, gm, gh]) { clean(c); c.clearRect(0, 0, W * SHARP, H * SHARP); } shadow(gl, p, view); body(gh, p, view); clean(gm); const l = one.licks.map((a) => (t - a) / 0.95).find((u) => u > 0 && u < 1); if (l) tongue(gm, p, view, Math.min(1, Math.sin(l * Math.PI) * 1.35) * (0.86 + 0.14 * Math.sin(l * 36)));
    if (p.buffer) studio().gl.deleteBuffer(p.buffer); lid.style.opacity = Math.max(1 - go(t, 0, 0.5), go(t, one.length - 0.45, 0.45)).toFixed(3);
  };
}
export const draw = (t) => set(t);
