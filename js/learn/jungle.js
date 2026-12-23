// The rainforest of this course: leaves with engraved veins, the mist between the trees, and what waits on the forest floor.
// Everything is drawn from numbers, so it fits any screen. Colours come from css/learn.css. The light always falls from the top right.
import { dice } from './chance.js';

const n1 = (v) => v.toFixed(1), at = (x, y) => `${n1(x)} ${n1(y)}`, line = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${at(x, y)}`).join('');
const SHAPES = {      // how wide a leaf is at t, from its stalk (0) to its tip (1)
  long: (t) => Math.sin(Math.PI * t ** 0.72) ** (0.62 + 0.62 * t),
  heart: (t) => (t < 0.2 ? Math.sqrt(1 - (1 - t / 0.2) ** 2) : (1 - ((t - 0.2) / 0.8) ** 2.1) ** 1.12),
};
// One leaf. It starts at 0,0 and grows to the right. up, down: how far it reaches to both sides of its midrib. bend: how far the midrib sags.
// cut: 0 to 1, how deep the gaps are (as in a monstera)
export function blade({ len, up, down = up, bend = 0, shape = 'long', veins = 16, cut = 0, rib = 5, lean = 0.13 }) {
  const w = SHAPES[shape], mid = (t) => [len * t, 2 * t * (1 - t) * bend], gap = (t) => { if (!cut || t < 0.16 || t > 0.9) return 1; const p = (t * 7.5) % 1; return 1 - cut * Math.max(0, 1 - Math.abs(p - 0.5) / 0.17) ** 0.7; };
  const lobe = shape === 'heart' ? 0.1 : 0, edge = (t, s) => { const [x, y] = mid(t); return [x + (cut ? 0.05 * len * w(t) : 0) - lobe * len * w(t) * (1 - t) ** 7, y - s * w(t) * gap(t)]; }, steps = cut ? 130 : 50, ts = Array.from({ length: steps + 1 }, (_, i) => (i / steps) ** (lobe && !cut ? 1.7 : 1)), ribs = ts.map(mid), tip = [len * 1.05, 2];
  const half = (s) => `${line([...ribs, tip, ...ts.map((t) => edge(t, s)).reverse()])}Z`;
  const vein = (t, s) => { const a = mid(t), k = Math.min(1, t + lean), b = edge(k, s * 0.97), c = [a[0] + (b[0] - a[0]) * 0.35, a[1] + (b[1] - a[1]) * 0.62]; return `M${at(...a)}Q${at(...c)} ${at(...b)}`; };
  const all = (s) => Array.from({ length: veins }, (_, i) => 0.02 + (i / veins) * 0.86).filter((t) => gap(Math.min(1, t + lean)) > 0.95).map((t) => vein(t, s)).join('');
  const band = (a, b, lo, hi) => { const l = ts.filter((t) => t >= a && t <= b), p = (t, k) => { const [x, y] = mid(t); return [x + k * lean * len * 0.5, y - up * w(t) * k]; }; const m = (lo + hi) / 2, q = (t) => (hi - lo) / 2 * Math.sin(Math.PI * (t - a) / (b - a)) ** 0.6; return `${line([...l.map((t) => p(t, m - q(t))), ...l.reverse().map((t) => p(t, m + q(t)))])}Z`; };
  return `<path class="lf-u" d="${half(up)}"/><path class="lf-d" d="${half(-down)}"/>${cut ? '' : `<path class="lf-s" d="${band(0.1, 0.66, 0.42, 0.86)}"/>`}<path class="lf-v" d="${all(up)}${all(-down)}"/><path class="lf-r" d="${line([[0, -rib / 2], ...ts.map((t) => { const [x, y] = mid(t); return [x, y - rib / 2 * (1 - t)]; }), tip, ...ts.map((t) => { const [x, y] = mid(t); return [x, y + rib / 2 * (1 - t)]; }).reverse()])}Z"/>`;
}
// a palm frond: narrow leaves along one bent stalk
const frond = () => { const mid = (t) => [400 * t, 150 * t * t], out = []; for (let i = 2; i < 25; i++) { const t = i / 25, [x, y] = mid(t), l = 150 * Math.sin(Math.PI * (0.12 + t * 0.8)) + 22; for (const s of [-1, 1]) out.push(`<g transform="translate(${at(x, y)}) rotate(${n1(s * (62 - 34 * t) + 38 * t)})"><path class="${s < 0 ? 'lf-u' : 'lf-d'}" d="M0 0Q${n1(l * 0.4)} -9 ${n1(l)} 0Q${n1(l * 0.4)} 7 0 0Z"/></g>`); } return `${out.join('')}<path class="lf-stalk" d="M0 0Q200 0 400 150"/>`; };
const LEAVES = {
  banana: () => blade({ len: 400, up: 74, down: 88, bend: 34, veins: 40, lean: 0.07 }), broad: () => blade({ len: 340, up: 108, down: 92, bend: -26, veins: 13 }), heart: () => blade({ len: 270, up: 118, down: 108, bend: 20, shape: 'heart', veins: 11 }),
  split: () => blade({ len: 330, up: 150, down: 140, bend: 16, shape: 'heart', veins: 30, cut: 0.62, lean: 0.04 }), slim: () => blade({ len: 380, up: 44, down: 38, bend: 46, veins: 12 }), frond,
};
export const symbols = () => `<svg width="0" height="0" class="lf-box"><defs>${Object.entries(LEAVES).map(([k, f]) => `<g id="lf-${k}">${f()}</g>`).join('')}</defs></svg>`;
export const leaf = (kind, x, y, turn, size, tone) => `<use href="#lf-${kind}" class="${tone}" transform="translate(${at(x, y)}) rotate(${n1(turn)}) scale(${size.toFixed(2)})"/>`;

// a tree crown far away: a row of round clumps
const crown = (x, y, w, h, rnd) => { let d = `M${at(x, y)}`, n = Math.max(5, Math.round(w / 34)); for (let i = 0; i < n; i++) { const a = Math.PI * (1 - (i + 1) / n), px = x + w / 2 + Math.cos(a) * w / 2, py = y - Math.sin(a) * h * (0.82 + rnd() * 0.3), r = w / n * (0.75 + rnd() * 0.35); d += `A${n1(r)} ${n1(r)} 0 0 1 ${at(px, i === n - 1 ? y : py)}`; } return `${d}Z`; };
function mist(W, H) {      // the canopy behind the title: three rows of trees, paler the further away
  const rnd = dice(11), row = (base, w, h, cls, sun) => { let out = `<path class="${cls}" d="M0 ${n1(base - 16)}H${W}V${H + 200}H0Z"/>`, x = -w * 0.4; while (x < W + 40) { const ww = w * (0.8 + rnd() * 0.6), hh = h * (0.7 + rnd() * 0.6), y = base + rnd() * 30; out += `<path class="${cls}" d="${crown(x, y, ww, hh, rnd)}V${H + 200}H${n1(x)}Z"/>${sun ? `<path fill="url(#g-${sun})" d="${crown(x + ww * 0.42, y - hh * 0.36, ww * 0.44, hh * 0.44, rnd)}"/>` : ''}`; x += ww * 0.72; } return out; };
  const trunk = (x, w, cls) => `<path class="${cls}" d="M${n1(x)} -10C${at(x + 8, H * 0.4)} ${at(x - 6, H * 0.7)} ${at(x - w * 0.9, H + 60)}H${n1(x + w * 1.9)}C${at(x + w + 4, H * 0.7)} ${at(x + w + 6, H * 0.4)} ${at(x + w, -10)}Z"/>`;
  return `<defs>${['m1s', 'm2s', 'm3s'].map((c) => `<linearGradient id="g-${c}" x1="0" y1="0" x2="0" y2="1"><stop class="${c}" offset=".25"/><stop class="${c}" offset="1" stop-opacity="0"/></linearGradient>`).join('')}<linearGradient id="g-calm"><stop stop-color="#0a3531" stop-opacity=".62"/><stop offset="${W < 760 ? 1.6 : 0.62}" stop-color="#0a3531" stop-opacity="0"/></linearGradient></defs><g class="mist">${row(H * 0.36, 210, 130, 'm1', 'm1s')}${row(H * 0.56, 260, 150, 'm2', 'm2s')}${trunk(W * 0.93, 26, 'm3')}${trunk(W * 0.43, 15, 'm2')}${row(H * 0.8, 330, 170, 'm3', 'm3s')}</g>`;
}
const shafts = (W, H) => `<g class="shafts">${[[0.99, 0.6, 90], [0.86, 0.4, 150], [0.7, 0.2, 70]].map(([a, b, w]) => `<path d="M${n1(W * a)} -20H${n1(W * a + w * 0.7)}L${at(W * b + w * 1.9, H)}H${n1(W * b)}Z"/>`).join('')}</g>`;

// Both edges of the page, all the way down: big dark leaves behind, and brighter ones before them. Lower down it gets darker.
function edges(W, H, from) {
  const rnd = dice(5), small = W < 760, k = small ? 0.62 : Math.min(1.12, 0.62 + W / 2600), kinds = ['banana', 'broad', 'split', 'heart', 'frond', 'slim'], out = [[], []], step = 148 * k;
  for (let y = from, i = 0; y < H + 60; y += step, i++) for (const side of [0, 1]) {
    if (side && y < from * 1.3) continue;      // the words next to the big iris stay easy to read
    const deep = (y - from) / (H - from), x = side ? W + 26 : -26, a = side ? 180 : 0, t = (v) => (side ? -v : v);
    out[0].push(leaf(kinds[Math.floor(rnd() * 6)], x, y + rnd() * 60, a + t(-34 + rnd() * 70), k * (1.05 + rnd() * 0.45), deep > 0.6 ? 't6' : 't5'));
    if ((i + side) % 2 === 0) out[1].push(leaf(kinds[Math.floor(rnd() * 5)], x - t(20), y + 70 + rnd() * 50, a + t(-30 + rnd() * 74), k * (0.62 + rnd() * 0.3), deep > 0.72 ? 't5' : deep > 0.3 ? 't4' : 't3'));
  }
  return out.map((l) => l.join('')).join('');
}
// Leaves close to the eye, around the title
const near = (W, H) => { const s = W < 760, k = s ? 0.62 : Math.min(1.25, W / 1150);
  return [`${leaf('split', W + 60, -70, 146, k * 0.95, 't2')}${s ? '' : leaf('banana', W + 40, H * 0.5, 196, k * 0.8, 't3')}${leaf('banana', W * (s ? 0.55 : 0.6), -46, s ? 30 : 38, k * 0.72, 't3')}${leaf('broad', W * 0.93, -60, 112, k * 0.66, 't1')}`,
    `${leaf('banana', -60, H + 40, -22, k * 0.95, 't4')}${leaf('broad', -30, H + 70, -4, k * 0.9, 't3')}${s ? '' : leaf('heart', W + 60, H + 60, 200, k * 0.9, 't2')}`]; };

// The black jaguar on the forest floor. It has been waiting for you. eyes: nothing but its eyes
export const jaguar = (eyes = false) => { const eye = (s) => `<g transform="translate(${s * 47} -6) scale(${s} 1)"><path class="j-lid" d="M-31 7C-20 -17 11 -21 31 -11C27 11 4 22 -14 17C-22 15 -28 12 -31 7Z"/><g class="j-eye"><path class="j-iris" d="M-26 6C-16 -12 10 -15 26 -8C22 8 2 17 -13 13C-19 12 -24 9 -26 6Z"/><ellipse class="j-pupil" cx="1" cy="-1" rx="6.5" ry="9.5"/><circle class="j-glint" cx="5" cy="-6" r="2.6"/></g></g>`, spots = [[-60, -66], [-30, -84], [0, -76], [31, -85], [61, -65], [-84, -34], [85, -36], [-16, -56], [17, -57], [-96, 6], [97, 4], [-78, 40], [79, 41]];
  if (eyes) return `<g class="jaguar">${eye(-1)}${eye(1)}</g>`;
  return `<g class="jaguar"><path class="j-back" d="M-250 230C-240 90 -170 10 -90 -10H90C170 10 240 90 250 230Z"/><path class="j-body" d="M-104 -74C-128 -92 -124 -128 -96 -128C-74 -128 -64 -114 -58 -104C-24 -120 24 -120 58 -104C64 -114 74 -128 96 -128C124 -128 128 -92 104 -74C122 -44 124 4 104 38C90 64 64 78 48 98C30 116 -30 116 -48 98C-64 78 -90 64 -104 38C-124 4 -122 -44 -104 -74Z"/><path class="j-ear" d="M-98 -88C-108 -100 -104 -111 -94 -112C-86 -112 -82 -107 -79 -102ZM98 -88C108 -100 104 -111 94 -112C86 -112 82 -107 79 -102Z"/><path class="j-lit" d="M112 -112C120 -98 116 -84 104 -74C122 -44 124 4 104 38C90 64 64 78 48 98"/>
    ${spots.map(([x, y]) => `<path class="j-spot" d="M${x - 8} ${y + 2}a8 7 0 0 1 9 -9m5 3a8 7 0 0 1 -3 11m-5 1a8 7 0 0 1 -5 -3"/>`).join('')}<path class="j-snout" d="M-26 8C-20 34 -52 46 -50 72C-48 96 -14 100 0 88C14 100 48 96 50 72C52 46 20 34 26 8C14 -4 -14 -4 -26 8Z"/><path class="j-nose" d="M-20 38C-10 32 10 32 20 38C18 50 8 57 0 60C-8 57 -18 50 -20 38Z"/><path class="j-line" d="M0 60V73M0 73C-8 84 -24 84 -34 76M0 73C8 84 24 84 34 76"/>${eye(-1)}${eye(1)}<path class="j-hair" d="M-36 64C-80 56 -120 60 -158 74M-36 71C-78 72 -112 84 -142 104M36 64C80 56 120 60 158 74M36 71C78 72 112 84 142 104"/></g>`; };
const floor = (W, H) => { const s = W < 760, k = s ? 0.78 : 1.15, x = W / 2, y = H - (s ? 190 : 250);
  return `<g class="floor"><ellipse class="j-dark" cx="${n1(x)}" cy="${n1(y + 40)}" rx="${s ? 260 : 470}" ry="${s ? 230 : 300}"/>${leaf('frond', x - 30 * k, y + 60, 196, k * 0.9, 't5')}${leaf('frond', x + 30 * k, y + 60, -30, k * 0.9, 't5')}<g transform="translate(${at(x, y)}) scale(${k})">${jaguar()}</g>
    ${leaf('banana', x + 40 * k, y + 235 * k, 214, k * 0.98, 't4')}${leaf('banana', x - 20 * k, y + 250 * k, -32, k * 1.02, 't3')}${leaf('broad', x - 330 * k, y + 170 * k, 14, k * 0.95, 't3')}${leaf('split', x + 330 * k, y + 250 * k, 212, k * 0.8, 't4')}${leaf('heart', x - 90 * k, y + 240 * k, -14, k * 0.95, 't2')}${s ? '' : leaf('slim', x - 520, y + 260, -40, 1.1, 't2') + leaf('slim', x + 560, y + 270, 222, 1.2, 't3')}</g>`; };

// Fills the course page behind the text. hero: how high the picture behind the title is
export function grow(back, W, H, hero) {
  const [hang, rise] = near(W, hero), svg = (inside, cls, h) => `<svg class="${cls}" width="${W}" height="${n1(h)}">${inside}</svg>`;
  back.innerHTML = symbols() + svg(`${mist(W, hero)}<path fill="url(#g-calm)" d="M0 0H${W}V${hero + 200}H0Z"/>${shafts(W, hero * 1.15)}`, 'far', hero + 160) + svg(edges(W, H, hero * 0.72) + floor(W, H), 'side', H) + svg(hang + rise, 'near', hero + 260);
}
// The same forest behind a lesson, which is a path through it: treetops behind the title, then leaves on both sides. l, r: where the text begins and ends. Leaves that reach under it stay dark
export function lesson(W, H, hero, l, r) {
  const svg = (inside, cls, h) => `<svg class="${cls}" width="${W}" height="${n1(h)}">${inside}</svg>`, rnd = dice(23), small = W < 760, tight = Math.min(l, W - r) < 40, k = small ? 0.6 : Math.min(1.12, 0.6 + W / 2800), out = [[], []], kinds = ['banana', 'broad', 'split', 'heart', 'frond', 'slim'];
  for (let y = hero * 0.9, i = 0; y < H + 80; y += 150 * k, i++) for (const side of [0, 1]) {
    const deep = (y - hero) / (H - hero), room = side ? W - r : l, x = side ? W + 24 : -24, a = side ? 180 : 0, t = (v) => (side ? -v : v), near = Math.min(1.05, Math.max(0.3, (room + 60) / 330));
    out[0].push(leaf(kinds[Math.floor(rnd() * 6)], x, y + rnd() * 60, a + t(-34 + rnd() * 70), k * (1 + rnd() * 0.45), deep > 0.55 ? 't6' : 't5'));
    if ((i + side) % 2 && (!side || y > hero)) out[1].push(leaf(kinds[Math.floor(rnd() * 5)], x - t(10), y + 60 + rnd() * 50, a + t(-34 + rnd() * 78), near * (0.8 + rnd() * 0.3), deep > 0.75 || tight ? 't4' : deep > 0.3 ? 't3' : i % 3 ? 't3' : 't2'));
  }
  return svg(`${mist(W, hero)}<path fill="url(#g-calm)" d="M0 0H${W}V${hero + 200}H0Z"/>${shafts(W, hero * 1.15)}`, 'far', hero + 160) + svg(out[0].join(''), 'side', H) + svg(`${tight ? out[1].join('') : ''}<path class="veil" d="M${n1(l)} ${n1(hero)}H${n1(r)}V${H}H${n1(l)}Z"/>${tight ? '' : out[1].join('')}`, 'side', H) + svg(near(W, hero)[0], 'near', hero + 260);
}
// A small clearing for the pictures in a lesson, 320 wide and 170 high, seen from above: leaves reach in from the corners and leave the middle free
const CORNERS = [[-14, -10, 34], [334, -10, 146], [334, 180, 214], [-14, 180, -34]];
export function clearing(n) {
  const rnd = dice(n * 7 + 3), j = (v) => (rnd() - 0.5) * 2 * v, pick = (l) => l[Math.floor(rnd() * l.length)], out = CORNERS.map(([x, y, t], i) => leaf(pick(['banana', 'broad', 'split', 'heart', 'frond', 'slim']), x + j(26), y + j(14), t + j(22), 0.42 + rnd() * 0.16, (i + n) % 2 ? 't5' : 't4')), a = n % 4;
  for (const [i, tone] of [[a, 't2'], [(a + (n % 3 ? 2 : 1)) % 4, 't3']]) { const [x, y, t] = CORNERS[i], s = i % 3 ? 1 : -1; out.push(leaf(pick(['banana', 'broad', 'heart', 'split']), x + s * 14 + j(16), y + j(8), t + j(26), 0.2 + rnd() * 0.1, tone)); }
  return `<g class="gh-ground">${out.join('')}</g>`;
}
