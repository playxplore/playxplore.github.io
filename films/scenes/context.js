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
};
