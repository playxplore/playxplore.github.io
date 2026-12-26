// What happens in the films of "Python basics". T.L(i): line i of films/python.json begins, T.E(i): it ends, T.S(i, word): this word is said.
// Every result is what real Python gives for the program on the screen. band() is the course's own function: it gives the python one more band.
import { clamp, mix, ease, go, pop, seq, at, fade, between, along, text, rect, skin, UNIT, SCREEN, INK, GOLD, SUN, RED, ROSE, DIM, desk, brace, tag, code, loose, CH } from './kit.js';

const WIDE = 4.6, wide = (list) => skin(list.map((c) => [c, WIDE])), end = (n) => n * WIDE * UNIT + 60, NONE = skin([]);

export const hello = (T) => {
  const d = desk({ ...SCREEN, low: 134, size: 38, gap: 55, top: 18 }), P = 'print("Good morning!")', B = { gold: 'band("gold")', red: 'band("red")', white: 'band("white")' }, FIRST = ['gold', 'red', 'white'], THEN = ['white', 'gold', 'red'], [s0, s1, s2, s3] = [NONE, wide(['gold']), wide(['gold', 'red']), wide(FIRST)], swapped = wide(THEN);
  // when: what is typed, run, moved and broken
  const w1 = T.S(0, 'write') - 0.15, w2 = T.E(0) + 0.25, typed = [[w1, 1.15], [w2, 0.42], [w2 + 0.5, 0.4], [w2 + 0.98, 0.44]], press = T.S(3, 'run') + 0.1, at1 = [T.S(3, 'python'), T.S(3, 'it') - 0.1, T.S(3, 'line') + 0.05, T.S(3, 'other') - 0.05];
  const move = T.L(4) + 0.25, press2 = T.S(4, 'result') - 0.15, drop = T.S(5, 'mark') + 0.1, press3 = T.S(5, 'nothing') - 0.2, wrong = T.S(5, 'syntax') - 0.1, back = T.E(5) + 0.15, at2 = [T.S(6, 'runs'), T.S(6, 'from'), T.S(6, 'top') + 0.12, T.S(6, 'bottom') - 0.02], bye = T.E(6) + 0.75;
  const t2 = [NONE, wide(['white']), wide(['white', 'gold']), swapped], band = (k, a, long = 0.55, l = [s0, s1, s2, s3]) => [a, a + long, l[k], l[k + 1], end(k) - 60, end(k + 1)];
  return {
    light: 'morning', mid: 1268, poster: at1[3] + 1.1, after: 3.1,
    cam: [[652, [0, 640, 3], [T.L(2) - 0.5, 480, 1.5], [T.L(3) - 0.75, 640, 1.5], [drop - 0.7, 590, 1.6], [T.L(6) - 0.7, 640, 1.6]], [352, [0, 360, 3], [T.L(2) - 0.5, 270, 1.5], [T.L(3) - 0.75, 360, 1.5], [drop - 0.7, 320, 1.6], [T.L(6) - 0.7, 360, 1.6]], [1.09, [0, 1, 3], [T.L(2) - 0.5, 1.34, 1.5], [T.L(3) - 0.75, 1, 1.5], [drop - 0.7, 1.12, 1.6], [T.L(6) - 0.7, 1, 1.6]]],
    head: [[0, [T.S(0, 'guess') - 0.3, 16, 0.8], [w1, 0, 0.9], [press3, 10, 0.5], [back, 0, 0.8]], [0, [T.S(0, 'guess') - 0.3, -10, 0.8], [w1, 4, 0.9], ...at1.map((a, i) => [a, 2 + 7 * i, 0.4]), [T.L(4), 6, 0.8], [press3, -8, 0.5], [back, 0, 0.8], ...at2.map((a, i) => [a, 2 + 7 * i, 0.4]), [bye, 0, 0.9]], [0, [T.S(0, 'guess') - 0.3, -0.07, 0.8], [w1, 0.02, 0.9], [at1[0], 0.02, 0.5], [T.L(4), 0.02, 0.6], [press3, -0.05, 0.5], [back, 0.02, 0.8], [at2[0], 0.02, 0.5]]],
    licks: [0.9, T.S(0, 'have') - 0.5, T.L(2) + 0.6, at1[0] - 1, T.E(4) + 0.1, back + 0.1, bye + 0.3],
    skins: [[0, 0.01, s0, s0], band(0, at1[1] + 0.12), band(1, at1[2] + 0.12), band(2, at1[3] + 0.12), [press2 + 0.2, press2 + 1.35, s3, swapped, -130, end(3)], [press3 + 0.15, press3 + 0.75, swapped, NONE, -130, end(3)], band(0, at2[1] + 0.1, 0.4, t2), band(1, at2[2] + 0.1, 0.4, t2), band(2, at2[3] + 0.1, 0.45, t2)], face: skin(['gold', 'black'], true),
    art: (t) => {
      const title = 1 - go(t, 2.1, 0.45), shut = go(t, bye, 0.4), low = go(t, 2.2, 0.6), focus = between(t, T.L(2) + 0.15, T.E(2) + 0.4, 0.5), list = go(t, T.S(1, 'list'), 0.3) * (1 - go(t, T.E(1) + 0.3, 0.4));
      const m = ease(clamp((t - move) / 1.05)), row = (i) => (i === 2 ? mix(3, 1, m) : mix(i + 1, i + 2, m));
      // which line runs at this moment
      const runs = t < T.L(4) ? at1 : at2, on = (t >= at1[0] && t < T.E(3) + 0.5) || t >= at2[0], glide = runs.reduce((s, a, i) => (i ? s + go(t, a, 0.28) : s), 0), hot = (i) => (on ? clamp(1 - Math.abs(glide - i) * 1.6) : 0);
      const wave = (a, i) => clamp(1 - Math.abs(t - (a + i * 0.22)) * 2.2), lit = (i) => Math.max(list > 0 ? list * wave(T.S(1, 'line') - 0.25, i) : 0, wave(T.S(6, 'statements') - 0.15, i)), press1 = Math.max(...[press, press2, press3, at2[0] - 0.45].map((a) => (t >= a && t < a + 0.22 ? 1 : 0)));
      const quote = go(t, drop, 0.75), fell = t >= drop && t < back + 0.25, up = clamp((t - back + 0.15) / 0.4), WHITE = fell ? 'band("white' : B.white, red = between(t, wrong, back, 0.25);
      const src = [P, B.gold, B.red, B.white], lines = src.map((s, i) => { const upto = Math.floor(clamp((t - typed[i][0]) / typed[i][1]) * s.length), r = i ? row(i - 1) : 0, dim = i ? 1 - 0.66 * focus : 1, isWhite = i === 3; return d.row(r, isWhite ? WHITE : s, { n: 0, upto: isWhite && fell ? 1e4 : upto, o: dim, hot: Math.max(hot(r), lit(i), i ? 0 : focus * 0.9), card: isWhite ? clamp(4 * Math.sin(Math.PI * m)) : 0 }); });
      const nums = src.map((s, i) => (t >= typed[i][0] ? text(d.X - 24, d.Y(i) + d.size * 0.35, String(i + 1), { size: d.size * 0.82, mono: true, a: 'end', f: red > 0.5 && i === 1 ? ROSE : DIM, o: i ? 1 - 0.66 * focus : 1 }) : ''));
      const typing = typed.findIndex(([a, l]) => t >= a && t < a + l + 0.06), caret = t < w1 ? (t > 2.4 && Math.sin(t * 7) > -0.2 ? d.caret(0, 0) : '') : typing >= 0 ? d.caret(typing, Math.floor(clamp((t - typed[typing][0]) / typed[typing][1]) * src[typing].length)) : '';
      // the quotation mark falls into the sand, and comes back
      const qx = d.X + 11 * d.size * CH, qy = d.Y(1) + d.size * 0.35, fall = 1 - (1 - clamp((t - drop) / 0.8)) ** 1.6, way = up > 0 ? 1 - ease(up) : fall, rest = Math.max(0, t - drop - 0.8), sign = !fell ? '' : loose(mix(qx + 10, 868, way), mix(d.Y(1) + 2, 560, way) - 150 * Math.sin(Math.PI * way) * (1 - 0.4 * way) - 20 * Math.abs(Math.sin(rest * 8)) * Math.exp(-rest * 6), '"', mix(d.size, 118, way), 372 * way);
      const gap = fell ? code(qx + d.size * CH, qy, ')', { size: d.size, f: SUN }) + `<rect x="${(qx + 1.5).toFixed(1)}" y="${(d.Y(1) - 21).toFixed(1)}" width="${(d.size * CH - 1).toFixed(1)}" height="40" rx="5" fill="none" stroke="${ROSE}" stroke-width="3" stroke-dasharray="6 5" opacity="${(quote * (1 - up)).toFixed(2)}"/>` : '';
      const said = t >= at1[0] + 0.55 && t < press3 + 0.1 ? go(t, at1[0] + 0.55, 0.2) : t >= at2[0] + 0.2 ? go(t, at2[0] + 0.2, 0.2) : 0, error = go(t, wrong, 0.25) * (1 - go(t, back, 0.25));
      const under = (word, from, long, c) => { const u = go(t, T.S(2, word), 0.35) * (1 - go(t, T.E(2) + 0.35, 0.3)), x = d.X + from * d.size * CH; return u > 0 ? rect(x, d.Y(0) + d.size * 0.52, long * d.size * CH * u, 5, c, 2) : ''; };
      const glow = go(t, T.S(2, 'screen') - 0.1, 0.3) * (1 - go(t, T.E(2) + 0.4, 0.3)), body = lines.join('') + nums.join('') + caret + under('write', 0, 5, '#8fe6d4') + under('good', 6, 15, SUN) + gap + (on ? d.pointer(glide, 1) : '') + (red > 0 ? d.pointer(1, red, '#ff6f5e') : '') + d.run(press1, go(t, T.L(3) - 0.6, 0.35));
      const page = d.frame(low) + (glow > 0 ? `<rect x="${d.x + 5}" y="${d.y + d.dark() + 5}" width="${d.w - 10}" height="${d.low - 10}" rx="8" fill="none" stroke="${GOLD}" stroke-width="6" opacity="${glow.toFixed(2)}"/>` : '') + fade(1 - shut, body) + (low > 0.95 ? d.out([['Good morning!', said]]) + fade(error, d.out([['File "program.py", line 2', 1, INK], ['SyntaxError: unterminated string literal', 1, RED], ['(detected at line 2)', 1, RED]], { s: 23.4 })) : '');
      const u = (w) => pop(t, w), off = (a) => 1 - go(t, a, 0.35), sum = T.S(6, 'program') - 0.1, over = at2[0] - 0.5, lid = shut > 0 ? fade(shut, `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="12" fill="${INK}"/>`) + d.title('', 'Now it’s your turn', go(t, bye + 0.15, 0.35), 'Your first program') : '';
      const names = fade(off(T.E(1) + 0.35), brace(d.x + d.w - 43, d.Y(0) - 22, d.Y(3) + 22, go(t, T.S(1, 'program') - 0.1, 0.5))) + tag(936, 424, 'Program', u(T.S(1, 'program')), { o: off(T.E(1) + 0.35), to: [d.x + d.w - 7, (d.Y(0) + d.Y(3)) / 2] }) + (t > sum - 0.1 ? fade(off(over), brace(d.x + d.w - 43, d.Y(0) - 22, d.Y(3) + 12, go(t, sum, 0.45))) + tag(936, 424, 'Program', u(sum + 0.1), { o: off(over), to: [d.x + d.w - 7, (d.Y(0) + d.Y(3)) / 2 - 5] }) : '') + tag(806, 366, 'Statement', u(T.S(2, 'statement')), { o: off(T.E(2) + 0.45), to: [d.X + 22 * d.size * CH + 16, d.Y(0) + 4], size: 40 }) + tag(958, 452, 'SyntaxError', u(wrong), { o: off(back), to: [d.x + d.w - 14, d.y + d.dark() + 68], size: 42 }) + sign;
      return [page + (title > 0 ? d.title('Level 1', 'Your first program', title) : '') + lid, names];
    },
    sounds: [...typed.map(([a, l], i) => ['keys', a, 0.8, l, i ? 4 : 9]), ['pop', T.S(1, 'program'), 0.8], ['pop', T.S(2, 'statement'), 0.8], ['press', press, 1], ['tick', at1[0], 0.8], ...at1.slice(1).map((a) => ['brush', a + 0.12, 1, 0.55]), ['slide', move, 1, 1.0], ['press', press2, 1], ['brush', press2 + 0.2, 1, 1.1], ['drop', drop + 0.6, 0.8], ['press', press3, 1], ['low', wrong - 0.05, 0.9], ['pop', back + 0.15, 0.7], ['pop', T.S(6, 'program'), 0.7], ['tick', at2[0], 0.8], ...at2.slice(1).map((a) => ['brush', a + 0.1, 1, 0.4]), ['good', bye + 0.1, 0.8]],
  };
};
export * from './part1.js';
export * from './part2.js';
export * from './part3.js';
export * from './part4.js';
export * from './part5.js';
export * from './part6.js';
export * from './part7.js';
export * from './part8.js';
