// Films 2 to 4 of "Python basics": Variables, Strings and numbers, input() and f-strings
import { SCREEN, desk, CH, skin, clamp, mix, ease, go, pop, fade, between, text } from './kit.js';
import { program, lesson, dress, card, arrow, BAD, RED, INK, SUN } from './lesson.js';
const VIOLET = '#d3bcff';      // numbers in the code

export const names = (T) => {
  const d = desk({ ...SCREEN, low: 134, size: 38, gap: 55, top: 18 }), CW = d.size * CH, [c1, c2, c3] = [T.S(0, 'three') - 0.05, T.S(0, 'times') - 0.02, T.S(0, 'times') + 0.24], go4 = T.L(4) - 0.4, go5 = T.E(4) + 0.15;
  const old = ['gold', 'white', 'gold', 'white', 'gold'], bands = old.map((c, i) => ({ s: `band("${c}")`, at: [i, [T.L(1) - 0.45, i + 1, 0.6]], gone: go4, edits: c === 'gold' ? [[T.S(1, 'instead') + 0.02 * i, 0.55, 'band(main)']] : [] }));
  const p1 = T.S(2, 'from') - 0.05, p2 = T.S(3, 'line') + 0.28, p3 = T.S(4, 'marks', 1) - 0.15, p4 = T.S(5, 'value') - 0.15, give = T.S(5, 'give') - 0.05, one = T.S(5, 'one');
  const prog = program(d, {
    rows: [{ s: 'main = "gold"', at: 0, type: [T.S(1, 'use') - 0.05, 0.95], edits: [[T.S(3, 'change') - 0.1, 0.62, 'main = "red"']], lit: [[T.S(2, 'main'), T.S(2, 'from') - 0.1]] }, ...bands, { s: 'print(main)', at: 1, type: [go4 + 0.3, 0.6], gone: go5 }, { s: 'print("main")', at: 2, type: [go4 + 1.05, 0.7], gone: go5 }, { s: 'band(main)', at: 1, type: [go5 + 0.25, 0.42] }, { s: 'main = "green"', at: 2, type: [go5 + 0.75, 0.55] }, { s: 'band(main)', at: 3, type: [go5 + 1.38, 0.42] }],
    runs: [{ press: p1, steps: [0, 1, 2, 3, 4, 5].map((i) => [p1 + 0.24 + 0.3 * i, i]), end: T.E(2) + 0.35 }, { press: p2, steps: [0, 1, 2, 3, 4, 5].map((i) => [p2 + 0.2 + 0.21 * i, i]), end: T.E(3) + 0.3 }, { press: p3, steps: [[p3 + 0.22, 0], [p3 + 0.5, 6], [T.S(4, 'just') - 0.05, 7]], end: T.E(4) + 0.05 }, { press: p4, steps: [[p4 + 0.24, 0], [p4 + 0.62, 8], [give, 9], [one, 10]], end: T.E(5) + 0.55 }],
    low: [0, [go4, 134, 0.6], [go5, 0, 0.5]], out: [{ s: 'red', from: p3 + 0.62, to: go5 }, { s: 'main', row: 1, from: T.S(4, 'just') + 0.1, to: go5 }],
    rings: [[1, c1], [3, c2], [5, c3]].flatMap(([r, a], i) => { const red = [T.S(0, 'change'), T.S(0, 'it'), T.S(0, 'three', 1)][i]; return [{ r, c: 5, n: 6, from: a, to: T.L(1) - 0.3 }, { r, c: 5, n: 6, from: red, to: T.L(1) - 0.3, f: BAD, fill: '#ff6f5e55' }]; }).concat([{ r: 7, c: 6, n: 1, from: T.S(4, 'quotation', 1), to: go5, f: BAD }, { r: 7, c: 11, n: 1, from: T.S(4, 'quotation', 1) + 0.12, to: go5, f: BAD }]),
    pills: [[1, c1], [3, c2], [5, c3]].map(([r, a], i) => ({ r, c: 13, s: String(i + 1), from: a, to: T.L(1) - 0.35 })), unders: [{ r: 0, c: 0, n: 4, from: T.S(1, 'name'), to: T.E(1) + 0.4 }, { r: 0, c: 7, n: 6, from: T.S(1, 'value'), to: T.E(1) + 0.4 }],
  });
  return lesson(T, {
    level: 2, title: 'Variables', last: 5, light: 'morning', d, prog, poster: T.E(3) + 0.25,
    tags: [['Variable', 960, 396, T.S(1, 'variable'), T.E(1) + 0.4, [874, 478]], ['Assignment', 966, 392, T.S(2, 'assignment'), T.E(2) + 0.4, [d.X + 13.6 * CW, d.Y(0)]], ['String', 936, 352, T.S(4, 'just') + 0.1, go5 - 0.05, [d.X + 13.6 * CW, d.Y(2)]], ['Assignment', 966, 392, T.S(5, 'assignment'), T.E(5) + 0.6, [d.X + 14.6 * CW, d.Y(2)]]],
    vars: [{ name: 'main', x: 930, y: 504, from: T.S(1, 'name'), values: [[T.S(1, 'value') - 0.05, '"gold"', 'gold'], [p2 + 0.24, '"red"', 'red'], [give + 0.1, '"green"', 'green']] }],
    skins: dress(3.4, old, [p2 + 0.4, 1.15, ['red', 'white', 'red', 'white', 'red']], [p3 + 0.24, 0.6, []], [p4 + 0.7, 0.55, [['red', 6]]], [one + 0.1, 0.6, [['red', 6], ['green', 6]]]),
    cam: [[T.L(1) - 0.6, 622, 338, 1.12], [T.L(3) - 0.7, 640, 360, 1], [T.L(4) - 0.6, 610, 336, 1.13], [T.S(5, 'and') - 0.7, 640, 360, 1]],
    look: [[T.S(0, 'want') - 0.2, 10, -8, -0.05, 0.7], [T.L(1) - 0.3, 0, 0, 0, 0.8]], licks: [T.E(0) + 0.15, T.E(2) + 0.2, T.E(4) + 0.2],
    sounds: [['tick', c1, 0.7], ['tick', c2, 0.7], ['tick', c3, 0.7], ['slide', T.L(1) - 0.45, 0.7, 0.6], ['tick', p1 + 0.24, 0.7], ['brush', p2 + 0.4, 1, 1.1], ['tick', p3 + 0.22, 0.7], ['brush', p4 + 0.7, 1, 0.5], ['brush', one + 0.1, 1, 0.6]],
  });
};

export const numbers = (T) => {
  const d = desk({ ...SCREEN, low: 134, size: 44, gap: 94, top: 10 }), b0 = T.L(1) - 0.45, c0 = T.L(3) - 0.42, d0 = T.L(4) - 0.4, f0 = T.L(6) - 0.45, S = d.size * 0.86, add = 'print(3 + 4)', join = 'print("3" + "4")', PALE = '#e3c9d6';
  const p1 = T.S(0, 'depends') + 0.4, p2 = T.S(4, 'work') - 0.05, p3 = T.S(5, 'and') - 0.05, p4 = T.S(6, 'first') + 0.3, wrong = p2 + 0.42;
  const prog = program(d, {
    rows: [{ s: add, at: 0, type: [2.45, 0.75], gone: b0 }, { s: join, at: 1, type: [3.4, 0.95], gone: b0 }, { s: 'print("3" + 4)', at: 0, type: [d0 + 0.35, 1.25], edits: [[T.S(5, 'int') - 0.05, 0.75, 'print(int("3") + 4)']], gone: f0 }, { s: add, at: 0, put: f0 + 0.25 }, { s: join, at: 1, put: f0 + 0.35 }],
    runs: [{ press: p1, steps: [[p1 + 0.24, 0], [T.S(0, 'or') - 0.1, 1]], end: T.E(0) + 0.3 }, { press: p2, steps: [[p2 + 0.22, 2]], bad: wrong, end: T.L(5) - 0.25 }, { press: p3, steps: [[p3 + 0.22, 2]], end: f0 }, { press: p4, steps: [[p4 + 0.24, 3], [T.S(6, 'sign') - 0.05, 4]], end: T.E(6) + 0.5 }],
    low: [0, [2.2, 134, 0.6], [b0, 0, 0.5], [d0, 134, 0.5]], button: [[p1 - 0.7, b0 + 0.1], [d0 + 0.4, 99]],
    out: [{ s: '7', from: T.S(0, 'seven') - 0.05, to: b0 }, { s: '34', row: 1, from: T.S(0, 'thirty-four') - 0.05, to: b0 }, { s: 'TypeError: can only concatenate str', size: 24, f: RED, from: wrong, to: p3 }, { s: '(not "int") to str', size: 24, row: 1, f: RED, from: wrong, to: p3 }, { s: '7', from: T.S(5, 'works') - 0.1, to: f0 }, { s: '7', from: p4 + 0.6, to: 99 }, { s: '34', row: 1, from: T.S(6, 'does') - 0.05, to: 99 }],
    unders: [[2, 6, 3, 'str', T.S(4, 'string'), T.L(5) - 0.2], [2, 12, 1, 'int', T.S(4, 'number'), T.L(5) - 0.2], [2, 6, 8, 'int', T.S(5, 'number') - 0.05, f0], [3, 6, 1, 'int', T.S(6, 'type') - 0.05, 99], [3, 10, 1, 'int', T.S(6, 'type') + 0.05, 99], [4, 6, 3, 'str', T.S(6, 'type') + 0.15, 99], [4, 12, 3, 'str', T.S(6, 'type') + 0.25, 99]].map(([r, c, n, s, from, to]) => ({ r, c, n, s, from, to, f: s === 'str' ? SUN : VIOLET })),
    rings: [{ r: 3, c: 8, n: 1, from: T.S(6, 'plus') - 0.05, f: BAD }, { r: 4, c: 10, n: 1, from: T.S(6, 'plus') + 0.1, f: BAD }],
  });
  // three values and their types; then what the plus sign does with them
  const Y = [184, 297, 410], big = 52, W = (s) => s.length * big * CH + 34, vals = [['"3"', 'String', 'text', T.S(1, 'string'), T.S(1, 'text')], ['3', 'int', 'a whole number', T.S(2, 'int'), T.S(2, 'whole')], ['3.5', 'float', 'with a decimal point', T.S(2, 'float'), T.S(2, 'decimal')]];
  const types = (t) => { const o = between(t, b0 + 0.2, c0, 0.3); return o <= 0 ? '' : fade(o, text(236, 128, 'Value', { size: 28, w: 700, f: PALE, o: go(t, T.S(1, 'value') - 0.1, 0.3) }) + text(420, 128, 'Type', { size: 28, w: 700, f: PALE, a: 'start', o: go(t, T.S(1, 'type') - 0.05, 0.3) }) + vals.map(([s, name, more, a, b], i) => { const u = go(t, a - 0.1, 0.3), x0 = 236 + W(s) / 2 + 8; return card(236, Y[i], s, { size: big, k: pop(t, T.S(1, 'value') - 0.05 + 0.16 * i) }) + (u > 0 ? `<path d="M${x0.toFixed(1)} ${Y[i]}H${mix(x0, 400, u).toFixed(1)}" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/>` : '') + text(420, Y[i] + 6, name, { size: 48, w: 800, f: SUN, a: 'start', o: u }) + text(420, Y[i] + 42, more, { size: 27, w: 600, f: PALE, a: 'start', o: go(t, b - 0.05, 0.3) }); }).join('') + [-1, 1].map((q) => { const k = between(t, T.S(1, 'quotation') - 0.05, T.E(1) + 0.3, 0.25); return k > 0 ? `<rect x="${(236 + q * big * CH - 19).toFixed(1)}" y="${Y[0] - 33}" width="38" height="40" rx="8" fill="none" stroke="${RED}" stroke-width="4" opacity="${k.toFixed(3)}"/>` : ''; }).join('')); };
  const plus = (t) => {
    const o = between(t, c0 + 0.25, d0, 0.3); if (o <= 0) return ''; const [A, B, R] = [176, 356, 556], y = [196, 386], a1 = T.S(3, 'added') - 0.1, a2 = T.S(3, 'joined') - 0.05, fly = [T.S(3, 'one') - 0.05, T.S(3, 'behind') + 0.1], sum = go(t, a1 + 0.38, 0.05), LT = big * CH;
    const ghost = (s, x0, x1, q, a, l, end) => { const u = clamp((t - a) / l); return u > 0 && u < 1 ? text(mix(x0, x1, ease(u)), y[q] + big * 0.35 - 46 * Math.sin(Math.PI * u), s, { size: big, mono: true, f: SUN }) : u >= 1 && end ? text(x1, y[q] + big * 0.35, s, { size: big, mono: true, f: INK }) : ''; };
    return fade(o, [['3', '4'], ['"3"', '"4"']].map(([p, r], i) => card(A, y[i], p, { size: big }) + text((A + B) / 2, y[i] + 18, '+', { size: 52, w: 700, f: '#fff' }) + card(B, y[i], r, { size: big }) + text(449, y[i] + 17, '=', { size: 50, w: 700, f: '#fff', o: go(t, i ? a2 : a1, 0.25) })).join('')
      + ghost('3', A, R, 0, a1 + 0.02, 0.45) + ghost('4', B, R, 0, a1 + 0.02, 0.45) + (sum > 0 ? card(R, y[0], '7', { size: big, k: pop(t, a1 + 0.38) }) : '') + (t >= a2 ? card(R, y[1], '"  "', { size: big, k: pop(t, a2) }) : '') + ghost('3', A, R - LT / 2, 1, fly[0], 0.42, true) + ghost('4', B, R + LT / 2, 1, fly[1], 0.42, true)
      + text(R, y[0] + 78, 'added', { size: 34, w: 700, f: VIOLET, o: go(t, a1, 0.3) }) + text(R, y[1] + 78, 'joined', { size: 34, w: 700, f: SUN, o: go(t, a2, 0.3) }));
  };
  const turn = (t) => { const o = 1 - go(t, f0, 0.3), a = T.S(5, 'string') - 0.1, b = T.S(5, 'number') - 0.05; return t < a || o <= 0 ? '' : fade(o, card(862, 470, '"3"', { size: 40, k: pop(t, a) }) + arrow(922, 1016, 470, go(t, b - 0.25, 0.3), 'int()') + card(1056, 470, '3', { size: 40, k: pop(t, b) })); };
  return lesson(T, {
    level: 3, title: 'Strings and numbers', last: 6, light: 'morning', d, prog, poster: T.E(6) - 0.1, more: (t) => [types(t) + plus(t), turn(t)],
    tags: [['TypeError', 950, 438, T.S(4, 'typeerror') - 0.05, T.L(5) - 0.2, [d.x + d.w - 12, d.y + d.dark() + 34]]],
    skins: [[0, 0.01, skin(['orange', 'cream', 'brown', 'cream'], true), skin(['orange', 'cream', 'brown', 'cream'], true)]], face: skin(['orange', 'brown'], true),
    cam: [[b0 - 0.1, 500, 326, 1.27], [d0 - 0.1, 612, 342, 1.12], [f0 - 0.1, 640, 360, 1]], look: [[T.L(1), 0, 8, 0.02, 0.8], [T.L(3), 0, 0, 0, 0.9]], licks: [T.E(1) + 0.2, T.E(3) + 0.1, T.E(5) + 0.15],
    sounds: [['tick', T.S(0, 'seven') - 0.05, 0.8], ['tick', T.S(0, 'thirty-four') - 0.05, 0.8], ...[0, 1, 2].map((i) => ['pop', T.S(1, 'value') - 0.05 + 0.16 * i, 0.6]), ...vals.map((v) => ['tick', v[3] - 0.1, 0.8]), ['drop', T.S(3, 'added') + 0.28, 0.8], ['drop', T.S(3, 'one') + 0.35, 0.7], ['drop', T.S(3, 'behind') + 0.5, 0.7], ['pop', T.S(5, 'string') - 0.1, 0.6], ['pop', T.S(5, 'number') - 0.05, 0.8], ['tick', T.S(6, 'type'), 0.7], ['tick', T.S(6, 'plus') - 0.05, 0.7]],
  });
};
