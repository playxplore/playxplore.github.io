// The problem: guess the next word, why older models lost the beginning, and what the Transformer changed.
const WORDS = ['The', 'animal', 'didn’t', 'cross', 'the', 'street', 'because', 'it', 'was', 'too'];
export default {
  titles: (T) => [['What comes next?', T.W(0, 'because'), T.W(1, 'that') - 0.1], ['GPT-2 guesses the next word', T.W(1, 'guesses'), T.E(1)], ['Older models: a whisper line', T.L(2) + 0.2, T.W(2, 'and')], ['One small memory', T.W(2, 'squeezed'), T.E(2)], ['The first words fade', T.W(3, 'first'), T.E(3)], ['2017: the Transformer', T.W(4, 'transformer') - 0.5, T.W(4, 'look')], ['It looks back at every word', T.W(4, 'straight'), T.E(4)], ['Which words matter?', T.W(5, 'which'), T.W(5, 'follow') - 0.1], ['Follow this sentence', T.W(5, 'follow'), T.total - 0.3]],
  sfx: (T) => [['pop', T.W(0, 'animal'), 0.2], ['pop', T.W(0, 'street'), 0.2], ['pop', T.E(0), 0.3], ['sparkle', T.W(1, 'guesses'), 0.18], ['whoosh', T.L(2), 0.25], ...[0, 1, 2, 3].map((i) => ['whoosh-short', T.W(2, 'read') + i * 0.95, 0.2]), ['whoosh', T.L(4), 0.25], ['chime', T.W(4, 'straight'), 0.22], ['pop', T.W(5, 'follow')]],
  scene(S) {
    const { L, E, W, tl, C } = S, SIZE = 0.44;
    const wide = (w) => Math.max(0.95, w.length * 0.235 + 0.62);
    const bead = (w, { color = C.ink, ink = C.white, s = 1 } = {}) => { const g = S.slab(wide(w), 0.86, (c, cw, ch) => S.type(c, w, cw / 2, ch / 2, { size: SIZE, w: 600, color: ink, a: 'center' }), { color, r: 0.43, d: 0.42 }); g.scale.setScalar(s); g.len = wide(w); return g; };
    const string = (words, x, y, z, make) => { const total = words.reduce((a, w) => a + wide(w) + 0.2, -0.2); let at = x - total / 2; return words.map((w, i) => { const b = make(w, i); S.put(b, at + b.len / 2, y, z); at += b.len + 0.2; return b; }); };
    const gapBead = (s) => bead('  ?  ', { color: C.lime, ink: C.ink, s });

    // 1. the sentence, word by word, on two threads
    const spoken = ['the', 'animal', "didn't", 'cross', 'the', 'street', 'because', 'it', 'was', 'too'], when = spoken.map((w, i) => W(0, w, i === 4 ? 1 : 0));
    const t1 = S.rod([-5.2, 4.1, 0], [5.2, 4.1, 0], 0.05, C.red), t2 = S.rod([-5.2, 2.5, 0], [5.2, 2.5, 0], 0.05, C.red); t1.grow(0.15, 0.7); t2.grow(W(0, 'because') - 0.3, 0.5);
    const top = string(WORDS.slice(0, 6), 0, 4.1, 0, (w) => bead(w)), low = string([...WORDS.slice(6), '  ?  '], 0, 2.5, 0, (w) => (w.includes('?') ? gapBead() : bead(w)));
    [...top, ...low.slice(0, 4)].forEach((b, i) => S.pop(b, when[i], 0.45)); const gap = low[4]; S.pop(gap, E(0) + 0.05);
    tl.to(gap.position, { y: 2.85, duration: 0.24, repeat: 5, yoyo: true, ease: 'sine.inOut' }, W(1, 'fill'));
    // GPT-2's three likeliest words, from data/problem.json
    [['scared', '14.8%'], ['close', '7.1%'], ['dangerous', '6.8%']].forEach(([w, n], i) => { const c = S.slab(3.1, 0.82, (g, cw, ch) => { S.type(g, w, 40, ch / 2, { size: 0.38, w: 800 }); S.type(g, n, cw - 40, ch / 2, { size: 0.38, a: 'right' }); }, { color: i ? C.white : C.lime }); S.put(c, (i - 1) * 3.5, 0.75, 1); S.slide(c, { y: -2.4 }, W(1, 'guesses') + i * 0.13); });

    // 2. the whisper line: the message moves on, and its beginning fades
    const X = 34, xs = [-5.6, -2.8, 0, 2.8, 5.6].map((x) => X + x), people = xs.map((x, i) => S.person([0, 1, 2, 0, 1][i], x, 0, 0.92));
    S.look(X, L(2) - 0.3, 1.1); people.forEach((p, i) => S.feel(p, { lx: i ? -0.8 : 0.6, smile: 0.6 }, L(2)));
    const note = S.slab(3.7, 1.72, (g, cw, ch, v = 0) => { const k = Number(v) / 100, ROWS = [WORDS.slice(0, 3), WORDS.slice(3, 6), WORDS.slice(6)]; let n = 0; g.font = '600 74px Barlow'; ROWS.forEach((r, ri) => { S.type(g, '', 0, 0, { size: 0.36 }); const w = r.map((x) => g.measureText(x).width), sum = w.reduce((a, b) => a + b, 0) + (r.length - 1) * 17; let x = cw / 2 - sum / 2; r.forEach((s, j) => { g.globalAlpha = Math.max(0.05, 1 - k * 1.12 * (1 - n / 9)); S.type(g, s, x, 66 + ri * 104, { size: 0.36, w: 600 }); x += w[j] + 17; n++; }); }); g.globalAlpha = 1; }, { r: 0.22, d: 0.2, arg: 0 });
    const over = (i) => Math.max(X - 4.45, Math.min(X + 4.45, xs[i])); S.put(note, over(0), 4.35, 0.5); S.pop(note, W(2, 'whisper')); const hop = (i) => W(2, 'read') + (i - 1) * 0.95;
    S.count(note, 0, 100, hop(1), E(2) + 0.3 - hop(1), (v) => String(Math.round(v / 2) * 2), 'none');
    for (let i = 1; i < 5; i++) { S.arc(note, [over(i), 4.35, 0.5], hop(i), 0.62, 0.2); S.feel(people[i - 1], { lx: 0.9 }, hop(i)); S.nod(people[i], hop(i) + 0.62); S.feel(people[i], { lx: 0, ly: 0.7 }, hop(i) + 0.5); }
    tl.to(note.scale, { x: 0.8, y: 0.8, z: 0.8, duration: 0.5, ease: 'power2.inOut' }, W(2, 'squeezed'));
    const last = people[4]; S.cam({ x: X + 2.9, tx: X + 2.9, z: 11, y: 3.6, ty: 3.4 }, L(3) - 0.2, 0.9); tl.to(note.scale, { x: 1, y: 1, z: 1, duration: 0.5 }, L(3)); S.feel(last, { smile: -0.35, brow: -0.05, lx: -0.2, ly: 0.8 }, W(3, 'first')); S.shake(last, W(3, 'faded'));

    // 3. the Transformer: the last word reaches every earlier word at once
    const Y = 68, nine = WORDS.slice(0, 9), spots = nine.map((_, i) => { const a = Math.PI * (0.985 - i * 0.97 / 8); return [Y + Math.cos(a) * 5.7, 1.05 + Math.sin(a) * 3.75, -0.4]; });
    S.look(Y, L(4) - 0.3, 1.1); S.floorTo('#f6d98a', L(4) - 0.2);
    const ring = nine.map((w, i) => { const b = bead(w); S.put(b, ...spots[i]); S.drop(b, L(4) + 0.1 + i * 0.1, 5, 0.6); return b; });
    const too = bead('too', { color: C.red }); S.put(too, Y, 1.05, 0.7); too.scale.setScalar(1.35); S.pop(too, W(4, 'last'));
    const threads = spots.map(([x, y, z], i) => { const r = S.rod([Y, 1.05, 0.2], [x, y, z - 0.1], 0.055, C.red); r.grow(W(4, 'straight') + i * 0.13, 0.4); return r; });
    ring.forEach((b, i) => tl.to(b.scale, { x: 1.14, y: 1.14, z: 1.14, duration: 0.16, repeat: 1, yoyo: true }, W(4, 'straight') + 0.38 + i * 0.13));

    // 4. the question for the rest of the site
    threads.forEach((r, i) => tl.to(r.scale, { x: 0.35, z: 0.35, duration: 0.25, repeat: 3, yoyo: true, ease: 'sine.inOut' }, W(5, 'which') + (i % 3) * 0.12));
    const Z = 100; S.look(Z, W(5, 'follow') - 0.4, 0.9); const guide = S.person(1, Z - 4.7, 0, 1.15); S.feel(guide, { lx: 0.8, smile: 1.3 }, W(5, 'follow') - 0.2); S.hop(guide, W(5, 'find'), 2);
    const th = S.rod([Z - 2.6, 2.7, 0], [Z + 6.4, 2.7, 0], 0.07, C.red); th.grow(W(5, 'follow') - 0.35, 0.5); const end = string(['it', 'was', 'too', '  ?  '], Z + 1.9, 2.7, 0, (w) => (w.includes('?') ? gapBead() : bead(w))); end.forEach((b, i) => { S.pop(b, W(5, 'follow') - 0.1 + i * 0.12, 0.45); }); tl.to(end[3].position, { y: 3.1, duration: 0.26, repeat: 5, yoyo: true, ease: 'sine.inOut' }, W(5, 'find'));
  },
};
