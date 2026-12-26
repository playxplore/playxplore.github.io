// The films of levels 2 to 5: nested data, sorting, dates, patterns. How it works: films/python2/scenes.js and kit.js.
// The board: x from 168 to 1114, y from 72 to 506, its middle is 641, 289.
import { clamp, mix, ease, go, between, fade, text, code, typed, tiles, spots, long, lands, quotes, label, name, slab, frame, arrow, light, block, tick, dial, ring, calm, beat, stones, keys, slide, fly, plain, inCode, stroke, CH, DIM, GOLD, RED, CREAM } from './kit.js';

/* ---------- level 2: Nested data and JSON ---------- */
export const nested = (T) => {
  const at = beat(T), PY = ['{"customer": "Ada",', ' "paid": True,', ' "note": None}'], JS = '{"customer": "Ada", "paid": true, "note": null}', things = [['tea', 4, 222], ['cup', 9, 652]], JX = 676, JW = JS.length * 25 * CH + 30, jx = JX - JW / 2 + 15, CX = 520, CS = 33;
  const towns = [['shop', 300, 152], ['bank', 982, 152], ['app', 300, 426], ['weather', 982, 426]], posts = [['{"pay": 22}', 0, 1], ['{"rain": false}', 3, 2], ['{"paid": true}', 1, 0], ['{"price": 4}', 0, 2]], way = (a, b) => { const [, x, y] = towns[a], [, x2, y2] = towns[b]; return y === y2 ? [[x + Math.sign(x2 - x) * 120, y], [x2 - Math.sign(x2 - x) * 120, y]] : [[x, y + 66], [x, y2 - 66]]; };
  return {
    art: (t) => {
      const { S, P, G, H, act } = at(t), done = S(2, 'price', 1);
      fade(act(null, 3), () => {
        name(176, 90, 'order', { k: P(0, 'order'), down: 15 });
        frame(176, 124, 930, 378, { k: P(0, 'order', 0.12), hot: H(S(1, 'dictionary'), S(1, 'list') + 0.1) + 0.6 * H(S(1, 'nested'), T.E(1) + 0.3) });
        slab(278, 168, '"customer"', { kind: 'brass', size: 25, k: P(0, 'customer') }); slab(440, 168, '"Ada"', { size: 27, k: P(0, 'customer', 0.14), nr: 1 });
        const list = H(S(1, 'list'), S(1, 'this')) + H(S(2, 'items'), S(2, 'index')) + 0.6 * H(S(1, 'nested', 0) + 0.12, T.E(1) + 0.3);
        slab(255, 226, '"items"', { kind: 'brass', size: 25, k: P(0, 'list'), hot: H(S(2, 'items'), S(2, 'index')) }); frame(200, 256, 882, 228, { k: P(0, 'list', 0.12), hot: list });
        things.forEach(([n, p, x], i) => {
          const d = 0.18 * i, hot = H(S(1, 'dictionaries') + d, S(1, 'dictionaries') + 0.9 + d) + 0.6 * H(S(1, 'nested') + 0.24, T.E(1) + 0.3) + (i ? H(S(2, 'index'), done) : 0);
          frame(x, 292, 408, 168, { k: P(1, 'dictionaries', d), hot }); slab(x + 76, 338, '"name"', { kind: 'brass', size: 23, k: P(1, 'dictionaries', d + 0.16) }); slab(x + 82, 412, '"price"', { kind: 'brass', size: 23, k: P(1, 'dictionaries', d + 0.26), hot: i ? H(done, 1e4) : 0 });
          slab(x + 216, 338, `"${n}"`, { size: 27, k: P(0, 'things', 0.18 * i), nr: 2 + i }); slab(x + 200, 412, String(p), { size: i ? 27 + 9 * go(t, done, 0.4) : 27, k: P(1, 'dictionaries', d + 0.34), nr: 4 + i, hot: i ? go(t, done, 0.3) : 0, lift: i ? 0.5 * go(t, done, 0.4) : 0 });
          text(x + 384, 326, String(i), { size: 27, w: 700, f: GOLD, o: G(2, 'index', 0.08 * i) });
        });
        label(930, 88, 'Dictionary', P(1, 'dictionary'), { size: 38, to: [930, 125], o: 1 - G(1, 'this', -0.1) }); label(1000, 190, 'List', P(1, 'list'), { size: 40, to: [1000, 257], o: 1 - G(1, 'that\'s', -0.2) }); label(760, 188, 'Nested data', P(1, 'nested'), { size: 47, to: [760, 257], o: 1 - go(t, T.L(2) - 0.3, 0.3) });
        // the path to one price
        for (const [s, w, n, from] of [['order', 'path', 0, 0], ['["items"]', 'items', 0, 5], ['[1]', 'index', 0, 14], ['["price"]', 'price', 1, 17]]) { const a = S(2, w, n); light(inCode(CX, from, CS), 166, s.length * CS * CH, 46, from ? between(t, a, from === 17 ? 1e4 : a + 1, 0.2) : 0); typed(inCode(CX, from, CS), 200, s, t, a, 0.32, { size: CS }); }
      });
      fade(act(3, 6), () => {
        const new1 = T.L(4) - 0.4, there = P(3, 'text') * (1 - go(t, new1, 0.3)) + P(4, 'into'), old = 1 - G(3, 'needs', -0.1);
        frame(176, 92, 366, 206, { title: 'Python', mono: false, hot: H(S(3, 'python'), S(3, 'needs')) }); block(196, 168, PY, t, { at: -9, size: 27, gap: 1.6 });
        frame(740, 92, 366, 206, { title: 'another program', mono: false, k: P(3, 'another'), hot: H(S(5, 'back'), 1e4) * 0.8 }); text(923, 232, '?', { size: 92, w: 700, f: DIM, o: P(3, 'another', 0.1) * (1 - G(5, 'turns')) }); block(760, 168, PY, t, { at: S(5, 'back'), size: 27, gap: 1.6, pace: 0.012 });
        arrow([552, 195], [730, 195], G(3, 'can\'t', -0.1), { f: '#cdb98d', dash: true, o: old }); tick(636, 195, false, G(3, 'read', 0, 0.4), { size: 34, o: old });
        name(172, 446, 'text', { down: 0, size: 26, k: P(4, 'string') }); slab(JX, 446, JS, { size: 25, w: JW, h: 56, k: there, hot: 0.7 * H(S(3, 'text'), S(3, 'and')) + 0.8 * H(S(5, 'string') - 0.1, S(5, 'back') + 0.2) }); quotes(JX - JW / 2, JX + JW / 2, 446, 44, clamp(there * 2 - 1));
        for (const w of ['true', 'null']) { const n = JS.indexOf(w); stroke(inCode(jx, n, 25), inCode(jx, n + 4, 25), 467, G(4, 'json'), { f: '#b5480f', w: 4.5 }); }
        label(JX, 360, 'JSON', P(3, 'json'), { size: 50, to: [JX, 420], o: 1 - go(t, new1, 0.3) });
        arrow([336, 308], [336, 412], G(4, 'turns')); typed(360, 369, 'json.dumps(order)', t, S(4, 'dumps'), 0.5, { size: 29 }); arrow([1012, 412], [1012, 308], G(5, 'turns')); typed(708, 369, 'json.loads(text)', t, S(5, 'loads'), 0.4, { size: 29 });
      });
      fade(act(6), () => {
        [[0, 1], [0, 2], [3, 2]].forEach(([a, b], i) => arrow(...way(a, b), go(t, T.L(6) - 0.3 + 0.1 * i, 0.5), { f: '#cdb98d', head: false, w: 3, dash: true }));
        towns.forEach(([n, x, y], i) => { frame(x - 106, y - 52, 212, 104, { k: go(t, T.L(6) - 0.4 + 0.08 * i, 0.4), deep: 0.55 }); text(x, y + 13, n, { size: 37, w: 700, o: go(t, T.L(6) - 0.3 + 0.08 * i, 0.4) }); });
        posts.forEach(([q, a, b], i) => { const u = (t - T.L(6) - 0.15 - 0.72 * i) / 1.7; if (u <= 0 || u >= 1) return; const v = ease(u), [[x, y], [x2, y2]] = way(a, b), flat = y === y2 ? 66 : 0; slab(mix(x + Math.sign(x2 - x) * flat, x2 - Math.sign(x2 - x) * flat, v), mix(y, y2, v), q, { size: 25, k: Math.min(1, u * 9, (1 - u) * 9), lift: 0.5, nr: i }); });
        label(641, 289, 'JSON', P(6, 'every'), { size: 70 });
      });
    },
    cam: calm(T, [[T.L(2) - 0.4, 640, 330, 1.13], [T.L(3) - 0.5, 640, 312, 1.12], [T.L(6) - 0.5, 636, 316, 1.1]]), licks: [1.1, T.E(1) + 0.3, T.E(3) + 0.3, T.E(6) + 0.8], poster: T.E(1) + 0.15,
    sounds: [...stones([T.S(0, 'order'), T.S(0, 'customer'), T.S(0, 'list'), T.S(0, 'things'), T.S(0, 'things') + 0.18]), ...stones([T.S(1, 'dictionaries'), T.S(1, 'dictionaries') + 0.18, T.S(1, 'dictionaries') + 0.4], 0.45), keys(T.S(2, 'path'), 5), keys(T.S(2, 'items'), 9), keys(T.S(2, 'index'), 6), keys(T.S(2, 'price', 1), 9), ...stones([T.S(2, 'price', 1) + 0.25, T.S(3, 'another')]), ...stones([T.S(3, 'text')], 0.65), keys(T.S(4, 'dumps'), 17), slide(T.S(4, 'turns')), ...stones([T.S(4, 'into')], 0.65), keys(T.S(5, 'loads'), 16), slide(T.S(5, 'turns')), keys(T.S(5, 'back'), 14), ...stones([T.L(6) - 0.5, T.L(6) - 0.42, T.L(6) - 0.34], 0.35), slide(T.L(6) + 0.2, 0.9), slide(T.L(6) + 0.9, 0.9), slide(T.L(6) + 1.6, 0.9)],
  };
};

/* ---------- level 3: Sorting and lambda ---------- */
export const sortkey = (T) => {
  const at = beat(T), WORDS = ['banana', 'fig', 'apricot', 'kiwi', 'apple'], s = 44, Y = (i) => 170 + i * 71, XL = 196, XR = 778, KX = 622, ABC = [...WORDS].sort(), LEN = [...WORDS].sort((a, b) => a.length - b.length), CX = 420, CS = 36;
  const calls = (i) => T.S(2, 'once') + 0.3 * i, D = 38, DX = 330, PAIRS = [['tea', 4], ['cup', 9], ['jam', 3], ['pot', 12]], X = (i) => 302 + i * 226, was = [0, 1, 2, 3], cheap = [1, 2, 0, 3], names = [3, 0, 1, 2], LINE = 'sorted(things, key=lambda pair: pair[1])', LX = 641 - LINE.length * 33 * CH / 2;
  return {
    art: (t) => {
      const { S, P, G, H, act } = at(t);
      fade(act(null, 4), () => {
        name(XL - 4, 96, 'words', { k: P(0, 'words'), down: 20 });
        const first = S(0, 'puts'), second = S(3, 'compares') + 0.05, away = 1 - G(1, 'if', 0, 0.4), all = [];
        WORDS.forEach((w, i) => {
          const near = H(calls(i) - 0.05, calls(i) + 0.42) + (w === 'fig' ? H(S(1, 'shortest'), S(1, 'then') + 0.1) : 0); all.push(...spots(w, XL, Y(i), s).map((q, j) => ({ ...lands(q, t, S(0, 'five') + 0.13 * i + 0.02 * j), hot: 0.8 * near + (j ? 0 : 0.8 * H(S(0, 'order') - 0.1, S(0, 'alphabet') + 0.9)) })));
          for (const [list, from, o] of [[ABC, first, away], [LEN, second, 1]]) if (t > from && o > 0) { const k = list.indexOf(w); all.push(...spots(w, 0, 0, s).map((q, j) => { const f = fly(t, from + 0.13 * k + 0.008 * j, 0.62, [XL + q.x, Y(i)], [XR + q.x, Y(k)], 26); return { ...q, ...f, nr: q.nr, o: o * clamp(f.u * 5), hot: j ? 0 : 0.8 * (list === ABC ? H(S(0, 'order') + 0.1 * k, S(0, 'alphabet') + 0.9) : 0) }; })); }
          text(XR - 30, Y(i) + 9, String(i), { size: 25, w: 700, f: DIM, o: Math.max(go(t, first + 0.5, 0.3) * away, go(t, second + 0.5, 0.3)) });
        });
        tiles(all);
        // the key: a function, called once for each item
        frame(KX - 48, 128, 96, 370, { k: P(2, 'calls', -0.1), hot: 0.8 * H(S(2, 'compares'), T.E(2) + 0.4) }); WORDS.forEach((w, i) => { const k = go(t, calls(i) + 0.12, 0.3); arrow([XL + long(w.length, s) + 12, Y(i)], [KX - 34, Y(i)], go(t, calls(i), 0.26), { w: 3.5, f: '#cdb98d' }); slab(KX, Y(i), String(w.length), { kind: 'brass', size: 34, w: 58, h: 52, k, nr: i, hot: 0.9 * H(S(2, 'compares') + 0.05 * i, T.E(2) + 0.4) + 0.8 * H(S(3, 'lengths') - 0.1, T.E(3) + 0.6) }); });
        const key = S(1, 'key'), len = S(3, 'len') - 0.1; if (t < key) typed(CX, 107, 'sorted(words)', t, S(0, 'sorted'), 0.42, { size: CS }); else { code(CX, 107, 'sorted(words', { size: CS }); typed(inCode(CX, 12, CS), 107, ', key=', t, key, 0.25, { size: CS }); if (t < len) text(inCode(CX, 18.6, CS), 107, '…', { size: CS, f: GOLD, o: go(t, key + 0.25, 0.2) }); else typed(inCode(CX, 18, CS), 107, 'len', t, len, 0.16, { size: CS }); code(inCode(CX, t < len ? 19.4 : 18 + 3 * clamp((t - len) / 0.16), CS), 107, ')', { size: CS, o: go(t, key + 0.25, 0.1) }); }
        label(inCode(CX, 15.6, CS), 206, 'Key', P(1, 'key', 0.1), { size: 44, to: [inCode(CX, 15.6, CS), 118], o: 1 - G(2, 'calls', -0.25) }); label(956, 206, 'Function', P(2, 'function'), { size: 44, to: [inCode(CX, 18.6, CS), 118], o: 1 - G(2, 'compares', -0.1) });
      });
      fade(act(4, 5), () => {
        const from = S(4, 'lambda') - 0.2, u = ease((t - from) / 0.6), Y1 = 150, Y2 = 210, Y3 = 356, big = 46, bx = 640 - 20 * big * CH / 2;
        block(DX, Y1, ['def price(pair):', '    return pair[1]'], t, { at: T.L(4) - 0.35, size: D, gap: 60 / D, pace: 0.016 }); light(inCode(DX, 4, D) - 5, Y1 - 40, 5 * D * CH + 10, 54, H(S(4, 'without') - 0.1, T.E(4) + 0.5), '255,120,80'); stroke(inCode(DX, 4, D) - 6, inCode(DX, 9, D) + 6, Y1 - 12, G(4, 'without', 0.1, 0.35), { f: RED, w: 6 });
        light(bx - 18, Y3 - 52, 20 * big * CH + 36, 74, H(S(4, 'one') - 0.15, T.E(4) + 0.9)); typed(bx, Y3, 'lambda ', t, from, 0.24, { size: big });
        if (t > from) { const move = (src, x, y, x2, d) => { const v = ease((t - from - d) / 0.6), z = mix(D, big, v); if (v > 0) code(mix(x, x2, v), mix(y, Y3, v) - 30 * Math.sin(Math.PI * v), src, { size: z }); }; move('pair', inCode(DX, 10, D), Y1, inCode(bx, 7, big), 0.1); if (u > 0.9) code(inCode(bx, 11, big), Y3, ':', { size: big }); move('pair[1]', inCode(DX, 11, D), Y2, inCode(bx, 13, big), 0.24); }
        label(330, 446, 'Lambda', P(4, 'lambda', 0.35), { size: 46, to: [inCode(bx, 3, big), Y3 + 16] }); label(940, 137, 'Function', P(4, 'function'), { size: 40, to: [inCode(DX, 16, D) + 10, Y1 - 13], from: [850, 137], o: 1 - G(4, 'one', 0.1) });
      });
      fade(act(5), () => {
        const swap = S(6, 'key') - 0.1, a = S(5, 'cheapest') - 0.15, b = S(6, 'decides'), over = clamp((t - swap) / 0.3); light(inCode(LX, 19, 33) - 5, 83, 20 * 33 * CH + 10, 48, H(S(5, 'lambda'), S(5, 'so') - 0.1) + H(S(6, 'key') - 0.2, 1e4));
        if (over < 0.5) typed(LX, 117, LINE, t, T.L(5) - 0.4, 0.55, { size: 33 }); else code(LX, 117, LINE.replace('[1]', '[0]'), { size: 33 }); light(inCode(LX, 36.9, 33) - 2, 86, 26, 42, H(swap, swap + 0.9), '255,230,140');
        const order = PAIRS.map((_, i) => { const one = fly(t, a + 0.06 * i, 0.7, [X(was[i]), 0], [X(cheap[i]), 0], 0).u, two = fly(t, b + 0.06 * i, 0.7, [X(cheap[i]), 0], [X(names[i]), 0], 0).u; return { x: mix(mix(X(was[i]), X(cheap[i]), one), X(names[i]), two), up: Math.sin(Math.PI * one) * (was[i] !== cheap[i]) + Math.sin(Math.PI * two) * (cheap[i] !== names[i]) }; });
        PAIRS.map((p, i) => [p, i]).sort((p, q) => order[p[1]].up - order[q[1]].up).forEach(([[n, p], i]) => {
          const { x, up } = order[i], k = go(t, T.L(5) - 0.25 + 0.09 * i, 0.35), take = i === 0 ? H(S(5, 'pair') - 0.1, S(5, 'so') - 0.1) : 0, y = 318 - (i % 2 ? -1 : 1) * 52 * up - 14 * take, price = Math.max(take * (t > S(5, 'price') - 0.1 ? 1 : 0), H(S(5, 'so') + 0.05, swap)), word = H(swap, 1e4); frame(x - 96, y - 52, 196, 104, { k, deep: 0.5, hot: 0.7 * take });
          slab(x - 28, y, `"${n}"`, { size: 29, k, nr: i, lift: 0.3 * up, hot: 0.9 * word }); slab(x + 63, y, String(p), { kind: 'brass', size: 31, w: 56, k, lift: 0.3 * up, hot: 0.9 * price });
        });
        [0, 1, 2, 3].forEach((i) => text(X(i), 420, String(i), { size: 28, w: 700, f: DIM, o: go(t, T.L(5) + 0.1, 0.4) })); if (t > S(5, 'gives')) { const f = fly(t, S(5, 'gives'), 0.7, [X(0) + 63, 304], [inCode(LX, 34.5, 33), 176], 0); if (t < S(5, 'so') + 0.1) slab(f.x, f.y, '4', { kind: 'brass', size: 31, w: 56, lift: 0.5, hot: 0.8, o: 1 - go(t, S(5, 'so') - 0.2, 0.25) }); }
        label(inCode(LX, 17.5, 33), 196, 'Key', P(6, 'key'), { size: 40, to: [inCode(LX, 17.5, 33), 128] });
      });
    },
    cam: calm(T, [[T.L(1) - 0.3, 640, 322, 1.12], [T.L(4) - 0.5, 640, 312, 1.12], [T.L(5) - 0.5, 636, 312, 1.12]]), licks: [1.1, T.E(1) + 0.2, T.E(3) + 0.3, T.E(6) + 0.8], poster: T.E(3) + 0.45,
    sounds: [...stones([0, 1, 2, 3, 4].map((i) => T.S(0, 'five') + 0.13 * i)), keys(T.S(0, 'sorted'), 13), slide(T.S(0, 'puts'), 1), keys(T.S(1, 'key'), 8), ...stones([0, 1, 2, 3, 4].map((i) => calls(i) + 0.05), 0.55), keys(T.S(3, 'len') - 0.1, 5), slide(T.S(3, 'compares'), 1), keys(T.L(4) - 0.35, 30), slide(T.S(4, 'lambda') - 0.2, 0.7), keys(T.L(5) - 0.4, 20), ...stones([T.L(5) - 0.2, T.L(5) - 0.05], 0.4), slide(T.S(5, 'cheapest') - 0.15, 0.8), ...stones([T.S(5, 'cheapest') + 0.35], 0.5), keys(T.S(6, 'key') - 0.1, 4), slide(T.S(6, 'decides'), 0.8), ...stones([T.S(6, 'decides') + 0.5], 0.5)],
  };
};

/* ---------- level 4: Dates and times ---------- */
export const calendar = (T) => {
  const at = beat(T), DAYS = [[24, 'Feb'], [25, 'Feb'], [26, 'Feb'], [27, 'Feb'], [28, 'Feb'], [29, 'Feb'], [1, 'Mar'], [2, 'Mar'], [3, 'Mar']], X = (i) => 641 + (i - 4) * 104, Y = 224, mid = (s, size) => 641 - s.length * size * CH / 2, A = 'date(2028, 3, 3) - date(2028, 2, 24)', B = 'date(2028, 2, 24) + timedelta(days=5)', W1 = 'day.strftime("%d %b %Y")', W2 = 'datetime.strptime(text, "%d %b %Y")', TXT = '24 Feb 2028', s = 37, TX = 664, row = spots(TXT, TX, 282, s), parts = [['%d', 0, 2], ['%b', 3, 6], ['%Y', 7, 11]];
  const day = (i) => T.S(0, 'python') + 0.1 * (i - 1), hop = (i) => T.S(2, 'add') + 0.1 + 0.26 * i, L = 372, R = 910, DY = 236;
  return {
    art: (t) => {
      const { S, P, G, H, act } = at(t);
      fade(act(null, 3), () => {
        const add = S(2, 'date'), fresh = go(t, S(2, 'new') - 0.1, 0.4), leap = H(S(2, 'leap') - 0.1, T.E(2) + 0.4), two = go(t, T.L(2) - 0.42, 0.35);
        DAYS.forEach(([d, m], i) => { const end = i === 0 || i === 8, k = end ? P(0, 'two', i ? 0.18 : 0) : go(t, day(i), 0.3), sub = H(S(1, 'subtract'), S(1, 'and')) * end, from = i === 0 ? H(add - 0.7, S(2, 'and')) : 0; slab(X(i), Y - (i === 5 ? 9 * fresh : 0), String(d), { w: 88, h: 100, size: 42, small: m, nr: i, k, o: end ? 1 : 1 - 0.0 * two, hot: Math.max(0.85 * sub, 0.85 * from, end ? 0.8 * H(S(0, 'dates') - 0.1, T.E(0) - 1.6) : 0, i === 5 ? Math.max(0.9 * fresh, leap) : 0), lift: i === 5 ? 0.35 * fresh : 0 }); });
        text(X(0), Y + 84, '2028', { size: 26, w: 700, f: DIM, o: P(0, 'two', 0.1) }); text(X(8), Y + 84, '2028', { size: 26, w: 700, f: DIM, o: P(0, 'two', 0.25) });
        label(330, 374, 'Date', P(0, 'dates'), { size: 44, to: [X(0) + 30, Y + 51], o: 1 - go(t, S(0, 'python') - 0.3, 0.3) }); text(641, Y + 16, '?', { size: 86, w: 700, f: GOLD, o: G(0, 'days') * (1 - go(t, day(1) - 0.2, 0.25)) });
        const one = 1 - go(t, T.L(2) - 0.42, 0.3); typed(mid(A, 34), 420, A, t, S(1, 'subtract') - 0.15, 0.9, { size: 34, o: one }); arrow([X(8), Y - 60], [X(0), Y - 60], G(1, 'one', 0, 0.8), { bend: 26, o: one }); label(641, 116, 'timedelta(days=8)', P(1, 'timedelta'), { size: 33, mono: true, o: one });
        typed(mid(B, 34), 420, B, t, T.L(2) - 0.15, 0.9, { size: 34 }); for (let i = 0; i < 5; i++) arrow([X(i) + 8, Y - 58], [X(i + 1) - 8, Y - 58], go(t, hop(i), 0.24), { bend: -17, w: 4 }); label(X(2) + 52, 112, 'timedelta(days=5)', P(2, 'timedelta', 0.15), { size: 29, mono: true, o: 1 - G(2, 'leap', -0.2) }); text(X(5), Y + 86, '2028 is a leap year', { size: 28, w: 700, f: GOLD, o: leap });
      });
      fade(act(3, 4), () => {
        const go1 = S(3, 'date', 0), at2 = S(3, 'strptime'); slab(338, 282, 'date(2028, 2, 24)', { size: 28, kind: 'brass', k: go(t, T.L(3) - 0.35, 0.4), hot: 0.9 * H(S(3, 'date', 1) - 0.1, T.E(3) + 0.4) });
        typed(mid(W1, 34), 116, W1, t, S(3, 'strftime'), 0.8, { size: 34 }); arrow([338, 240], [886, 236], go(t, go1, 0.55), { bend: -36 }); quotes(TX, TX + long(11, s), 282, s, go(t, S(3, 'text', 0) + 0.2, 0.3));
        tiles(row.map((q, i) => ({ ...lands(q, t, S(3, 'into') + 0.05 * i), hot: 0.7 * H(S(3, 'reads') - 0.15 + 0.03 * i, S(3, 'date', 1) + 0.1) }))); parts.forEach(([p, a, b], i) => { const o = go(t, S(3, 'text', 0) + 0.15 * i, 0.3); plain((row[a].x + row[b - 1].x) / 2, 350, p, { size: 29, f: GOLD, o, a: 'center' }); });
        typed(mid(W2, 34), 470, W2, t, at2, 1.1, { size: 34 }); arrow([886, 368], [338, 326], go(t, S(3, 'reads') - 0.05, 0.55), { bend: -36 });
      });
      fade(act(4), () => {
        const turn = ease((t - S(4, 'delhi') - 0.05) / 1.05), min = mix(720, 1050, turn), near = H(S(4, 'same') - 0.1, T.E(4) + 0.5), utc = S(5, 'utc'), show = S(5, 'show') - 0.2, k1 = P(4, 'noon', -0.3), k2 = P(4, 'delhi', -0.1), z1 = P(5, 'zone'), z2 = P(5, 'zone', 0.14);
        for (const [x, c, k, now, zone, z] of [[L, 'London', k1, 720, '+00:00', z1], [R, 'Delhi', k2, min, '+05:30', z2]]) {
          ring(x, DY, 113, 0.9 * near + 0.8 * H(show + 0.3, 1e4)); dial(x, DY, 104, (now / 60) % 12, now % 60, { k }); text(x, 410, c, { size: 37, w: 700, o: clamp(k) }); text(x, 452, `${String(Math.floor(now / 60)).padStart(2, '0')}:${String(Math.floor(now % 60)).padStart(2, '0')}`, { size: 39, w: 700, f: GOLD, o: x === L ? clamp(k) : go(t, S(4, 'half') + 0.25, 0.3) }); slab(x + (x === L ? 192 : -192), DY + 58, zone, { size: 28, k: z, nr: 2 });
        }
        arrow([L + 140, DY - 24], [R - 140, DY - 24], G(4, 'same', -0.05), { head: false, dash: true, f: GOLD, o: near }); text(641, DY - 50, 'the same moment', { size: 33, w: 700, f: CREAM, o: near });
        label(641, 112, 'Time zone', P(5, 'zone', 0.1), { size: 47 }); slab(641, 440, '12:00 UTC', { kind: 'brass', size: 40, k: P(5, 'save', 0.25), hot: 0.8 * H(utc, S(5, 'convert')) }); arrow([560, 402], [L + 88, DY + 94], go(t, S(5, 'convert'), 0.5)); arrow([722, 402], [R - 88, DY + 94], go(t, S(5, 'convert') + 0.12, 0.5));
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(2) + 0.1,
    sounds: [...stones([T.S(0, 'two'), T.S(0, 'two') + 0.18]), ...stones([1, 2, 3, 4, 5, 6, 7].map(day), 0.4), keys(T.S(1, 'subtract') - 0.15, 36), slide(T.S(1, 'one'), 0.7), ...stones([T.S(1, 'timedelta')], 0.6), keys(T.L(2) - 0.15, 37), ...stones([0, 1, 2, 3, 4].map((i) => hop(i) - 0.05), 0.35), ...stones([T.S(2, 'new')], 0.6), keys(T.S(3, 'strftime'), 24), slide(T.S(3, 'date', 0), 0.6), ...stones([0, 2, 4, 6, 8].map((i) => T.S(3, 'into') + 0.05 * i), 0.35), keys(T.S(3, 'strptime'), 35), slide(T.S(3, 'reads'), 0.6), ...stones([T.S(4, 'noon') - 0.3, T.S(4, 'delhi') - 0.1], 0.6), slide(T.S(4, 'delhi'), 1), ...stones([T.S(5, 'zone'), T.S(5, 'zone') + 0.14, T.S(5, 'save') + 0.25], 0.55), slide(T.S(5, 'convert'), 0.6)],
  };
};

/* ---------- level 5: Regular expressions ---------- */
export const patterns = (T) => {
  const at = beat(T), L1 = 'Call Ada on 555-0142 or, after six,', L2 = 'Ben on 555-0178. Room 12, 3rd floor.', L3 = 'New number since May: 555-0163.', L4 = 'The old one doesn’t work any more.', S0 = 34, w = S0 * CH, TX = 641 - 36 * w / 2, Y1 = 134, Y2 = 184, A = L1.indexOf('555'), B = L2.indexOf('555'), C = L3.indexOf('555'), NUM = '555-0142', M = 62, PX = 641 - long(8, M) / 2, row = spots(NUM, PX, 290, M), P1 = ['\\d', '{3}', '-', '\\d', '{4}'], CS = 58, CX = 641 - 11 * CS * CH / 2, F1 = 're.findall(r"\\d{3}-\\d{4}", text)', F2 = 're.findall(r"(\\d{3})-(\\d{4})", text)', FX = 641 - F2.length * S0 * CH / 2, any = (t, i) => '0123456789'[(Math.floor(t * 12) * 7 + i * 3) % 10];
  const down = T.S(1, 'look') - 0.15, blank = T.S(1, 'pattern') - 0.05, scan = [T.S(4, 'goes') - 0.05, T.S(4, 'fits') - 0.1], half = (scan[0] + scan[1]) / 2, hit1 = mix(scan[0], half, A / 27), hit2 = mix(half, scan[1], B / 28), newer = T.L(6) - 0.4, hit3 = T.S(6, 'looks') - 0.15;
  const pair = (y, a, b, t, from, cut, hot = 0) => { const k = go(t, from, 0.35), apart = ease((t - cut) / 0.4), size = 33, one = 3 * size * CH + 26, two = 4 * size * CH + 26, x = 641; if (k <= 0) return; if (apart <= 0.01) { slab(x, y, `"${a}-${b}"`, { size, k, hot }); return; } text(x - 176, y + 13, '(', { size: 42, w: 400, o: apart }); text(x + 176, y + 13, ')', { size: 42, w: 400, o: apart }); slab(x - mix(28, 94, apart), y, `"${a}"`, { size, w: one + 36, hot }); slab(x + mix(28, 84, apart), y, `"${b}"`, { size, w: two + 36, nr: 3, hot }); text(x - 7, y + 14, ',', { size: 38, w: 700, o: apart }); };
  return {
    art: (t) => {
      const { S, P, G, H, act } = at(t), old = 1 - go(t, newer, 0.35), fresh = go(t, newer + 0.3, 0.4);
      const mark1 = (n, y, o) => light(TX + n * w - 5, y - 34, 8 * w + 10, 46, o, '255,190,60');
      frame(TX - 28, 80, 36 * w + 56, 132, { k: go(t, T.L(0) - 0.35, 0.4), deep: 0.45 }); const seek = 0.75 * H(S(0, 'two') - 0.05, S(0, 'how') + 0.5);
      fade(old, () => { mark1(A, Y1, Math.max(seek, H(down - 0.2, S(2, 'backslash') - 0.4), go(t, hit1, 0.2))); mark1(B, Y2, Math.max(seek, go(t, hit2, 0.2))); plain(TX, Y1, L1, { size: S0, upto: (t - T.L(0) + 0.2) * 46 }); plain(TX, Y2, L2, { size: S0, upto: (t - T.L(0) - 0.55) * 46 }); });
      fade(fresh, () => { mark1(C, Y1, go(t, hit3, 0.25)); plain(TX, Y1, L3, { size: S0 }); plain(TX, Y2, L4, { size: S0 }); });
      // the place that findall() looks at
      const look = t < half ? [TX + mix(0, 27, clamp((t - scan[0]) / (half - scan[0]))) * w, Y1] : [TX + mix(0, 28, clamp((t - half) / (scan[1] - half))) * w, Y2]; frame(look[0] - 5, look[1] - 38, 8 * w + 10, 52, { o: H(scan[0] - 0.1, scan[1] + 0.25), deep: 0, f: '#ffe39a' });
      fade(act(1, 4), () => {
        const shape = go(t, blank, 0.4), three = S(2, 'three', 0), four = S(3, 'four'); row.forEach((q, i) => { const dash = q.c === '-', on = dash ? S(3, 'hyphen') : i === 0 ? S(2, 'backslash') : i < 3 ? S(2, 'three', 1) - 0.12 + 0.18 * i : four - 0.15 + 0.16 * (i - 4); if (!dash) frame(q.x - M / 2 + 2, q.y - 37, M - 4, 74, { k: shape, dash: true, deep: 0.5 }); const f = fly(t, down + 0.05 * i, 0.6, [TX + (A + i + 0.5) * w, Y1 - 12], [q.x, q.y], 0), hot = 0.8 * H(on, on + (i === 0 ? 1 : 0.6)); if (f.u > 0) tiles([{ ...q, ...f, s: mix(24, M, f.u), o: dash ? 1 : 1 - shape }]); if (!dash && t > on) tiles([{ ...q, c: any(t, i), o: go(t, on, 0.2), hot }]); else if (dash && t > on) tiles([{ ...q, hot }]); });
        label(322, 420, 'Pattern', P(1, 'pattern'), { size: 46, to: [PX + 60, 330], o: 1 - go(t, T.L(2) - 0.35, 0.3) }); label(760, 420, 'Regular expression', P(1, 'regular'), { size: 46, to: [PX + long(8, M) - 60, 330], o: 1 - go(t, T.L(2) - 0.35, 0.3) });
        for (const [k, from, on, off] of [[0, 0, S(2, 'backslash'), S(2, 'three', 0) - 0.1], [1, 2, three, T.E(2) + 0.2], [2, 5, S(3, 'hyphen'), S(3, 'and')], [3, 6, four, 1e4], [4, 8, four + 0.25, 1e4]]) { light(CX + from * CS * CH - 3, 402, P1[k].length * CS * CH + 6, 76, H(on, off)); typed(CX + from * CS * CH, 460, P1[k], t, on, 0.22, { size: CS }); }
        const note = (s, x, a, b) => text(x, 372, s, { size: 29, w: 700, f: GOLD, o: H(a, b) }); note('any digit', CX + CS * CH, S(2, 'any'), S(2, 'three', 0) - 0.1); note('three of them', CX + 3.5 * CS * CH, S(2, 'three', 1) - 0.2, T.E(2) + 0.4);
      });
      fade(act(4), () => {
        const grp = S(5, 'round') - 0.05, split = S(5, 'each') - 0.1, x1 = 641 - F1.length * S0 * CH / 2; if (t < grp) typed(x1, 290, F1, t, S(4, 'findall') - 0.2, 0.75, { size: S0 }); else { const b = H(grp, S(5, 'groups') + 0.6); for (const n of [13, 19, 21, 27]) light(inCode(FX, n, S0) - 1, 256, S0 * CH + 2, 48, b, '255,210,90'); code(FX, 290, F2, { size: S0 }); }
        label(262, 408, 'Group', P(5, 'groups'), { size: 44, to: [inCode(FX, 13.5, S0), 303], from: [318, 390], o: 1 - go(t, T.L(6) - 0.4, 0.3) });
        fade(old, () => { pair(372, '555', '0142', t, hit1 + 0.15, split, 0.7 * H(split + 0.3, S(5, 'own') + 0.5)); pair(442, '555', '0178', t, hit2 + 0.15, split + 0.12, 0.7 * H(split + 0.42, S(5, 'own') + 0.6)); }); if (t > hit3) pair(400, '555', '0163', t, hit3 + 0.2, 0, 0.7);
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(1) + 0.3, T.E(3) + 0.2, T.E(5) + 0.3, T.E(6) + 0.8], poster: T.E(3) + 0.15,
    sounds: [keys(T.L(0) - 0.2, 60), slide(down, 0.8), ...stones([down + 0.4, down + 0.55, down + 0.7], 0.45), keys(T.S(2, 'backslash'), 4), ...stones([0, 1, 2].map((i) => T.S(2, 'three', 1) - 0.3 + 0.18 * i), 0.5), keys(T.S(2, 'three', 0), 6), keys(T.S(3, 'hyphen'), 3), keys(T.S(3, 'four'), 8), ...stones([0, 1, 2, 3].map((i) => T.S(3, 'four') - 0.35 + 0.16 * i), 0.5), keys(T.S(4, 'findall') - 0.2, 30), slide(scan[0], 2.2), ...stones([hit1, hit2], 0.6), keys(T.S(5, 'round'), 6), ...stones([T.S(5, 'each') + 0.05, T.S(5, 'each') + 0.17], 0.5), slide(newer, 0.6), ...stones([hit3], 0.6)],
  };
};
