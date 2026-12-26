// The films of part 9, "Choose and explain", and the picture for the door of the final boss
import { clamp, mix, ease, go, pop, between, along, fade, text, sign, cabinet, center, board, cable, typed, mark, tag, door, card, key, zone, pen, top, rnd, GREEN, ORANGE, DIM, CREAM, RED } from './kit.js';
import { drum, paper } from './data.js';
import { pail } from './compute.js';

/* ---------- level 39: AWS, Azure or Google Cloud? ---------- */
export const whichcloud = (T) => {
  const X = [240, 640, 1040], N = ['AWS', 'Azure', 'Google Cloud'], C = ['#c8541f', '#2f6f9f', '#1d6b57'], S = [['S3', 'EC2', 'Lambda'], ['Blob Storage', 'Virtual Machines', 'Functions'], ['Cloud Storage', 'Compute Engine', 'Cloud Run functions']];
  const wrong = T.S(0, 'wrong') - 0.2, b = [T.S(1, 'bucket') - 0.2, T.S(1, 'server') - 0.2, T.S(1, 'function') - 0.2], nam = T.S(1, 'names') - 0.3, ask = T.L(2) - 0.35, Q = [[T.S(2, 'data') - 0.2, 'Where does the data stay?'], [T.S(3, 'team') - 0.2, 'What does the team know?'], [T.S(4, 'contracts') - 0.2, 'Which contracts are there?']], lock = T.L(5) - 0.35, li = T.S(5, 'lock-in') - 0.2, mu = T.L(6) - 0.35, dbl = T.S(6, 'doubles') - 0.2;
  return {
    after: 2.6, poster: T.E(1) - 0.1, sounds: [...X.map((_, i) => ['stone', 0.2 + i * 0.15, 0.45]), ['low', wrong, 0.5], ...b.map((a) => ['pop', a, 0.5]), ['press', nam, 0.5], ...Q.map(([a]) => ['press', a, 0.6]), ['low', li + 0.2, 0.6], ['stone', dbl, 0.6]],
    art(t) {
      const g = pen(), a = 1 - go(t, ask, 0.35), q = go(t, ask + 0.2, 0.35) * (1 - go(t, lock, 0.35)), l = go(t, lock + 0.2, 0.35) * (1 - go(t, mu, 0.35)), m = go(t, mu + 0.2, 0.35);
      fade(a, () => X.forEach((x, i) => { zone(x - 175, 190, 350, 365, N[i], go(t, 0.1 + i * 0.15, 0.4), { c: '#1a2444' }); const nm = go(t, nam, 0.35); fade(go(t, b[0], 0.35), () => pail(x - 108, 290, 0.44, '', C[i], 1)); fade(go(t, b[1], 0.35), () => cabinet(x - 108, { s: 0.52, y: 448 })); fade(go(t, b[2], 0.35), () => text(x - 108, 515, 'λ', { size: 54, w: 700, f: ORANGE })); [300, 412, 502].forEach((y, k) => text(x - 58, y, S[i][k], { size: i === 2 && k === 2 ? 21 : 24, a: 'left', w: 700, o: nm })); }));
      fade(q, () => Q.forEach(([w, s], i) => { tag(640, 230 + i * 104, `${i + 1}. ${s}`, go(t, w, 0.35), { w: 620, size: 34, h: 76, hot: i === 0 }); }));
      fade(l, () => { zone(150, 210, 430, 340, 'Today', 1, { c: '#1a2444' }); zone(800, 210, 330, 340, 'Somewhere else', 1, { c: '#1a2444' }); cabinet(230, { s: 0.8, y: 532 }); drum(340, 470, 0.66, 1); pail(460, 470, 0.72, '', '#c8541f', 1); const p = go(t, lock + 0.7, 0.7); [350, 390, 430].forEach((y) => cable([[580, y], [580 + 220 * p, y]], { u: 1, w: 7, run: 0 })); mark(690, 390, false, go(t, li + 0.2, 0.25), 3); });
      fade(m, () => { const two = go(t, dbl - 0.5, 0.4); [[190, 1], [700, two]].forEach(([x, o], i) => fade(o, () => { zone(x, 210, 390, 345, i ? 'Cloud 2' : 'Cloud 1', 1, { c: '#1a2444' }); ['Network', 'Rights', 'Bill', 'Alerts'].forEach((s, k) => tag(x + 195, 278 + k * 68, s, go(t, (i ? dbl : mu + 0.3) + k * 0.1, 0.3), { w: 260, size: 27, h: 52, hot: i })); })); });
      sign(640, 104, 'Which is the best?', go(t, 0.1, 0.4) * (1 - go(t, nam - 0.4, 0.3)), { size: 38 }); mark(870, 112, false, go(t, wrong, 0.2) * (1 - go(t, nam - 0.4, 0.3)), 2); sign(640, 104, 'Same ideas, other names', pop(t, nam, 0.5) * a, { size: 38 }); sign(690, 116, 'Lock-in', pop(t, li, 0.5) * (1 - go(t, mu - 0.1, 0.3)), { size: 42 }); sign(640, 104, 'Multi-cloud', pop(t, T.S(6, 'Multi-cloud') - 0.1, 0.5), { size: 40 });
    },
  };
};
