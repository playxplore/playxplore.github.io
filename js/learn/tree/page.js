// How supervised and unsupervised learning work, level 5: a decision tree. The machine is js/learn/branch.js, and it grows live.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { flower, KINDS } from '../flower.js';
import { grow, rightIn, counts, most, leavesOf } from '../branch.js';
import { pic, at, tag, flow, words, opening, sheet, cinema, dial, PARTS } from '../kit.js';
import { asker } from './asker.js';

export const asks = (c, cut) => `${PARTS[c]} over ${cut.toFixed(2).replace(/0$/, '')} cm?`;
// a tree as lists inside lists, so it also reads well without the picture
export function draw(t, flowers) {
  const node = (n, answer) => { const c = counts(n.g), bar = h('span', { class: 'gh-bar', 'aria-hidden': 'true' }, c.map((x, k) => (x ? h('i', { class: `k${k}`, style: `flex:${x}` }) : null)));
    return h('li', {}, answer && h('em', { text: answer }), n.no ? [h('div', { class: 'gh-node' }, h('b', { text: asks(n.c, n.at) }), bar), h('ul', {}, node(n.no, 'No'), node(n.yes, 'Yes'))] : h('div', { class: 'gh-node end' }, h('b', { text: KINDS[most(n.g)] }), bar, h('small', { text: `${Math.max(...c)} of ${n.g.length} right` }))); };
  return h('div', { class: 'gh-tree' }, h('ul', {}, node(t)));
}

export async function build(root) {
  const { flowers } = await load('iris'), a = flowers[7], b = flowers[60], c = flowers[120];
  root.append(start(flowers), sheet(
    cinema('tree', 'Twenty questions', 42),
    words('tree', 'leaf', 'supervised', 'classification'),
    block('Which question first?', 'A [[tree|decision tree]] asks one yes-or-no question after another. The machine finds the questions itself: it tries every measurement and every cut, and keeps the one that leaves the least mixture. Then it does the same with each half.',
      flow('How a tree grows in three pictures', [
        ['A mixed group', pic('Three kinds of flowers together', at(70, 60, flower(a, 7)) + at(160, 100, flower(b, 6)) + at(250, 60, flower(c, 6)) + at(110, 130, flower(b, 5)) + at(210, 130, flower(a, 7)))],
        ['One question splits it', pic('A question with two branches', '<path class="gh-cut" d="M160 48L84 104M160 48L236 104"/>' + tag(160, 40, 'petal over 2.45?', 156) + at(84, 122, flower(a, 7)) + at(226, 122, flower(b, 5)) + at(264, 122, flower(c, 5)))],
        ['Every end gives a name', pic('A leaf of the tree with a name', at(160, 66, flower(c, 8)) + tag(160, 144, 'virginica'))],
      ])),
    h('div', { class: 'block' }, asker(flowers)),
    block('A machine you can read', 'You can follow every step of a small tree and see why it chose a name. That’s why people like trees when a decision has to be explained, for example at a bank. Hundreds of trees that vote together are called a random forest. They’re often better, but nobody can read them any more.'),
    block('Three quick questions', null, questions('tree', [
      { q: 'What’s a good first question?', a: 1, pic: pic('One group splits into two clean groups', '<path class="gh-cut" d="M160 40L90 96M160 40L230 96"/>' + at(90, 118, flower(a, 9)) + at(230, 118, flower(c, 6))), o: ['One that every flower answers with yes', 'One that leaves the least mixture on both sides', 'The longest one'], why: 'When all flowers answer the same, you’ve learned nothing.' },
      { q: 'Who finds the questions in a decision tree?', a: 0, pic: pic('A question mark', '<rect class="gh-cover" x="124" y="50" width="72" height="72" rx="10"/><text class="gh-ask" x="160" y="95" text-anchor="middle">?</text>'), o: ['The machine, from the examples', 'A botanist writes them down', 'They’re always the same'], why: 'With other examples, you get other questions. That’s what makes it machine learning.' },
      { q: 'A tree with many questions gets all 150 right. Is it the best one?', a: 2, pic: pic('Three flowers, each in its own box', [a, b, c].map((f, i) => `<rect class="gh-tag" x="${40 + i * 84}" y="50" width="72" height="72" rx="6"/>` + at(76 + i * 84, 86, flower(f, 4.4))).join('')), o: ['Yes, 150 is the maximum', 'No, trees can’t be right', 'Maybe not: it could have learned these flowers by heart'], why: 'Some of its questions are only there for one single flower. Level 6 shows why that’s a problem.' },
    ])),
    P('The flowers are real (Edgar Anderson and R. A. Fisher, 1936). The tree on this page always splits the most mixed group next. All results are counted on the flowers it learned from.', 'source')));
}

function start(flowers) {
  const score = h('p', { class: 'gh-score', role: 'status' }), box = h('div', { class: 'gh-plot gh-treebox', tabindex: 0, role: 'region', 'aria-label': 'The tree' }), note = h('p', { class: 'gh-note' }); let n = 2;
  const show = () => { const t = grow(flowers, n), ok = rightIn(t); box.replaceChildren(draw(t)); score.replaceChildren(h('b', { text: String(ok) }), ' of 150 right'); note.textContent = n === 0 ? 'Without a question, it gives every flower the same name.' : n === 1 ? 'One question is enough to find every setosa.' : n < 4 ? 'The coloured bars show which kinds are in each group.' : `Now some questions are only about a handful of flowers: the smallest group has ${Math.min(...leavesOf(t).map((l) => l.g.length))}.`; };
  show(); return opening('Twenty questions', 'You know the game: guess what it is with as few questions as possible. A machine can learn to play it with flowers.', h('div', {}, h('div', { class: 'gh-dials' }, dial('How many questions it may ask', 0, 5, 1, n, String, (v) => { n = v; show(); })), score), [box, note]);
}
