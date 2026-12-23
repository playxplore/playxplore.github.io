// The films of levels 9 to 11. The moments (in seconds) follow the voice: see film/<name>.vtt.
import { C, data, clamp, mix, ease, go, pop, rnd, seq, nice, text, wide, word, row, g, scene, title, thread, arch, orb, cells, card, bars, slab, tower, wheel, film } from './kit.js';

const n2 = (x, d = 1) => x.toFixed(d).replace('-', '−'), soft = '#cfceff';

export function predict(t) {
  const T = (v) => data.predict.temps.find((x) => Math.abs(x.t - v) < 1e-6), one = T(1), top5 = data.machine.journey.top;
  const mixed = (v) => { const a = Math.floor(v * 10 + 1e-6) / 10, A = T(+a.toFixed(1)), B = T(+Math.min(2, a + 0.1).toFixed(1)), u = clamp((v - a) * 10); return [...A.top.map(([w, x], i) => [w.trim(), Math.max(0.02, mix(x, B.top[i][1], u))]), ['the rest', Math.max(0.02, mix(A.rest, B.rest, u))]]; };
  const scores = () => {
    const n = Math.round(50257 * go(t, 1.2, 4.2)), u = go(t, 6.5, 1.2);
    return g(1 - u, seq(96, (i) => { const h = (30 + 190 * rnd(i * 3.7) ** 2) * go(t, 1 + i * 0.03, 0.5); return `<rect x="${161 + i * 10}" y="${460 - h}" width="6" height="${h}" rx="3" fill="${i % 3 ? C.violet : C.cyan}"/>`; }) + text(640, 535, `${n.toLocaleString('en')} tokens, one score each`, { size: 32, f: C.gold }))
      + g(u, bars(top5.map((x) => [x.word, x.chance, `${x.chance.toFixed(1)}%`]), { x: 470, y: 190, w: 480, step: 68, most: 16, u: go(t, 6.9, 1.3), hot: t > 9.1 ? 0 : -1, size: 32 })) + `<rect x="250" y="174" width="800" height="68" rx="18" fill="none" stroke="${C.gold}" stroke-width="4" opacity="${go(t, 9.6, 0.4)}"/>`;
  };
  const spin = () => {      // it lands on "scared"
    const u = clamp((t - 13.2) / 3.6), turn = mix(0, 1440 + 334, 1 - (1 - u) ** 3), hit = pop(t, 16.9);
    return wheel(640, 356, 194, mixed(1), turn) + word(1010, 356, 'scared', { f: C.gold, size: 46, k: hit });
  };
  const heat = () => {
    const v = t < 23.6 ? mix(1, 0.3, go(t, 20.3, 1.4)) : mix(0.3, 1.8, go(t, 23.6, 1.5)), p = (v - 0.1) / 1.9, col = v < 0.9 ? C.cyan : v > 1.1 ? C.pink : C.word;
    return wheel(450, 356, 194, mixed(v)) + `<rect x="858" y="190" width="24" height="300" rx="12" fill="#ffffff22"/><rect x="858" y="${490 - 300 * p}" width="24" height="${300 * p}" rx="12" fill="${col}"/>` + orb(870, 490 - 300 * p, 20, col) + text(920, 500 - 300 * p, v.toFixed(1), { size: 40, a: 'start', f: col }) + text(870, 545, 'temperature', { size: 28, f: soft })
      + text(1000, 250, 'hot: more surprises', { size: 26, a: 'start', f: C.pink, o: go(t, 24) }) + text(1000, 460, 'cold: plays it safe', { size: 26, a: 'start', f: C.cyan, o: go(t, 21) * (1 - go(t, 23.5)) });
  };
  const loop = () => {
    const W = ['scared', 'to', 'do', 'so', '.'], S = [27, 29.2, 31.2, 32.2, 33.1], k = S.filter((s) => t >= s).length, line = ['it', 'was', 'too', ...W], x = row(line, 640, 36, 12), fly = (i) => go(t, S[i], 0.6);
    return thread([[640, 262], [1120, 230], [1180, 480], [x[2 + Math.max(1, k)], 480]], { c: C.gold, w: 5, t: t * 1.5, sparks: 4, o: 0.75 }) + thread([[x[0], 480], [90, 470], [130, 230], [560, 262]], { c: C.cyan, w: 5, t: t * 1.5, sparks: 4, o: 0.75 }) + tower(640, 344, { w: 86, step: 13, lit: Math.floor(t * 9) % 12 }) + text(640, 440, 'GPT-2', { size: 28, f: soft })
      + line.map((w, i) => (i < 3 ? word(x[i], 512, w, { size: 36 }) : word(mix(640, x[i], fly(i - 3)), mix(300, 512, fly(i - 3)), w, { size: 36, f: C.gold, k: fly(i - 3) }))).join('');
  };
  const ask = () => { const u = go(t, 36.6, 0.5); return g(1 - u, seq(40, (i) => { const h = 40 + 170 * rnd(i * 3.7 + 0) ** 2; return `<rect x="${342 + i * 15}" y="${440 - h}" width="9" height="${h}" rx="4" fill="${C.violet}" opacity=".6"/>`; }) + text(640, 380, '?', { size: 190, f: C.gold })) + g(u, valley() + orb(...ball(1 - go(t, 36.8, 2.3) * 0.95), 24, C.gold)); };
  return film(t, 39.3, title(t, [[0.3, 6.5, 'A score for every token'], [6.5, 12.6, 'Softmax turns scores into chances'], [12.6, 18.4, 'Then pick one'], [18.4, 26.3, 'Temperature changes the wheel'], [26.3, 34.1, 'One piece at a time'], [34.1, 36.6, 'How did it learn its scores?'], [36.6, 40, 'Next: training']])
    + scene(t, 0.2, 12.7, scores) + scene(t, 12.6, 18.55, spin) + scene(t, 18.45, 26.4, heat) + scene(t, 26.3, 34.25, loop) + scene(t, 34.15, 40, ask));
}

// the landscape of the loss. s: how far the ball is from the lowest point, −1 to 1
const VY = (s) => 500 - 265 * s * s;
const ball = (s) => [640 + s * 430, VY(s) - 27];
const valley = () => seq(7, (k) => { const d = k * 11, path = 'M' + Array.from({ length: 61 }, (_, i) => { const s = -1.12 + i * 2.24 / 60; return `${(640 + s * 430 + d * 1.3).toFixed(1)},${(VY(s) - d).toFixed(1)}`; }).join('L'); return `<path d="${path}" fill="none" stroke="${k ? C.violet : C.cyan}" stroke-width="${k ? 3 : 8}" stroke-linecap="round" opacity="${k ? 0.75 - k * 0.09 : 1}"/>`; });
const wrap = (s, n) => { const out = ['']; for (const ch of s) { if (ch === '\n') { out.push(''); continue; } if (out.at(-1).length >= n) { const cut = out.at(-1).lastIndexOf(' '), rest = cut > n * 0.55 ? out.at(-1).slice(cut + 1) : ''; if (rest) out[out.length - 1] = out.at(-1).slice(0, cut); out.push(rest); } out[out.length - 1] += ch; } return out; };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const typed = (s, x, y, { size = 34, n = 34, u = 1 } = {}) => wrap(s.slice(0, Math.round(s.length * u)), n).map((l, i) => `<text x="${x}" y="${y + i * size * 1.5}" font-family="Menlo,monospace" font-size="${size}" font-weight="600" fill="#eef0ff" xml:space="preserve">${esc(l)}</text>`).join('');

export function training(t) {
  const run = data.training.runs.good, S = run.samples;
  const start = () => {
    const u = go(t, 3.3, 0.7);
    return seq(60, (i) => { const x = 235 + (i % 12) * 74, y = mix(210, 176, u) + Math.floor(i / 12) * mix(74, 38, u), a = rnd(i) * 6.28 + (rnd(i + 9) - 0.5) * 2 * go(t, 0.5, 2.5) * 5, r = mix(27, 15, u); return `<circle cx="${x}" cy="${y}" r="${r}" fill="#1b1d55" stroke="${C.line}" stroke-width="3"/><path d="M${x},${y}l${(Math.cos(a) * r * 0.7).toFixed(1)},${(Math.sin(a) * r * 0.7).toFixed(1)}" stroke="${[C.cyan, C.gold, C.pink][i % 3]}" stroke-width="5" stroke-linecap="round"/>`; })
      + g(u, card(240, 386, 800, 176) + typed(S[0].text.slice(0, 84), 280, 440, { size: 30, n: 40, u: go(t, 4.3, 1.8) }));
  };
  const round = () => {
    const names = [['Guess', C.cyan], ['Measure', C.pink], ['Nudge', C.gold]], P = [0, 1, 2].map((i) => { const a = -Math.PI / 2 + i * 2.0944; return [640 + 250 * Math.cos(a), 372 + 172 * Math.sin(a)]; }), fast = go(t, 16.4, 1.4), phase = t < 16.4 ? null : (t - 16.4) * 0.9 + (t - 16.4) ** 2 * 0.9, now = phase == null ? (t < 8.2 ? -1 : t < 9.5 ? 0 : t < 12.1 ? 1 : 2) : Math.floor(phase * 3) % 3;
    const ring = `<ellipse cx="640" cy="372" rx="250" ry="172" fill="none" stroke="${C.line}" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round" stroke-dashoffset="${-(t * 30 + (phase || 0) * 240)}" opacity="${go(t, 6.9)}"/>`;
    const inside = t < 9.5 ? text(640, 372, 'The Fox saw the …', { size: 28, o: go(t, 8.2) }) + text(640, 414, 'wolf?', { size: 38, f: C.cyan, o: go(t, 8.6) }) : t < 12.05 ? text(640, 360, 'wolf ≠ grapes', { size: 32, f: C.pink }) + text(640, 408, 'How wrong? That’s the loss', { size: 25, f: soft, o: go(t, 10.8) }) : t < 16.4 ? seq(5, (i) => { const x = 520 + i * 60, a = -2.2 + rnd(i) * 1.4 + 0.7 * ease((t - 12.4 - i * 0.35) / 1.4) * (i % 2 ? 1 : -1); return `<circle cx="${x}" cy="382" r="23" fill="#1b1d55" stroke="${C.gold}" stroke-width="3"/><path d="M${x},382l${Math.cos(a) * 16},${Math.sin(a) * 16}" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>`; }) : text(640, 392, 'again', { size: mix(38, 54, fast), f: C.gold }) + text(640, 436, 'and again', { size: 30, f: soft, o: fast });
    return ring + inside + names.map(([s, f], i) => word(P[i][0], P[i][1], s, { size: 36, f: now === i ? f : C.deep, k: pop(t, 6.9 + i * 0.2) * (now === i ? 1.12 : 1) })).join('');
  };
  const roll = () => {
    let s, trail = [], note = '', no = 0;
    if (t < 24.3) { const k = clamp((t - 21.1) / 3), step = Math.min(7, Math.floor(k * 8)), u = ease((k * 8 - step) * 1.6), at = (n) => -0.92 * 0.6 ** n; s = t < 21.1 ? at(0) : mix(at(step), at(step + 1), u); trail = Array.from({ length: step + 1 }, (_, n) => at(n)); note = t > 21 ? 'one step at a time' : 'high: a big mistake. low: a small one'; }
    else if (t < 26.35) { const k = (t - 24.5) * 5, at = (n) => -0.92 + n * 0.014; s = at(Math.max(0, k)); trail = Array.from({ length: Math.max(1, Math.floor(k)) }, (_, n) => at(n)); note = 'steps too small'; no = 1; }
    else { const k = clamp((t - 26.6) / 2.2) * 4, n = Math.min(3, Math.floor(k)), at = (m) => (m % 2 ? 0.86 : -0.86) * (1 - 0.02 * m), u = ease(k - n); s = mix(at(n), at(n + 1), u); const [x, y] = ball(s); note = 'steps too big'; no = 1; return valley() + text(640, 562, note, { size: 32, f: C.pink }) + orb(x, y - Math.sin(u * Math.PI) * 50, 25, C.gold); }
    const [x, y] = ball(s); return valley() + trail.map((v) => { const [a, b] = ball(v); return `<circle cx="${a}" cy="${b}" r="6" fill="#fff" opacity=".7"/>`; }).join('') + orb(x, y, 25, C.gold) + text(640, 562, note, { size: 32, f: no ? C.pink : soft });
  };
  const learn = () => {
    const M = [29.1, 31, 32.2, 33, 33.7, 34.3], k = Math.max(0, M.filter((m) => t >= m).length - 1), s = S[k], X = (v) => 150 + v / 1500 * 400, Y = (v) => 190 + (1 - v / 5.2) * 320, st = t >= 34.3 ? 1500 : mix(S[k].step, S[Math.min(5, k + 1)].step, clamp((t - M[k]) / ((M[k + 1] || 99) - M[k]))), pts = run.curve.filter((c) => c[0] <= st), last = pts.at(-1);
    return `<path d="M150,190V510H565" fill="none" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/><polyline points="${pts.map((c) => `${X(c[0]).toFixed(1)},${Y(c[1]).toFixed(1)}`).join(' ')}" fill="none" stroke="${C.cyan}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>` + orb(X(last[0]), Y(last[1]), 13, C.gold) + text(150, 172, 'loss', { size: 25, f: soft }) + text(565, 548, `step ${s.step.toLocaleString('en')}`, { size: 28, f: C.gold, a: 'end' })
      + card(620, 190, 540, 320) + typed(s.text, 654, 246, { size: 26, n: 30 });
  };
  return film(t, 36.03, title(t, [[0.3, 6.7, 'It starts out random'], [6.7, 18.7, 'Training is a loop'], [18.7, 24.25, 'Downhill, step by step'], [24.25, 26.35, 'Too small: it crawls'], [26.35, 28.9, 'Too big: it jumps over'], [28.9, 37, 'Our own tiny model']])
    + scene(t, 0.2, 6.85, start) + scene(t, 6.75, 18.8, round) + scene(t, 18.75, 28.95, roll) + scene(t, 28.9, 37, learn));
}

export function machine(t) {
  const J = data.machine.journey, tok = J.tokens.map((x) => nice(x.text.trim())), fact = data.machine.facts.find((x) => /telephone/.test(x.prompt));
  const parts = () => { const P = [['tokens', C.word, 500], ['lists + places', C.cyan, 432], ['twelve floors', C.violet, 316], ['scores', C.pink, 200], ['chances', C.gold, 154]]; return thread([[640, 560], [640, 130]], { c: C.line, w: 6, t, sparks: 5, u: go(t, 2, 0.8) }) + [['tokens', C.word, 518], ['lists and places', C.cyan, 446]].map(([s, f, y], i) => word(640, y, s, { f, size: 32, k: pop(t, 0.5 + i * 0.25) })).join('') + tower(640, 372, { up: (t - 0.9) * 14, w: 104, step: 11, lit: t > 2.2 ? Math.floor(t * 8) % 12 : -1 }) + word(640, 168, 'scores and chances', { f: C.gold, size: 32, k: pop(t, 1.7) }); };
  const cut = () => {
    const joined = 1 - go(t, 4.5, 0.6), x = row(tok, 640, 24, 8), x0 = row(tok, 640, 24, -14), lists = go(t, 6.9, 0.6);
    return tok.map((w, i) => { const X = mix(x[i], x0[i], joined); return thread([[X, 262], [X, 330]], { c: C.line, w: 3, u: go(t, 6.9 + i * 0.05, 0.4), run: false }) + word(X, 216, w, { size: 24, f: i % 2 ? C.gold : C.cyan, k: go(t, 4.2, 0.3) }) + text(X, 278, J.tokens[i].id, { size: 20, f: soft, o: go(t, 5.1 + i * 0.08) * (1 - lists) }) + cells(X, 320, i + 2, { n: 7, s: 19, u: go(t, 7 + i * 0.05, 0.7) }) + g(go(t, 8.7 + i * 0.06), cells(X, 320, i + 60, { n: 7, s: 19, c: C.gold, o: 0.6 }) + orb(X, 520, 16, C.gold) + text(X, 527, i + 1, { size: 19, f: C.night })); }).join('')
      + text(640, 440, '11 tokens', { size: 44, f: C.gold, o: go(t, 5.6) * (1 - lists) });
  };
  const up = () => {
    const k = clamp((t - 10.7) / 5) * 12, f = Math.min(11, Math.floor(k)), y = 520 - k * 26, best = J.floors[f], a = go(t, 12.2, 0.5), b = go(t, 13.7, 0.5), X = [805, 905, 1005];
    return tower(370, 506, { lit: f, w: 140, step: 26 }) + thread([[590, 548], [590, y]], { c: C.gold, w: 6, t }) + orb(590, y, 17, C.gold) + word(910, 185, best[0], { size: 38, f: f === 11 ? C.gold : C.word }) + text(910, 248, `best guess after floor ${f + 1}`, { size: 25, f: soft })
      + g(a, card(700, 420, 420, 118, { s: C.pink }) + [0, 1].map((i) => thread(arch(X[2], 498, X[i], 498, 60), { c: C.pink, w: 5, t, sparks: 1 })).join('') + X.map((x) => orb(x, 498, 10, C.word)).join('') + text(1140, 486, 'attention', { size: 25, a: 'start', f: C.pink })) + g(b, card(700, 284, 420, 112, { s: C.cyan }) + X.map((x, i) => thread([[x, 376], [x, 304]], { c: C.cyan, w: 4, t: t + i * 0.2, sparks: 1 }) + orb(x, 340, 14, C.cyan)).join('') + text(1140, 348, 'network', { size: 25, a: 'start', f: C.cyan }));
  };
  const out = () => { const u = go(t, 18.9, 0.9), win = go(t, 21.4, 0.5); return g((1 - win) * (1 - u), J.top.map((x, i) => text(600, 217 + i * 68, x.word, { size: 36, a: 'end', o: go(t, 16.4 + i * 0.15) }) + text(660, 217 + i * 68, n2(Math.round(x.score * 10) / 10), { size: 36, a: 'start', f: C.cyan, o: go(t, 16.6 + i * 0.15) })).join('')) + g((1 - win) * u, bars(J.top.map((x) => [x.word, x.chance, `${x.chance.toFixed(1)}%`]), { x: 470, y: 190, w: 480, step: 68, most: 16, u, size: 32 })) + word(640, 350, 'scared', { size: mix(50, 84, win), f: C.gold, k: pop(t, 21.4) }) + text(640, 470, `${J.top[0].chance.toFixed(1)}%`, { size: 38, f: soft, o: win }); };
  const wrong = () => {
    const P = ['a', 'man', 'named', 'John', 'D.', 'Rockefeller'], x = row(P, 640, 36), u = go(t, 25.5, 0.5);
    return g(1 - u, tower(640, 420, { w: 110, step: 17, lit: Math.floor(t * 8) % 12 }) + [['true?', 330], ['false?', 950]].map(([s, a], i) => word(a, 340, s, { size: 40, f: C.deep, r: i ? 6 : -6, k: pop(t, 23.4 + i * 0.3) }) + text(a, 430, 'nobody checks', { size: 26, f: C.pink, o: go(t, 24.1) })).join('')) + g(u, text(640, 240, 'The inventor of the telephone was …', { size: 40 }) + P.map((w, i) => word(x[i], 340, w, { size: 36, f: C.gold, k: pop(t, 26.6 + i * 0.42) })).join('') + word(640, 490, 'Not true. Alexander Graham Bell is usually named.', { size: 27, f: C.pink, k: pop(t, 29.2, 0.4) }));
  };
  const last = () => {
    const P = fact.pieces.slice(0, 7), k = Math.min(6, Math.floor(clamp((t - 30.3) / 2.7) * 7)), end = go(t, 33.2, 0.5), x = row(P.map((p) => p[0].trim()), 640, 34);
    return g(1 - end, P.map((p, i) => (i > k ? '' : word(x[i], 300, p[0].trim(), { size: 34, f: i === k ? C.gold : C.word, k: pop(t, 30.3 + i * 0.386, 0.3) }))).join('') + text(640, 430, `chance of this piece: ${P[k][1]}%`, { size: 34, f: C.gold }) + text(640, 480, 'likely enough, so out it comes', { size: 27, f: soft })) + g(end, tower(640, 452, { w: 130, step: 21, lit: Math.floor(t * 8) % 12 }));
  };
  return film(t, 36.03, title(t, [[0.3, 4.1, 'The whole machine'], [4.1, 6.8, 'Eleven tokens'], [6.8, 10.3, 'Lists of numbers, plus places'], [10.3, 16.1, 'Up twelve floors'], [16.1, 18.8, 'A score for every token'], [18.8, 21.3, 'Softmax: scores become chances'], [21.3, 22.7, 'Out comes one word'], [22.7, 25.5, 'But nothing checks facts'], [25.5, 30.1, 'So it can make things up'], [30.1, 33.2, 'It writes what sounds likely'], [33.2, 37, 'And now you know how']])
    + scene(t, 0.2, 4.2, parts) + scene(t, 4.1, 10.4, cut) + scene(t, 10.3, 16.2, up) + scene(t, 16.1, 22.8, out) + scene(t, 22.7, 30.2, wrong) + scene(t, 30.1, 37, last));
}
