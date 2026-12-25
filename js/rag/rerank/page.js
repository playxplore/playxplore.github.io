// RAG, station 8: reranking.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, slab, C } from '../draw.js';
import { nice } from '../rig.js';
import { funnel } from './funnel.js';

export async function build(root) {
  const [book, d] = await Promise.all([load('rag'), load('rag-rerank')]), hat = d.asks[0], list = (ids) => h('ol', { class: 'rag-list' }, ids.map((i) => h('li', { class: hat.need.includes(i) ? 'yes' : null, text: nice(d.pieces[i].text) })));
  root.append(...top({
    title: 'Read the best ones again', lede: 'The retriever is fast because it never really reads: it only compares numbers that were made beforehand. So its order is rough. A second, slower model reads the best few together with the question, and sorts them again. It’s called a [[reranker]].',
    skip: ['I lost my hat on the beach. What’s on top?', `“${nice(d.pieces[hat.order[0]].text)}”`, '“Odile keeps everything that people find …”', 'The first search had the right piece on place 4. After the second look it’s on place 1.'], movie: ['rag-rerank', 'Reranking', 29],
    flow: [
      ['The fast search brings a handful', svg('Five pieces', [0, 1, 2, 3, 4].map((i) => slab(52 + i * 54, 85, 46, String(i + 1), i === 3 ? C.gold : C.ink)))],
      ['The second reader reads question and piece together', svg('Question and piece side by side', bead(90, 85, 'question', { f: C.gold }), slab(225, 85, 100, 'piece 4', C.ink), thread('M137,85H172', 6, C.red))],
      ['The best ones go to the top, the rest stays behind', svg('A new order', slab(80, 85, 50, '4', C.gold), slab(145, 85, 50, '1', C.ink), [2, 3, 5].map((x, i) => slab(210 + i * 40, 120, 34, String(x), C.pale)))]],
    ourLabel: 'Our question, here', ours: 'For the last boat on a Sunday, the first search already had the right piece on top. The second look costs a little time there and changes nothing. It’s for the hard questions.', words: ['reranker', 'top-k', 'context window'],
  }),
  h('div', { class: 'block' }, funnel(d)),
  block('Before and after', `“${nice(hat.q)}” The order of the first search, and the three pieces that Llama 3.1 picked when it saw five of them side by side.`, h('div', { class: 'rag-two' }, h('div', {}, h('small', { text: 'First search' }), list(hat.order.slice(0, 5))), h('div', {}, h('small', { text: 'After the second look' }), list(hat.picks[5]))), P('Llama isn’t perfect at this either. For “I missed the last boat. Where can I sleep?” it puts “Someone will come and find you a bed” first, and the guesthouse second.')),
  block('Three quick questions', null, questions('rerank', [
    { q: 'Why not let the careful model read all pieces?', a: 1, pic: svg('A million pieces, one reader', slab(90, 85, 130, '1,000,000', C.ink), thread('M160,85H210', 5, C.red), slab(250, 85, 80, 'reader', C.gold)), o: ['It would get bored', 'It reads each one with every question. That takes far too long', 'It can only read questions'], why: 'The fast search uses numbers that were made once, beforehand. The careful model has to start again for each question.' },
    { q: 'The right piece is on place 40. You rerank the best 10. What happens?', a: 0, pic: svg('Place 40 is outside', slab(90, 85, 120, '1 to 10', C.blue), slab(250, 85, 60, '40', C.gold), thread('M170,40V130', 5, C.red)), o: ['It’s lost: the reranker never sees it', 'The reranker finds it anyway', 'It gets place 11'], why: 'A second look can only sort what the first search brought. Then you need a better first search, or a wider net.' },
    { q: 'Where does a reranker belong?', a: 2, pic: svg('Between the retriever and the prompt', slab(65, 85, 80, 'finder', C.blue), slab(160, 85, 60, '?', C.gold), slab(255, 85, 80, 'writer', C.red)), o: ['Before the cutting', 'After the answer', 'Between search and prompt'], why: 'Search wide, sort again, and put only the best few into the prompt.' },
  ])),
  P(`Our second reader is ${book.model}. Many real systems use a small special model for this, a so-called cross-encoder. The 192 readings in the game are all 32 pieces times six visitors.`, 'source'));
}
