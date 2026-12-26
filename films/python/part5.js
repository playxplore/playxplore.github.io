// Films 9 and 10 of "Python basics": Functions, Dictionaries
import { SCREEN, desk, CH, MINT, skin, clamp, mix, ease, go, pop, at, fade, between, text, rect, brace, width } from './kit.js';
import { program, lesson, dress, card, badge, fly, hop, all, n1, BAD, RED, INK, SUN, GOLD, PAPER, ROSE } from './lesson.js';

export const ownwords = (T) => {
  const dA = desk({ ...SCREEN, low: 1, size: 24, gap: 34, top: 8 }), d = desk({ ...SCREEN, low: 1, size: 32, gap: 46, top: 6 }), dC = desk({ ...SCREEN, low: 134, size: 38, gap: 60, top: 14 }), CW = d.size * CH, end = (c) => d.X + c * CW, CC = dC.size * CH, endC = (c) => dC.X + c * CC;
  const b0 = T.L(1) - 0.42, c0 = T.L(4) - 0.45, e0 = T.L(5) - 0.45, PAT = (a, b) => [[a, 2], ['black', 1], [b, 2], ['black', 1]], FOUR = ['band("red", 2)', 'band("black")', 'band("glod", 2)', 'band("black")'], INSIDE = ['    band(a, 2)', '    band("black")', '    band(b, 2)', '    band("black")'], CALLS = [['red', 'gold'], ['blue', 'white'], ['green', 'cream']];
  // twelve lines: four of them, three times, with the same mistake
  const copy = [0, T.S(0, 'three') - 0.08, T.S(0, 'times') + 0.06], fix = [T.S(0, 'repair') - 0.04, T.S(0, 'it') - 0.02, T.S(0, 'three', 1) + 0.18], p1 = T.S(0, 'times', 1) + 0.3;
  const long = program(dA, {
    rows: Array.from({ length: 12 }, (_, i) => { const g = Math.floor(i / 4), k = i % 4; return { s: FOUR[k], at: i, ...(g ? { put: copy[g] + 0.05 * k } : { type: [2.08 + 0.2 * k, 0.18] }), edits: k === 2 ? [[fix[g], 0.28, 'band("gold", 2)']] : [] }; }),
    runs: [{ press: p1, steps: Array.from({ length: 12 }, (_, i) => [p1 + 0.12 + 0.04 * i, i]), end: b0 }], button: [[T.S(0, 'have') - 0.2, 99]],
    rings: [2, 6, 10].flatMap((r, i) => [{ r, c: 5, n: 6, from: T.S(0, 'mistake') - 0.05 + 0.14 * i, to: fix[i] + 0.28, f: BAD, fill: '#ff6f5e55' }, { r, c: 5, n: 6, from: fix[i] + 0.28, to: p1, f: MINT }]),
  });
  // the function: its first line, its block, and then a call
  const move = T.S(1, 'into') - 0.1, name = T.S(2, 'names') - 0.32, p3 = T.S(3, 'you') - 0.05, jump = T.S(3, 'jumps') - 0.06, B = [0, 1, 2, 3].map((i) => jump + 0.33 * i), home = T.S(3, 'comes') - 0.05, call1 = T.E(2) + 0.2;
  const func = program(d, {
    rows: [{ s: 'def pattern():', at: 0, type: [move + 0.12, 0.42], edits: [[name, 0.3, 'def pattern(a, b):']] }, ...FOUR.map((s, i) => { const was = s.replace('glod', 'gold'); return { s: was, at: [i, [move, i + 1, 0.4]], put: b0, edits: [[move + 0.1, 0.26, `    ${was}`], ...(i % 2 ? [] : [[name + 0.3 + 0.16 * i, 0.3, INSIDE[i]]])], lit: [[T.S(1, 'block') - 0.05, T.S(1, 'with') + 0.05]] }; }), { s: 'pattern("red", "gold")', at: 5, type: [call1, 0.6] }],
    runs: [{ press: p3, steps: [[p3 + 0.14, 0], [T.S(3, 'function') - 0.12, 5], ...B.map((a, i) => [a, i + 1]), [home, 5]], end: T.E(3) + 0.4 }], button: [[call1 + 0.2, 99]],
    rings: [{ r: 0, c: 4, n: 7, from: T.S(1, 'name') - 0.05, to: T.L(2) }, { r: 0, c: 0, n: 3, from: T.S(2, 'def') - 0.05, to: T.S(2, 'names') - 0.1 }, { r: 0, c: 12, n: 4, from: T.S(2, 'brackets') - 0.1, to: T.E(2) + 0.3 }, { r: 1, c: 9, n: 1, from: T.S(2, 'parameters') + 0.05, to: T.E(2) + 0.3 }, { r: 3, c: 9, n: 1, from: T.S(2, 'parameters') + 0.15, to: T.E(2) + 0.3 }, { r: 0, c: 12, n: 1, from: T.S(3, 'arguments') + 0.3, to: jump }, { r: 0, c: 15, n: 1, from: T.S(3, 'arguments') + 0.6, to: jump }],
  });
  // what comes back
  const p4 = T.S(4, 'function') + 0.28, into = T.S(4, 'back') - 0.04, out4 = T.S(4, 'value') + 0.34, p5 = T.S(4, 'you', 1) - 0.18, none = T.S(4, 'none') + 0.05;
  const back = program(dC, {
    rows: [{ s: 'def double(n):', at: 0, type: [c0 + 0.12, 0.42] }, { s: '    return n * 2', at: 1, type: [c0 + 0.6, 0.5], edits: [[T.S(4, 'forget') - 0.05, 0.3, '    n * 2']] }, { s: 'print(double(4))', at: 2, type: [c0 + 1.18, 0.45] }],
    runs: [{ press: p4, steps: [[p4 + 0.12, 0], [p4 + 0.28, 2], [into, 1], [out4 - 0.3, 2]], end: T.S(4, 'if') }, { press: p5, steps: [[p5 + 0.1, 0], [p5 + 0.2, 2], [p5 + 0.32, 1], [none - 0.05, 2]], end: T.E(4) + 0.4 }],
    low: [134], button: [[c0 + 1.2, 99]], out: [{ s: '8', from: out4, to: p5 }, { s: 'None', from: none + 0.12, to: 99, mark: 'no' }],
  });
  // once defined, called three times
  const p6 = T.S(5, 'call') - 0.05, C = [0, 1, 2].map((i) => p6 + 0.2 + 0.42 * i), once = program(d, {
    rows: [{ s: 'def pattern(a, b):', at: 0, put: e0 + 0.05, lit: [[T.S(5, 'define') - 0.05, T.S(5, 'and')]] }, ...INSIDE.map((s, i) => ({ s, at: i + 1, put: e0 + 0.1 + 0.04 * i, lit: [[T.S(5, 'define') - 0.05, T.S(5, 'and')]] })), ...CALLS.map(([a, b], i) => ({ s: `pattern("${a}", "${b}")`, at: 5 + i, type: [T.S(5, 'once') + 0.12 + 0.2 * i, 0.18] }))],
    runs: [{ press: p6, steps: [[p6 + 0.1, 0], ...C.flatMap((a, i) => [[a, 5 + i], [a + 0.09, 1], [a + 0.17, 2], [a + 0.25, 3], [a + 0.33, 4]]), [C[2] + 0.43, 7]], end: T.E(5) + 0.6 }], button: [[e0 + 0.2, 99]],
    pills: [{ r: 0, c: 19.4, s: 'once', kind: 'gold', from: T.S(5, 'once') - 0.05, to: 99 }, ...C.map((a, i) => ({ r: 5 + i, c: 26.4, s: String(i + 1), kind: 'gold', from: a, to: 99 }))],
  });
  const groups = (t) => { const o = 1 - go(t, b0 - 0.1, 0.25); return t < copy[1] - 0.1 || o <= 0 ? '' : fade(o, [0, 1, 2].map((g) => { const a = g ? copy[g] : copy[1] - 0.05, x = dA.X + 16.6 * 24 * CH, y0 = dA.Y(4 * g) - 14, y1 = dA.Y(4 * g + 3) + 14; return brace(x, y0, y1, go(t, a, 0.3)) + badge(x + 62, (y0 + y1) / 2, String(g + 1), { k: pop(t, a + 0.08) }); }).join('')); };
  const whole = (t) => fade(1 - go(t, T.L(2) + 0.05, 0.3), brace(end(18.8), d.Y(0) - 18, d.Y(4) + 18, go(t, T.S(1, 'function') - 0.1, 0.4)));
  // the call is replaced by what comes back
  const cover = (t, a, z, s, c) => { const k = pop(t, a) * (1 - go(t, z, 0.25)); return k <= 0 ? '' : at(endC(10.5), dC.Y(2), `<rect x="${n1(-4.5 * CC - 6)}" y="-27" width="${n1(9 * CC + 12)}" height="54" rx="10" fill="${PAPER}" stroke="${c}" stroke-width="4"/>` + text(0, 13, s, { size: 36, mono: true, w: 700, f: c === BAD ? RED : INK }), k); };
  const args = (t) => fly(t, T.S(3, 'arguments') - 0.28, 0.6, [end(10.5), d.Y(5)], [end(12.5), d.Y(0)], '"red"', { paint: 'red', size: 28, hold: 0.05 }) + fly(t, T.S(3, 'arguments') + 0.02, 0.6, [end(18), d.Y(5)], [end(15.5), d.Y(0)], '"gold"', { paint: 'gold', size: 28, hold: 0.05 });
  return lesson(T, {
    level: 9, title: 'Functions', last: 5, light: 'evening', d, scenes: [[0, long], [b0, func], [c0, back], [e0, once]], poster: T.E(5) + 0.2,
    more: (t) => [groups(t) + whole(t) + fade(1 - go(t, home, 0.3), hop(end(22.7), d.Y(5), end(14.6), d.Y(1), go(t, jump - 0.04, 0.35))) + cover(t, out4 - 0.22, T.S(4, 'if') - 0.05, '8', INK) + cover(t, none - 0.04, e0 - 0.05, 'None', BAD), args(t) + fly(t, into + 0.05, out4 - 0.2 - into, [endC(16.8), dC.Y(1)], [endC(10.5), dC.Y(2)], '8', { size: 34, up: -10 })],
    tags: [['Function', 964, 392, T.S(1, 'function') - 0.05, T.L(2) + 0.05, [end(18.8) + 34, (d.Y(0) + d.Y(4)) / 2]], ['Parameters', 970, 392, T.S(2, 'parameters') - 0.05, T.E(2) + 0.35, [end(18.7), d.Y(0)]], ['Arguments', 966, 392, T.S(3, 'arguments') - 0.05, jump - 0.05, [end(22.8), d.Y(5)]], ['return', 952, 392, T.S(4, 'return') - 0.05, T.S(4, 'if') - 0.05, [endC(16.8), dC.Y(1)]]],
    vars: [{ name: 'a', x: 924, y: 480, from: T.S(3, 'arguments') + 0.22, to: T.E(3) + 0.4, values: [[T.S(3, 'arguments') + 0.36, '"red"', 'red']] }, { name: 'b', x: 924, y: 546, from: T.S(3, 'arguments') + 0.52, to: T.E(3) + 0.4, values: [[T.S(3, 'arguments') + 0.66, '"gold"', 'gold']] }, { name: 'n', x: 924, y: 500, from: into - 0.08, to: T.S(4, 'if'), values: [[into + 0.04, '4']] },
      { name: 'a', x: 924, y: 480, from: C[0], quiet: true, values: C.map((a, i) => [a + 0.06, `"${CALLS[i][0]}"`, CALLS[i][0]]) }, { name: 'b', x: 924, y: 546, from: C[0] + 0.05, quiet: true, values: C.map((a, i) => [a + 0.1, `"${CALLS[i][1]}"`, CALLS[i][1]]) }],
    skins: dress(1, [], [p1 + 0.14, 0.55, [...PAT('red', 'gold'), ...PAT('red', 'gold'), ...PAT('red', 'gold')]], [p3 + 0.12, 0.4, []], ...B.map((a, i) => [a + 0.08, 0.24, PAT('red', 'gold').slice(0, i + 1)]), [p6 + 0.06, 0.14, []], ...C.map((a, i) => [a + 0.1, 0.32, CALLS.slice(0, i + 1).flatMap(([x, y]) => PAT(x, y))])), face: skin(['gold', 'black'], true),
    cam: [[b0 - 0.1, 616, 346, 1.12], [T.L(3) - 0.6, 640, 360, 1], [c0 - 0.1, 616, 346, 1.12], [e0 - 0.1, 640, 360, 1]], look: [[T.S(0, 'mistake') - 0.1, 10, -8, -0.05, 0.6], [b0, 0, 0, 0, 0.8]], licks: [T.E(0) + 0.3, T.E(2) + 0.1, T.E(4) + 0.2],
    sounds: [['pop', copy[1], 0.6], ['pop', copy[2], 0.6], ['low', T.S(0, 'mistake'), 0.6], ...fix.map((a) => ['tick', a + 0.28, 0.7]), ['brush', p1 + 0.14, 1, 0.55], ['slide', move, 0.7, 0.4], ['drop', T.S(3, 'arguments') + 0.3, 0.7], ['drop', T.S(3, 'arguments') + 0.6, 0.7], ['slide', jump, 0.7, 0.35], ...B.map((a) => ['brush', a + 0.08, 0.8, 0.24]), ['drop', out4 - 0.2, 0.8], ['tick', out4, 0.8], ['low', none, 0.8], ...C.map((a) => ['brush', a + 0.1, 0.9, 0.32])],
  });
};
