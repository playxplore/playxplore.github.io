// RAG, station 2: retrieve, augment, generate. Every answer is Llama 3.1's own, from tools/make_rag.py.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, slab, C } from '../draw.js';
import { line } from './line.js';

const nice = (t) => t.replaceAll("'", '’').replace(/"([^"]*)"/g, '“$1”');

export async function build(root) {
  const [d, r] = await Promise.all([load('rag'), load('recipe')]), boat = d.asks[0], page = d.pages.find((p) => p.id === boat.page);
  root.append(...top({
    title: 'Look it up, then answer', lede: 'In the last station you carried the pages yourself. Now you’ll build a machine that does it. It needs only three parts, and their first letters gave [[rag|RAG]] its name: **r**etrieve, **a**ugment, **g**enerate.',
    skip: ['What if the model skips the looking-up?', '“5:00 PM”', '“15:30”', 'The first one is what Llama 3.1 says from memory. The second is what the same model says after the page about the boats was looked up for it.'],
    movie: ['rag-recipe', 'The three steps', 33],
    flow: [
      ['Retrieve: the retriever finds the pages that fit', svg('A question goes in, a page comes out', thread('M20,85H300', 4, C.red), bead(62, 85, '?', { f: C.gold, w: 50 }), slab(165, 85, 84, 'retriever', C.blue), bead(268, 85, 'page', { f: C.white, i: C.ink }))],
      ['Augment: the pages and the question go into one text, the prompt', svg('A page and a question become one prompt', thread('M20,85H300', 4, C.red), bead(62, 85, 'page', { f: C.white, i: C.ink }), slab(165, 85, 84, 'prompt', C.gold), bead(268, 85, 'page + ?', { f: C.white, i: C.ink, w: 86 }))],
      ['Generate: the language model reads the prompt and answers', svg('The prompt goes in, the answer comes out', thread('M20,85H300', 4, C.red), bead(62, 85, 'page + ?', { f: C.white, i: C.ink, w: 86 }), slab(170, 85, 84, 'model', C.red), bead(268, 85, '15:30', { f: C.ink }))]],
    ourLabel: 'Our question, here', ours: `“${nice(boat.q)}” The retriever brings “${page.title}”. The question is added, and that’s the prompt. The model says: “${nice(r.asks[0].top[0])}”`,
    words: ['rag', 'retriever', 'prompt', 'making things up'],
  }),
  h('div', { class: 'block' }, line(d, r)),
  block('The prompt: everything on one sheet', 'There’s no magic in it. This is all that the model gets to read. It’s called a [[prompt]].',
    h('div', { class: 'rag-prompt' }, h('p', {}, h('small', { text: 'The rules' }), 'Answer the question in one or two short sentences. Use only the pages you are given. If they do not answer the question, say so.'), h('p', {}, h('small', { text: 'The page' }), h('b', { text: `${page.title}. ` }), nice(page.text)), h('p', {}, h('small', { text: 'The question' }), nice(boat.q))),
    P('The model itself never changes. For the next visitor there’s a new prompt, and the old one is forgotten.')),
  block('Three quick questions', null, questions('recipe', [
    { q: 'The answer is wrong. The page in the prompt was the wrong one. Which part do you repair?', a: 0, pic: svg('Three parts in a row', thread('M20,85H300', 4, C.red), slab(65, 85, 84, 'retriever', C.blue), slab(160, 85, 84, 'prompt', C.gold), slab(255, 85, 84, 'model', C.red)), o: ['The retriever', 'The prompt', 'The model'], why: 'The model can only work with what it gets. In real RAG systems, too, many wrong answers start with a wrong page.' },
    { q: 'Why does the question have to go into the prompt as well?', a: 2, pic: svg('A sheet with a page, and a question mark', bead(110, 85, 'page', { f: C.white, i: C.ink }), bead(210, 85, '?', { f: C.gold, w: 50 })), o: ['To make the prompt longer', 'So that the retriever can read it', 'Without it, the model doesn’t know what you want'], why: 'You saw it in the game: with only a page, it writes something about the page, but not what the visitor asked.' },
    { q: 'The handbook changes: the last boat now leaves at 16:00. What do you have to do?', a: 1, pic: svg('An old and a new page', slab(105, 85, 90, '15:30', C.pale), slab(215, 85, 90, '16:00', C.gold)), o: ['Train the model again', 'Swap the page', 'Nothing, it will notice'], why: 'That’s a big advantage of RAG: new knowledge is just a new page. Training a model again takes far more time and money.' },
  ])),
  P(`The answers are ${d.model}’s own, also those of the machines that are put together wrongly. The retriever uses ${d.small}, a small model that compares what texts mean. How it does that comes in the next stations.`, 'source'));
}
