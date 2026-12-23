// RAG, station 10: the writer answers, with sources.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, slab, C } from '../draw.js';
import { nice } from '../rig.js';
import { tie } from './tie.js';
import { tip } from './tip.js';

export async function build(root) {
  const [book, d, tips] = await Promise.all([load('rag'), load('rag-answer'), load('rag-tips')]), a = d[2], sheet = h('ol', { class: 'rag-lines' }, a.lines.map((x) => h('li', { text: nice(x.text) }))), said = h('p', { class: 'rag-says wide' });
  const light = (n) => [...sheet.children].forEach((li, i) => li.classList.toggle('on', i === n - 1)); nice(a.answer).split(/(\[\d+\])/).forEach((x) => { const m = x.match(/^\[(\d+)\]$/); said.append(m ? h('button', { type: 'button', class: 'rag-cite', 'aria-label': `Source: line ${m[1]}`, text: m[1], onclick: () => light(+m[1]) }) : x); });
  root.append(...top({
    title: 'An answer you can check', lede: 'Now the writer writes. It works like any language model: word by word, always what’s likely next. But the right pages lie in front of it. And we ask it for one more thing: a [[citation]] after every sentence.',
    skip: ['Which answer do you trust more?', '“There’s usually an emergency ferry service.”', '“Ring the bell at the pier.” [7]', 'Both are from Llama 3.1. The first one it wrote without the handbook, and it’s made up. The second one names its source, so you can look it up.'], movie: ['rag-answer', 'The answer', 22],
    flow: [
      ['The writer reads the numbered lines', svg('Numbered lines', [1, 2, 3].map((n) => [bead(50, 5 + n * 40, `[${n}]`, { f: C.blue, w: 48 }), slab(190, 5 + n * 40, 210, 'a line of the handbook', C.ink)]))],
      ['It writes, and adds where it found it', svg('A sentence with a source', slab(135, 85, 210, 'Ring the bell at the pier.', C.gold), bead(275, 85, '[2]', { f: C.blue, w: 50 }))],
      ['No source? Then it doesn’t belong in the answer', svg('A sentence without a source', slab(160, 85, 230, 'There’s a night ferry.', C.pale), thread('M40,120L280,50', 5, C.red))]],
    ourLabel: 'Our question, here', ours: `“${nice(a.answer.split('. ')[0].replace(/ \[\d+\]/, ''))}” That’s how Llama starts, and it adds [2], the line about Sundays. Question answered, and everyone can check it.`, words: ['citation', 'grounded', 'making things up'],
  }),
  block('What does a page do to the writer?', 'Before each word, the writer gives every possible next word a chance. Pages on its desk move those chances, sometimes from nothing to almost 100%.', tip(tips, book.pages)),
  h('div', { class: 'block' }, tie(d)),
  block('Follow the sources yourself', `“${nice(a.q)}” Tap a number in the answer to see its line.`, said, sheet, P('Look at the last sentence: “You’ll have to spend the night on the island.” It has no number. It’s true enough, but Llama concluded it by itself. That’s why programs, or people, check the sources again.')),
  block('Three quick questions', null, questions('answer', [
    { q: 'An answer has a source after every sentence. Is it surely right?', a: 1, pic: svg('A source with a question mark', slab(130, 85, 190, 'The boat is free.', C.gold), bead(265, 85, '[4] ?', { f: C.blue, w: 70 })), o: ['Yes, that’s what sources are for', 'No, the source may say something else', 'Only with three sources'], why: 'Models sometimes name the wrong line. So check now and then whether the source really says that.' },
    { q: 'The pages don’t contain the answer. What should the writer do?', a: 0, pic: svg('An honest answer', bead(160, 85, 'I can’t find that.', { w: 180 })), o: ['Say so', 'Use what it remembers from training', 'Take the most similar sentence'], why: 'An honest “I can’t find that” is worth more than a nice guess. You can also show whom to ask instead.' },
    { q: 'Why is it good for visitors to see the source?', a: 2, pic: svg('A person looking at a line', bead(80, 85, 'answer', { f: C.gold }), thread('M118,85H195', 5, C.red), slab(245, 85, 90, 'line 7', C.blue)), o: ['It looks more modern', 'The answer gets shorter', 'They can check it themselves'], why: 'It’s especially important when the answer matters: health, money, or the last boat.' },
  ])),
  P(`All sentences in the game are ${book.model}’s own. We took some from its answer with the handbook lines, and some from its answer without them, and mixed them. A few are shortened. The chances of the next words are ${book.model}’s own, too. We made up the note and the postcard.`, 'source'));
}
