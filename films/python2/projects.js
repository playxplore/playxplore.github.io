// The films of levels 14 to 17: testing, debugging and logging, projects and packages, how fast a program is. How it works: films/python2/scenes.js and kit.js.
// The board: x from 168 to 1114, y from 72 to 506, its middle is 641, 289.
import { clamp, mix, ease, go, pop, rnd, fade, text, code, typed, label, slab, frame, arrow, light, block, tick, calm, beat, stones, keys, slide, plain, inCode, stroke, pen, CH, DIM, GOLD, RED, GREEN, CREAM } from './kit.js';
const mid = (s, size, x = 641) => x - s.length * size * CH / 2, rect = (x, y, w, h, f) => { const g = pen(); g.fillStyle = f; g.fillRect(x, y, w, h); };

/* ---------- level 14: Testing ---------- */
export const testing = (T) => {
  const at = beat(T), DEF = ['def may_enter(age):', '    return age > 18'], X = 200, S = 38, GAP = 1.55, AGE = [15, 16, 17, 18, 19, 20, 21], ax = (i) => 641 + (i - 3) * 112, TESTS = ['test_twelve', 'test_thirty', 'test_eighty'], fix = T.S(3, 'greater', 1) - 0.1, tries = [T.S(0, 'try') - 0.1, T.S(0, 'after'), T.S(0, 'change') + 0.1];
  return {
    art: (t) => {
      const { S: W, P, G, H, act } = at(t);
      fade(act(null, 1), () => {
        block(X, 128, DEF, t, { at: T.L(0) - 0.35, size: S, gap: GAP, pace: 0.02 }); text(850, 150, 'does it work?', { size: 34, w: 600, f: DIM, o: H(W(0, 'work'), W(0, 'test')) }); const o = 1 - 0.7 * go(t, W(0, 'or') - 0.1, 0.35);
        fade(o, () => tries.forEach((a, i) => { typed(X, 268 + i * 48, `>>> may_enter(${[30, 45, 12][i]})`, t, a, 0.35, { size: 31 }); plain(620, 268 + i * 48, ['True', 'True', 'False'][i], { size: 31, f: GOLD, o: go(t, a + 0.42, 0.15) }); }));
        typed(X, 454, 'assert may_enter(30)', t, W(0, 'write') - 0.05, 0.4, { size: S }); label(866, 440, 'Test', P(0, 'test'), { size: 46, to: [inCode(X, 20, S) + 12, 440], from: [806, 440] });
      });
      fade(act(1, 2), () => {
        const a = [T.L(1) - 0.3, W(1, 'if', 1) - 0.1]; light(X - 10, 124, 6 * 46 * CH + 14, 62, H(W(1, 'assert'), W(1, 'if', 0))); typed(X, 168, 'assert 2 + 2 == 4', t, a[0], 0.45, { size: 46 }); typed(X, 322, 'assert 2 + 2 == 5', t, a[1], 0.4, { size: 46 }); tick(752, 152, true, P(1, 'is', -0.05), { size: 30 }); text(800, 164, 'nothing happens', { size: 34, w: 600, f: GREEN, a: 'left', o: G(1, 'nothing') });
        tick(752, 306, false, P(1, 'fails', -0.35), { size: 34 }); plain(X, 388, 'AssertionError', { size: 36, f: RED, o: G(1, 'fails', -0.2) }); label(846, 230, 'assert', P(1, 'assert', 0.1), { size: 40, mono: true, o: H(W(1, 'assert'), W(1, 'if', 0) - 0.1) });
      });
      fade(act(2, 4), () => {
        const edge = W(2, 'edges') - 0.1, on = W(2, 'eighteen', 0), q17 = W(2, 'seventeen') - 0.1, q18 = W(2, 'eighteen', 1) - 0.1, good = t > fix + 0.35, up = u01(t, fix); block(X, 116, good || up > 0 ? [DEF[0]] : DEF, t, { at: -9, size: 34, gap: 1.5 });
        if (up > 0) code(X, 167, '    return age >= 18', { size: 34 }); light(inCode(X, 15, 34) - 4, 131, (up > 0 ? 2 : 1) * 34 * CH + 8, 48, H(W(3, 'greater', 0), 1e4), up > 0 ? '150,225,130' : '255,96,60');
        AGE.forEach((n, i) => { const in18 = n >= 18, k = go(t, T.L(2) - 0.35 + 0.05 * i, 0.35), q = n === 17 ? H(q17, 1e4) : n === 18 ? H(q18, 1e4) : 0; slab(ax(i), 306, String(n), { size: 42, w: 88, h: 88, nr: i, k, hot: Math.max(in18 ? 0.55 * go(t, on + 0.07 * (i - 3), 0.25) : 0, 0.95 * q), f: q > 0.4 ? '#ffc24a' : '#a5dd8d', lift: 0.35 * q }); });
        const ex = (ax(2) + ax(3)) / 2; fade(go(t, edge, 0.3), () => { const g = pen(); g.strokeStyle = GOLD; g.lineWidth = 5; g.setLineDash([11, 9]); g.beginPath(); g.moveTo(ex, 246); g.lineTo(ex, 372); g.stroke(); g.setLineDash([]); });
        text(ax(5), 238, 'may come in', { size: 29, w: 700, f: GREEN, o: go(t, on + 0.2, 0.3) }); label(860, 124, 'Edge case', P(2, 'edges'), { size: 44, to: [ex + 3, 244], from: [770, 150], o: 1 - go(t, T.L(3) - 0.2, 0.3) });
        for (const [i, a, wrong] of [[2, q17, false], [3, q18, !good]]) { const v = i === 3 && good ? 'True' : 'False'; plain(ax(i), 410, v, { size: 29, a: 'center', f: wrong ? RED : CREAM, o: go(t, a + 0.35, 0.2) }); tick(ax(i), 456, !wrong, pop(t, i === 3 && good ? fix + 0.45 : a + 0.5, 0.35), { size: 22 }); }
      });
      fade(act(4, 5), () => {
        const run = W(4, 'run') - 0.05; frame(186, 92, 460, 366, { title: 'test_enter.py', k: go(t, T.L(4) - 0.35, 0.4) }); TESTS.forEach((n, i) => { block(210, 170 + i * 104, [`def ${n}():`, `    ${['assert not may_enter(12)', 'assert may_enter(30)', 'assert may_enter(80)'][i]}`], t, { at: W(4, 'write') - 0.1 + 0.42 * i, size: 24, gap: 1.6, pace: 0.011 }); });
        frame(676, 92, 432, 366, { title: 'Terminal', mono: false, k: go(t, run - 0.35, 0.35), deep: 0.62 }); typed(702, 176, '$ pytest', t, W(4, 'run'), 0.3, { size: 36 }); plain(702, 250, 'test_enter.py', { size: 27, o: go(t, W(4, 'them') - 0.1, 0.2) }); [0, 1, 2].forEach((i) => tick(950 + i * 48, 240, true, pop(t, W(4, 'them') + 0.12 * i, 0.3), { size: 15 })); light(690, 286, 250, 52, G(4, 'command', 0)); plain(702, 323, '3 passed', { size: 36, f: GREEN, o: G(4, 'command', 0) }); label(892, 402, 'pytest', P(4, 'pytest', 0.05), { size: 42, mono: true });
      });
      fade(act(5), () => {
        const fresh = W(5, 'regression') - 0.15; [...TESTS, 'test_eighteen'].forEach((n, i) => { const a = i === 3 ? fresh : T.L(5) - 0.35 + 0.07 * i, k = go(t, a, 0.4), y = 132 + i * 82; frame(560, y - 32, 440, 64, { k, hot: i === 3 ? 0.8 * H(fresh, 1e4) : 0 }); plain(586, y + 11, n, { size: 31, o: clamp(k * 2 - 1), f: i === 3 ? GOLD : CREAM }); tick(956, y, true, pop(t, i === 3 ? W(5, 'never') : a + 0.3, 0.35), { size: 17 }); });
        slab(300, 172, 'bug: age > 18', { size: 27, k: P(5, 'bug'), hot: 0.8, f: '#ff7a55', w: 250, h: 62 }); arrow([360, 214], [548, 376], go(t, fresh - 0.1, 0.45), { bend: 34 }); label(330, 452, 'Regression test', P(5, 'regression', 0.1), { size: 38, to: [552, 384], from: [468, 440] });
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(2) + 0.25,
    sounds: [keys(T.L(0) - 0.35, 36), ...tries.map((a) => keys(a, 16)), keys(T.S(0, 'write'), 20), ...stones([T.S(0, 'test')], 0.6), keys(T.L(1) - 0.3, 17), ...stones([T.S(1, 'is')], 0.5), keys(T.S(1, 'if', 1) - 0.1, 17), ...stones([T.S(1, 'fails') - 0.35], 0.8), ...stones(AGE.map((_, i) => T.L(2) - 0.35 + 0.05 * i), 0.3), ...stones([T.S(2, 'edges'), T.S(2, 'seventeen') + 0.35, T.S(2, 'eighteen', 1) + 0.35], 0.6), keys(fix, 3), ...stones([fix + 0.45], 0.65), keys(T.S(4, 'write') - 0.1, 70), keys(T.S(4, 'run'), 8), ...stones([0, 1, 2].map((i) => T.S(4, 'them') - 0.1 + 0.12 * i), 0.4), ...stones([T.S(5, 'bug')], 0.7), slide(T.S(5, 'regression') - 0.25, 0.5), ...stones([T.S(5, 'regression') + 0.1, T.S(5, 'never')], 0.6)],
  };
};
const u01 = (t, a, long = 0.35) => clamp((t - a) / long);

/* ---------- level 15: Debugging and logging ---------- */
export const debugging = (T) => {
  const at = beat(T), CODE = ['prices = [4, 9, 2]', 'total = 0', 'for price in prices:', '    total = price', '    print("added", price)', 'print("total:", total)'], X = 236, S = 27, GAP = 2.03, Y0 = 128, y = (i) => Y0 + i * S * GAP, stop = T.S(1, 'stops') - 0.05, fix = T.S(3, 'add') - 0.35, LEVELS = [['DEBUG', '#8fb0b8'], ['INFO', '#a5dd8d'], ['WARNING', '#ffcf5e'], ['ERROR', '#ff9b62'], ['CRITICAL', '#ff6e56']];
  const LOG = [['12:07:01', 1, 'order 51 saved'], ['12:07:02', 0, 'cart: 3 items'], ['12:07:04', 2, 'payment was slow'], ['12:07:09', 3, 'payment failed'], ['12:07:10', 1, 'order 52 saved'], ['12:07:12', 4, 'no connection']];
  return {
    art: (t) => {
      const { S: W, P, G, H, act } = at(t);
      fade(act(null, 4), () => {
        const fixed = t > fix + 0.12, list = CODE.map((s, i) => (i === 3 && fixed ? '    total += price' : s)), panel = go(t, T.L(1) - 0.2, 0.35), here = H(stop, 1e4), bad = H(W(3, 'line'), fix); frame(182, 84, 474, 336, { k: go(t, T.L(0) - 0.4, 0.4), deep: 0.45 });
        light(X - 8, y(4) - 31, 410, 43, here * (1 - 0.6 * H(W(3, 'line'), 1e4))); light(X - 8, y(3) - 31, 410, 43, bad, '255,96,60'); light(X - 8, y(3) - 31, 410, 43, H(fix, 1e4), '150,225,130'); block(X, Y0, list, t, { at: T.L(0) - 0.3, size: S, gap: GAP, pace: 0.009 });
        fade(clamp(P(1, 'breakpoint') * 2), () => { const g = pen(); g.save(); g.shadowColor = '#ff5a3c'; g.shadowBlur = 16; g.fillStyle = '#ff6b4a'; g.beginPath(); g.arc(210, y(4) - 10, 11 * P(1, 'breakpoint'), 0, 7); g.fill(); g.restore(); }); label(330, 462, 'Breakpoint', P(1, 'breakpoint'), { size: 38, to: [210, y(4) + 5], from: [212, 440], o: 1 - go(t, T.L(2) - 0.3, 0.3) });
        // what it prints
        fade(1 - panel, () => { frame(690, 84, 416, 336, { title: 'Terminal', mono: false, k: go(t, T.L(0) - 0.3, 0.4), deep: 0.62 }); ['added 4', 'added 9', 'added 2', 'total: 2'].forEach((s, i) => plain(716, 168 + i * 48, s, { size: 31, f: i === 3 ? GOLD : CREAM, o: go(t, T.L(0) + 0.35 + 0.16 * i, 0.15) })); tick(918, 302, false, P(0, 'wrong'), { size: 24 }); text(716, 378, '4 + 9 + 2 is 15', { size: 31, w: 700, f: DIM, a: 'left', o: G(0, 'wrong', 0.2) }); });
        // the debugger: the values at this moment
        const val = (i, n, v, k, more = {}) => { plain(720, 176 + i * 70, n, { size: 30, f: DIM, o: clamp(k * 2) }); slab(960, 166 + i * 70, v, { size: 30, k, w: v.length > 4 ? 200 : 86, h: 52, nr: i + 1, ...more }); };
        fade(panel, () => { frame(690, 84, 416, 336, { title: 'Debugger', mono: false, k: 1, deep: 0.62, hot: 0.5 * H(W(1, 'debugger'), stop + 0.4) }); val(0, 'prices', '[4, 9, 2]', P(1, 'see', 0)); val(1, 'price', '9', P(1, 'see', 0.18)); val(2, 'total', fixed ? '13' : '9', fixed ? pop(t, fix + 0.35, 0.4) : P(1, 'see', 0.36), { hot: fixed ? 0.9 : H(W(2, 'nine') - 0.5, fix), f: fixed ? '#a5dd8d' : '#ff7a55' }); fade(H(W(2, 'done') - 0.6, W(3, 'line')), () => { text(720, 374, '4 + 9 = 13', { size: 33, w: 700, f: GOLD, a: 'left', o: G(2, 'thirteen', -0.2) }); }); tick(1058, 306, fixed, fixed ? pop(t, fix + 0.5, 0.35) : P(2, 'nine'), { size: 21 }); text(898, 460, 'stopped after 2 of 3 prices', { size: 27, w: 600, f: DIM, o: H(W(2, 'two'), W(3, 'line')) }); });
        text(X + 6, 462, fixed ? '+= adds to it' : '= replaces it', { size: 32, w: 700, f: fixed ? GREEN : RED, a: 'left', o: H(W(3, 'replaces') - 0.1, 1e4) });
      });
      fade(act(4), () => {
        const lv = T.L(5) - 0.42, five = t > lv, from = five ? W(5, 'choose') - 0.05 : 1e4, cut = go(t, from + 0.2, 0.4), k = go(t, T.L(4) - 0.35, 0.4), move = ease((t - lv) / 0.6), yy = mix(110, 186, move), h0 = 338; frame(196, yy, 890, mix(h0, 300, move), { title: 'shop.log', k, deep: 0.55 }); LOG.forEach(([time, l, s], i) => { const a = W(4, 'writes') - 0.5 + 0.17 * i, o = go(t, a, 0.2) * (l < 2 ? 1 - 0.82 * cut : 1), y1 = yy + mix(76, 72, move) + i * mix(46, 40, move); plain(222, y1, time, { size: 25, f: DIM, o }); plain(372, y1, LEVELS[l][0], { size: 25, f: LEVELS[l][1], o }); plain(530, y1, s, { size: 25, o }); });
        text(641, 300, 'nobody is watching', { size: 38, w: 600, f: DIM, o: H(W(4, 'nobody') - 0.05, W(4, 'program') - 0.2) }); label(950, 144, 'Log', P(4, 'log', -0.1), { size: 46, o: 1 - go(t, lv - 0.1, 0.3) });
        if (five) { LEVELS.forEach(([s, c], i) => { const a = W(5, 'from', 0) + 0.17 * i, x = 266 + i * 187.5; slab(x, 122, s, { size: 26, w: 170, h: 56, k: pop(t, a, 0.35), nr: i, hot: 0.6, f: c, o: i < 2 ? 1 - 0.6 * cut : 1 }); }); const g = cut; fade(g, () => stroke(556, 1100, 163, g, { f: GOLD, w: 6 })); label(950, 236, 'Log level', P(5, 'level', 0, 0), { size: 38 }); }
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(2) + 0.1,
    sounds: [keys(T.L(0) - 0.3, 60), ...stones([T.S(0, 'wrong')], 0.8), ...stones([T.S(1, 'breakpoint'), stop], 0.7), ...stones([0, 0.18, 0.36].map((d) => T.S(1, 'see') + d), 0.5), ...stones([T.S(2, 'nine')], 0.75), ...stones([T.S(3, 'line')], 0.5), keys(fix, 4), ...stones([fix + 0.35], 0.65), keys(T.S(4, 'writes') - 0.5, 50), ...stones([T.S(4, 'log')], 0.6), slide(T.L(5) - 0.4, 0.6), ...stones([0, 1, 2, 3, 4].map((i) => T.S(5, 'from', 0) + 0.17 * i), 0.45), slide(T.S(5, 'choose') + 0.1, 0.5)],
  };
};

/* ---------- level 16: Projects and packages ---------- */
export const packages = (T) => {
  const at = beat(T), FILES = [['cart.py', 330, 250], ['prices.py', 556, 250], ['mail.py', 782, 250]], cut = T.S(1, 'cut') - 0.05, fold = T.S(1, 'package') - 0.15, IMP = 'from shop.cart import add';
  // a page with lines that aren't read
  const page = (x, y, w, h, s, k, { hot = 0, o = 1, pos = 0, seed = 0, size = 24 } = {}) => { frame(x - w / 2, y - h / 2, w, h, { title: s, k, hot, o, deep: 0.6, size }); if (k < 0.6 || o <= 0) return; fade(o * (k * 2.5 - 1.5), () => { const g = pen(); g.save(); g.beginPath(); g.rect(x - w / 2 + 6, y - h / 2 + size * 1.7, w - 12, h - size * 1.7 - 8); g.clip(); const n0 = Math.floor(pos); for (let i = 0; i < h / 17; i++) { const n = n0 + i + seed * 31, yy = y - h / 2 + size * 2.05 + (i + n0 - pos) * 17; rect(x - w / 2 + 16 + 14 * Math.floor(3 * rnd(n % 89 + 2)), yy, (w - 74) * (0.3 + 0.7 * rnd(n % 97 + 40)), 6, '#b9ae92'); } g.restore(); }); };
  return {
    art: (t) => {
      const { S, P, G, H, act } = at(t);
      fade(act(null, 3), () => {
        const u = ease((t - cut) / 0.7), one = 1 - go(t, cut + 0.1, 0.3), lines = clamp((t - T.L(0) + 0.1) / 1.6), look = H(S(0, 'nobody') - 0.1, T.L(1) - 0.2), two = go(t, T.L(2) - 0.4, 0.4);
        page(480, 288, 470, 398, 'main.py', go(t, T.L(0) - 0.4, 0.4), { o: one, pos: 40 * Math.max(0, t - T.L(0)) ** 1.5, size: 27 }); text(900, 270, Math.round(3000 * ease(lines)).toLocaleString('en-US'), { size: 92, w: 800, f: GOLD, o: one * go(t, T.L(0), 0.3) }); text(900, 318, 'lines in one file', { size: 32, w: 600, f: DIM, o: one * go(t, T.L(0), 0.3) }); text(900, 404, 'where is it?', { size: 34, w: 700, f: RED, o: look });
        if (t > cut) { frame(196, 124, 710, 236, { title: 'shop', k: go(t, fold, 0.45), hot: 0.7 * H(fold, T.E(1) + 0.3) + 0.6 * H(S(2, 'dots'), 1e4), size: 28 }); FILES.forEach(([n, x, y], i) => page(mix(480, x, u), mix(288, y, u), mix(300, 200, u), mix(300, 158, u), n, go(t, cut + 0.05 * i, 0.3), { seed: i, hot: Math.max(0.8 * H(S(1, 'module') + 0.12 * i, S(1, 'and')), i === 0 ? H(S(2, 'another') - 0.1, 1e4) : 0) })); page(mix(480, 1010, u), mix(288, 250, u), mix(300, 184, u), mix(300, 158, u), 'main.py', go(t, cut + 0.2, 0.3), { seed: 5, hot: 0.8 * H(S(2, 'one', 0) - 0.1, S(2, 'dots')) }); }
        label(330, 434, 'Module', P(1, 'module'), { size: 44, to: [330, 330], o: 1 - go(t, T.L(2) - 0.35, 0.3) }); label(740, 434, 'Package', P(1, 'package'), { size: 44, to: [740, 361], o: 1 - go(t, T.L(2) - 0.35, 0.3) });
        fade(two, () => { const x = 200, z = 40; light(inCode(x, 5, z) - 4, 420, 4 * z * CH + 6, 58, H(S(2, 'dots'), 1e4)); light(inCode(x, 10, z) - 4, 420, 4 * z * CH + 6, 58, H(S(2, 'through') - 0.1, 1e4)); light(inCode(x, 15, z) - 4, 420, 6 * z * CH + 6, 58, H(S(2, 'import') - 0.1, S(2, 'one', 0) + 0.2)); typed(x, 461, IMP, t, T.L(2) - 0.3, 0.5, { size: z }); arrow([330, 166], [1000, 166], go(t, S(2, 'uses'), 0.6), { bend: -34, o: 1 }); arrow([inCode(x, 7, z), 414], [inCode(x, 7, z) - 10, 366], G(2, 'dots', 0, 0.35)); arrow([inCode(x, 12, z), 414], [372, 334], G(2, 'through', -0.1, 0.35)); });
      });
      fade(act(3, 5), () => {
        const env = T.L(4) - 0.4, own = go(t, S(4, 'own') - 0.3, 0.45), clash = 1 - go(t, env, 0.35), NEED = [['project 1', 388, 'pandas 1.5.3'], ['project 2', 894, 'pandas 2.2.0']]; typed(mid('pip install pandas', 40), 124, 'pip install pandas', t, T.L(3) - 0.3, 0.55, { size: 40, o: 1 - own }); 
        NEED.forEach(([n, x, v], i) => { frame(x - 200, 172, 400, 250, { title: n, mono: false, k: P(3, 'projects', -0.35 + 0.12 * i), size: 28 }); frame(x - 172, 226, 344, 168, { title: '.venv', k: own, hot: 0.8 * H(S(4, 'virtual'), 1e4), dash: true, size: 24 }); slab(x, mix(296, 330, own), v, { size: 30, k: P(3, 'different', -0.2 + 0.16 * i), nr: i, hot: 0.8 * clash * H(S(3, 'versions') - 0.1, 1e4), f: '#ff7a55' }); });
        tick(641, 296, false, P(3, 'versions'), { size: 36, o: clash }); label(1000, 112, 'pip', P(3, 'pip', 0.05), { size: 42, mono: true, o: 1 - own }); label(641, 116, 'Virtual environment', P(4, 'virtual'), { size: 48 }); [0, 1].forEach((i) => tick(NEED[i][1] + 160, 206, true, pop(t, S(4, 'environment') + 0.25 + 0.1 * i, 0.35), { size: 17 }));
      });
      fade(act(5), () => {
        const every = S(5, 'every') - 0.25; frame(196, 104, 400, 250, { title: 'requirements.txt', k: go(t, T.L(5) - 0.35, 0.4), hot: 0.7 * H(S(5, 'requirements'), S(5, 'so')), size: 27 }); ['pandas==2.2.0', 'requests==2.31.0', 'pytest==8.0.0'].forEach((s, i) => plain(224, 196 + i * 52, s, { size: 31, o: go(t, S(5, 'lists') - 0.1 + 0.15 * i, 0.25) })); typed(196, 460, 'pip install -r requirements.txt', t, S(5, 'so') - 0.25, 0.55, { size: 33 });
        for (const [i, y] of [[0, 142], [1, 254], [2, 366]]) { const k = go(t, every - 0.2 + 0.16 * i, 0.35); arrow([612, 228], [836, y], k, { w: 4 }); frame(850, y - 42, 232, 84, { k, f: '#e8b957' }); text(944, y + 11, ['laptop', 'server', 'office'][i], { size: 31, w: 700, o: clamp(k * 2 - 1) }); tick(1044, y, true, pop(t, every + 0.25 + 0.16 * i, 0.35), { size: 17 }); }
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(1) + 0.1,
    sounds: [slide(T.L(0), 1.6), slide(cut, 0.8), ...stones([cut + 0.4, cut + 0.48, cut + 0.56, cut + 0.64], 0.5), ...stones([T.S(1, 'module')], 0.5), ...stones([T.S(1, 'package')], 0.75), keys(T.L(2) - 0.3, 25), slide(T.S(2, 'uses'), 0.6), ...stones([T.S(2, 'dots'), T.S(2, 'through')], 0.5), keys(T.L(3) - 0.3, 18), ...stones([T.S(3, 'pip'), T.S(3, 'projects') - 0.35, T.S(3, 'projects') - 0.23]), ...stones([T.S(3, 'versions')], 0.8), slide(T.S(4, 'own') - 0.3, 0.5), ...stones([T.S(4, 'virtual'), T.S(4, 'environment') + 0.25], 0.65), keys(T.S(5, 'lists') - 0.1, 30), keys(T.S(5, 'so') - 0.25, 30), ...stones([0, 1, 2].map((i) => T.S(5, 'every') + 0.16 * i), 0.55)],
  };
};

/* ---------- level 17: How fast is it? ---------- */
export const howfast = (T) => {
  const at = beat(T), NAMES = ['Ada', 'Ben', 'Eva', 'Leo', 'Mia', 'Tom', 'Zoe'];
  const BX = 250, BY = 420, BW = 560, BH = 290, CURVES = [['O(n²)', RED, (x) => x * x * 1.28], ['O(n)', GOLD, (x) => x * 0.52], ['O(1)', GREEN, () => 0.075]];
  const chart = (k, us, tags) => { if (k <= 0) return; fade(k, () => { const g = pen(); g.strokeStyle = '#d8cdb2'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(BX, BY - BH); g.lineTo(BX, BY); g.lineTo(BX + BW, BY); g.stroke(); text(BX + BW / 2, BY + 42, 'data', { size: 30, w: 700, f: DIM }); g.save(); g.translate(BX - 26, BY - BH / 2); g.rotate(-Math.PI / 2); text(0, 0, 'work', { size: 30, w: 700, f: DIM }); g.restore(); CURVES.forEach(([s, c, f], i) => { const u = us[i]; if (u <= 0) return; g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); let last = [0, 0]; for (let j = 0; j <= 80 * u; j++) { const x = j / 80, v = f(x); if (v > 1) break; last = [BX + x * BW, BY - 4 - v * BH]; j ? g.lineTo(...last) : g.moveTo(...last); } g.stroke(); if (tags[i] > 0) text(last[0] + 18, last[1] + (i ? 11 : 18), s, { size: 38, w: 800, f: c, a: 'left', o: clamp(tags[i]) }); }); }); };
  return {
    art: (t) => {
      const { S: W, P, G, H, act } = at(t);
      fade(act(null, 1), () => {
        for (const [i, y, s, on, big] of [[0, 178, 'program 1', W(0, 'one', 0), '1 second'], [1, 352, 'program 2', W(0, 'other') - 0.1, '1 day']]) {
          const k = go(t, T.L(0) - 0.35 + 0.14 * i, 0.4), run = i ? clamp((t - on) / 1.2) : clamp((t - on) / 0.7); frame(196, y - 66, 890, 132, { k }); slab(326, y, s, { size: 30, kind: 'brass', k, w: 220, mono: false }); tick(486, y, true, P(0, 'both', 0.12 * i), { size: 24 }); const bw = i ? 556 : 26; fade(k, () => { const g = pen(); g.fillStyle = '#0007'; g.beginPath(); g.roundRect(532, y + 14, 526, 26, 5); g.fill(); g.fillStyle = i ? RED : GREEN; g.beginPath(); g.roundRect(532, y + 14, Math.max(0.01, Math.min(526, bw * run)), 26, 5); g.fill(); }); text(534, y - 8, big, { size: 46, w: 800, f: i ? RED : GREEN, a: 'left', o: go(t, i ? W(0, 'day') - 0.3 : W(0, 'second') - 0.3, 0.3) });
        } text(641, 472, '1,000,000 entries', { size: 38, w: 700, f: GOLD, o: G(0, 'million') });
      });
      fade(act(1, 2), () => { label(952, 170, 'Big O', P(1, 'big'), { size: 58 }); const u = go(t, W(1, 'work'), 1.6); chart(go(t, T.L(1) - 0.35, 0.4), [0, u, 0], [0, 0, 0]); });
      fade(act(2, 4), () => {
        const dbl = W(2, 'twice', 0) - 0.05, run = W(2, 'one') - 0.05, n1 = t > dbl ? 14 : 7, sq = act(3, 4), lin = 1 - sq;
        fade(lin, () => { typed(200, 130, 'for name in names:', t, T.L(2) - 0.35, 0.4, { size: 36 }); const done = t > dbl + 0.3 ? clamp((t - dbl - 0.3) / 0.8) * 14 : clamp((t - run) / 0.5) * 7; for (let i = 0; i < 14; i++) { const k = i < 7 ? 1 : go(t, dbl + 0.03 * (i - 7), 0.2); if (k > 0) fade(k, () => { const x = 204 + i * 46; rect(x + 3, 193, 38, 38, '#0008'); rect(x, 190, 38, 38, i < done ? '#ffb13b' : '#ecd9ae'); }); } text(200, 290, `${n1} entries`, { size: 34, w: 700, a: 'left', o: go(t, T.L(2), 0.3) }); text(200, 336, `${n1} steps`, { size: 34, w: 700, f: GOLD, a: 'left', o: go(t, run + 0.2, 0.3) }); text(420, 336, '2 times the work', { size: 32, w: 600, f: DIM, a: 'left', o: G(2, 'twice', 0, 0.3, 1) }); label(960, 316, 'O(n)', P(2, 'o'), { size: 70 }); });
        fade(sq, () => { const d2 = W(3, 'twice') - 0.05, n = t > d2 ? 14 : 7, run3 = W(3, 'loop', 0), c = 24, x0 = 700, y0 = 96; block(200, 130, ['for a in names:', '    for b in names:'], t, { at: T.L(3) - 0.35, size: 34, gap: 1.6, pace: 0.016 }); const done = t > d2 + 0.25 ? 49 + 147 * clamp((t - d2 - 0.25) / 1) : 49 * clamp((t - run3) / 0.8); let k = 0; for (let ring1 = 0; ring1 < 14; ring1++) for (let j = 0; j <= ring1; j++) for (const [r, q] of ring1 === j ? [[ring1, ring1]] : [[ring1, j], [j, ring1]]) { const old = ring1 < 7, o = old ? 1 : go(t, d2, 0.3); k++; if (o > 0) fade(o, () => { rect(x0 + q * c + 2, y0 + r * c + 2, c - 5, c - 5, '#0008'); rect(x0 + q * c, y0 + r * c, c - 5, c - 5, k <= done ? '#ff9b62' : '#ecd9ae'); }); } text(200, 262, `${n} entries`, { size: 34, w: 700, a: 'left' }); text(200, 308, `${n * n} steps`, { size: 34, w: 700, f: GOLD, a: 'left', o: go(t, run3 + 0.3, 0.3) }); text(420, 308, '4 times the work', { size: 32, w: 600, f: DIM, a: 'left', o: G(3, 'four') }); label(400, 420, 'O(n²)', P(3, 'o'), { size: 70 }); });
      });
      fade(act(4, 5), () => {
        const look = W(4, 'looks') - 0.1, step = 0.26, on = Math.floor((t - look) / step), set = W(4, 'set') - 0.35, h = W(4, 'hash') - 0.1, hit = W(4, 'where') - 0.05; typed(200, 116, '"Zoe" in names', t, T.L(4) - 0.35, 0.35, { size: 34 }); plain(520, 116, '# a list', { size: 34, f: DIM, o: go(t, T.L(4), 0.3) });
        NAMES.forEach((n, i) => { slab(256 + i * 128, 180, n, { size: 30, w: 108, h: 62, nr: i, k: go(t, T.L(4) - 0.3 + 0.04 * i, 0.3), hot: t < look ? 0 : i === on ? 0.95 : i < on ? 0.28 : i === 6 && on >= 6 ? 0.95 : 0 }); text(256 + i * 128, 238, String(i + 1), { size: 24, w: 700, f: GOLD, o: i <= on ? 1 : 0 }); });
        typed(200, 306, '"Zoe" in names', t, set, 0.35, { size: 34 }); plain(520, 306, '# a set', { size: 34, f: DIM, o: go(t, set + 0.25, 0.3) }); const SLOT = [null, 'Mia', null, 'Zoe', 'Ada', null, 'Leo', null]; SLOT.forEach((n, i) => { const k = go(t, set + 0.03 * i, 0.3), x = 480 + i * 82; frame(x - 38, 350, 76, 62, { k, hot: i === 3 ? H(hit, 1e4) : 0 }); if (n) slab(x, 381, n, { size: 24, w: 64, h: 46, nr: i, k, hot: i === 3 ? 0.95 * H(hit, 1e4) : 0 }); }); slab(310, 446, 'hash("Zoe")', { size: 28, kind: 'brass', k: pop(t, h, 0.4) }); arrow([424, 452], [726, 420], go(t, hit - 0.15, 0.4), { bend: 24 }); label(980, 458, 'O(1)', P(4, 'o'), { size: 46 });
      });
      fade(act(5), () => { chart(go(t, T.L(5) - 0.4, 0.4), [go(t, T.L(5) - 0.1, 0.9), go(t, T.L(5) + 0.35, 0.9), go(t, W(5, 'container') - 0.2, 0.8)], [go(t, T.L(5) + 0.6, 0.3), go(t, T.L(5) + 1.05, 0.3), go(t, W(5, 'container') + 0.45, 0.3)]); });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(5) + 0.6,
    sounds: [...stones([T.L(0) - 0.35, T.L(0) - 0.2, T.S(0, 'both'), T.S(0, 'both') + 0.12], 0.5), slide(T.S(0, 'one', 0), 0.6), slide(T.S(0, 'other'), 1.2), ...stones([T.S(1, 'big')], 0.7), slide(T.S(1, 'work'), 1.5), keys(T.L(2) - 0.35, 18), slide(T.S(2, 'twice', 0), 0.9), ...stones([T.S(2, 'o')], 0.7), keys(T.L(3) - 0.35, 34), slide(T.S(3, 'twice'), 1.1), ...stones([T.S(3, 'o')], 0.7), keys(T.L(4) - 0.35, 14), ...stones([0, 1, 2, 3, 4, 5, 6].map((i) => T.S(4, 'looks') - 0.25 + 0.26 * i), 0.35), keys(T.S(4, 'set') - 0.35, 14), ...stones([T.S(4, 'hash'), T.S(4, 'where') + 0.1, T.S(4, 'o')], 0.65), slide(T.L(5), 1), slide(T.S(5, 'container'), 0.8)],
  };
};
