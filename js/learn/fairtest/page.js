// How supervised and unsupervised learning work, level 7: a fair test. All tests run live, with the machine from level 3.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { flower } from '../flower.js';
import { dice, mixed, mean } from '../chance.js';
import { right } from '../halves.js';
import { pic, at, tag, arrow, flow, words, opening, sheet, cinema, dial, drawn } from '../kit.js';
import { cheater } from './cheater.js';

export async function build(root) {
  const { flowers } = await load('iris'), a = flowers[7], b = flowers[60], c = flowers[120], crowd = (list, x, y) => list.map((f, i) => at(x + (i % 4) * 34, y + Math.floor(i / 4) * 38, flower(f, 3.4))).join('');
  root.append(start(flowers), sheet(
    cinema('fairtest', 'A fair test', 39),
    words('training set', 'test set', 'accuracy', 'overfitting'),
    block('Keep some flowers back', 'Before the machine learns, we put some flowers aside. That’s the [[test set]]. The machine learns from the others, the [[training set]]. Only at the end does it see the test flowers, once.',
      flow('A fair test in three pictures', [
        ['Mix all the flowers', pic('Mixed flowers', crowd([a, c, b, a, b, c, a, c, c, b, a, b], 108, 48))],
        ['Cut them in two', pic('Two groups of flowers with a line between', crowd([a, c, b, b, a, c, a, b], 38, 58) + '<path class="gh-old" d="M190 24V146"/>' + at(232, 58, flower(c, 3.4)) + at(266, 58, flower(a, 3.4)) + at(232, 96, flower(b, 3.4)) + at(266, 96, flower(c, 3.4)) + tag(90, 140, 'to learn', 90) + tag(250, 140, 'to test', 90))],
        ['Learn on one, test on the other', pic('The machine names a test flower', at(74, 86, flower(b, 8)) + arrow(142, 86) + tag(250, 86, 'versicolor', 104))],
      ])),
    h('div', { class: 'block' }, cheater(flowers)),
    block('One number isn’t enough', 'Always ask three things. On which examples was it tested? How many were there? And what kind of mistakes does it make? A test for a disease that misses all the sick people can still be 99% right, if only one person in a hundred is sick.'),
    block('Three quick questions', null, questions('fairtest', [
      { q: 'Why do you mix the flowers before you cut the list in two?', a: 0, pic: pic('A list sorted by kind', crowd([a, a, a, a, b, b, b, b, c, c, c, c], 108, 48)), o: ['The list is sorted: one part could miss a whole kind', 'Mixing makes them fresher', 'It looks nicer'], why: 'Our list has 50 setosa, then 50 versicolor, then 50 virginica.' },
      { q: 'A machine got 2 of 2 right. What do you know about it?', a: 2, pic: pic('Two flowers', at(110, 86, flower(a, 10)) + at(214, 86, flower(c, 8))), o: ['It’s always right', 'It’s 100% better than guessing', 'Very little: two examples can be luck'], why: 'The smaller the test, the more luck is in the number.' },
      { q: 'You change your machine until it’s perfect on the test flowers. What’s wrong?', a: 1, pic: pic('An arrow that goes in a circle', '<path class="gh-cut" d="M208 86A48 48 0 1 1 190 48M190 48l-21 -3M190 48l-7 20"/>'), o: ['Nothing, that’s the goal', 'The test isn’t fair any more: you used it for learning', 'It takes too long'], why: 'Now the machine is made for exactly these flowers. You need fresh ones for an honest number.' },
    ])),
    P('Real flowers (Edgar Anderson and R. A. Fisher, 1936). The machine at the top asks the five nearest neighbours, using both petal measurements. Every test on this page is done live with a new random order. The example with the disease is made up, to keep the numbers simple.', 'source')));
}

// the same machine, tested again and again: small tests jump, bigger ones are calmer
function start(flowers) {
  let n = 5, last = [], seed = 1; const box = drawn('gh-plot', ''), says = h('p', { class: 'gh-rule', role: 'status' }), note = h('p', { class: 'gh-note' });
  const draw = () => {
    const W = innerWidth < 640 ? 350 : 620, X = (v) => 34 + v / 100 * (W - 60), seen = {}; box.innerHTML = `<svg viewBox="0 0 ${W} 300" role="img" aria-label="The results of ${last.length} tests"><path class="gh-axis-line" d="M34 252H${W - 20}"/>${[0, 25, 50, 75, 100].map((v) => `<text class="gh-tick" x="${X(v)}" y="274" text-anchor="middle">${v}%</text>`).join('')}<text class="gh-name" x="34" y="28">Each dot is one test of the same machine</text>${last.map((v, i) => { const k = Math.round(v), q = seen[k] = (seen[k] ?? -1) + 1; return `<circle class="gh-hist${i === last.length - 1 ? ' last' : ''}" cx="${X(v).toFixed(1)}" cy="${240 - (q % 18) * 11}" r="6"/>`; }).join('')}</svg>`;
  };
  const run = (times) => { for (let i = 0; i < times; i++) { const o = mixed(flowers, dice(seed++ + Math.floor(Math.random() * 1e6))); last.push(right(o.slice(n), o.slice(0, n), [2, 3], 5) / n * 100); } last = last.slice(-120); draw(); says.replaceChildren('Last test: ', h('b', { text: `${last.at(-1).toFixed(0)}% right` })); note.textContent = last.length < 5 ? 'The same machine, but not the same result. Test it more often.' : `${last.length} tests, from ${Math.min(...last).toFixed(0)}% to ${Math.max(...last).toFixed(0)}%. On average ${mean(last).toFixed(0)}%.${n <= 10 ? ' A small test depends a lot on luck.' : n >= 120 ? ' And now there are hardly any flowers left to learn from.' : ''}`; };
  run(3); return opening('A fair test', 'How good is our machine really? Keep some flowers back, let it learn from the others, and test it. Then do it again.', h('div', {}, h('div', { class: 'gh-dials' }, dial('Flowers kept back for the test', 5, 140, 5, n, String, (v) => { n = v; last = []; run(1); })), says, h('div', { class: 'row' }, btn('Mix and test again', () => run(1), 'go'), btn('Test 20 times', () => run(20)))), [box, note]);
}
