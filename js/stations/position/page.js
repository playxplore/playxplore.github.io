// Station 5: the model has to be told the order of the words.
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import '../../lib/words.js';
import { about } from '../../transformer/parts.js';
import { opening } from './opening.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, text, C } from '../../lib/draw.js';
import { swap } from './swap.js';
import { order } from './order.js';
import { helix } from './helix.js';

const row = (y, words, o) => words.map((w, i) => bead(62 + i * 98, y, w, { w: 84, ...o }));

export async function build(root) {
  const d = await load('position');
  root.append(opening(d), ...about({
    title: 'Who bit whom?', text: ['“Dog bites man” and “man bites dog” have the same words. Only the order is different, and it changes everything.', 'But the heart of a [[transformer|Transformer]] doesn’t see order by itself. So GPT-2 adds a list of [[position numbers]] to every word: one list for place 1, another for place 2, and so on.'],
    movie: ['position', 'Who bit whom?', 30], words: ['position', 'position numbers'],
    flow: [
      { title: 'In: words', text: 'Each one is a list of numbers. Nothing says who came first.', pic: svg('Three words side by side', row(85, ['dog', 'bites', 'man'])) },
      { title: 'What happens: add the place', text: 'Every place has its own list of numbers. It’s added to the word’s list.', pic: svg('Each word gets a place number', [62, 160, 258].map((x) => thread(`M${x},118V58`, 4, C.gold)), row(48, ['dog', 'bites', 'man']), ['1', '2', '3'].map((n, i) => bead(62 + i * 98, 124, n, { f: C.gold, w: 40 }))) },
      { title: 'Out: words that know their place', text: 'One list now holds both: which word it is, and where it stands.', pic: svg('Beads on a thread in order', thread('M0,85H320'), ['dog 1', 'bites 2', 'man 3'].map((w, i) => bead(56 + i * 104, 85, w, { w: 88, f: C.cyan }))) }],
  }),
  h('div', { class: 'block' }, swap(d)),
  block('What position numbers look like', `Nobody designed these numbers. GPT-2 learned them. Each dot below is one place in a text, from place 1 (pink) to place 1,021 (gold), and we show every fourth one. Places close together in a text have ended up close together here. Place 1 sits a little apart from the rest. Turn it around.`, helix(d)),
  h('div', { class: 'block' }, order(d.rounds)),
  block('Three quick questions', null, questions('position', [
    { q: 'Why does a Transformer need position numbers?', a: 2, pic: svg('Two sentences with the same words in another order', row(52, ['dog', 'bites', 'man']), row(118, ['man', 'bites', 'dog'], { f: C.pink })), o: ['To count how long the text is', 'To find spelling mistakes', 'Because attention alone doesn’t see the order'], why: 'Attention compares words with each other. Without position numbers, one step of it gives exactly the same result for both sentences.' },
    { q: 'What happens to the position numbers?', a: 0, pic: svg('A word list plus a place list', bead(70, 85, 'dog'), text(130, 92, '+', { s: 28 }), bead(188, 85, 'place 1', { f: C.gold }), text(250, 92, '= ?', { s: 28 })), o: ['They’re added to the word’s own numbers', 'They replace the word', 'They’re shown to the reader'], why: 'After adding, one list of numbers holds both: what the word is, and where it stands.' },
    { q: 'Where do GPT-2’s position numbers come from?', a: 1, pic: svg('A curved line of dots', thread('M30,130C90,10 130,170 180,70S270,40 295,90', 5, C.violet), [30, 104, 180, 295].map((x, i) => `<circle cx="${x}" cy="${[130, 93, 70, 90][i]}" r="9" fill="${C.gold}"/>`)), o: ['A person typed them in', 'It learned them in training', 'They’re random each time'], why: 'They started out random and were adjusted during training, like all its other numbers. Some other models use a fixed formula instead.' },
  ])),
  P('All results come from GPT-2 small. “How much the last word notices” is the change in its result after one step of attention in the first layer.', 'source'));
}
