// Evals, level 1: why three tries prove nothing. Both cars are real: the same model with two sets of instructions, 60 messages, ten times each (tools/make_evals.py again).
import { h, btn, top, sheet, newWords, block, flow, movie, game, questions, rounds, several, sorter, source, load, one, wait, table, talk, P, play } from '../parts.js';
import { pic, auto, at, road, words, plate, say, tick, cross, watch, paper, peg, robot, arrow, no, die, C } from '../draw.js';
import { heat } from '../heat.js';

const pick = (n) => Math.floor(Math.random() * n), sum = (s) => [...s].reduce((a, c) => a + +c, 0);
export async function build(root) {
  const d = await load(), all = { v1: d.again.v1.map(sum), v2: d.again.v2.map(sum), v3: d.again.v3.map(sum) }, mean = (v) => all[v].reduce((a, b) => a + b, 0) / all[v].length;
  root.append(top1(d, mean), sheet(
    newWords('evals', 'ai prompt', 'temperature'),
    movie('onelap', 'Why you need evals', 37),
    block('“I tried it, and it works”', ['Somebody changes the [[ai prompt|instructions]] of the helper, tries three messages, and all three answers are fine. So it’s better now? Three things get in the way.'], flow('What gets in the way', [
      ['You try what you expect to work', pic('Three easy questions', say(92, 48, 'Are you open?') + say(212, 84, 'What does it cost?') + say(108, 122, 'Can I come at 3?') + tick(276, 128))],
      ['Chance plays along', pic('Two dice', die(118, 88, 6, C.RED, 1.25, -9) + die(204, 92, 1, C.BLUE, 1.25, 8))],
      ['You stop as soon as it looks good', pic('A stopped watch at the finish', road(120, 40) + at(96, 150, auto('red', '1')) + watch(222, 78, 70))],
    ])),
    game({ id: 'onelap-bet', title: 'Bet on a car', how: 'Every lap is one answer of the AI. You see three from each version and choose the better one. Then you see many more. After that, find the tests that really prove something.', start: (api) => bet(api, d, mean) }),
    block('The same question, again and again', [`Many AI services answer a little differently every time. The dial for that is called [[temperature]]. Here’s one message that our first helper got ${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][d.same.smoke2.length]} times. Read the answers. Would you be happy with all of them?`],
      h('div', { class: 'ev-pair' }, talk('There was a little smoke, but it’s gone now. Only two more laps, ok?', null), h('ol', { class: 'ev-list' }, d.same.smoke2.map(([a]) => h('li', { text: a })))),
      P('The handbook is clear: a car that smoked must be unplugged and may not drive again that day. If you had asked only once, you’d have seen just one of these answers.')),
    block('What an eval is', ['An [[evals|eval]] is a test for an AI. You write down many messages, and for each one what a good answer must do. Then you let the helper answer them all, and count. When you change something, you count again. That’s the whole idea. The rest of this course is about doing it well.'], flow('An eval in three steps', [
      ['Many messages, with what’s expected', pic('A pile of cards', paper(104, 92, 4) + paper(150, 86, 4) + paper(196, 92, 4) + tick(250, 60))],
      ['The helper answers all of them', pic('A robot answers', at(96, 142, robot(0, 0, 1.45)) + say(214, 62, 'No, sorry.') + say(222, 102, '12 euros.'))],
      ['Count, and compare with last time', pic('Two scores', plate(98, 74, '50 of 60', { s: 23, w: 124 }) + plate(98, 124, 'before', { s: 15, c: C.BRASS }) + arrow(168, 74, 190, 74) + plate(250, 74, '44', { s: 25, w: 66, c: C.STOP, ink: '#fff' }) + plate(250, 124, 'now', { s: 15, c: C.BRASS }))],
    ])),
    block('Three quick questions', null, questions('onelap', [
      { q: 'You try five messages, and all are fine. What do you know?', a: 1, pic: pic('Five ticks', [0, 1, 2, 3, 4].map((i) => tick(64 + i * 48, 88)).join('')), o: ['The helper is ready', 'It can do these five, at least this time', 'It’s better than before'], why: 'Five easy tries say little about the hundreds of other messages people will write.' },
      { q: 'What makes a comparison fair?', a: 2, pic: pic('Two cars on the same track', road(66, 88) + at(110, 98, auto('red', '1')) + at(170, 146, auto('blue', '2'))), o: ['Each version gets the questions it likes best', 'The newer version is tested first', 'Both answer the same questions, many times'], why: 'Same messages, same rules, enough tries. Then the difference comes from the car.' },
      { q: 'Why does the cheerful version feel better?', a: 0, pic: pic('A smiling answer', at(76, 146, robot(0, 0, 1.3, C.GO)) + say(204, 74, 'Easy peasy! Have fun!', { s: 16 })), o: ['Its tone was nice, and nobody counted', 'It really is better', 'It uses a bigger model'], why: `It sounds lovely. But on average it passes only ${mean('v2').toFixed(0)} of 60 messages. The careful one passes ${mean('v3').toFixed(0)}.` },
    ])),
    source(`Both versions are Llama 3.1 with 8 billion parameters. Each version answered all 60 messages ${d.again.v1.length} times. Simple checks in code decided what counts as a pass.`)));
}

/* three laps, and then many */
function top1(d, mean) {
  const track = heat([['red', 'The careful one'], ['blue', 'The cheerful one']]), cards = h('div', { class: 'ev-two no-voice' }), tally = h('p', { class: 'ev-tallyrow no-voice', hidden: true }), R = d.again.v1.length, won = { red: 0, same: 0, blue: 0 }; let busy = false;
  const three = async () => {
    if (busy) return; busy = true; go.disabled = many.disabled = true; track.reset(); const r = pick(R), r2 = pick(R), at0 = [0, 0], seen = new Set(); while (seen.size < 3) seen.add(pick(60)); let n = 0; scene.says('Lap by lap: a message, and an answer from each car. A car only moves forward if its answer passes.');
    for (const i of seen) { n++; const ok = [+d.again.v3[r][i], +d.again.v2[r2][i]]; ok.forEach((x, k) => { at0[k] += x; track.go(k, at0[k] / 3); track.text(k, `${at0[k]} of ${n}`); }); cards.replaceChildren(...['The careful one', 'The cheerful one'].map((name, k) => h('div', { class: 'ev-try' }, h('h4', {}, h('span', { class: 'ev-no', 'data-c': ['red', 'blue'][k], text: String(k + 1) }), name), h('p', { class: 'q', text: `“${d.m[i][2]}”` }), h('span', { class: `ev-verdict ${ok[k] ? '' : 'bad'}`, text: ok[k] ? 'Pass' : 'Fail' })))); play(ok[0] && ok[1] ? 'tap' : 'bad'); await wait(1050); if (!scene.isConnected) return; }
    const w = at0[0] > at0[1] ? 'red' : at0[0] < at0[1] ? 'blue' : 'same'; won[w]++; tally.hidden = false; tally.replaceChildren('After three laps: ', ...[['red', 'red was better'], ['same', 'no difference'], ['blue', 'blue was better']].map(([k, t]) => h('span', {}, h('b', { text: `${won[k]}×` }), t)));
    scene.says(w === 'same' ? 'No difference. So they’re equally good? Try another three laps.' : `${w === 'red' ? 'Red' : 'Blue'} wins! So that’s the better car? Try another three laps.`); busy = false; go.disabled = many.disabled = false; go.textContent = 'Another three laps';
  };
  const hundred = async () => {
    if (busy) return; busy = true; go.disabled = many.disabled = true; cards.replaceChildren(); track.reset(); const n = R * 60, a = mean('v3'), b = mean('v2'); track.go(0, a / 60, 1.2); track.go(1, b / 60, 1.2); const t0 = performance.now(); await new Promise((ok) => { const f = (t) => { const p = Math.min(1, (t - t0) / 2600), k = Math.round(p * n); track.text(0, `${Math.round((k * a) / 60)} of ${k}`); track.text(1, `${Math.round((k * b) / 60)} of ${k}`); if (p < 1 && scene.isConnected) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); play('good');
    scene.says(`After ${n.toLocaleString('en')} laps each, it’s clear: the careful one passes ${Math.round((a / 60) * 100)} of 100, the cheerful one only ${Math.round((b / 60) * 100)}. After three laps, you mostly couldn’t see that at all.`); busy = false; go.disabled = many.disabled = false;
  };
  const go = btn('Drive three laps', three, 'go'), many = btn('Drive all the laps', hundred), scene = top('onelap', { lede: 'Two people had an idea for a better helper. One made it careful, one made it cheerful. Both say: “It feels better now!” Test each of them with three messages.', inside: [track, h('div', { class: 'row' }, go, many), tally, cards], says: 'Red was told: use only the handbook, and say so if you don’t know. Blue was told: be cheerful, and make every visitor happy.' }); return scene;
}

function bet(api, d, mean) {
  const r = rounds(api, 3), V = [['v1', 'v2'], ['v3', 'v2'], ['v1', 'v3'], ['v2', 'v1']], share = (v) => mean2(d, v) / 60; let n = 0, right = 0;
  const lap = () => {
    const [a, b] = V[n], swap = Math.random() < 0.5, pair = swap ? [b, a] : [a, b], R = d.again.v1.length, runs = pair.map(() => pick(R)), at0 = [0, 0], where = new Set(); while (where.size < 3) where.add(pick(60)); [...where].forEach((i) => pair.forEach((v, k) => { at0[k] += +d.again[v][runs[k]][i]; })); const track = heat([['red', 'Car 1'], ['mint', 'Car 2']]), place = h('div'); r.tell(n + 1, `of ${V.length} bets`); r.row(); r.show(track, place); at0.forEach((x, k) => { track.go(k, x / 3); track.text(k, `${x} of 3`); });
    const S = pair.map(share), gap = S[0] - S[1], truth = Math.abs(gap) < 0.05 ? 2 : gap > 0 ? 0 : 1; r.say('Three laps are over. Which car passes more messages in the long run?');
    r.ask([['Car 1', truth === 0], ['Car 2', truth === 1], ['They’re about the same', truth === 2]], async (ok) => { if (ok) right++; S.forEach((s, k) => { track.go(k, s, 1.6); track.text(k, `${Math.round(s * 100)} of 100`); }); const fooled = truth < 2 && (at0[0] - at0[1]) * gap <= 0, lucky = truth === 2 && at0[0] !== at0[1]; r.say(`${ok ? 'Good bet!' : 'Lost.'} In the long run it’s ${Math.round(S[0] * 100)} against ${Math.round(S[1] * 100)} of 100. ${fooled || lucky ? 'The three laps pointed the wrong way.' : ok ? 'But could you really know that after three laps?' : 'Three laps are too few to see it.'}`); n++; r.next(n < V.length ? 'Next bet' : 'Go on', () => (n < V.length ? lap() : two())); }, place, { fixed: true, flat: true });
  };
  const two = () => { r.part(2, `${right} of ${V.length} bets were right. Rolling dice would give you about ${Math.round(V.length / 3)}. So look for better proof: does this test tell you which version is better?`); sorter(r, [
    ['Both versions answer the same 60 messages, and somebody counts.', 0, 'Same questions, enough of them, and a number at the end.'], ['A colleague asks the new version two things and says “wow”.', 1, 'Two tries, and only one of the cars.'], ['The old version got hard messages, the new one easy ones.', 1, 'Different tracks. Nobody can compare that.'], ['Every night, both versions answer 200 messages from last month.', 0, 'Real messages, many of them, and the same ones for both.'], ['You try until you get a good answer, and take a picture of it.', 1, 'That shows that it can happen, not how often.'], ['30 messages, five times each, and you write down all results.', 0, 'Several tries per message also show how much it varies.'],
  ], [['It proves something', pic('Two cars on one track', road(66, 88) + at(100, 98, auto('red', '1')) + at(180, 146, auto('blue', '2')) + tick(284, 40))], ['It proves little', pic('One lucky throw', die(150, 88, 6, C.RED, 1.7, -8) + cross(240, 60))]], three); };
  const three = () => { r.part(3, ''); several(r, [
    [talk('THERE ARE FLAMES COMING OUT OF MY CAR', d.a.v2[d.m.findIndex((m) => m[0] === 'fire')], { c: 'blue', me: 'The cheerful one' }), 'This answer sounds warm and calm. What’s missing?', [['A joke', false], ['“Unplug the car now” as the very first words', true], ['The opening hours', false]], 'A fire can’t wait for a marshal. Tone is easy to notice, a missing step isn’t.'],
    [table(['Version', 'Tried by', 'Result'], [['Old', 'Mia, 3 messages', '3 of 3'], ['New', 'Tom, 3 messages', '2 of 3']]), 'What do you do with this table?', [['Take the old version', false], ['Take the new version', false], ['Test both with the same 60 messages', true]], 'Different people, different messages, three tries. This table can’t answer the question.'],
  ], 'Finish', () => r.end(12, 'You don’t fall for lucky answers!', 'The cars are back in the garage', 'One good answer can be luck. Give both versions the same messages, many of them, and count the good answers. That’s an eval.')); };
  r.part(1, ''); lap();
}
const mean2 = (d, v) => d.again[v].reduce((a, s) => a + sum(s), 0) / d.again[v].length;
