// RAG, station 3: documents are cut into pieces. The answers come from tools/rag_parts.py.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, slab, arrow, C } from '../draw.js';
import { nice } from '../rig.js';
import { cut } from './cut.js';

export async function build(root) {
  const [book, d] = await Promise.all([load('rag'), load('rag-chunks')]), lost = d[1], who = lost.asks[0].runs, days = lost.asks[1].runs;
  root.append(...top({
    title: 'Cut it into pieces', lede: 'Real documents can have hundreds of pages. Nobody gives a whole book to the model for one small question. So before anything else, every document is cut into pieces, called [[chunk|chunks]].',
    skip: ['What if you don’t cut?', 'the whole book, for one question', 'one piece that fits', 'A long text costs time and money each time, and the one important line drowns in it.'], movie: ['rag-chunks', 'Chunks', 29],
    flow: [
      ['Too big: the answer drowns', svg('One huge piece', slab(160, 85, 280, 'everything about the island', C.ink))],
      ['Too small: it says nothing by itself', svg('Tiny pieces', ['at', '15:30,', 'because', 'the'].map((t, i) => slab(50 + i * 74, 85, 66, t, C.red)))],
      ['Just right: one complete thought', svg('Three good pieces', slab(160, 45, 250, 'boats on weekdays', C.blue), slab(160, 85, 250, 'the last boat on Sundays', C.gold), slab(160, 125, 250, 'tickets', C.blue))]],
    ourLabel: 'Our handbook, here', ours: 'Each page of the handbook is short, and one page would make a good piece. In the game we cut even finer, so that you can see what goes wrong.', words: ['chunk', 'overlap', 'context'],
  }),
  h('div', { class: 'block' }, cut(d, book.pages)),
  block('What a bad cut does', 'Both answers are Llama’s own. The question: “Who keeps the things that people lose?”',
    h('div', { class: 'rag-two' }, h('div', {}, h('small', { text: 'The piece: “She looks after it for 40 days. After that, it goes to the school’s costume box.”' }), h('p', { text: `“${nice(who['3-4'][1])}”` }), h('span', { class: 'rag-stamp', text: 'made up' })), h('div', {}, h('small', { text: 'The piece: “Odile, the lighthouse keeper, keeps everything that people find in a blue chest behind the lighthouse.”' }), h('p', { text: `“${nice(who['1-2'][1])}”` }), h('span', { class: 'rag-stamp yes', text: 'right' }))),
    P(`“She” lost its name in the cut, so the model filled the gap with a guess. It gets worse: give it only the line “Did you lose something?” and ask for how many days things are kept. Then it says: “${nice(days['0-0'][1])}” There’s no page 12, and it was told to use only what it’s given.`)),
  block('Three quick questions', null, questions('chunks', [
    { q: 'A piece says: “It also needs a new battery every year.” What’s the problem?', a: 0, pic: svg('A piece with an unknown it', bead(80, 85, 'It', { f: C.red, w: 60 }), arrow(118, 85, 170, 85), bead(215, 85, '?', { f: C.gold, w: 60 })), o: ['Nobody knows what “it” is', 'It’s too long', 'Batteries don’t belong in RAG'], why: 'Good pieces make sense alone. Many teams put the title of the document in front of every piece.' },
    { q: 'What does overlap do?', a: 2, pic: svg('Two pieces that share a line', slab(120, 65, 180, 'lines 1 to 4', C.blue), slab(200, 105, 180, 'lines 4 to 7', C.gold)), o: ['It makes the search twice as fast', 'It deletes doubled lines', 'It repeats a bit of the piece before'], why: 'So a thought that crosses a cut is still complete in at least one piece. The price: a little more text to store.' },
    { q: 'Where would you cut a cookbook?', a: 1, pic: svg('A cookbook', slab(100, 85, 110, 'soup', C.red), slab(220, 85, 110, 'cake', C.gold)), o: ['After every 100 letters', 'Between the recipes', 'Not at all'], why: 'Cut where the text itself has a border: headings, paragraphs, recipes. A fixed length is simpler, but it cuts through the middle of things.' },
  ])),
  P(`For every way to cut, the retriever’s numbers come from ${book.small} and the answers from ${book.model}. We checked by hand which answers are right.`, 'source'));
}
