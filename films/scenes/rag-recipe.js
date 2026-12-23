// The recipe: finder, packer, writer on one line, and a wrong answer that began at the finder.
import { P } from './rag-pages.js';
import { NAVY, ORANGE, BRICK, GREEN, YELLOW } from './rag-pages.js';
export default {
  titles: (T) => [['Three parts', T.W(0, 'three'), T.E(0) + 0.1], ['Retrieval', T.W(1, 'finder'), T.E(1)], ['Augmented', T.W(2, 'packer'), T.E(2)], ['Generation', T.W(3, 'writer'), T.E(3)], ['Look into the machines', T.W(4, 'look'), T.total - 0.3]],
  sfx: (T) => [['pop', T.L(0) + 0.3, 0.3], ['pop', T.L(0) + 0.7, 0.3], ['pop', T.L(0) + 1.1, 0.3], ['whoosh-short', T.L(1), 0.25], ['click', T.W(2, 'puts'), 0.4], ['typing', T.W(3, 'reads'), 0.25], ['chime', T.W(3, 'answers') + 0.3, 0.2], ['error', T.L(4), 0.25], ['ping', T.W(4, 'finder'), 0.3]],
  scene(S) {
    const { L, W, E } = S, A = S.place(0), X = [-7, 0, 7], parts = ['finder', 'packer', 'writer'].map((n, i) => { const m = S.put(S.machine(n, 1.45), X[i], 0, 0, A); S.pop(m, 0.25 + i * 0.4); const s = S.put(S.sign(['Finder', 'Packer', 'Writer'][i], { c: [NAVY, ORANGE, BRICK][i], s: 0.95 }), X[i], i === 2 ? 4.7 : 3.75, 0, A); S.pop(s, 0.4 + i * 0.4); return m; });
    S.route([[-12, -1.4], [-7, -1.4], [0, -1.4], [7, -1.4], [12, -1.4]], A, 0.6, 1.6); S.cam(0, { h: 14, y: 0.9 }, 0, 0);
    const q = S.put(S.sign('?', { c: YELLOW, s: 1.2 }), -12, -2.6, 0.3, A); S.cam(0, { x: -6, h: 10.5, y: 0.4 }, L(1) - 0.3); S.go(q, { x: -8.6 }, L(1) - 0.2, 0.8); S.work(parts[0], L(1), E(1) - 0.6); const pg = S.put(S.paper(...P.boats, 1.05), -5.6, -2.9, 0.4, A); S.pop(pg, W(1, 'page') - 0.1);
    S.cam(0, { x: 0.4, h: 12, y: 0.4 }, L(2) - 0.3); S.go(q, { x: 0.9, y: -3.6, z: 0.8, s: 0.85 }, L(2) - 0.1, 0.9); S.go(pg, { x: -0.5, y: -2.9 }, L(2) - 0.1, 0.9); S.work(parts[1], W(2, 'puts') - 0.2, E(2) - 0.4);
    S.cam(0, { x: 5.2, h: 12, y: 0.6 }, L(3) - 0.3); S.go(pg, { x: 5.8 }, L(3) - 0.1, 0.9); S.go(q, { x: 7.2 }, L(3) - 0.1, 0.9); S.work(parts[2], W(3, 'reads') - 0.3, E(3)); const a = S.put(S.sign('15:30', { c: GREEN, s: 1.25 }), 10.2, -2.7, 0.5, A); S.pop(a, W(3, 'answers')); S.flagAt(parts[2], 0x35e0b8, W(3, 'answers'));
    S.cam(0, { h: 14, y: 0.3 }, L(4) - 0.3, 1.2); [q, pg, a].forEach((o) => S.gone(o, L(4) - 0.2)); S.flagAt(parts[2], 0xff2f50, L(4)); parts.forEach((m, i) => S.ringAt(X[2 - i], 1.1, 2.7, A, W(4, 'one') - 0.2 + i * 0.45, { c: i === 2 ? BRICK : NAVY }));
  } };
