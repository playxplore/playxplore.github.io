// RAG, station 11: finding mistakes, and testing.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, slab, C } from '../draw.js';
import { nice } from '../rig.js';
import { repair } from './repair.js';
import { room } from './room.js';

export async function build(root) {
  const [rag, checks, chunks, search, recipe, all] = await Promise.all([load('rag'), load('rag-checks'), load('rag-chunks'), load('rag-search'), load('recipe'), load('rag-room')]), title = (id) => rag.pages.find((p) => p.id === id).title;
  const rows = rag.asks.map((a) => { const r = recipe.asks.find((x) => x.id === a.id), found = r.found[0] === a.page; return [nice(a.q), title(r.found[0]), found, nice(r.top[0]), found]; }), yes = rows.filter((r) => r[2]).length;
  root.append(...top({
    title: 'Find the broken step', lede: 'A RAG system is a chain of steps, a **pipeline**, and it can break anywhere. The answer is wrong? Then don’t blame the language model right away. Go back step by step, and look at what came out of each one.',
    skip: ['The answer is wrong. What do you do?', 'try another prompt, and hope', 'look into each machine', 'Without looking inside, you’re only guessing. Most repairs are easy once you know where to put the wrench.'], movie: ['rag-checks', 'Find the mistake', 30],
    flow: [
      ['Is the page right, and up to date?', svg('An old page and a new page', slab(100, 85, 110, 'last year', C.pale), slab(225, 85, 110, 'this year', C.gold))],
      ['Did the right piece come back?', svg('A net with the right piece', '<circle cx="160" cy="85" r="60" fill="none" stroke="#d42f4a" stroke-width="4"/>', bead(160, 85, '15:30', { f: C.gold }), bead(265, 40, '17:45', { f: C.pale, i: C.ink }))],
      ['Does the answer say what the piece says?', svg('Piece and answer side by side', slab(90, 85, 120, 'piece: 15:30', C.ink), slab(235, 85, 130, 'answer: 17:45', C.red), thread('M152,85H168', 5, C.gold))]],
    ourLabel: 'Our question, here', ours: 'If the last boat comes out as 17:45, we first look whether “at 15:30” was in the prompt. If it was, the model missed it. If not, the mistake is further back.', words: ['evaluation', 'grounded', 'retriever'],
  }),
  h('div', { class: 'block' }, repair({ checks, chunks, search, rag })),
  block('Test before your visitors do', 'Write down questions whose answers you know, and run them all after every change. This is called an [[evaluation]]. Here’s a tiny one for our system, with only one page per question:', h('div', { class: 'table-wrap' }, h('table', { class: 'rag-table' }, h('thead', {}, h('tr', {}, ['Question', 'Page found', 'Answer'].map((x) => h('th', { text: x })))), h('tbody', {}, rows.map(([q, p, ok, a, right]) => h('tr', {}, h('th', { text: q }), h('td', { class: ok ? 'ok' : 'no', text: `${ok ? '✓' : '✗'} ${p}` }), h('td', { class: right ? 'ok' : 'no', text: `${right ? '✓' : '✗'} ${a}` })))))), P(`${yes} of 5 pages found, ${yes} of 5 answers right. Two numbers, because two things can go wrong: the search and the writing. Real teams use hundreds of questions.`)),
  block('Now tune the whole machine', 'You know every part now. Here they work together: how to cut, how to search, and how much to bring. Ten test questions tell you whether a change really helped.', room(all)),
  block('Three quick questions', null, questions('checks', [
    { q: 'The right chunk was in the prompt, but the answer is wrong. Where do you look?', a: 2, pic: svg('The model at the end', slab(65, 85, 80, 'finder ✓', C.blue), slab(160, 85, 80, 'sheet ✓', C.gold), slab(255, 85, 80, 'writer ?', C.red)), o: ['At the splitter that makes the chunks', 'At the index', 'At the model and its rules'], why: 'Everything before did its job. Clearer rules, less text or a stronger model can help.' },
    { q: 'You changed the size of the pieces. One question works now. Are you done?', a: 1, pic: svg('One good, others unknown', bead(80, 85, '✓', { f: C.ink, w: 50 }), bead(160, 85, '?', { f: C.gold, w: 50 }), bead(240, 85, '?', { f: C.gold, w: 50 })), o: ['Yes', 'No, test all the other questions again', 'Only if it’s your favourite question'], why: 'A repair in one place often breaks something in another. That’s what the list of test questions is for.' },
    { q: 'Prices in the handbook change every spring. What do you need?', a: 0, pic: svg('A calendar', slab(160, 85, 160, 'every spring', C.gold)), o: ['A plan for swapping old pages', 'A larger model', 'More pieces per question'], why: 'No part of the system notices by itself that a page is old. Someone has to care for the documents.' },
  ])),
  P(`The five broken machines are our story. The answers are real: ${rag.model} got exactly the prompt that the broken step would have made. The old price of 4 shells is as made up as the island. In the control room, ${rag.model} answered all ten questions with all 45 settings, and we checked the answers by hand.`, 'source'));
}
