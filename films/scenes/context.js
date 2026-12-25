// What happens in the films of "Context engineering". T.L(i): line i begins, T.E(i): it ends, T.W(i, word): this word is spoken. The engine is films/context.js.
// The answers on the cards are real: Llama 3.1 (8B) wrote them, and they are in data/context-onlysees.json. "…" means that something was left out.
export default {
  onlysees: {
    time: { lead: 2.2, gap: 0.9, tail: 2.4 },
    draw(t, k) {
      const { T, camera, inside, room, machine, note, term, card } = k, L = T.L, W = T.W, NOTES = [['seal', 'Instructions', 'instructions'], ['sheet', 'Order', 'order'], ['book', 'Current rule', 'current'], ['seats', 'Seats', 'available']];
      camera([[0, 960, 540, 1], [0.7, 900, 545, 1.4, 3.6], [L(1) - 0.3, 1430, 640, 1.62, 2.2], [W(1, 'a') - 0.7, 900, 545, 1.4, 2.2], [L(3) - 0.6, 1006, 556, 1.7, 2.4], [L(6) - 0.4, 985, 500, 1.3, 3.4]], t);
      inside(() => {
        room();
        // the order and the rule stand at the side, where the model can't see them
        const away = k.go(t, L(1) - 0.7, 0.6) * (1 - k.go(t, W(1, 'a') + 0.6, 0.7)); if (away > 0) for (const [pic, name, x] of [['sheet', 'Order', 1440], ['book', 'Current rule', 1610]]) k.save(() => { k.g.globalAlpha = away; k.image(k.P[pic], x, 800, 132); const w = k.wide(name, 29) + 30; k.plate(x, 812, w, 44); k.text(name, x, 844, 29); });
        for (const [i, [pic, name, word]] of NOTES.entries()) note(pic, name, [846, 1000, 1156, 1300][i], 484, t, W(3, word) - 0.75, { k: i, size: 26, h: 126 });
        note('oldscroll', 'Rule from 2024', 1448, 484, t, W(5, 'outdated') - 0.8, { b: L(6) + 0.1, h: 118, size: 26, k: 5, off: L(6) - 0.75 });
        machine([[0, 'stand'], [W(0, 'asks') + 0.5, 'read'], [W(0, 'answers') - 0.2, 'speak'], [L(1) + 0.1, 'puzzled'], [L(2) - 0.2, 'stand'], [W(3, 'instructions'), 'read'], [L(4) - 0.1, 'speak'], [L(5) + 0.4, 'stand'], [W(5, 'outdated') + 0.5, 'read'], [W(5, 'can') + 0.1, 'speak'], [L(6) + 0.2, 'stand']], t, { x: 628, y: 752, h: 432 });
      });
      card('A customer writes', '“Can I move my tickets to 30 December, and what do I have to pay in total?”', t, W(0, 'asks') - 0.1, { b: W(0, 'answers') - 0.45, x: 1370, y: 380 });
      card('The AI model answers', '“… there’s a £5 admin fee per ticket, so for Order 5521, that would be an additional £10 …”', t, W(0, 'answers'), { b: L(1) - 0.75, x: 1370, y: 380, tint: k.C.brass, mark: 'wrong', word: 'Made up', stamp: W(0, 'makes') });
      term('Its training', null, t, W(1, 'training') - 0.9, { b: L(2) - 0.5, x: 1260, y: 250, size: 70 }); term('The text it gets', null, t, W(1, 'text') - 0.75, { b: L(2) - 0.3, x: 1260, y: 440, size: 70 });
      term('Context', 'All the text a model gets for one answer', t, W(2, 'context') - 0.8, { b: W(2, 'choosing') - 0.1, x: 1270, y: 240, size: 112 }); term('Context engineering', 'Choosing that text', t, W(2, 'choosing') + 0.15, { b: L(3) + 0.6, x: 1270, y: 240, size: 92 });
      card('The AI model answers', '“Yes, you can move your tickets for The Clockmaker to 30 December. … that will be a total of 6 euros.”', t, L(4) - 0.1, { b: L(5) - 0.1, y: 640, x: 1290, w: 980, size: 46, tint: k.C.brass, mark: 'right', word: 'Right', stamp: W(4, 'right') });
      card('The AI model answers', '“You can exchange your tickets … without any fee. … there’s no additional cost …”', t, W(5, 'can') + 0.2, { b: L(6) - 0.5, y: 640, x: 1290, w: 980, size: 46, tint: k.C.brass, mark: 'wrong', word: 'Wrong', stamp: W(5, 'wrong') });
      term('Context engineering', 'The smallest set of text that has everything the next step needs', t, W(6, 'smallest') - 0.9, { y: 40, size: 78 });
    },
    sfx: (T) => [['pop', T.W(0, 'asks'), 0.2], ['pop', T.W(0, 'answers') + 0.1, 0.2], ['error', T.W(0, 'makes') + 0.05, 0.3], ['whoosh-short', T.W(1, 'training') - 0.6, 0.2], ['whoosh-short', T.W(1, 'text') - 0.5, 0.2], ['whoosh-short', T.W(2, 'context') - 0.5, 0.3], ['whoosh-short', T.W(2, 'choosing') + 0.4, 0.3], ...['instructions', 'order', 'current', 'available'].flatMap((w) => [['whoosh-short', T.W(3, w) - 0.45, 0.2], ['click-soft', T.W(3, w) + 0.1, 0.25]]), ['chime', T.W(4, 'right') + 0.05, 0.3], ['whoosh-short', T.W(5, 'outdated') - 0.5, 0.3], ['click-soft', T.W(5, 'outdated') + 0.1, 0.3], ['error', T.W(5, 'wrong') + 0.05, 0.3], ['whoosh-short', T.L(6) + 0.3, 0.25], ['whoosh-short', T.W(6, 'smallest') - 0.6, 0.3], ['chime', T.W(6, 'everything'), 0.2]],
  },
  budget: {
    time: { lead: 2.2, gap: 0.9, tail: 2.4 },
    draw(t, k) {
      const { T, camera, inside, room, machine, note, term, card, meter, go, drop } = k, L = T.L, W = T.W, N = [['seal', 'System prompt', W(2, 'system'), 850, 484], ['desk', 'Tools', W(2, 'tools'), 1010, 484], ['bigbook', 'Data', W(2, 'data'), 1160, 484], ['script', 'History', W(2, 'whole'), 1310, 484]];
      camera([[0, 960, 540, 1], [0.7, 900, 545, 1.4, 3.6], [L(2) - 0.7, 985, 480, 1.36, 2.6], [L(5) - 0.5, 985, 490, 1.3, 3]], t);
      const grow = 0.2 + 0.265 * go(t, L(4) + 0.2, T.E(4) - L(4) - 0.6, (q) => q) - 0.245 * go(t, W(5, 'share') - 0.2, 1.4), tools = 0.14 - 0.1 * go(t, W(6, 'out') - 0.2, 1);
      inside(() => { room(); for (const [i, [pic, name, at, x, y]] of N.entries()) note(pic, name, x, y + 96, t, at - 0.7, { k: i, size: 24, h: 104, b: i === 1 ? W(6, 'out') - 0.1 : undefined });
        machine([[0, 'stand'], [W(0, 'morning'), 'speak'], [W(0, 'evening'), 'puzzled'], [L(1) + 0.2, 'stand'], [L(2), 'read'], [L(3), 'speak'], [L(4) + 1.6, 'puzzled'], [L(5) + 0.2, 'stand'], [L(6), 'read'], [T.E(6) + 0.3, 'speak']], t, { x: 628, y: 752, h: 432 }); });
      card('In the morning', '“To book, please write a letter or send an email … We’ll get back to you as soon as possible.”', t, W(0, 'works') - 0.2, { b: W(0, 'in', 1) - 0.4, x: 1370, y: 360, tint: k.C.right, mark: 'right', word: 'Complete', stamp: W(0, 'well') });
      card('In the evening', '“Regarding coats: our cloakroom is available during the show, but it closes 20 minutes after”', t, W(0, 'evening') - 0.3, { b: L(1) - 0.5, x: 1370, y: 360, tint: k.C.brass, mark: 'wrong', word: 'Cut off', stamp: W(0, 'middle') });
      term('Context window', 'The most text a model can take in at once', t, W(1, 'context') - 0.8, { b: L(2) - 0.7, x: 1270, y: 240, size: 100 });
      const S = (n, w) => n * go(t, w, 0.7); meter('Context window', [[S(0.08, W(2, 'system')), '#7c2a25', 'System'], [S(1, W(2, 'tools')) * tools, '#1d5f78', 'Tools'], [S(0.28, W(2, 'data')), '#4a6a35', 'Data'], [S(1, W(2, 'whole')) * grow, '#8a5c17', 'History']], { y: 46, d: drop(t, L(2) - 0.9), rest: t > W(3, 'answer') - 0.1 ? 'Answer' : '', alarm: go(t, W(4, 'hardly') - 0.3, 0.5) * (1 - go(t, W(5, 'share'), 0.8)) });
      term('Token budget', 'A share for each part, and room for the answer', t, W(5, 'token') - 0.8, { b: L(6) - 0.4, x: 1290, y: 760, size: 84, low: true });
    },
    sfx: (T) => [['pop', T.W(0, 'works'), 0.2], ['pop', T.W(0, 'evening') - 0.1, 0.2], ['error', T.W(0, 'middle') + 0.05, 0.3], ['whoosh-short', T.W(1, 'context') - 0.5, 0.3], ['whoosh-short', T.L(2) - 0.6, 0.3], ...['system', 'tools', 'data', 'whole'].map((w) => ['click-soft', T.W(2, w) + 0.1, 0.25]), ['pop', T.W(3, 'answer'), 0.2], ['error', T.W(4, 'hardly') + 0.1, 0.25], ['whoosh-short', T.W(5, 'token') - 0.5, 0.3], ['click-soft', T.W(5, 'share') + 0.5, 0.25], ['whoosh-short', T.W(6, 'out') + 0.1, 0.25], ['chime', T.E(6) + 0.3, 0.25]],
  },
  toomuch: {
    time: { lead: 2.2, gap: 0.9, tail: 2.4 },
    draw(t, k) {
      const { T, camera, inside, room, machine, note, term, score, go } = k, L = T.L, W = T.W, E = T.E, LOT = [['bigbook', 'Handbook'], ['script', 'Old messages'], ['drawer', 'Files'], ['oldscroll', 'Reports'], ['book', 'Rules']], BAD = [['Old value', 836], ['Other group', 984], ['Other play', 1294], ['Old plan', 1436]];
      camera([[0, 960, 540, 1], [0.7, 980, 540, 1.44, 3.6], [L(2) - 0.5, 1000, 540, 1.5, 2.2], [L(5) - 0.5, 985, 520, 1.34, 3]], t);
      inside(() => { room(); LOT.forEach(([pic, name], i) => note(pic, name, 852 + i * 146, 484, t, W(0, 'everything') - 1.6 + i * 0.32, { k: i, size: 24, h: 112, b: L(2) - 0.9 + i * 0.07 }));
        note('sheet', 'Right note', 1142, 452, t, W(2, 'right') - 0.7, { size: 26, h: 122, k: 2 }); BAD.forEach(([name, x], i) => note('oldscroll', name, x, 452, t, W(3, 'similar') - 0.8 + i * 0.3, { size: 24, h: 106, k: i + 3, b: W(6, 'out') - 0.2 + i * 0.12, off: W(6, 'take') - 0.2 }));
        machine([[0, 'stand'], [W(0, 'read'), 'read'], [L(1), 'puzzled'], [L(2) - 0.2, 'read'], [W(2, 'all'), 'speak'], [W(3, 'four'), 'read'], [W(3, 'middle') + 0.3, 'puzzled'], [L(5), 'stand'], [L(6), 'read'], [E(6), 'speak']], t, { x: 628, y: 752, h: 432 }); });
      term('Context rot', 'The longer the context, the less reliable the answers', t, W(1, 'context') - 0.8, { b: L(2) - 0.5, x: 1260, y: 700, size: 100, low: true });
      const A = go(t, W(2, 'all') - 0.7, 0.5) * (1 - go(t, W(4, 'distractor') - 1.3, 0.4)), bad = go(t, W(3, 'now') - 0.2, 1.1); score(bad > 0.02 ? 'With four similar notes: 11 of 20' : t > W(2, 'all') - 0.3 ? 'Only the right note: 20 of 20' : '20 questions', Math.round(20 - 9 * bad), 20, { x: 1290, y: 690, o: A, shown: 20 * go(t, W(2, 'all') - 0.5, 1.3) });
      term('Distractor', 'Looks right, but isn’t', t, W(4, 'distractor') - 0.8, { b: L(5) - 0.4, x: 1290, y: 700, size: 104, low: true });
      term('It depends on the model', 'Test it with your own questions', t, W(5, 'depends') - 0.7, { b: L(6) - 0.3, x: 1290, y: 720, size: 76, low: true });
      term('Keep what the step needs', null, t, W(6, 'keep') - 0.7, { x: 1290, y: 760, size: 76, low: true });
    },
    sfx: (T) => [...[0, 1, 2, 3, 4].map((i) => ['whoosh-short', T.W(0, 'everything') - 1.3 + i * 0.32, 0.12]), ['whoosh-short', T.W(1, 'context') - 0.5, 0.3], ['whoosh-short', T.W(2, 'right') - 0.4, 0.25], ['pop', T.W(2, 'twenty'), 0.2], ['chime', T.W(2, 'all') + 0.6, 0.25], ...[0, 1, 2, 3].map((i) => ['click-soft', T.W(3, 'similar') + i * 0.3, 0.22]), ['error', T.W(3, 'now') + 0.4, 0.3], ['whoosh-short', T.W(4, 'distractor') - 0.5, 0.3], ['whoosh-short', T.W(5, 'depends') - 0.4, 0.25], ['whoosh-short', T.W(6, 'keep') - 0.4, 0.25], ['whoosh-short', T.W(6, 'out'), 0.25], ['chime', T.E(6) + 0.2, 0.25]],
  },
  whatfirst: {
    time: { lead: 2.2, gap: 0.9, tail: 2.4 },
    draw(t, k) {
      const { T, camera, inside, room, machine, note, term, score, scroll, go, ease } = k, L = T.L, W = T.W, E = T.E, X = 1330, mix = (a, b, q) => a + (b - a) * q;
      camera([[0, 960, 540, 1], [0.7, 980, 540, 1.4, 3.6], [L(5) - 0.6, 985, 520, 1.36, 2.6]], t);
      const place = [[W(0, 'fact'), 0.5], [W(1, 'only'), 0.08], [W(1, 'right'), 0.8], [W(1, 'changed'), 0.5], [W(2, 'found') - 0.5, 0.08], [W(2, 'found') + 0.7, 0.5], [W(2, 'found') + 1.9, 0.92], [W(3, 'similar'), 0.92], [W(3, 'beginning'), 0.08], [W(3, 'middle'), 0.5], [W(3, 'end'), 0.92]]; let y = 0.5, from = 0.5; for (const [a, v] of place) { if (t < a - 0.45) break; y = mix(from, v, go(t, a - 0.45, 0.7)); from = v; }
      const similar = [0.2, 0.38, 0.64, 0.8].map((v, i) => [v, go(t, W(3, 'added') + i * 0.22, 0.4)]);
      inside(() => { room(); machine([[0, 'stand'], [L(1) - 0.2, 'read'], [W(2, 'found'), 'speak'], [L(3), 'read'], [W(3, 'nineteen'), 'speak'], [W(3, 'only'), 'puzzled'], [L(5), 'stand'], [L(6), 'read'], [E(6), 'speak']], t, { x: 628, y: 752, h: 432 });
        [['seal', 'Rules', W(5, 'rules')], ['bigbook', 'Long documents', W(5, 'documents') - 0.3], ['sheet', 'Question', W(5, 'question')]].forEach(([pic, name, a], i) => note(pic, `${i + 1}. ${name}`, [860, 1058, 1282][i], 484, t, a - 0.7, { size: 26, h: 128, k: i })); });
      scroll(X, 78, 560, 880, go(t, W(0, 'long') - 0.4, 0.8, k.out) * (1 - go(t, W(4, 'lost') - 1.3, 0.7)), y, similar);
      const A = go(t, W(2, 'found') - 0.3, 0.4) * (1 - go(t, L(3) - 0.6, 0.4)), B = go(t, W(3, 'nineteen') - 0.4, 0.4) * (1 - go(t, W(4, 'lost') - 1.3, 0.4)), low = t > W(3, 'middle') - 0.1, last = t > W(3, 'end') - 0.05, c = low ? go(t, W(3, 'middle') - 0.05, 0.6) : 0, z = last ? go(t, W(3, 'end'), 0.4) : 0;
      score('Every place: 20 of 20', 20, 20, { x: 660, y: 770, o: A, size: 40, shown: 20 * go(t, W(2, 'found') - 0.2, 1.1) }); score(last ? 'At the end: 9 of 20' : low ? 'In the middle: 10 of 20' : 'At the beginning: 19 of 20', Math.round(19 - 9 * c - z), 20, { x: 660, y: 770, o: B, size: 40, shown: 20 * go(t, W(3, 'nineteen') - 0.3, 0.8) });
      term('Lost in the middle', 'A study from 2023, with other models', t, W(4, 'lost') - 0.8, { b: L(5) - 0.5, x: 1240, y: 700, size: 92, low: true });
      term('Test it', 'With your own model and your own texts', t, W(6, 'test') - 0.8, { x: 1290, y: 720, size: 76, low: true });
    },
    sfx: (T) => [['whoosh-short', T.W(0, 'long') - 0.1, 0.25], ...['only', 'right', 'changed'].map((w) => ['click-soft', T.W(1, w), 0.2]), ['chime', T.W(2, 'found') + 0.8, 0.22], ...[-0.5, 0.7, 1.9].map((x) => ['click-soft', T.W(2, 'found') + x, 0.2]), ...[0, 1, 2, 3].map((i) => ['click-soft', T.W(3, 'added') + i * 0.22, 0.2]), ['pop', T.W(3, 'nineteen'), 0.2], ['error', T.W(3, 'middle') + 0.3, 0.3], ['whoosh-short', T.W(4, 'lost') - 0.5, 0.3], ...['rules', 'documents', 'question'].map((w) => ['whoosh-short', T.W(5, w) - 0.4, 0.2]), ['whoosh-short', T.W(6, 'test') - 0.5, 0.25], ['chime', T.E(6) + 0.2, 0.22]],
  },
};
