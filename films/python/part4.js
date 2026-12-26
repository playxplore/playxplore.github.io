// Films 7 and 8 of "Python basics": for loops, while loops
import { SCREEN, desk, CH, UNIT, skin, clamp, mix, ease, go, pop, at, fade, between, text, rect, code } from './kit.js';
import { program, lesson, dress, card, badge, all, BAD, RED, INK, SUN, GOLD, DIM, PAPER } from './lesson.js';

// the way back from the end of the block up to the line with the loop. k: how far it is drawn, spin: a light runs along it
const back = (x, y0, y1, k, spin = -1) => { if (k <= 0) return ''; const r = 22, d = `M${x} ${y1}h34q${r} 0 ${r} ${-r}V${y0 + 40}`; return `<path d="${d}" pathLength="1" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${k.toFixed(3)} 2"/>` + (k > 0.98 ? `<path d="M${x + 34 + r - 13} ${y0 + 42}l13-17 13 17z" fill="${GOLD}"/>` : '') + (spin >= 0 && spin <= 1 ? `<path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray=".16 2" stroke-dashoffset="${(-spin * 0.84).toFixed(3)}"/>` : ''); };

export const foreach = (T) => {
  const many = desk({ ...SCREEN, low: 58, size: 28, gap: 41, top: 6 }), d = desk({ ...SCREEN, low: 134, size: 38, gap: 74, top: 6 }), CW = d.size * CH, end = (c) => d.X + c * CW, TEN = ['red', 'gold', 'green', 'red', 'gold', 'green', 'red', 'gold', 'green', 'red'], THREE = ['red', 'gold', 'green'];
  const b0 = T.L(1) - 0.45, e0 = T.L(4) - 0.45, f0 = T.L(5) - 0.45, go10 = T.S(0, 'lines') + 0.05, thousand = T.S(0, 'for') - 0.05;
  const ten = program(many, { rows: TEN.map((c, i) => ({ s: `band("${c}")`, at: i, type: [2.1 + 0.17 * i, 0.15] })), runs: [{ press: go10, steps: TEN.map((_, i) => [go10 + 0.16 + 0.055 * i, i]), end: thousand }], button: [[3.1, thousand]] });
  // round after round: when an item leaves the list, when it is in the variable, and when the block runs
  const p1 = T.L(2) - 0.12, R = [[T.S(2, 'takes'), T.S(2, 'puts') - 0.08, T.S(2, 'into') + 0.3, T.S(2, 'runs')], [T.S(3, 'takes') - 0.25, T.S(3, 'takes') + 0.05, T.S(3, 'next') + 0.15, T.S(3, 'one') + 0.08], [T.S(3, 'round') + 0.05, T.S(3, 'is') - 0.12, T.S(3, 'called') + 0.12, T.S(3, 'iteration') - 0.12]];
  const loop = program(d, {
    rows: [{ s: 'for colour in colours:', at: 0, type: [b0 + 0.2, 0.75] }, { s: '    band(colour)', at: 1, type: [b0 + 1, 0.45], lit: [[T.S(1, 'same') - 0.1, T.S(1, 'again') - 0.1], [T.S(1, 'again') + 0.02, T.S(1, 'and') + 0.02], [T.S(1, 'again', 1) + 0.02, T.E(1) + 0.2]] }],
    runs: [{ press: p1, steps: R.flatMap(([a, , , b]) => [[a - 0.05, 0], [b, 1]]), end: T.E(3) + 0.35 }], button: [[p1 - 0.75, 99]],
    pills: R.map(([, , , b], i) => ({ r: 1, c: 17.2, s: String(i + 1), kind: 'gold', from: b, to: i < 2 ? R[i + 1][3] - 0.05 : T.E(3) + 0.4 })),
  });
  const p4 = T.S(4, 'range') + 0.02, N = [T.S(4, 'zero') - 0.06, T.S(4, 'one') - 0.06, T.S(4, 'two') - 0.06], p5 = T.S(5, 'loop') - 0.05, fast = [T.S(5, 'block') - 0.1, T.S(5, 'many') + 0.2], ROUNDS = 40, when = (i) => mix(fast[0], fast[1], (i / ROUNDS) ** 0.62);
  const count = program(d, {
    rows: [{ s: 'for i in range(3):', at: 0, type: [e0 + 0.1, 0.8], gone: f0 }, { s: '    print(i)', at: 1, type: [e0 + 1, 0.4], gone: f0 }, { s: 'for i in range(20):', at: 0, put: f0 + 0.25 }, { s: '    band("red")', at: 1, put: f0 + 0.32, lit: [[when(2), fast[1] + 0.05]] }, { s: '    band("gold")', at: 2, put: f0 + 0.39, lit: [[when(2), fast[1] + 0.05]] }],
    runs: [{ press: p4 + 0.36, steps: N.flatMap((a, i) => [[a - (i ? 0.26 : 0.18), 0], [a - 0.06, 1]]).concat([[T.S(4, 'not') - 0.25, 0]]), end: T.E(4) + 0.3 }, { press: p5, steps: [[p5 + 0.16, 2], [when(0), 3], [when(1), 4], [when(2), 3], [fast[1] + 0.1, 2]], end: T.E(5) + 0.5 }],
    low: [134, [f0, 0, 0.5]], button: [[e0, 99]], out: N.map((a, i) => ({ s: String(i), size: 28, row: i, from: a, to: f0 })),
    rings: [{ r: 0, c: 15, n: 1, from: T.S(4, 'three') - 0.05, to: T.E(4) + 0.3 }], pills: [{ r: 0, c: 19.2, s: '3', kind: 'no', from: T.S(4, 'not') - 0.05, to: f0 }],
  });
  // a thousand lines rush by. The lines themselves go past calmly (the three colours come again and again), only their numbers run
  const rush = (t) => { const o = between(t, thousand, b0 + 0.35, 0.25); if (o <= 0) return ''; const u = clamp((t - thousand) / (b0 - thousand + 0.2)), slow = 9 * ease(u), more = 3 * Math.round((990 * ease(u) ** 1.35 - slow) / 3), first = Math.floor(slow), y = (i) => many.Y(i - slow); return fade(o, `<clipPath id="rush"><rect x="${many.x}" y="${many.y}" width="${many.w}" height="${many.h}" rx="12"/></clipPath><g clip-path="url(#rush)"><rect x="${many.x}" y="${many.y}" width="${many.w}" height="${many.h}" fill="${INK}"/>` + Array.from({ length: 12 }, (_, k) => first + k).filter((i) => i + more < 1000).map((i) => text(many.X - 20, y(i) + 10, String(i + more + 1), { size: 21, mono: true, a: 'end', f: DIM }) + code(many.X, y(i) + 10, `band("${THREE[i % 3]}")`, { size: 28 })).join('') + '</g>'); };
  // the list, and the item that goes from it into the variable
  const CARDS = [212, 390, 586], Yc = 408, HOME = THREE.map((c) => 980 + ((c.length + 2) * 32 * CH + 64.4) / 2), list = (t) => {
    const o = between(t, b0 + 0.6, e0 + 0.1, 0.35); if (o <= 0) return ['', '']; const gone = R.map(([, a]) => go(t, a, 0.25));
    const row = text(118, Yc - 66, 'colours', { size: 30, mono: true, f: SUN, a: 'start' }) + rect(112, Yc - 46, 592, 92, '#4a2340', 14) + THREE.map((c, i) => card(CARDS[i], Yc - 7 * between(t, R[i][0], R[i][1], 0.2), `"${c}"`, { size: 30, paint: c, o: 1 - 0.72 * gone[i] })).join('') + R.map(([a, b], i) => { const k = between(t, a, b + 0.1, 0.2), w = (THREE[i].length + 2) * 30 * CH + 74; return k > 0 ? `<rect x="${(CARDS[i] - w / 2).toFixed(1)}" y="${Yc - 38}" width="${w.toFixed(1)}" height="62" rx="15" fill="none" stroke="${SUN}" stroke-width="4" opacity="${k.toFixed(3)}"/>` : ''; }).join('');
    const move = R.map(([, a, b], i) => { const u = clamp((t - a) / (b - a)); if (u <= 0 || t > b + 0.3) return ''; const e = ease(u); return card(mix(CARDS[i], HOME[i], e), mix(Yc - 7, 500, e) - 88 * Math.sin(Math.PI * u), `"${THREE[i]}"`, { size: mix(30, 32, e), paint: THREE[i] }); }).join('');
    const seen = go(t, T.S(1, 'runs') - 0.2, 0.5) * (1 - go(t, T.L(2) - 0.3, 0.3)), spin = [T.S(1, 'again') - 0.05, T.S(1, 'again', 1) - 0.05].map((a) => (t - a) / 0.5).find((u) => u >= 0 && u <= 1) ?? -1;
    return [fade(o, row) + fade(seen > 0 ? 1 : 0, back(end(16.7), d.Y(0), d.Y(1), seen, spin)), move];
  };
  return lesson(T, {
    level: 7, title: 'for loops', last: 5, light: 'noon', d, scenes: [[0, ten], [b0, loop], [e0, count]], poster: T.E(3) + 0.1, more: (t) => { const [a, b] = list(t); return [rush(t) + a, b]; },
    tags: [['for loop', 950, 392, T.S(1, 'for', 1) - 0.05, T.L(2) - 0.2, [end(22.6), d.Y(0)]], ['Iteration', 950, 392, T.S(3, 'iteration') - 0.08, T.E(3) + 0.4, [end(17.2) + 46, d.Y(1)]], ['range()', 950, 392, T.S(4, 'range') - 0.05, T.E(4) + 0.3, [end(18.4), d.Y(0)]]],
    vars: [{ name: 'colour', x: 936, y: 500, from: R[0][0] - 0.05, to: T.E(3) + 0.4, quiet: true, values: R.map(([, , b], i) => [b - 0.02, `"${THREE[i]}"`, THREE[i]]) }, { name: 'i', x: 936, y: 500, from: N[0] - 0.2, to: T.E(4) + 0.3, values: N.map((a, i) => [a - 0.14, String(i)]) }, { name: 'i', x: 936, y: 500, from: fast[0] - 0.1, quiet: true, values: Array.from({ length: 20 }, (_, i) => [when(i * 2), String(i)]) }],
    skins: [...dress(1.85, [], [go10 + 0.18, 0.75, TEN], [p1 + 0.08, 0.4, []], ...R.map(([, , , b], i) => [b + 0.1, 0.55, THREE.slice(0, i + 1).map((c) => [c, 5])]), [p4 + 0.4, 0.3, []]), ...(() => { const s = skin(Array.from({ length: ROUNDS }, (_, i) => [i % 2 ? 'gold' : 'red', 0.75])), n = skin([]); return [[fast[0], fast[1] + 0.15, n, s, -60, ROUNDS * 0.75 * UNIT + 60]]; })()],
    cam: [[b0 - 0.1, 616, 346, 1.12], [T.L(3) - 0.5, 640, 360, 1], [e0 - 0.1, 616, 346, 1.12], [f0 - 0.1, 640, 360, 1]], look: [[thousand, 10, -10, -0.06, 0.6], [b0, 0, 0, 0, 0.8]], licks: [T.E(1) + 0.2, T.E(2) + 0.2, T.E(4) + 0.2],
    sounds: [['brush', go10 + 0.2, 1, 0.7], ['slide', thousand, 0.8, 1.5], ...R.flatMap(([, a, b, c]) => [['pop', a, 0.6], ['drop', b - 0.05, 0.7], ['brush', c + 0.1, 1, 0.55]]), ...N.map((a) => ['tick', a, 0.8]), ['low', T.S(4, 'not'), 0.5], ['brush', fast[0], 1, fast[1] - fast[0]]],
  });
};

export const aslong = (T) => {
  const d = desk({ ...SCREEN, low: 92, size: 33, gap: 53, top: 6 }), CW = d.size * CH, end = (c) => d.X + c * CW, e0 = T.L(4) - 0.3, f0 = T.L(5) - 0.45, GOAL = 24, b0 = T.L(1) - 0.35;
  // one round: [check, save, one week more]. The first one is slow, then it goes on by itself
  const p1 = T.L(2) - 0.1, first = [T.S(2, 'checks') - 0.4, T.S(2, 'saves') - 0.02, T.S(2, 'more') - 0.02], A = [first, ...[0, 1, 2, 3].map((i) => { const a = T.E(2) + 0.12 + 0.52 * i; return [a, a + 0.17, a + 0.33]; })], stop1 = T.S(3, 'false') - 0.1, over1 = T.S(3, 'loop') - 0.05;
  const p5 = T.S(5, "don't") - 0.1, B = [0, 1, 2, 3, 4].map((i) => { const a = p5 + 0.3 + 0.44 * i; return [a, a + 0.15, a + 0.29]; }), stop5 = B[4][2] + 0.2, over5 = stop5 + 0.3;
  const p4 = T.S(4, 'nothing') + 0.65, spins = Array.from({ length: 60 }, (_, i) => p4 + 0.35 + 5.6 * (i / 60) ** 0.72), money = (rs) => rs.map(([, b], i) => [b + 0.06, String(45 * (i + 1))]), weeks = (rs) => rs.map(([, , c], i) => [c + 0.06, String(i + 1)]), steps = (rs) => rs.flatMap(([a, b, c]) => [[a, 2], [b, 3], [c, 4]]);
  const prog = program(d, {
    rows: [{ s: 'money = 0', at: 0, type: [2.25, 0.5] }, { s: 'weeks = 0', at: 1, type: [2.85, 0.5] }, { s: 'while money < 200:', at: 2, type: [b0 + 0.1, 0.8] }, { s: '    money = money + 45', at: 3, type: [T.S(1, 'repeats') - 0.1, 0.8], gone: T.S(4, 'nothing') + 0.02 }, { s: '    weeks = weeks + 1', at: [4, [T.S(4, 'nothing') + 0.1, 3, 0.4], [f0, 4, 0.4]], type: [T.S(1, 'block') + 0.02, 0.6] }, { s: 'print(weeks)', at: [5, [T.S(4, 'nothing') + 0.1, 4, 0.4], [f0, 5, 0.4]], type: [T.S(1, 'as') + 0.1, 0.4] }, { s: '    money = money + 45', at: 3, type: [f0 + 0.3, 0.75], lit: [[T.S(5, 'something') - 0.08, T.E(5) + 0.6]] }],
    runs: [{ press: p1, steps: [[p1 + 0.18, 0], [p1 + 0.36, 1], ...steps(A), [stop1 - 0.12, 2], [over1, 5]], end: e0 }, { press: p4, steps: [[p4 + 0.14, 0], [p4 + 0.24, 1], ...spins.map((a, i) => [a, i % 2 ? 4 : 2])], end: f0 }, { press: p5, steps: [[p5 + 0.1, 0], [p5 + 0.2, 1], ...B.flatMap(([a, b, c]) => [[a, 2], [b, 6], [c, 4]]), [stop5 - 0.06, 2], [over5, 5]], end: T.E(5) + 0.55 }],
    low: [0, [b0, 92, 0.5]], button: [[T.E(1) - 0.2, 99]], out: [{ s: '5', from: T.S(3, 'ends') - 0.05, to: p4 }, { s: '5', from: over5 + 0.12, to: 99 }],
    rings: [{ r: 2, c: 6, n: 11, from: T.S(1, 'condition') - 0.05, to: T.L(2) + 0.1 }, { r: 2, c: 6, n: 11, from: T.S(4, 'condition') - 0.05, to: T.S(4, 'infinite') - 0.1 }],
    pills: [...A.map(([a, b], i) => [a + (i ? 0.02 : 0.5), i ? b + 0.12 : T.S(2, 'more')]), [T.S(1, 'true') - 0.1, T.L(2) + 0.1], ...B.map(([a, b]) => [a + 0.02, b + 0.12])].map(([from, to]) => ({ r: 2, c: 19.4, s: 'True', kind: 'yes', from, to })).concat([{ r: 2, c: 19.4, s: 'True', kind: 'yes', from: spins[0], to: f0 }, { r: 2, c: 19.4, s: 'False', kind: 'no', from: stop1, to: e0 }, { r: 2, c: 19.4, s: 'False', kind: 'no', from: stop5, to: 99 }]),
  });
  // the python is the money box: 200 is a place on its body, and the gold comes closer with every week
  const part = (m) => (m / 200) * GOAL * UNIT, G = skin(['gold'], true), N = skin([]), full = part(225), fills = (rs) => rs.map(([, b], i) => [b + 0.08, b + (rs === A && !i ? 0.7 : 0.3), N, G, part(45 * i), part(45 * (i + 1))]);
  const mark = (t, spot) => { const k = pop(t, T.S(0, 'trip') - 0.1); if (k <= 0) return ''; const [x, y] = spot()(GOAL), hit = between(t, stop1, e0, 0.3) + between(t, stop5, 99, 0.3); return at(x, y, `<path d="M0 -4V-92" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M0 -4V-92" stroke="${PAPER}" stroke-width="4" stroke-linecap="round"/>` + at(0, -112, rect(-46, -24, 92, 46, hit > 0.5 ? GOLD : INK, 10, `stroke="${hit > 0.5 ? INK : SUN}" stroke-width="4"`) + text(0, 10, '200', { size: 30, w: 800, f: hit > 0.5 ? INK : SUN })) + `<circle r="9" fill="${SUN}" stroke="${INK}" stroke-width="4"/>`, k); };
  const forever = Array.from({ length: 46 }, (_, i) => { const u = i / 46, n = Math.round(1 + 6 * i + 60 * u ** 4 * i); return [p4 + 0.55 + 5.4 * u ** 0.8, String(n)]; });
  return lesson(T, {
    level: 8, title: 'while loops', last: 5, light: 'noon', d, prog, follow: true, poster: T.E(3) + 0.1, more: (t, spot) => ['', mark(t, spot)],
    tags: [['while loop', 962, 336, T.S(1, 'while') - 0.05, T.S(1, 'condition') - 0.15, [end(18.8), d.Y(2)]], ['Condition', 962, 336, T.S(1, 'condition') - 0.05, T.L(2) + 0.1, (t) => [end(19 + 6.6 * go(t, T.S(1, 'true') - 0.3, 0.35)), d.Y(2)]], ['Infinite loop', 962, 380, T.S(4, 'infinite') - 0.05, f0, [end(25.6), d.Y(2)]]],
    vars: [{ name: 'weeks', x: 950, y: 524, from: T.S(0, 'many') - 0.1, to: p1, values: [[T.S(0, 'weeks'), '?']] }, { name: 'money', x: 950, y: 458, from: p1 + 0.1, to: e0, quiet: true, values: [[p1 + 0.2, '0'], ...money(A)] }, { name: 'weeks', x: 950, y: 524, from: p1 + 0.3, to: e0, quiet: true, values: [[p1 + 0.4, '0'], ...weeks(A)] },
      { name: 'money', x: 950, y: 458, from: p4 + 0.08, to: f0, quiet: true, values: [[p4 + 0.18, '0']] }, { name: 'weeks', x: 950, y: 524, from: p4 + 0.2, to: f0, quiet: true, values: [[p4 + 0.3, '0'], ...forever] }, { name: 'money', x: 950, y: 458, from: p5 + 0.02, quiet: true, values: [[p5 + 0.12, '0'], ...money(B)] }, { name: 'weeks', x: 950, y: 524, from: p5 + 0.1, quiet: true, values: [[p5 + 0.2, '0'], ...weeks(B)] }],
    skins: [[0, 0.01, N, N], ...fills(A), [p4 + 0.15, p4 + 0.6, skin([['gold', GOAL * 225 / 200]]), N, -130, full], ...fills(B)],
    cam: [[b0 - 0.2, 616, 346, 1.12], [T.L(2) - 0.6, 640, 360, 1]], look: [[T.S(0, 'know') - 0.2, 10, -8, -0.05, 0.6], [b0, 0, 0, 0, 0.8]], licks: [T.E(0) + 0.05, T.E(1) + 0.2, T.E(3) + 0.1],
    sounds: [['tick', first[1] + 0.06, 0.7], ['brush', first[1] + 0.08, 1, 0.6], ...A.slice(1).map(([, b]) => ['brush', b + 0.08, 0.8, 0.32]), ['low', stop1, 0.6], ['tick', T.S(3, 'ends') - 0.05, 0.9], ...[0, 6, 12, 18, 24, 30, 36, 42, 48, 54].map((i) => ['tick', spins[i], 0.35]), ...B.map(([, b]) => ['brush', b + 0.08, 0.8, 0.32]), ['tick', over5 + 0.12, 0.9]],
  });
};
