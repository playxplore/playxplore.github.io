// RAG, station 6: the question becomes numbers, and the closest pieces come back.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, slab, C } from '../draw.js';
import { nice } from '../rig.js';
import { net } from './net.js';
import { follow } from './follow.js';

const ring = (r, c = C.red) => `<circle cx="160" cy="85" r="${r}" fill="none" stroke="${c}" stroke-width="4"/>`, dot = (x, y, f = C.ink) => `<circle cx="${x}" cy="${y}" r="7" fill="${f}"/>`, DOTS = [[180, 70], [140, 105], [200, 110], [105, 60], [235, 50], [80, 125], [270, 120], [50, 45]];
export async function build(root) {
  const [book, d, chat] = await Promise.all([load('rag'), load('rag-search'), load('rag-follow')]), boat = d.asks[0];
  root.append(...top({
    title: 'Which pieces come back?', lede: 'A visitor asks something. The question becomes 384 numbers, like every piece did before. Now the retriever looks for the pieces whose numbers are most similar. How many should it bring? That number is called [[top-k]].',
    skip: ['Why not simply bring everything?', '32 pieces, and a confused model', 'the 2 pieces that count', 'You’ll see it in the game: too much text can turn a right answer into a wrong one.'], movie: ['rag-search', 'Search and top-k', 28],
    flow: [
      ['The question becomes a point on the map', svg('A question among pieces', DOTS.map(([x, y]) => dot(x, y)), bead(160, 85, '?', { f: C.gold, w: 40 }))],
      ['A small top-k: maybe you miss something', svg('A small net', ring(38), DOTS.map(([x, y], i) => dot(x, y, i < 2 ? C.blue : C.pale)), dot(160, 85, C.gold))],
      ['A big top-k: a lot of other things come along', svg('A big net', ring(80), DOTS.map(([x, y], i) => dot(x, y, i < 5 ? C.blue : C.pale)), dot(160, 85, C.gold))]],
    ourLabel: 'Our question, here', ours: `The sentence “${nice(d.pieces[1].text)}” is the closest of all 32 pieces, with a similarity of ${boat.near[1].toFixed(2)}. The retriever does its job well here.`, words: ['top-k', 'similarity', 'text embedding'],
  }),
  h('div', { class: 'block' }, net(d)),
  block('The same question, a bigger top-k', 'Llama 3.1 answers the question about the last boat, with 2 pieces and with 5. The right piece is there both times.',
    h('div', { class: 'rag-two' }, h('div', {}, h('small', { text: 'With the 2 closest pieces' }), h('p', { text: `“${nice(boat.answers[2])}”` }), h('span', { class: 'rag-stamp yes', text: 'right' })), h('div', {}, h('small', { text: 'With the 5 closest pieces' }), h('p', { text: `“${nice(boat.answers[5])}”` }), h('span', { class: 'rag-stamp', text: 'wrong' }))),
    P('More isn’t always better, above all with a small model like this one. Larger models cope better with a lot of text, but reading it still costs time and money.')),
  block('“And how much is it?”', 'In a chat, nobody repeats everything. You understand a question like this one, because you remember what was said before. The retriever doesn’t.', follow(chat)),
  block('Three quick questions', null, questions('search', [
    { q: 'The answer isn’t in any of the pieces that came back. What do you try first?', a: 0, pic: svg('A net that is too small', ring(36), dot(160, 85, C.gold), dot(180, 70, C.blue), dot(250, 85, C.red)), o: ['Look which place the right piece got', 'Tell the model to try harder', 'Make the question longer'], why: 'If it’s on place 6 and you take 5, a bigger top-k helps. If it’s on place 300, the problem is somewhere else, for example in the cutting.' },
    { q: 'Someone asks about a swimming pool. There’s none on the island. What does the retriever bring?', a: 1, pic: svg('Something always comes back', ring(60), dot(160, 85, C.gold), DOTS.slice(0, 4).map(([x, y]) => dot(x, y, C.blue))), o: ['Nothing', 'The closest pieces anyway', 'An error'], why: 'Something is always the closest. That’s why the prompt needs a rule for this case: if it isn’t there, say so.' },
    { q: 'What’s the risk of a very big top-k?', a: 2, pic: svg('A crowded net', ring(80), DOTS.map(([x, y]) => dot(x, y, C.blue)), dot(160, 85, C.gold)), o: ['The index breaks', 'The numbers get longer', 'The important piece gets lost in the crowd'], why: 'And every extra piece has to be read and paid for, with each question again.' },
  ])),
  P(`Each sentence of the handbook is one piece here, and the similarities come from ${book.small}. The dots in the game are sorted by their place, not drawn to scale. The answers are ${book.model}’s own; we checked by hand which ones are right and complete.`, 'source'));
}
