// The films of levels 6 to 9: *args and **kwargs, recursion, decorators, generators. How it works: films/python2/scenes.js and kit.js.
// The board: x from 168 to 1114, y from 72 to 506, its middle is 641, 289.
import { clamp, mix, ease, go, pop, rnd, fade, text, code, typed, label, name, slab, frame, arrow, light, block, tick, dial, ring, calm, beat, stones, keys, slide, fly, plain, inCode, stroke, pen, CH, DIM, GOLD, RED, TEAL, CREAM } from './kit.js';
const mid = (s, size, x = 641) => x - s.length * size * CH / 2;

/* ---------- level 6: *args and **kwargs ---------- */
export const anynumber = (T) => {
  const at = beat(T), ERR = 'TypeError: total() takes 2 positional arguments but 3 were given', S = 32, X = 192, CALL = 322, IN = 236, FX = 662, two = [4, 9], three = [4, 9, 2], five = [4, 9, 2, 7, 5];
  const calls = [[T.S(0, 'two') - 0.35, two], [T.S(0, 'three') - 0.35, three], [T.S(1, 'collects') - 0.3, three], [T.S(2, 'two') - 0.3, two], [T.S(2, 'five') - 0.3, five], [T.S(2, 'none') - 0.3, []]], slot = (i, star, n) => (star ? 886 + (i - (n - 1) / 2) * 82 : [800, 970, 1190][i]), given = (i) => X + 6 * 36 * CH + 28 + i * 58, shown = (j) => (j === 2 ? T.L(1) - 0.3 : calls[j][0]), ends = (j) => (j === 1 ? T.L(1) - 0.45 : calls[j + 1]?.[0] ?? 1e4);
  const L = 'def anything(*args, **kwargs):', M = 'def anything(*numbers, **options):', big = 46, lx = mid(L, big), mx = mid(M, big), ORDER = 'order(size="big", milk=True)', ox = 196;
  return {
    art: (t) => {
      const { S: W, P, G, H, act } = at(t);
      fade(act(null, 3), () => {
        const star = t > T.L(1) - 0.42, bad = H(calls[1][0] + 0.75, T.L(1) - 0.5), on = W(1, 'star') - 0.05, u = clamp((t - on) / 0.18), n = calls.findLastIndex((_, j) => t >= shown(j));
        if (!star) block(X, 122, ['def total(a, b):', '    return a + b'], t, { at: T.L(0) - 0.3, size: S, gap: 1.55, pace: 0.02 });
        else { light(inCode(X, 10, S) - 3, 86, S * CH + 6, 48, H(on, W(1, 'now') + 0.2) + H(W(2, 'so'), T.L(3))); code(X, 122, 'def total(', { size: S }); if (u > 0) code(inCode(X, 10, S), 122, '*', { size: S, o: u }); code(inCode(X, 10 + u, S), 122, 'numbers):', { size: S }); code(X, 176, '    return sum(numbers)', { size: S }); }
        frame(FX, 84, 448, 292, { title: 'total()', k: go(t, T.L(0) + 0.1, 0.4), f: bad > 0.5 ? RED : '#d9a94a', hot: 0 });
        if (!star) for (const [i, s] of ['a', 'b'].entries()) { frame(slot(i) - 42, IN - 40, 84, 80, { k: go(t, T.L(0) + 0.25 + 0.1 * i, 0.4), dash: true, deep: 0.5 }); name(slot(i) - 24, IN - 78, s, { k: go(t, T.L(0) + 0.3 + 0.1 * i, 0.4), down: 14 }); }
        else { name(FX + 24, IN - 74, 'numbers', { k: go(t, T.L(1) - 0.2, 0.4), down: 16 }); frame(FX + 20, IN - 42, 408, 84, { k: go(t, T.L(1) - 0.25, 0.4), dash: true, deep: 0.5 }); }
        calls.forEach(([a, nums], j) => {
          if (j > n || t > ends(j) + 0.12) return; const s = j > 1, o = 1 - go(t, ends(j) - 0.12, 0.2), fall = j === 1; fade(o * go(t, shown(j), 0.15), () => {
            code(X, CALL + 13, 'total(', { size: 36 }); code(given(nums.length) - (nums.length ? 32 : 26), CALL + 13, ')', { size: 36 }); nums.forEach((v, i) => { slab(given(i), CALL, String(v), { size: 29, w: 42, h: 50, nr: i, hot: fall && i === 2 ? bad : 0, f: '#ff7a55' }); if (i) text(given(i) - 28, CALL + 14, ',', { size: 32 }); });
            if (s) { text(slot(0, 1, nums.length) - 46, IN + 15, '(', { size: 48, w: 400, o: go(t, a + 0.3, 0.2) }); text(slot(nums.length - 1, 1, nums.length) + 46, IN + 15, ')', { size: 48, w: 400, o: go(t, a + 0.3, 0.2) }); nums.slice(1).forEach((_, i) => text(slot(i + 1, 1, nums.length) - 40, IN + 17, ',', { size: 38, o: go(t, a + 0.7, 0.2) })); }
            nums.forEach((v, i) => { const f = fly(t, a + 0.25 + 0.09 * i, 0.5, [given(i), CALL], [slot(i, s, nums.length), IN], 46); if (f.u <= 0) return; if (fall && i === 2) { const w = clamp((f.u - 0.72) / 0.28), z = f.u < 0.72 ? f : { x: mix(FX - 26, 560, ease(w)), y: mix(260, 402, w * w), lift: 0.5 * (1 - w) }; slab(f.u < 0.72 ? mix(given(2), FX - 26, f.u / 0.72) : z.x, f.u < 0.72 ? mix(CALL, 260, f.u / 0.72) : z.y, '2', { size: 34, w: 62, h: 62, nr: 2, lift: z.lift, hot: w, f: '#ff7a55', turn: 0.35 * w }); return; } slab(f.x, f.y, String(v), { size: 34, w: 62, h: 62, nr: i, lift: f.lift }); });
            if (!fall) { const k = go(t, a + 0.85 + 0.05 * nums.length, 0.3); arrow([886, 384], [886, 412], k, { w: 4 }); slab(886, 446, String(nums.reduce((p, q) => p + q, 0)), { kind: 'brass', size: 36, k }); }
          });
        });
        plain(641, 474, ERR, { size: 24, f: RED, a: 'center', o: H(W(0, 'type') - 0.1, T.L(1) - 0.35) });
        label(980, 158, 'Parameter', P(1, 'parameter'), { size: 38, to: [FX + 24 + 7 * 28 * CH + 34, 162], from: [890, 158], o: 1 - G(1, 'collects', 0.5) }); label(1010, 324, 'Tuple', P(1, 'tuple'), { size: 42, to: [1010, IN + 44], o: 1 - go(t, T.L(2) - 0.2, 0.3) });
      });
      fade(act(3, 4), () => {
        light(inCode(ox, 10, 38) - 3, 84, 2 * 38 * CH + 6, 50, H(W(3, 'two'), W(3, 'that'))); typed(ox, 122, 'def order(**options):', t, T.L(3) - 0.35, 0.4, { size: 38 }); typed(ox, 204, ORDER, t, T.L(3) + 0.1, 0.55, { size: 38 });
        frame(196, 262, 520, 216, { k: go(t, T.L(3) + 0.1, 0.4) }); name(196, 480, 'options', { down: 0, k: go(t, T.L(3) + 0.2, 0.4) });
        for (const [i, k, v, a, b, c, d] of [[0, '"size"', '"big"', 6, 10, 11, 16], [1, '"milk"', 'True', 18, 22, 23, 27]]) {
          const from = W(3, 'collect') + 0.2 * i, y = 316 + 76 * i, cx = (p, q) => inCode(ox, (p + q) / 2, 38), f = fly(t, from, 0.6, [cx(a, b), 192], [312, y], 10), g = fly(t, from + 0.08, 0.6, [cx(c, d), 192], [490, y], 10); light(inCode(ox, a, 38) - 3, 168, (b - a) * 38 * CH + 6, 48, H(W(3, 'name') - 0.1 + 0.1 * i, W(3, 'you')));
          if (f.u > 0) slab(f.x, f.y, k, { kind: 'brass', size: 31, k: 0.6 + 0.4 * f.u, lift: f.lift, hot: 0.9 * H(W(3, 'name') - 0.1 + 0.1 * i, W(3, 'you')) }); if (g.u > 0) slab(g.x, g.y, v, { size: 31, k: 0.6 + 0.4 * g.u, lift: g.lift, nr: i });
        }
        label(930, 370, 'Dictionary', P(3, 'dictionary'), { size: 46, to: [719, 370], from: [790, 370] });
      });
      fade(act(4, 5), () => {
        const u = go(t, W(4, 'but') - 0.15, 0.35), y = 176; fade(1 - u, () => { light(inCode(lx, 14, big) - 2, y - 44, 4 * big * CH + 4, 60, H(W(4, 'args'), W(4, 'kwargs') - 0.05)); light(inCode(lx, 22, big) - 2, y - 44, 6 * big * CH + 4, 60, H(W(4, 'kwargs'), W(4, 'but'))); typed(lx, y, L, t, T.L(4) - 0.35, 0.7, { size: big }); });
        fade(u, () => { const o = H(W(4, 'stars') - 0.4, 1e4); light(inCode(mx, 13, big) - 2, y - 44, big * CH + 4, 60, o, '255,215,90'); light(inCode(mx, 23, big) - 2, y - 44, 2 * big * CH + 4, 60, o, '255,215,90'); code(mx, y, M, { size: big }); });
        const a = mix(inCode(lx, 15.5, big), inCode(mx, 17, big), u), b = mix(inCode(lx, 24, big), inCode(mx, 27.5, big), u), k1 = P(4, 'args', 0.1), k2 = P(4, 'kwargs', 0.1); arrow([a, y + 26], [400, 296], G(4, 'args', 0.1)); arrow([b, y + 26], [880, 296], G(4, 'kwargs', 0.1));
        text(312, 352, '(', { size: 50, w: 400, o: clamp(k1) }); slab(362, 336, '4', { size: 34, w: 62, h: 62, k: k1 }); slab(440, 336, '9', { size: 34, w: 62, h: 62, k: k1, nr: 1 }); text(402, 352, ',', { size: 38, o: clamp(k1) }); text(490, 352, ')', { size: 50, w: 400, o: clamp(k1) }); frame(716, 296, 328, 80, { k: k2 }); slab(800, 336, '"size"', { kind: 'brass', size: 29, k: k2 }); slab(950, 336, '"big"', { size: 29, k: k2, nr: 3 });
        label(400, 440, 'Tuple', P(4, 'args', 0.35), { size: 42 }); label(880, 440, 'Dictionary', P(4, 'kwargs', 0.35), { size: 42 });
      });
      fade(act(5), () => {
        const y = 170, z = 436, from = W(5, 'unpacks') + 0.05, cx = 300; name(196, 98, 'numbers', { k: go(t, T.L(5) - 0.3, 0.4), down: 14 }); text(222, y + 17, '[', { size: 52, w: 400, o: go(t, T.L(5) - 0.2, 0.3) }); three.forEach((v, i) => slab(276 + 82 * i, y, String(v), { size: 34, w: 62, h: 62, nr: i, k: go(t, T.L(5) - 0.25 + 0.08 * i, 0.35), hot: 0.7 * H(W(5, 'list') - 0.1, W(5, 'single')) })); text(494, y + 17, ']', { size: 52, w: 400, o: go(t, T.L(5) - 0.2, 0.3) });
        light(inCode(196, 6, 46) - 3, 262, 46 * CH + 6, 62, H(W(5, 'star'), T.E(5) + 1.6), '255,215,90'); typed(196, 306, 'total(*numbers)', t, W(5, 'call') - 0.15, 0.45, { size: 46 }); label(850, 292, 'Unpack', P(5, 'unpacks'), { size: 46, to: [inCode(196, 15, 46) + 12, 292], from: [754, 292] });
        const o = go(t, from + 0.1, 0.3); code(196, z + 15, 'total(', { size: 46, o }); three.forEach((v, i) => { const f = fly(t, from + 0.12 * i, 0.7, [276 + 82 * i, y], [cx + 92 + 92 * i, z], 0); if (f.u > 0) slab(f.x + 60 * Math.sin(Math.PI * f.u), f.y, String(v), { size: 34, w: 62, h: 62, nr: i, lift: f.lift, hot: 0.8 * H(W(5, 'arguments') - 0.2, T.E(5) + 1.4) }); if (i < 2) text(cx + 138 + 92 * i, z + 15, ',', { size: 44, w: 600, o: go(t, from + 0.7, 0.2) }); }); code(cx + 312, z + 15, ')', { size: 46, o: go(t, from + 0.7, 0.2) });
        text(800, z + 13, 'three arguments', { size: 34, w: 600, f: DIM, o: G(5, 'single') });
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(1) + 0.05,
    sounds: [keys(T.L(0) - 0.3, 26), ...calls.flatMap(([a, n], j) => [...stones(n.map((_, i) => a + 0.5 + 0.09 * i), 0.5), ...(j === 1 ? stones([a + 1], 0.8) : stones([a + 0.75 + 0.05 * n.length], 0.6))]), keys(T.S(1, 'star') - 0.1, 3), keys(T.L(3) - 0.35, 21), keys(T.L(3) + 0.1, 28), slide(T.S(3, 'collect'), 0.7), ...stones([T.S(3, 'collect') + 0.35, T.S(3, 'collect') + 0.55]), keys(T.L(4) - 0.35, 30), ...stones([T.S(4, 'args') + 0.1, T.S(4, 'kwargs') + 0.1]), slide(T.S(4, 'but') - 0.15, 0.5), keys(T.S(5, 'call') - 0.15, 15), slide(T.S(5, 'unpacks'), 0.9), ...stones([0, 1, 2].map((i) => T.S(5, 'unpacks') + 0.5 + 0.12 * i), 0.55)],
  };
};

/* ---------- level 7: Recursion ---------- */
const sheet = (x, y, k, hot = 0, nr = 0) => { slab(x, y, '', { w: 40, h: 50, k, hot, nr }); if (k > 0.6) fade((k - 0.6) * 2.5, () => { const g = pen(); g.strokeStyle = '#6b4a2a'; g.lineWidth = 2.4; g.lineCap = 'round'; for (const [j, w] of [[-10, 12], [0, 20], [10, 16]]) { g.beginPath(); g.moveTo(x - 10, y + j); g.lineTo(x - 10 + w, y + j); g.stroke(); } }); };
export const itself = (T) => {
  const at = beat(T), CODE = ['def count(folder):', '    n = len(folder.files)', '    for f in folder.folders:', '        n += count(f)', '    return n'], CX = 676, CS = 25.5, GAP = 1.9, Y0 = 146, line = (i) => Y0 + i * CS * GAP;
  const FOLDERS = [['trip', 176, 84, 452, 414, 3, 158], ['photos', 198, 200, 408, 276, 2, 274], ['old', 220, 318, 364, 136, 4, 394]], CALLS = [['count("trip")', 880, 150], ['count("photos")', 898, 254], ['count("old")', 916, 358]], due = [T.L(2) - 0.35, T.S(2, 'until') - 0.1, T.S(2, 'finished') - 0.35], back = [T.S(4, 'come') - 0.1, T.S(4, 'one', 0) - 0.05];
  return {
    art: (t) => {
      const { S, P, G, H, act } = at(t);
      fade(act(null, 5), () => {
        const born = [S(0, 'folder') - 0.5, S(0, 'folders', 0), S(0, 'folders', 1)], hot = [H(S(1, 'for'), S(1, 'every')) * 0 + 0.7 * H(S(4, 'added') - 0.1, 1e4), 0.8 * H(S(1, 'every'), S(1, 'function')) + 0.8 * H(due[1], due[2]), 0.8 * H(due[2], S(2, 'open')) + H(S(3, 'folder'), T.E(3) + 0.3)];
        FOLDERS.forEach(([n, x, y, w, h, files, fy], i) => { frame(x, y, w, h, { title: n, k: go(t, born[i], 0.45), hot: hot[i], size: 23 }); const count = i ? 0 : H(S(1, 'count'), S(1, 'every')); for (let j = 0; j < files; j++) sheet(x + 42 + 54 * j, fy, go(t, born[i] + 0.25 + 0.07 * j, 0.3), Math.max(0.9 * count, 0.8 * H(due[i] + 0.1, due[i] + 0.9), i === 2 ? 0.8 * H(S(3, 'here'), T.L(4)) : 0), j + i * 3); text(x + 42 + 54 * files + 10, fy + 11, `${files}`, { size: 33, w: 700, f: GOLD, a: 'left', o: go(t, i === 0 ? S(1, 'count') + 0.3 : due[i] + 0.35, 0.3) }); });
        text(462, 126, 'how many files?', { size: 27, w: 600, f: DIM, o: H(S(0, 'files'), T.L(1) - 0.1) });
      });
      fade(act(1, 2), () => {
        block(CX, Y0, CODE, t, { at: T.L(1) - 0.45, size: CS, gap: GAP, pace: 0.009, wide: 446, lit: [[1, S(1, 'count'), S(1, 'every') - 0.05], [2, S(1, 'every'), S(1, 'do')], [3, S(1, 'do'), S(1, 'function')]] });
        const on = H(S(1, 'function') - 0.05, 1e4); light(inCode(CX, 4, CS) - 3, line(0) - 27, 5 * CS * CH + 6, 38, on, '255,210,90'); light(inCode(CX, 13, CS) - 3, line(3) - 27, 5 * CS * CH + 6, 38, on, '255,210,90'); arrow([inCode(CX, 7.6, CS), line(3) - 9], [CX + 2, line(0) + 12], G(1, 'calls', 0, 0.6), { bend: -46 });
        label(888, 448, 'Recursion', P(1, 'recursion'), { size: 50 });
      });
      fade(act(2, 5), () => {
        const TEXT = [['3 + …', '3 + 6 = 9', back[1] + 0.5], ['2 + …', '2 + 4 = 6', back[0] + 0.5], ['4 + …', '4', S(3, 'here')]];
        CALLS.forEach(([s, x, y], i) => { const gone = i === 2 ? go(t, back[0] + 0.45, 0.35) : i === 1 ? go(t, back[1] + 0.45, 0.35) : 0, [wait, done, when] = TEXT[i], ok = t > when, top = i === 2 || t < due[i + 1]; slab(x, y, s, { size: 30, w: 366, h: 84, nr: i + 1, k: pop(t, due[i], 0.42), o: (1 - gone) * (top || ok || t > back[0] ? 1 : 0.72), small: ok ? done : wait, hot: Math.max(0.8 * H(due[i], due[i] + 0.8), 0.8 * H(when, when + 0.8), i === 0 ? go(t, S(4, 'added') - 0.1, 0.3) : 0, i === 2 ? 0.8 * H(S(3, 'folder'), S(3, 'here')) : 0) }); if (i) arrow([x - 212, y - 72], [x - 190, y - 4], go(t, due[i] + 0.1, 0.35), { bend: 18, w: 4, o: 1 - gone }); });
        label(930, 456, 'Call stack', P(2, 'stack', -0.2), { size: 44, to: [930, 402], o: 1 - go(t, T.L(3) - 0.3, 0.3) }); label(930, 456, 'Base case', P(3, 'base'), { size: 44, to: [930, 402], o: 1 - go(t, T.L(4) - 0.2, 0.3) });
        for (const [a, v, p, q] of [[back[0], '4', [1040, 358], [1030, 268]], [back[1], '6', [1030, 254], [1012, 166]]]) { const f = fly(t, a, 0.55, p, q, 0); if (f.u > 0 && f.u < 1) slab(f.x + 26 * Math.sin(Math.PI * f.u), f.y, v, { kind: 'brass', size: 36, w: 62, lift: 0.4 + f.lift, hot: 0.8 }); }
      });
      fade(act(5), () => {
        const u = clamp((t - T.L(5)) / (S(5, 'stops') - T.L(5))), top = 6 * u + 994 * u ** 3.2, calls = Math.max(1, Math.floor(top)), g = pen();
        // the count gets far too fast for the eye. So from four or five calls a second on, the slabs roll on evenly, and only their numbers race
        const long = S(5, 'stops') - T.L(5), slow = ((4.5 * long - 6) / (994 * 3.2)) ** (1 / 2.2), then = 6 * slow + 994 * slow ** 3.2, all = Math.round(then + 4.5 * long * (1 - slow)), roll = u < slow ? top : then + (all - then) * (u - slow) / (1 - slow), skip = Math.floor(top) - Math.floor(roll), from = Math.max(0, roll - 5.6), first = Math.floor(from); g.save(); g.beginPath(); g.rect(170, 72, 560, 346); g.clip();
        for (let i = first; i < first + 8; i++) { const k = clamp(roll - i); if (k > 0) slab(450, 110 + (i - from) * 60, `count(folder)  # ${i + 1 + skip}`, { size: 27, w: 470, h: 52, nr: i, k, hot: u >= 1 ? 0.75 * go(t, S(5, 'stops'), 0.25) : 0, f: '#ff7a55' }); } g.restore();
        text(930, 220, calls.toLocaleString('en-US'), { size: 84, w: 800, f: u >= 1 ? RED : GOLD, o: go(t, T.L(5) - 0.2, 0.3) }); text(930, 266, 'open calls', { size: 33, w: 600, f: DIM, o: go(t, T.L(5) - 0.2, 0.3) }); plain(641, 468, 'RecursionError: maximum recursion depth exceeded', { size: 31, f: RED, a: 'center', o: G(5, 'recursion', -0.15) });
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3], poster: T.E(2) + 0.12,
    sounds: [...stones([T.S(0, 'folder') - 0.4, T.S(0, 'folders', 0), T.S(0, 'folders', 1)], 0.6), keys(T.L(1) - 0.45, 60), slide(T.S(1, 'calls'), 0.6), ...stones([T.S(1, 'recursion')], 0.6), ...stones(due, 0.7), slide(back[0], 0.5), ...stones([back[0] + 0.35], 0.6), slide(back[1], 0.5), ...stones([back[1] + 0.35, T.S(4, 'added')], 0.6), ...Array.from({ length: 12 }, (_, i) => ['stone', T.L(5) + 0.4 + 2.9 * ((i + 1) / 13) ** 0.62, 0.3 + 0.02 * i])],
  };
};

/* ---------- level 8: Decorators ---------- */
export const wrapper = (T) => {
  const at = beat(T), NAMES = ['report()', 'load()', 'clean()', 'save()'], X = (i) => 641 + (i - 1.5) * 228, INNER = ['start = perf_counter()', 'result = f()', 'print(perf_counter() - start)', 'return result'], DECO = ['@timer', 'def report():', '    ...'], R1 = T.S(3, 'starts') - 0.05, R2 = T.S(3, 'calls') - 0.05, R3 = T.S(3, 'stops') - 0.05;
  const begin = [T.S(0, 'this') - 0.2, T.S(0, 'that') - 0.1, T.S(0, 'all') - 0.1, T.S(0, 'all') + 0.05], wrapped = (i) => T.S(1, 'wraps') - 0.1 + 0.11 * i;
  return {
    art: (t) => {
      const { S, P, G, H, act } = at(t);
      fade(act(null, 2), () => {
        const away = 1 - go(t, S(1, 'change') - 0.2, 0.35); NAMES.forEach((s, i) => { const k = go(t, T.L(0) - 0.35 + 0.08 * i, 0.4), w = pop(t, wrapped(i), 0.45); dial(X(i), 158, 48, 0, (t - begin[i]) * 26, { k: pop(t, begin[i], 0.4), o: away }); frame(X(i) - 100, 232, 200, 96, { k: w, hot: 0.8 * H(wrapped(i), wrapped(i) + 0.8), deep: 0.55 }); arrow([641 + (i - 1.5) * 46, 396], [X(i) * 0.94 + 38, 336], go(t, wrapped(i) - 0.15, 0.35), { w: 4 }); slab(X(i), 280, s, { size: 31, k, nr: i, hot: 0.8 * H(begin[i], begin[i] + 0.7) }); });
        label(300, 418, 'Function', P(0, 'function'), { size: 42, to: [300, 308], o: 1 - go(t, T.L(1) - 0.4, 0.3) }); slab(641, 430, 'timer', { kind: 'brass', size: 44, k: P(1, 'one') }); label(910, 440, 'Decorator', P(1, 'decorator'), { size: 48, to: [716, 432], from: [790, 440] });
        tick(641, 170, false, P(1, 'don\'t', 0.15), { size: 46, o: H(S(1, 'don\'t'), S(1, 'write')) });
      });
      fade(act(2, 3), () => {
        const a = S(2, 'takes'), b = S(2, 'builds') + 0.1, f = fly(t, a, 0.7, [288, 280], [641, 296], 20), g = fly(t, b, 0.8, [641, 296], [966, 280], 20); frame(498, 176, 286, 216, { title: 'timer', k: go(t, T.L(2) - 0.4, 0.4), hot: 0.8 * H(a + 0.6, b + 0.3), size: 28 });
        if (t > b) { frame(g.x - 134, g.y - 82, 268, 152, { title: 'inner', k: 0.4 + 0.6 * g.u, hot: 0.8 * H(S(2, 'new') - 0.1, T.E(2) + 0.4), deep: 0.75, size: 26 }); } const p = t > b ? { ...g, y: g.y + 12 } : f; slab(p.x, p.y, 'report', { size: 35, k: go(t, T.L(2) - 0.35, 0.4), lift: p.lift, nr: 1, hot: 0.7 * H(S(2, 'function'), S(2, 'and')) });
        text(288, 372, 'the old function', { size: 28, w: 600, f: DIM, o: go(t, T.L(2) - 0.2, 0.3) * (1 - go(t, a + 0.1, 0.3)) }); text(966, 392, 'the new function', { size: 28, w: 600, f: GOLD, o: go(t, S(2, 'new') - 0.1, 0.3) });
      });
      fade(act(3, 4), () => {
        const run = clamp((t - R1 - 0.45) / (R3 + 0.4 - R1 - 0.45)); frame(196, 108, 600, 344, { title: 'inner()', k: go(t, T.L(3) - 0.42, 0.4), size: 27 }); block(224, 206, INNER, t, { at: T.L(3) - 0.35, size: 31, gap: 1.95, pace: 0.008, wide: 562, lit: [[0, R1, R2], [1, R2, R3], [2, R3, T.E(3) + 0.35]] });
        dial(958, 262, 104, 0, 60 * 0.7 * run, { k: go(t, T.L(3) - 0.3, 0.4) }); ring(958, 262, 113, 0.9 * H(R1 + 0.35, R1 + 0.95) + 0.9 * H(R3 + 0.35, 1e4)); text(958, 432, `${(0.42 * run).toFixed(2)} s`, { size: 46, w: 800, f: GOLD, o: go(t, R1 + 0.3, 0.3) }); slab(600, 256, 'report', { size: 27, nr: 1, k: pop(t, R2, 0.4), hot: 0.9 * H(R2, R3) }); text(497, 266, '←', { size: 34, w: 700, f: GOLD, o: go(t, R2, 0.3) });
      });
      fade(act(4, 5), () => {
        const hop = S(4, 'belongs') - 0.15, u = ease((t - hop) / 0.7), OX = 330, NX = 884, Y = 412; light(188, 92, 184, 52, H(S(4, 'timer'), S(4, 'means')) + 0.7 * H(hop, 1e4)); typed(200, 130, DECO[0], t, S(4, 'timer') - 0.25, 0.25, { size: 40 }); block(200, 192, DECO.slice(1), t, { at: -9, size: 40, gap: 1.55 }); label(600, 118, 'Decorator', P(4, 'above'), { size: 38, to: [382, 118], from: [500, 118], o: 1 - G(4, 'belongs', 0.2) });
        slab(OX, Y, 'old function', { size: 29, mono: false, h: 66, k: go(t, T.L(4) - 0.3, 0.4), o: 1 - 0.35 * u }); frame(NX - 168, Y - 62, 336, 124, { k: P(4, 'means', -0.1), hot: 0.9 * H(hop + 0.4, 1e4), deep: 0.7 }); slab(NX + 60, Y + 12, 'old function', { size: 24, mono: false, h: 54, k: P(4, 'means') }); text(NX - 146, Y - 26, 'new function', { size: 27, w: 700, f: GOLD, a: 'left', o: G(4, 'means') });
        name(mix(OX - 84, NX - 160, u), mix(Y - 84, Y - 104, u) - 60 * Math.sin(Math.PI * u), 'report', { k: go(t, T.L(4) - 0.2, 0.4), size: 31, down: u > 0 && u < 1 ? 0 : 20, lift: Math.sin(Math.PI * u) });
      });
      fade(act(5), () => {
        const run = clamp((t - S(5, 'before')) / 1.1); frame(206, 120, 560, 300, { title: 'Terminal', mono: false, k: go(t, T.L(5) - 0.4, 0.4), deep: 0.62 }); typed(236, 214, '>>> report()', t, S(5, 'call') - 0.1, 0.4, { size: 38 }); plain(236, 280, '42 orders', { size: 38, o: go(t, S(5, 'before') + 0.4, 0.2) }); light(226, 310, 330, 52, G(5, 'time', -0.1)); plain(236, 347, 'report: 0.42 s', { size: 38, f: GOLD, o: G(5, 'time', -0.1) });
        dial(948, 262, 104, 0, 42 * run, { k: go(t, T.L(5) - 0.3, 0.4) }); ring(948, 262, 113, 0.9 * go(t, S(5, 'time') - 0.1, 0.3));
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(2) + 0.05,
    sounds: [...stones([0, 1, 2, 3].map((i) => T.L(0) - 0.3 + 0.08 * i), 0.4), ...stones(begin, 0.55), ...stones([T.S(1, 'one')], 0.7), ...stones([0, 1, 2, 3].map(wrapped), 0.5), slide(T.S(2, 'takes'), 0.7), slide(T.S(2, 'builds'), 0.8), ...stones([T.S(2, 'builds') + 0.6], 0.6), keys(T.L(3) - 0.35, 60), ...stones([R1 + 0.3, R2 + 0.05, R3 + 0.3], 0.5), keys(T.S(4, 'timer') - 0.25, 6), slide(T.S(4, 'belongs') - 0.15, 0.7), ...stones([T.S(4, 'belongs') + 0.4], 0.6), keys(T.S(5, 'call') - 0.1, 12), ...stones([T.S(5, 'time') - 0.2], 0.55)],
  };
};

/* ---------- level 9: Iterators and generators ---------- */
export const oneatatime = (T) => {
  const at = beat(T), CODE = ['def read(path):', '    for line in open(path):', '        yield line'], X = 196, S = 32, GAP = 1.75, Y0 = 138, yy = (i) => Y0 + i * S * GAP, g3 = T.S(3, 'goes') - 0.05, asks = [T.S(4, 'asking') - 0.15, T.S(4, 'calls') - 0.05, T.S(4, 'next') + 0.1], stop = T.S(4, 'stop') - 0.1, bar = (x, y, w, f) => { const g = pen(); g.fillStyle = f; g.fillRect(x, y, w, 7); };
  // the file: its lines run upwards. pos: how many have gone by
  const file = (t, pos, k, count) => { frame(182, 88, 330, 372, { title: 'log.txt', k }); if (k < 0.5) return; const g = pen(); g.save(); g.beginPath(); g.rect(186, 128, 322, 272); g.clip(); const n0 = Math.floor(pos); for (let i = 0; i < 10; i++) { const n = n0 + i, y = 146 + (n - pos) * 30; plain(204, y + 8, String(n + 1).padStart(7), { size: 20, f: DIM }); bar(304, y - 2, 60 + 118 * rnd(n % 97 + 3), '#c9bfa6'); } g.restore(); text(347, 440, count, { size: 28, w: 700, f: GOLD }); };
  const out = (t, from, s, more = {}) => { const f = fly(t, from, 0.6, [inCode(X, 18, S) + 40, yy(2) - 10], [946, 250], 0); if (f.u > 0) slab(f.x, f.y, s, { size: 33, w: 196, lift: f.lift, k: 0.6 + 0.4 * f.u, ...more }); };
  const pause = (x, y, k) => fade(clamp(k * 2), () => { const g = pen(); g.fillStyle = '#0008'; for (const d of [-13, 5]) { g.beginPath(); g.roundRect(x + d + 3, y - 20 + 3, 10, 40, 2); g.fill(); } g.fillStyle = GOLD; for (const d of [-13, 5]) { g.beginPath(); g.roundRect(x + d, y - 20, 10, 40, 2); g.fill(); } });
  return {
    art: (t) => {
      const { S: W, P, G, H, act } = at(t);
      fade(act(null, 1), () => {
        const pos = 40 * Math.max(0, t - T.L(0)) ** 1.6, fill = ease((t - W(0, 'need')) / (T.E(0) - W(0, 'need') - 0.35)), full = go(t, T.E(0) - 0.35, 0.25); file(t, pos, go(t, T.L(0) - 0.4, 0.45), '1,000,000 lines');
        frame(620, 88, 490, 372, { title: 'Memory', mono: false, k: P(0, 'list'), f: full > 0.5 ? RED : '#d9a94a', hot: 0 }); const total = 3 * 21, n = Math.floor(total * fill); for (let i = 0; i < n; i++) { const c = i % 3, r = Math.floor(i / 3); bar(642 + c * 152, 440 - r * 15, 80 + 58 * rnd(i + 5), full > 0.5 ? '#e0714e' : '#e2c98f'); } arrow([524, 274], [608, 274], G(0, 'need'), { w: 6 });
        typed(752, 121, 'lines = list(file)', t, W(0, 'list') - 0.1, 0.4, { size: 26 });
      });
      fade(act(1, 5), () => {
        const looping = go(t, T.L(4) - 0.4, 0.35), steps = [[2, W(1, 'yield') - 0.05, W(1, 'instead') + 0.3], [2, W(2, 'yield') - 0.05, g3], [1, g3, g3 + 0.35], [2, g3 + 0.35, asks[0]], ...asks.flatMap((a) => [[1, a, a + 0.2], [2, a + 0.2, a + 0.9]]), [1, stop - 0.15, stop + 0.4]];
        block(X, Y0, CODE, t, { at: T.L(1) - 0.45, size: S, gap: GAP, pace: 0.012, wide: 560, lit: steps }); label(690, 127, 'Generator', P(1, 'generator'), { size: 44, to: [inCode(X, 15, S) + 10, 127], from: [580, 127], o: 1 - go(t, W(1, 'instead'), 0.3) });
        const y = yy(2) + 62; plain(inCode(X, 8, S), y, 'return', { size: S, f: DIM, o: H(W(1, 'return') - 0.35, T.L(2)) }); stroke(inCode(X, 8, S) - 6, inCode(X, 14, S) + 6, y - 10, G(1, 'return', 0.05, 0.3), { f: RED, w: 5, o: 1 - go(t, T.L(2) - 0.35, 0.3) });
        const gone = (a) => 1 - go(t, a, 0.25); if (t < W(1, 'it\'s')) out(t, W(1, 'one'), '"line 1"', { nr: 1, o: gone(W(1, 'it\'s') - 0.3), hot: 0.6 * H(W(1, 'value'), W(1, 'time')) }); if (t > T.L(2) - 0.2) out(t, W(2, 'gives'), '"line 1"', { nr: 1, o: gone(g3), hot: 0.7 * H(W(2, 'value'), W(2, 'and')) }); out(t, g3 + 0.45, '"line 2"', { nr: 2, o: gone(asks[0]), hot: 0.7 * H(g3 + 0.8, T.E(3) + 0.3) }); asks.forEach((a, i) => out(t, a + 0.3, `"line ${i + 3}"`, { nr: 3 + i, o: gone(asks[i + 1] ?? stop - 0.05) }));
        const still = (H(W(2, 'pauses') - 0.05, W(3, 'goes') - 0.05)); pause(inCode(X, 18, S) + 40, yy(2) - 10, still);
        typed(850, 138, 'next(lines)', t, W(3, 'ask') + 0.1, 0.4, { size: 36, o: 1 - looping }); arrow([896, 154], [inCode(X, 18, S) + 74, yy(2) - 10], G(3, 'next', 0.25, 0.5), { bend: -20, o: H(W(3, 'next'), g3 - 0.1) });
        fade(looping, () => { light(X - 12, 372, 560, 50, H(W(4, 'for'), W(4, 'asking'))); block(X, 406, ['for line in read("log.txt"):', '    print(line)'], t, { at: T.L(4) - 0.35, size: S, gap: 1.6, pace: 0.012 }); asks.forEach((a) => plain(946, 138, 'next()', { size: 36, a: 'center', f: TEAL, o: H(a - 0.05, a + 0.75) })); });
        label(946, 250, 'StopIteration', pop(t, stop, 0.42), { size: 38 }); text(946, 336, 'that’s all', { size: 34, w: 700, f: DIM, o: G(4, 'that\'s', -0.1) });
      });
      fade(act(5), () => {
        const u = clamp((t - T.L(5) + 0.1) / (W(5, 'but') - T.L(5))), pos = 999990 * u ** 1.5, now = Math.floor(pos / 1) + 1, once = go(t, W(5, 'go'), 0.35); file(t, pos, go(t, T.L(5) - 0.42, 0.4), `line ${Math.min(1000000, u >= 1 ? 1000000 : now).toLocaleString('en-US')}`); frame(620, 88, 490, 190, { title: 'Memory', mono: false, k: go(t, T.L(5) - 0.38, 0.4), hot: 0.6 * H(W(5, 'memory'), W(5, 'for')) }); if (u < 1) slab(865, 200, 'one line', { size: 30, mono: false, w: 250, nr: Math.floor(t * 9), k: go(t, T.L(5) - 0.2, 0.3) }); arrow([524, 200], [608, 200], go(t, T.L(5), 0.4), { w: 6 });
        typed(630, 344, 'list(lines)', t, W(5, 'only') - 0.2, 0.4, { size: 38 }); light(618, 366, 90, 52, once); plain(630, 403, '[]', { size: 38, f: GOLD, o: once }); text(630, 454, 'a second time: nothing is left', { size: 31, w: 600, f: CREAM, a: 'left', o: G(5, 'once', -0.25) });
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.4, T.E(2) + 0.3, T.E(4) + 0.3, T.E(5) + 0.9], poster: T.S(2, 'pauses') + 0.35,
    sounds: [slide(T.L(0), 2.2), slide(T.S(0, 'need'), 1.6), ...stones([T.E(0) - 0.45], 0.8), keys(T.L(1) - 0.45, 50), slide(T.S(1, 'one'), 0.5), ...stones([T.S(1, 'one') + 0.35]), slide(T.S(2, 'gives'), 0.5), ...stones([T.S(2, 'gives') + 0.35, T.S(2, 'pauses') - 0.1], 0.6), keys(T.S(3, 'ask') + 0.1, 11), slide(g3 + 0.4, 0.5), ...stones([g3 + 0.8]), keys(T.L(4) - 0.35, 40), ...asks.flatMap((a) => [slide(a + 0.25, 0.4), ...stones([a + 0.6])]), ...stones([stop], 0.8), slide(T.L(5), 2.6), keys(T.S(5, 'only') - 0.2, 11)],
  };
};
