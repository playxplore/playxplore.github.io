// How supervised and unsupervised learning work, level 3: supervised learning with a name as the answer. The machine is js/learn/near.js, and it works live.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { flower, KINDS } from '../flower.js';
import { near } from '../near.js';
import { pic, at, tag, arrow, flow, words, opening, sheet, cinema, dial, map, handle, key } from '../kit.js';
import { neighbours } from './neighbours.js';

export async function build(root) {
  const { flowers } = await load('iris'), a = flowers[7], b = flowers[60], c = flowers[120];
  root.append(start(flowers), sheet(
    cinema('classify', 'Which kind is it?', 34),
    words('supervised', 'classification', 'neighbours', 'label'),
    block('Learning with the answers', 'Every flower in our list has a name tag. The machine may use these tags to learn. That’s [[supervised|supervised learning]]. When the answer is a name, it’s called [[classification]].',
      flow('Supervised learning in three pictures', [
        ['Known flowers, with names', pic('Three flowers with name tags', at(62, 70, flower(a, 9)) + at(160, 70, flower(b, 7)) + at(260, 70, flower(c, 7)) + tag(62, 142, 'setosa') + tag(160, 142, 'versicolor') + tag(260, 142, 'virginica'))],
        ['A new flower, without a name', pic('A flower with a question mark', at(124, 86, flower(c, 9)) + `<rect class="gh-cover" x="204" y="62" width="60" height="48" rx="6"/><text class="gh-ask" x="234" y="95" text-anchor="middle">?</text>`)],
        ['It gets the name of similar ones', pic('A new flower gets the name virginica', at(76, 86, flower(c, 8)) + arrow(150, 86) + tag(256, 86, 'virginica'))],
      ])),
    h('div', { class: 'block' }, neighbours(flowers)),
    block('Is that already learning?', 'This machine is very simple: it keeps all examples and compares. It never writes a rule. Still, it’s useful, and the idea is everywhere: “people who bought this also bought that” works in a similar way. Most other machines look at the examples once, and then keep only a rule.'),
    block('Three quick questions', null, questions('classify', [
      { q: 'What makes learning “supervised”?', a: 1, pic: pic('A flower with a name tag', at(160, 72, flower(b, 9)) + tag(160, 146, 'versicolor')), o: ['A person watches the computer', 'The examples come with the right answers', 'The machine is tested at the end'], why: 'The answers do the supervising. Nobody has to sit next to the machine.' },
      { q: 'Which of these is classification?', a: 0, pic: pic('Two boxes for letters', '<rect class="gh-tag" x="50" y="50" width="96" height="70" rx="6"/><rect class="gh-tag" x="174" y="50" width="96" height="70" rx="6"/><path class="gh-pen" d="M50 56L98 90L146 56M174 56L222 90L270 56"/>'), o: ['Is this e-mail spam or not?', 'How warm will it be tomorrow?', 'How much is this flat worth?'], why: 'The answer is one of two names. The other two answers are numbers, and level 4 is about those.' },
      { q: 'Your machine asks only one neighbour. When is that risky?', a: 2, pic: pic('One flower with the wrong name', at(160, 72, flower(a, 11)) + tag(160, 146, 'virginica')), o: ['When the flowers are big', 'When there are three kinds', 'When some name tags are wrong'], why: 'One wrong tag is then enough for a wrong answer. Five neighbours can outvote it.' },
    ])),
    P('The flowers are real. Edgar Anderson measured them, and R. A. Fisher published the list in 1936. In every test on this page, a flower is named by the others, never by itself.', 'source')));
}

// drag a new flower over the map, and see whom it asks
function start(flowers) {
  const m = map({ view: [0.5, 7.2, 0, 2.7], axes: ['petal length', 'petal width'], label: 'All 150 flowers by petal length and width, and one new flower that you can move' }), note = h('p', { class: 'gh-note', role: 'status' }), says = h('p', { class: 'gh-rule' }); let k = 5, pos = [4.9, 1.65];
  m.put(flowers, [2, 3]);
  const show = () => {
    const f = [0, 0, ...pos], kin = near(flowers, f, [2, 3], k), votes = [0, 1, 2].map((x) => kin.filter((g) => g[4] === x).length), best = votes.indexOf(Math.max(...votes)), on = new Set(kin.map((g) => flowers.indexOf(g)));
    m.each((el, i) => el.classList.toggle('dim', !on.has(i))); m.over.innerHTML = [...on].map((i) => `<path class="gh-thread" d="M${m.X(pos[0]).toFixed(1)} ${m.Y(pos[1]).toFixed(1)}L${m.at[i].map((v) => v.toFixed(1)).join(' ')}"/>`).join('');
    says.replaceChildren('The machine says: ', h('b', { text: KINDS[best] })); note.textContent = votes.map((n, i) => (n ? `${n} ${KINDS[i]}` : '')).filter(Boolean).join(', ') + ` among the ${k === 1 ? 'nearest neighbour' : `${k} nearest neighbours`}.`;
  };
  handle(m, pos, 'A new flower', (p) => { pos = p; show(); }, '<circle r="15"/><text class="gh-q" y="7" text-anchor="middle">?</text>'); show();
  return opening('Which kind is it?', 'A new flower has no name yet. The machine looks for the most similar flowers it knows, and they vote. Drag the yellow circle.',
    h('div', {}, says, h('div', { class: 'gh-dials' }, dial('How many neighbours vote', 1, 15, 2, k, String, (v) => { k = v; show(); }))), [m.box, note, key()]);
}
