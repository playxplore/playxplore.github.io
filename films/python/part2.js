// Film 4 of "Python basics": input() and f-strings
import { SCREEN, desk, CH, skin, clamp, mix, ease } from './kit.js';
import { program, lesson, all, card, BAD, RED } from './lesson.js';
const TYPED = '#94420f';      // what somebody types

export const gaps = (T) => {
  const d = desk({ ...SCREEN, low: 150, size: 33, gap: 60, top: 14 }), CW = d.size * CH, b0 = T.L(1) - 0.45, e0 = T.L(4) - 0.42, f0 = T.L(5) - 0.45, end = (c) => d.X + c * CW, ask = 'name = input("Your name? ")', hello = 'print(f"Hello, {name}!")';
  const p1 = 3.12, p2 = T.S(0, 'starts') - 0.02, p3 = T.S(1, 'can') - 0.06, typed = T.S(1, 'somebody') - 0.1, p4 = T.S(3, 'python') - 0.74, fill = T.S(3, 'in', 1) - 0.12, out4 = T.S(3, 'value') - 0.1, p5 = T.S(4, 'input') + 0.02, wrong = T.S(4, 'calculate') + 0.12, cast = T.S(4, 'convert') - 0.05, p6 = T.E(4) + 0.1, p7 = T.S(5, 'input') - 0.05, typed7 = T.S(5, 'asks') + 0.28, out7 = T.S(5, 'text') - 0.1;
  const prog = program(d, {
    rows: [{ s: 'print("Hello, Ana!")', at: [0, [b0, 1, 0.5]], type: [2.2, 0.85], edits: [[T.S(3, 'f') - 0.08, 0.12, 'print(f"Hello, Ana!")'], [T.S(3, 'variable') - 0.1, 0.85, hello]], gone: e0 }, { s: ask, at: 0, type: [b0 + 0.25, 0.85], gone: e0 }, { s: 'age = input("Age? ")', at: 0, type: [e0 + 0.3, 0.85], edits: [[cast, 0.62, 'age = int(input("Age? "))']], gone: f0 }, { s: 'print(age + 1)', at: 1, type: [e0 + 1.3, 0.55], gone: f0 }, { s: ask, at: 0, put: f0 + 0.3 }, { s: hello, at: 1, put: f0 + 0.4 }],
    runs: [{ press: p1, steps: [[p1 + 0.2, 0]], end: 4.3 }, { press: p2, steps: [[p2 + 0.2, 0]], end: b0 }, { press: p3, steps: [[p3 + 0.2, 1], [T.E(1) + 0.18, 0]], end: T.S(2, 'sentence') }, { press: p4, steps: [[p4 + 0.18, 1], [T.S(3, 'fills') - 0.12, 0]], end: T.E(3) + 0.25 }, { press: p5, steps: [[p5 + 0.18, 2], [wrong - 0.32, 3]], bad: wrong, end: cast + 0.1 }, { press: p6, steps: [[p6 + 0.18, 2], [p6 + 1.02, 3]], end: f0 }, { press: p7, steps: [[p7 + 0.18, 4], [out7 - 0.2, 5]], end: T.E(5) + 0.55 }],
    low: [0, [2.2, 150, 0.6]], button: [[2.5, 99]],
    out: [{ s: 'Hello, Ana!', from: T.S(0, 'ana') - 0.05, to: p2 }, { s: 'Hello, Ana!', from: p2 + 0.32, to: p3, mark: 'no' },
      { s: 'Your name? ', from: T.S(1, 'ask') + 0.02, to: p4 }, { s: 'Omar', col: 11, from: T.S(1, 'ask') + 0.1, type: [typed, 0.55], to: p4, f: TYPED }, { s: 'Hello, Ana!', row: 1, from: T.E(1) + 0.3, to: p4, mark: 'no' },
      { s: 'Your name? ', from: p4 + 0.26, to: e0 }, { s: 'Omar', col: 11, from: p4 + 0.3, type: [p4 + 0.34, 0.36], to: e0, f: TYPED }, { s: 'Hello, Omar!', row: 1, from: out4, to: e0, mark: 'yes' },
      { s: 'Age? ', from: p5 + 0.26, to: p6 }, { s: '30', col: 5, from: p5 + 0.3, type: [p5 + 0.42, 0.32], to: p6, f: TYPED }, { s: 'TypeError: can only concatenate str', size: 24, row: 1, top: 14, f: RED, from: wrong, to: p6 }, { s: '(not "int") to str', size: 24, row: 2, top: 14, f: RED, from: wrong, to: p6 },
      { s: 'Age? ', from: p6 + 0.26, to: f0 }, { s: '30', col: 5, from: p6 + 0.3, type: [p6 + 0.4, 0.28], to: f0, f: TYPED }, { s: '31', row: 1, from: p6 + 1.2, to: f0, mark: 'yes' },
      { s: 'Your name? ', from: p7 + 0.26, to: 99 }, { s: 'Ana', col: 11, from: p7 + 0.3, type: [typed7, 0.4], to: 99, f: TYPED }, { s: 'Hello, Ana!', row: 1, from: out7, to: 99, mark: 'yes' }],
    rings: [{ r: 0, c: 14, n: 3, from: T.S(0, 'omar') - 0.05, to: b0, f: BAD }, { r: 0, c: 14, n: 3, from: T.S(2, 'answer'), to: T.S(3, 'write') - 0.1 }, { r: 0, c: 6, n: 1, from: T.S(3, 'f') + 0.02, to: T.S(3, 'put') - 0.1 }, { r: 0, c: 15, n: 6, from: T.S(3, 'curly') - 0.02, to: T.E(3) + 0.3 }, { r: 2, c: 6, n: 3, from: T.S(4, 'int') - 0.05, to: f0 }],
  });
  // the value goes from its card into the sentence
  const fly = (t) => { const u = clamp((t - fill) / 0.62); if (u <= 0 || u >= 1) return ''; const e = ease(u), [x, y] = [mix(1046, end(18), e), mix(500, d.Y(1), e) - 60 * Math.sin(Math.PI * u)]; return card(x, y, 'Omar', { size: mix(32, d.size, e), k: 1 }); };
  return lesson(T, {
    level: 4, title: 'input() and f-strings', last: 5, light: 'morning', d, prog, poster: out4 + 0.5, rests: { 5: 2 }, more: (t) => ['', fly(t)],
    tags: [['Omar', 958, 412, T.S(0, 'omar') - 0.08, b0, [d.x + d.w - 20, d.y + d.dark() - 30]], ['input()', 958, 392, T.S(1, 'input') + 0.1, T.S(1, 'returns') - 0.4, [end(27.6), d.Y(0)]], ['f-string', 958, 392, T.S(2, 'f-string') - 0.05, T.S(3, 'put') - 0.2, [end(21.8), d.Y(1)]], ['String', 1010, 396, T.S(4, 'string') - 0.05, cast - 0.1, [1000, 474]], ['int()', 958, 392, T.S(4, 'int') - 0.05, f0, [end(25.6), d.Y(0)]], ['input()', 958, 392, T.S(5, 'input'), T.S(5, 'an') - 0.12, [end(27.6), d.Y(0)]], ['f-string', 958, 392, T.S(5, 'f-string') - 0.05, T.E(5) + 0.6, [end(24.8), d.Y(1)]]],
    vars: [{ name: 'name', x: 930, y: 500, from: T.S(1, 'returns') - 0.1, to: e0, values: [[typed + 0.62, '"Omar"'], [p4 + 0.72, '"Omar"']] }, { name: 'age', x: 930, y: 500, from: p5 + 0.7, to: f0, values: [[p5 + 0.84, '"30"'], [p6 + 0.76, '30']] }, { name: 'name', x: 930, y: 500, from: p7 + 0.3, values: [[typed7 + 0.48, '"Ana"']] }],
    skins: all('green', 'cream', 'olive', 'cream'), face: skin(['green', 'olive'], true),
    cam: [[b0 - 0.1, 616, 346, 1.12], [f0 - 0.1, 640, 360, 1]], look: [[T.S(0, 'omar') - 0.2, 10, 10, 0.02, 0.6], [b0, 0, 0, 0, 0.7]], licks: [T.E(0) + 0.1, T.S(1, 'waits') - 0.1, T.E(2) + 0.15, T.E(4) + 0.2],
    sounds: [['tick', T.S(0, 'ana') - 0.05, 0.7], ['tick', T.E(1) + 0.3, 0.7], ['slide', b0, 0.7, 0.5], ['pop', fill, 0.7], ['tick', out4, 0.9], ['tick', p6 + 1.2, 0.8], ['tick', out7, 0.9]],
  });
};
