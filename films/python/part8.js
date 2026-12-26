// Films 14 and 15 of "Python basics": Files and modules, Classes and objects
import { SCREEN, desk, CH, skin, PAINT, MINT, clamp, mix, ease, go, pop, at, fade, between, along, text, rect } from './kit.js';
import { program, lesson, card, arrow, dress, all, fly, sign, n1, BAD, INK, SUN, GOLD, PAPER, DIM } from './lesson.js';

/* ---------- a file is a booklet: a cover with its name, and a page with what's in it ---------- */
// x, y: the upper end of its back. u: how far it is open. front: what stands on the cover, if it isn't the name of the file
const PLUM = '#3b1937', BW = 160, BH = 204;
const book = (x, y, name, u, inside = '', { k = 1, o = 1, dark = false, hot = 0, size = 26, front = name } = {}) => {
  if (k <= 0 || o <= 0) return ''; const a = 2.45 * ease(clamp(u)), c = Math.cos(a), up = 17 * Math.sin(a) / BW, line = dark ? SUN : INK;
  const page = u > 0 ? `<rect width="${BW}" height="${BH}" rx="8" fill="${dark ? PLUM : PAPER}" stroke="${line}" stroke-width="4"/>` + text(16, 32, name, { size: 21, mono: true, a: 'start', f: line }) + rect(14, 42, BW - 28, 3, line) + inside : '';
  const cover = `<g transform="matrix(${c.toFixed(4)} ${(-up).toFixed(4)} 0 1 0 0)"><rect width="${BW}" height="${BH}" rx="8" fill="${c > 0 ? (hot ? SUN : INK) : '#6b3f5c'}" stroke="${SUN}" stroke-width="4"/>` + (c > 0.02 ? rect(14, 0, 4, BH, hot ? INK : SUN) + text(BW / 2 + 8, BH / 2 + size * 0.35, front, { size, mono: true, f: hot ? INK : SUN }) : '') + '</g>';
  return fade(o, at(x + BW / 2 * k, y + BH / 2 * k, at(-BW / 2, -BH / 2, rect(5, 8, BW, BH, '#2a11264d', 10) + page + cover), k));
};
// the lines of skin.txt. hot: how strongly each of them is lit
const COLOURS = ['gold', 'black', 'red', 'black'], colours = (hot = []) => COLOURS.map((c, i) => { const y = 69 + i * 35; return (hot[i] > 0 ? rect(7, y - 17, BW - 14, 34, GOLD, 6, `opacity="${(0.55 * hot[i]).toFixed(3)}"`) : '') + `<circle cx="28" cy="${y}" r="10" fill="${PAINT[c][0]}" stroke="${INK}" stroke-width="2.5"/>` + text(48, y + 9, c, { size: 26, mono: true, a: 'start', f: INK }); }).join('');
// a lot of code, seen from far away: every word is a bar. s: how wide a letter is, upto: how many lines are there
const OR = '#ff9f7f', WH = '#ffffff', VI = '#d3bcff', CODE = [[0, [3, OR], [7, MINT], [9, WH]], [4, [2, OR], [12, WH]], [8, [5, OR], [8, SUN]], [4, [6, OR], [10, WH]], [], [0, [3, OR], [5, MINT], [6, WH]], [4, [6, WH], [1, WH], [5, VI]], [4, [3, OR], [1, WH], [2, OR], [6, WH]], [8, [6, MINT], [7, WH]], [4, [6, OR], [4, WH]]];
const bars = (x, y, s, upto = 99) => CODE.map(([left, ...words], i) => { let q = left; return words.map(([n, c]) => { const long = Math.min(n, (upto - i) * 23 - q), r = long > 0 ? rect(x + q * s, y + i * 2.15 * s - s * 0.42, long * s - s * 0.3, s * 0.84, c, s * 0.3) : ''; q += n + 1; return r; }).join(''); }).join('');
const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]]];
const die = (x, y, n, turn, o) => fade(o, at(x, y, rect(-43, -39, 96, 96, '#2a11264d', 18) + `<rect x="-48" y="-48" width="96" height="96" rx="17" fill="${PAPER}" stroke="${INK}" stroke-width="5"/>` + PIPS[n].map(([a, b]) => `<circle cx="${a * 25}" cy="${b * 25}" r="9.5" fill="${INK}"/>`).join(''), 1, turn));
const box = (x, y, name, k, o = 1) => (k <= 0 || o <= 0 ? '' : fade(o, at(x, y, rect(-61, -36, 132, 92, '#2a11264d', 8) + `<rect x="-66" y="-46" width="132" height="92" rx="6" fill="#d99f5c" stroke="${INK}" stroke-width="4.5"/>` + rect(-13, -44, 26, 88, '#f1cd94') + `<path d="M-64 -20H64" stroke="${INK}" stroke-width="3" opacity=".45"/><rect x="-58" y="-9" width="116" height="38" rx="5" fill="${PAPER}" stroke="${INK}" stroke-width="3"/>` + text(0, 17, name, { size: 21, mono: true, f: INK }), k)));
const globe = (x, y, k, o = 1) => (k <= 0 || o <= 0 ? '' : fade(o, at(x, y, `<circle r="46" fill="#2d6e9b" stroke="${SUN}" stroke-width="4.5"/><g fill="none" stroke="${SUN}" stroke-width="3"><ellipse rx="20" ry="46"/><path d="M0 -46V46M-46 0H46M-39 -24Q0 -13 39 -24M-39 24Q0 13 39 24"/></g>`, k)));

export const readymade = (T) => {
  const d = desk({ ...SCREEN, low: 92, size: 32, gap: 52, top: 8 }), dB = desk({ ...SCREEN, low: 92, size: 29, gap: 54, top: 14 }), CB = dB.size * CH, B = [925, 296], NEW = 'number = random.randint(1, 6)', ROLL = 3;
  // a program ends, and its variable goes. The file stays
  const over = T.S(0, 'ends'), first = program(d, { rows: [{ s: 'main = "gold"', at: 0, type: [2.12, 0.34], o: [1, [over, 0.4, 0.4]] }, { s: 'print(main)', at: 1, type: [2.5, 0.28], o: [1, [over, 0.4, 0.4]] }], runs: [{ press: 2.86, steps: [[2.98, 0], [3.26, 1]], end: over }], low: [92], out: [{ s: 'gold', from: 3.36, to: 99 }] });
  // open, go through it, close
  const b0 = T.L(1) - 0.42, op = T.S(1, 'opens') - 0.05, shut = T.S(1, 'closed') - 0.05, G = [T.S(1, 'goes') + 0.05, T.S(1, 'line') + 0.02, T.S(1, 'line', 1) + 0.02, T.S(1, 'line', 1) + 0.52];
  const reads = program(dB, {
    rows: [{ s: 'with open("skin.txt") as file:', at: 0, type: [b0 + 0.2, 0.5] }, { s: '    for line in file:', at: 1, type: [b0 + 0.76, 0.3], lit: [[T.S(1, 'at'), shut + 0.2]] }, { s: '        band(line.strip())', at: 2, type: [b0 + 1.08, 0.32], lit: [[T.S(1, 'at'), shut + 0.2]] }],
    runs: [{ press: op - 0.24, steps: [[op - 0.12, 0], ...G.flatMap((a) => [[a - 0.2, 1], [a, 2]])], end: T.S(1, 'at') - 0.05 }], low: [0], button: [[b0 + 1.1, T.L(2) - 0.4]], rings: [{ r: 0, c: 5, n: 16, from: T.S(1, 'open') - 0.05, to: T.S(1, 'loop') - 0.1 }, { r: 1, c: 4, n: 16, from: T.S(1, 'loop') - 0.05, to: G[0] + 0.3 }],
  });
  const none = () => program(d, { rows: [], low: [0], button: [[99, 99]] }), c0 = T.L(2) - 0.42, land = T.S(2, 'module') - 0.02, d0 = T.S(2, 'that') - 0.2, im = T.S(2, 'import') - 0.1, p2 = T.S(3, 'and') + 0.02, thrown = T.S(3, 'roll') - 0.16, lies = T.S(3, 'dice') + 0.12;
  const rolls = program(dB, {
    rows: [{ s: 'import random', at: 0, type: [im, 0.42] }, { s: NEW, at: 2, type: [T.E(2) + 0.16, 0.5] }, { s: 'print(number)', at: 3, type: [T.E(2) + 0.72, 0.28] }], runs: [{ press: p2, steps: [[p2 + 0.12, 0], [thrown - 0.06, 1], [lies, 2]], end: 99 }], low: [92], button: [[T.E(2) + 0.7, 99]],
    out: [{ s: String(ROLL), from: lies + 0.1, to: 99 }], rings: [{ r: 0, c: 0, n: 13, from: T.S(3, 'import') - 0.05, to: p2 }, { r: 1, c: 9, n: 20, from: T.S(3, 'you') - 0.05, to: 99 }],
  });
  const s0 = T.S(3, 'part') - 0.12, t0 = T.L(4) - 0.42, e0 = T.L(5) - 0.32, typed = T.S(4, 'pip') - 0.14, sent = T.E(4) + 0.12, here = sent + 0.66;
  // on the sand: the file, then the module
  const O = [T.S(5, 'files') - 0.05, T.S(5, 'modules') - 0.05], end = T.E(5) + 0.62;
  const sand = (t) => {
    const u = go(t, op, 0.6) - go(t, shut, 0.6), hot = G.map((a, i) => between(t, a - 0.1, G[i + 1] ? G[i + 1] - 0.12 : a + 0.5, 0.14)), file = book(...B, 'skin.txt', u, colours(hot), { k: pop(t, 2.3), o: 1 - go(t, c0, 0.3), size: 25 });
    const fl = ease(clamp((t - land + 0.62) / 0.62)), typing = clamp((t - T.L(2) - 0.02) / (T.S(2, 'yourself') + 0.2 - T.L(2))), S = mix(18, 5.9, fl), many = t < T.L(2) ? '' : bars(mix(134, B[0] + 15, fl), mix(127, B[1] + 66, fl), S, typing * 10.4);
    const go2 = ease(clamp((t - s0) / 0.55)), away = t >= s0 + 0.55, pulse = 1 + 0.05 * between(t, T.S(2, 'python') - 0.05, T.S(2, 'code') + 0.35, 0.25), mod = t < land - 0.55 || away ? '' : book(mix(B[0], 122, go2), mix(B[1], 100, go2), 'random.py', 1 - go(t, T.L(3) - 0.1, 0.5), t >= land ? bars(15, 66, 5.9) : '', { k: pop(t, land - 0.55) * pulse * mix(1, 0.843, go2), dark: true, front: 'random', size: 30 });
    const w = clamp((t - thrown) / (lies - thrown)), hop = Math.abs(Math.sin(w * Math.PI * 2)) * 74 * (1 - w) ** 0.8, dice = t < thrown ? '' : die(mix(985, 858, 1 - (1 - w) ** 1.6), mix(400, 528, 1 - (1 - w) ** 2) - hop, w < 1 ? 1 + Math.floor(w * 11) % 6 : ROLL, -420 * (1 - w) ** 1.3, 1 - go(t, t0, 0.3));
    return file + mod + (t < land ? many : '') + dice;
  };
  // on the screen: the shelf, the terminal, and at the end both once more
  const SHELF = [['random', 'math', 'datetime', 'os'], ['csv', 'json', 'time', 'sys']], K = 0.843, shelf = (t) => {
    const o = between(t, s0 - 0.05, t0 + 0.1, 0.3); if (o <= 0) return ''; const board = (y) => rect(94, y, 628, 12, '#b9683f') + rect(94, y, 628, 3.5, '#f0ab72');
    return fade(o, `<clipPath id="shelf"><rect x="94" y="84" width="628" height="426" rx="12"/></clipPath><g clip-path="url(#shelf)">${rect(94, 84, 628, 426, '#4a2243')}${SHELF.map((l, r) => l.map((s, i) => { const first = !r && !i, k = first ? (t >= s0 + 0.55 ? 1 : 0) : pop(t, s0 + 0.42 + 0.07 * (i + 4 * r)); return book(122 + 165 * i, 100 + 208 * r, s, 0, '', { k: K * Math.min(k, 1.06), size: s.length > 7 ? 26 : 30 }); }).join('') + board(272 + 208 * r)).join('')}</g>`);
  };
  const CMD = 'pip install requests', terminal = (t) => { const o = between(t, t0, e0 + 0.1, 0.3); if (o <= 0) return ''; const n = Math.floor(clamp((t - typed) / 0.95) * CMD.length), x = 128, y = 196; return fade(o, `<path d="M94 132V96a12 12 0 0 1 12 -12H710a12 12 0 0 1 12 12V132z" fill="#6b3f5c"/>${[0, 1, 2].map((i) => `<circle cx="${120 + 24 * i}" cy="108" r="7" fill="${[BAD, SUN, '#7fc98f'][i]}"/>`).join('')}${text(408, 118, 'Terminal', { size: 28, w: 700, f: '#ffffff' })}${text(x, y, '$', { size: 33, mono: true, a: 'start', f: DIM })}${text(x + 40, y, CMD.slice(0, n), { size: 33, mono: true, a: 'start', f: '#ffffff' })}${t < sent && Math.sin(t * 7) > -0.25 ? rect(x + 42 + n * 33 * CH, y - 27, 4, 36, SUN, 1) : ''}${at(x + 40 + CMD.length * 33 * CH + 34, y - 11, sign('yes'), pop(t, here))}`); };
  const X = [233, 540], both = (t) => { const o = go(t, e0, 0.3); if (o <= 0) return ''; return fade(o, book(X[0], 186, 'skin.txt', go(t, O[0], 0.6), colours(), { k: pop(t, e0 + 0.1), size: 25 }) + book(X[1], 186, 'random.py', go(t, O[1], 0.6), bars(15, 66, 5.9), { k: pop(t, e0 + 0.25), dark: true, front: 'random', size: 30 }) + text(252, 458, 'data', { size: 46, w: 800, f: '#ffffff', o: go(t, T.S(5, 'data') - 0.05, 0.25) }) + text(558, 458, 'code', { size: 46, w: 800, f: '#ffffff', o: go(t, T.S(5, 'code') - 0.05, 0.25) }) + at(X[1] + BW, 186, sign('yes'), 1.15 * pop(t, T.S(5, 'already')))); };
  // a package comes from the internet
  const net = (t) => { const w = clamp((t - sent) / (here - sent)), e = ease(w), o = 1 - go(t, end, 0.3), sky = 1 - go(t, e0, 0.4); return globe(1196, 84, pop(t, T.L(4) - 0.1), sky) + text(1196, 164, 'PyPI', { size: 32, w: 800, f: '#ffffff', o: sky * go(t, T.S(4, 'internet') - 0.05, 0.25) }) + box(mix(1062, 962, e), mix(86, 500, w * w) - 40 * Math.sin(Math.PI * w), 'requests', pop(t, T.S(4, 'packages') - 0.12), o); };
  return lesson(T, {
    level: 14, title: 'Files and modules', last: 5, light: 'night', d, scenes: [[0, first], [b0, reads], [c0, none()], [d0, rolls], [s0 - 0.05, none()]], poster: G[2] + 0.3, rests: { 0: 1, 1: 0.5, 4: 0.5, 5: 0.9 },
    more: (t) => [shelf(t) + terminal(t) + both(t), sand(t) + net(t) + fly(t, im + 0.02, 0.42, [B[0] + 80, B[1] + 26], [dB.X + 10 * CB, dB.Y(0)], 'random', { size: 29, up: 34 })],
    tags: [['File', 960, 556, T.S(0, 'file') - 0.05, T.L(1) - 0.1, [938, 496], 40], ['Module', 960, 552, T.S(2, 'module') - 0.05, T.L(3) - 0.1, [886, 488], 40], ['Standard library', 960, 392, T.S(3, 'standard') - 0.05, t0, [712, 278], 36], ['Package', 884, 82, T.S(4, 'packages') - 0.05, sent - 0.05, [990, 86], 38], ['File', 252, 134, O[0], 99, null, 38], ['Module', 558, 134, O[1], 99, null, 38]],
    vars: [{ name: 'main', x: 905, y: 554, size: 28, from: 2.98, to: T.S(0, 'gone') - 0.02, values: [[3.08, '"gold"']] }],
    skins: dress(2.6, [], ...G.map((a, i) => [a + 0.12, 0.5, COLOURS.slice(0, i + 1)])), face: skin(['gold', 'black'], true),
    cam: [[2.2, 640, 360, 1]], look: [[op, 6, 12, 0.02, 0.6], [c0, 0, 0, 0, 0.7], [T.S(4, 'come'), 8, -10, -0.03, 0.6], [sent, 0, 8, 0.02, 0.6], [e0, 0, 0, 0, 0.8]], licks: [T.E(1) + 0.2, T.E(3) + 0.15, T.E(5) - 0.4],
    sounds: [['pop', 2.3, 0.6], ['slide', T.S(0, 'gone') - 0.05, 0.5, 0.4], ['slide', op, 0.7, 0.5], ...G.flatMap((a) => [['tick', a - 0.05, 0.7], ['brush', a + 0.12, 0.8, 0.45]]), ['slide', shut, 0.7, 0.5], ['keys', T.L(2) + 0.05, 0.8, 1.7, 18], ['slide', land - 0.6, 0.8, 0.6], ['drop', land, 0.8], ['slide', im, 0.5, 0.4], ...[0.02, 0.24, 0.5].map((x) => ['drop', thrown + x, 0.6]), ['tick', lies + 0.1, 0.8], ['slide', s0, 0.7, 0.5], ...[0, 1, 2, 3, 4, 5, 6].map((i) => ['tick', s0 + 0.5 + 0.07 * i, 0.4]), ['pop', T.L(4) - 0.1, 0.6], ['keys', typed, 0.8, 0.95, 9], ['press', sent, 0.9], ['slide', sent, 0.7, 0.6], ['drop', here, 0.9], ['good', here + 0.1, 0.5], ['slide', O[0], 0.6, 0.5], ['slide', O[1], 0.6, 0.5], ['tick', T.S(5, 'already'), 0.7]],
  });
};

/* ---------- a class is a blueprint, and objects are built from it ---------- */
const BLUE = '#1f5490', PALE = '#cfe3f7', TW = 186, TH = 108;
// the blue paper behind the code of the class. top, bottom: where it is, u: how far it has rolled out
const plan = (D, top, bottom, u = 1, glow = 0) => {
  if (u <= 0) return ''; const x = D.X - 16, w = D.x + D.w - 10 - x, h = (bottom - top) * u; let grid = ''; for (let i = 26; i < w; i += 26) grid += `M${n1(x + i)} ${n1(top)}v${n1(h)}`; for (let i = 26; i < h; i += 26) grid += `M${n1(x)} ${n1(top + i)}h${n1(w)}`;
  return `<rect x="${n1(x)}" y="${n1(top)}" width="${n1(w)}" height="${n1(h)}" rx="8" fill="${BLUE}"/><path d="${grid}" stroke="#ffffff" stroke-width="1.5" opacity=".14"/><rect x="${n1(x)}" y="${n1(top)}" width="${n1(w)}" height="${n1(h)}" rx="8" fill="none" stroke="${glow > 0.5 ? SUN : PALE}" stroke-width="${n1(2.5 + 2.5 * glow)}"${glow > 0.5 ? '' : ' stroke-dasharray="11 7"'}/>`;
};
// an object: which class it comes from, and its attributes. solid: 0 while it is on its way. hot: its balance has just changed. ring: around the attributes
const thing = (x, y, owner, balance, { k = 1, o = 1, solid = 1, hot = 0, ring = 0, glow = 0 } = {}) => {
  if (k <= 0 || o <= 0) return ''; const row = (y, a, b, h = 0) => (h > 0 ? rect(7, y - 17, TW - 14, 33, GOLD, 6, `opacity="${(0.75 * h).toFixed(3)}"`) : '') + text(14, y + 8, a, { size: 20.5, mono: true, a: 'start', f: '#6d3b57' }) + text(TW - 13, y + 8.5, b, { size: 23 + 4 * h, mono: true, a: 'end', f: INK });
  return fade(o, at(x + TW / 2, y + TH / 2, at(-TW / 2, -TH / 2, rect(4, 7, TW, TH, '#2a112655', 10) + (solid < 1 ? `<rect width="${TW}" height="${TH}" rx="10" fill="${BLUE}" stroke="${PALE}" stroke-width="3.5" stroke-dasharray="11 7"/>` : '')
    + fade(solid, `<rect width="${TW}" height="${TH}" rx="10" fill="${PAPER}"/><path d="M0 32V10a10 10 0 0 1 10 -10H${TW - 10}a10 10 0 0 1 10 10V32z" fill="${BLUE}"/>${text(TW / 2, 24, 'Account', { size: 23, w: 700, f: '#ffffff' })}${row(52, 'owner', owner)}${row(86, 'balance', balance, hot)}<rect width="${TW}" height="${TH}" rx="10" fill="none" stroke="${glow > 0.5 ? SUN : INK}" stroke-width="${n1(4 + 3 * glow)}"/>${ring > 0 ? `<rect x="6" y="35" width="${TW - 12}" height="${TH - 41}" rx="7" fill="none" stroke="#c2410c" stroke-width="4" opacity="${ring.toFixed(3)}"/>` : ''}`)), k));
};
// a name that points at an object
const label = (x, y, s, k, o = 1, hot = 0) => { const w = s.length * 26 * CH + 26; return k <= 0 || o <= 0 ? '' : fade(o, at(x - w / 2, y, rect(-w / 2 + 3, -15, w, 40, '#5a1b2c55', 10) + `<rect x="${n1(-w / 2)}" y="-20" width="${n1(w)}" height="40" rx="10" fill="${hot ? SUN : INK}" stroke="${hot ? INK : SUN}" stroke-width="3.5"/>` + text(0, 9, s, { size: 26, mono: true, f: hot ? INK : SUN }), k) + arrow(x + 1, x + 35, y, clamp(k))); };
// a loose variable: its name and its value on one slip
const slip = (x, y, a, b, turn, k, o = 1) => { const S = 24, w = a.length * S * CH + 20, v = b.length * S * CH + 20, W = w + v; return k <= 0 || o <= 0 ? '' : fade(o, at(x, y, rect(-W / 2 + 3, -15, W, 41, '#5a1b2c55', 9) + `<rect x="${n1(-W / 2)}" y="-21" width="${n1(W)}" height="42" rx="9" fill="${PAPER}"/><path d="M${n1(-W / 2 + w)} -21H${n1(-W / 2 + 9)}a9 9 0 0 0 -9 9V12a9 9 0 0 0 9 9H${n1(-W / 2 + w)}z" fill="${INK}"/><rect x="${n1(-W / 2)}" y="-21" width="${n1(W)}" height="42" rx="9" fill="none" stroke="${INK}" stroke-width="3.5"/>` + text(-W / 2 + w / 2, 8, a, { size: S, mono: true, f: SUN }) + text(W / 2 - v / 2, 8, b, { size: S, mono: true, f: INK }), k, turn)); };

export const classes = (T) => {
  const dA = desk({ ...SCREEN, low: 1, size: 32, gap: 54, top: 14 }), d = desk({ ...SCREEN, low: 1, size: 28, gap: 37, top: 6 }), dE = desk({ ...SCREEN, low: 118, size: 28, gap: 45, top: 8 }), CW = d.size * CH, edge = (r) => d.Y(r) + d.gap / 2;
  // loose variables: more and more of them, all over the sand
  const LOOSE = [['owner1', '"Ana"', 898, 346, -7], ['balance1', '0', 1040, 402, 9], ['owner2', '"Omar"', 906, 452, 6], ['balance2', '0', 1034, 512, -10], ['owner3', '"Mei"', 880, 556, -5], ['balance3', '0', 1046, 334, 13]], p0 = T.S(0, 'has') - 0.1, SEEN = [T.S(0, 'owner'), T.S(0, 'balance'), T.S(0, 'loose'), T.S(0, 'variables'), T.S(0, 'variables') + 0.42, T.S(0, 'you') + 0.02];
  const loose = program(dA, { rows: LOOSE.map(([a, b], i) => ({ s: `${a} = ${b}`, at: i, type: [2.12 + 0.17 * i, 0.16] })), runs: [{ press: p0, steps: SEEN.map((a, i) => [a - 0.06, i]), end: T.S(0, 'lose') }], low: [0], button: [[2.9, 99]] });
  // the class. First with __init__ only, later with a method, too
  const b0 = T.L(1) - 0.42, both = T.S(1, 'together') - 0.05, blue = T.S(1, 'blueprint') - 0.12, p1 = T.S(2, 'what') + 0.06, an = T.S(2, 'called') - 0.02, om = T.S(2, 'each', 0) + 0.42, r3 = T.L(3) - 0.42, I = [T.S(3, 'init'), T.S(3, 'object') - 0.02, T.S(3, 'created') + 0.02], second = T.E(3) + 0.28, m0 = T.L(4) - 0.3, p4 = T.S(4, 'deposit') - 0.42, got = T.S(4, 'only') - 0.12;
  const INIT = [1, 2, 3], full = program(d, {
    rows: [{ s: 'class Account:', at: 0, type: [b0 + 0.16, 0.26] }, { s: '    def __init__(self, owner):', at: 1, type: [b0 + 0.46, 0.4] }, { s: '        self.owner = owner', at: 2, type: [b0 + 0.9, 0.3] }, { s: '        self.balance = 0', at: 3, type: [b0 + 1.24, 0.26] }, { s: 'ana = Account("Ana")', at: [5, [m0, 8, 0.45]], type: [T.L(2) - 0.62, 0.34] }, { s: 'omar = Account("Omar")', at: [6, [m0, 9, 0.45]], type: [T.L(2) - 0.24, 0.34] }, { s: '    def deposit(self, amount):', at: 5, type: [m0 + 0.4, 0.5] }, { s: '        self.balance += amount', at: 6, type: [m0 + 0.94, 0.46] }, { s: 'ana.deposit(50)', at: 10, type: [T.S(4, 'called') - 0.1, 0.34] }],
    runs: [{ press: p1, steps: [[p1 + 0.12, 4], ...INIT.map((r, i) => [an - 0.36 + 0.14 * i, r]), [om - 0.52, 5], ...INIT.map((r, i) => [om - 0.36 + 0.14 * i, r])], end: T.S(2, 'own') }, { press: r3, steps: [[r3 + 0.14, 4], [I[0], 1], [I[1], 2], [I[2], 3], [second - 0.12, 5], ...INIT.map((r, i) => [second + 0.02 + 0.13 * i, r])], end: m0 }, { press: p4, steps: [[p4 + 0.1, 4], [p4 + 0.22, 5], [T.S(4, 'deposit') - 0.02, 8], [T.S(4, 'fifty') - 0.14, 6], [T.S(4, 'fifty') + 0.2, 7]], end: T.E(4) + 0.2 }],
    low: [0], button: [[T.L(2) - 0.1, 99]], back: (t) => plan(d, d.y + 8, mix(edge(3), edge(6), go(t, m0 + 0.1, 0.45)), go(t, blue, 0.6), between(t, T.S(4, 'class') - 0.05, T.S(4, 'are') + 0.2, 0.2)),
    rings: [{ r: 1, c: 8, n: 8, from: I[0] - 0.04, to: T.S(3, 'and') }, ...[[1, 17], [2, 8], [3, 8]].map(([r, c]) => ({ r, c, n: 4, from: T.S(3, 'self') - 0.05, to: T.E(3) + 0.12 })), { r: 6, c: 8, n: 7, from: T.S(4, 'methods') - 0.05, to: p4 }, { r: 8, c: 4, n: 11, from: T.S(4, 'deposit') - 0.05, to: T.S(4, 'and') }],
  });
  // without self
  const e0 = T.L(5) - 0.42, gone = T.S(5, 'forget') + 0.02, p5 = T.S(5, 'self') + 0.36, bad = T.S(5, 'know') - 0.12, S = 22, wrong = program(dE, {
    first: 6, rows: [{ s: '    def deposit(self, amount):', at: 0, put: e0 }, { s: '        self.balance += amount', at: 1, put: e0, edits: [[gone, 0.34, '        balance += amount']] }, { s: 'ana = Account("Ana")', at: 3, put: e0 }, { s: 'omar = Account("Omar")', at: 4, put: e0 }, { s: 'ana.deposit(50)', at: 5, put: e0 }],
    runs: [{ press: p5, steps: [[p5 + 0.1, 2], [p5 + 0.22, 3], [p5 + 0.36, 4], [p5 + 0.54, 0], [bad - 0.14, 1]], bad, end: 99 }], low: [118], button: [[e0, 99]], back: (t) => plan(dE, dE.y + 6, dE.Y(1) + dE.gap / 2), rings: [{ r: 1, c: 8, n: 7, from: gone + 0.36, to: 99, f: BAD, fill: '#ff6f5e33' }],
    out: ['UnboundLocalError: cannot access local', "variable 'balance' where it is not", 'associated with a value'].map((s, i) => ({ s, row: i, size: S, f: '#b3261e', from: bad + 0.08 * (i + 1), to: 99 })),
  });
  // and once more, as it should be
  const h0 = T.L(6) - 0.42, p6 = T.S(6, 'class') + 0.08, a6 = T.S(6, 'blueprint') + 0.1, o6 = a6 + 0.52, pay = T.S(6, 'you') - 0.1, again = program(d, {
    rows: ['class Account:', '    def __init__(self, owner):', '        self.owner = owner', '        self.balance = 0', null, '    def deposit(self, amount):', '        self.balance += amount', null, 'ana = Account("Ana")', 'omar = Account("Omar")', 'ana.deposit(50)'].flatMap((s, i) => (s ? [{ s, at: i, put: h0 }] : [])),
    runs: [{ press: p6, steps: [[p6 + 0.12, 6], ...INIT.map((r, i) => [a6 - 0.24 + 0.12 * i, r]), [o6 - 0.14, 7], ...INIT.map((r, i) => [o6 - 0.02 + 0.12 * i, r]), [pay - 0.24, 8], [pay - 0.1, 4], [pay + 0.06, 5]], end: T.E(6) + 0.5 }], low: [0], button: [[h0, 99]], back: (t) => plan(d, d.y + 8, edge(6), 1, between(t, T.S(6, 'class') - 0.05, T.S(6, 'and') - 0.1, 0.2)),
  });
  /* what stands on the sand */
  const HOME = { ana: [934, 304], omar: [934, 430] }, FROM = [430 - TW / 2, 190 - TH / 2], last = T.E(6) + 0.62;
  // every time it is built: when it leaves the blueprint, when its owner and its balance are filled in, when it goes. Then what happens to its balance
  const LIFE = { ana: [[an, an + 0.42, an + 0.52, r3], [I[0] + 0.3, I[1] + 0.05, I[2] + 0.05, h0], [a6, a6 + 0.42, a6 + 0.5, last]], omar: [[om, om + 0.42, om + 0.52, r3], [second + 0.2, second + 0.62, second + 0.7, h0], [o6, o6 + 0.42, o6 + 0.5, last]] }, PAID = [[got, p5 + 0.1], [pay + 0.22, 99]];
  const who = (t, name) => {
    const [x, y] = HOME[name], l = LIFE[name].findLast(([a]) => t >= a); if (!l) return ''; const [a, own, bal, off] = l, w = clamp((t - a) / 0.5), e = ease(w), o = 1 - go(t, off, 0.3), paid = name === 'ana' && PAID.some(([p, q]) => t >= p && t < q), hot = name === 'ana' ? Math.max(...PAID.map(([p]) => between(t, p, p + (p === got ? 1.7 : 0.9), 0.18))) : 0;
    const reborn = Math.max(...[p4 + (name === 'ana' ? 0.12 : 0.24), p5 + (name === 'ana' ? 0.12 : 0.24)].map((p) => between(t, p, p + 0.12, 0.12)));
    return thing(mix(FROM[0], x, e), mix(FROM[1], y, e) - 26 * Math.sin(Math.PI * w), t >= own ? `"${name[0].toUpperCase()}${name.slice(1)}"` : '', t >= bal ? (paid ? '50' : '0') : '', { k: mix(0.5, 1, e) * (1 + 0.05 * reborn), o: o * clamp(w * 6), solid: clamp((w - 0.72) / 0.28), hot, ring: between(t, T.S(2, 'own') - 0.05, r3, 0.25), glow: name === 'ana' ? between(t, T.S(3, 'object', 1) - 0.05, T.E(3) + 0.1, 0.2) : 0 }) + label(x - 36, y + 32, name, w < 1 ? 0 : pop(t, a + 0.5), o);
  };
  // self is another name for the object whose method is running
  const self = (t) => { const s = T.S(3, 'self') - 0.05, d4 = T.S(4, 'fifty') - 0.1; return label(HOME.ana[0] - 36, HOME.ana[1] + 82, 'self', pop(t, s), 1 - go(t, second - 0.1, 0.2), 1) + label(HOME.omar[0] - 36, HOME.omar[1] + 82, 'self', pop(t, second + 0.66), 1 - go(t, m0 + 0.35, 0.25), 1) + label(HOME.ana[0] - 36, HOME.ana[1] + 82, 'self', pop(t, d4), 1 - go(t, T.E(4) + 0.15, 0.25), 1); };
  const scattered = (t) => LOOSE.map(([a, b, x, y, turn], i) => { const s = SEEN[i] + 0.04, lost = go(t, T.S(0, 'soon') - 0.1, 0.5), e = ease(clamp((t - both - 0.05 * i) / 0.5)), own = i % 2 === 0, wob = lost * (1 - e); return t < s || e >= 1 ? '' : slip(mix(x + wob * 13 * Math.sin(t * 2.1 + i * 2), d.X + (own ? 13 : 14) * CW, e), mix(y + wob * 11 * Math.cos(t * 1.8 + i * 1.7), d.Y(own ? 2 : 3), e), a, b, (turn + wob * 9 * Math.sin(t * 2.6 + i)) * (1 - e), pop(t, s) * mix(1, 0.45, e), 1 - clamp((e - 0.8) / 0.2)); }).join('');
  // whose balance?
  const asks = (t) => { const a = T.S(5, 'whose') - 0.35, b = T.S(5, 'whose') + 0.1, o = 1 - go(t, h0, 0.25), x = 1027, A = HOME.ana[1] + 86, O = HOME.omar[1] + 86; if (t < a || o <= 0) return ''; const y = along([A, [T.S(5, 'balance') - 0.05, O, 0.4], [T.S(5, 'you') + 0.05, A, 0.4], [T.S(5, 'mean') + 0.3, (A + O) / 2 - 7, 0.4]], t); return fade(o, t < b ? fly(t, a, b - a, [dE.X + 11.5 * CW, dE.Y(1)], [x, A], 'balance?', { size: 28, up: 30, hold: 1 }) : card(x, y, 'balance?', { size: 28 })); };
  return lesson(T, {
    level: 15, title: 'Classes and objects', last: 6, light: 'night', d: dA, scenes: [[0, loose], [b0, full], [e0, wrong], [h0, again]], poster: got + 0.6, rests: { 0: 0.6, 2: 0.6, 4: 0.7 },
    more: (t) => ['', scattered(t) + who(t, 'ana') + who(t, 'omar') + self(t) + fly(t, T.S(4, 'fifty') + 0.12, got - T.S(4, 'fifty') - 0.12, [d.X + 13 * CW, d.Y(10)], [HOME.ana[0] + TW - 30, HOME.ana[1] + 84], '50', { size: 28, up: 60 }) + asks(t)],
    tags: [['Class', 905, 84, T.S(1, 'class') - 0.05, T.L(2) - 0.15, [704, 112], 42], ['Object', 1027, 470, T.S(2, 'object') - 0.05, om - 0.02, [962, 414], 40], ['Attributes', 1000, 576, T.S(2, 'attributes') - 0.05, r3, [962, 536], 36], ['Methods', 905, 84, T.S(4, 'methods') - 0.05, T.S(4, 'and'), [704, d.Y(5)], 42], ['Class', 905, 84, T.S(6, 'class') - 0.05, 99, [704, 112], 42], ['Object', 990, 576, T.S(6, 'object') - 0.05, 99, [962, 538], 38]],
    skins: all('gold', 'black'), face: skin(['gold', 'black'], true), cam: [[2.2, 640, 360, 1]], look: [[T.S(0, 'lose') - 0.1, 10, 4, -0.04, 0.5], [b0, 0, 0, 0, 0.7]], licks: [T.E(1) + 0.15, T.E(2) + 0.1, T.E(5) + 0.1],
    sounds: [...SEEN.map((a) => ['pop', a + 0.04, 0.5]), ['low', T.S(0, 'lose'), 0.4], ['slide', both, 0.8, 0.7], ['slide', blue, 0.7, 0.6], ...[an, om, I[0] + 0.3, second + 0.2, a6, o6].flatMap((a) => [['slide', a, 0.6, 0.45], ['drop', a + 0.48, 0.7]]), ['tick', I[1], 0.7], ['tick', I[2], 0.7], ['pop', T.S(3, 'self'), 0.6], ['pop', second + 0.66, 0.5], ['pop', T.S(4, 'fifty') - 0.1, 0.5], ['slide', T.S(4, 'fifty') + 0.12, 0.6, 0.5], ['good', got, 0.7], ['slide', T.S(5, 'whose') - 0.35, 0.6, 0.4], ['slide', T.S(5, 'balance') - 0.05, 0.4, 0.3], ['slide', T.S(5, 'you') + 0.05, 0.4, 0.3], ['good', pay + 0.22, 0.5]],
  });
};
