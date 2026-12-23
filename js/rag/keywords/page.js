// RAG, station 7: word search (BM25), meaning search, and both together.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, slab, text, C } from '../draw.js';
import { nice } from '../rig.js';
import { mix } from './mix.js';

export async function build(root) {
  const [book, d] = await Promise.all([load('rag'), load('rag-keywords')]), title = (id) => book.pages.find((p) => p.id === id).title, best = (v) => title(d.pages[v.indexOf(Math.max(...v))]), sum = (a) => Object.values(a.words).reduce((s, v) => s.map((x, i) => x + v[i]), Array(8).fill(0));
  root.append(...top({
    title: 'Same word, or same meaning?', lede: 'The finder compares meanings. That’s clever, but it’s bad with names and numbers. An old trick helps: simply look for the same words. The best systems do both, and it’s called [[hybrid search]].',
    skip: ['Who is Bram?', 'meaning search: “Lost and found”', 'word search: “The Salty Spoon”', 'The small model has no idea who Bram is. But the name is on exactly one page, and a word search finds it at once.'], movie: ['rag-keywords', 'Words and meaning', 24],
    flow: [
      ['Word search: rare words count a lot', svg('A rare word on one page', bead(90, 85, 'Bram', { f: C.red }), thread('M120,85H200', 7, C.red), slab(245, 85, 80, 'café', C.ink))],
      ['Meaning search: finds other words for it', svg('Puppy finds dogs', bead(90, 85, 'puppy', { f: C.gold }), thread('M125,85C160,40 170,130 205,85', 5, C.plum), slab(245, 85, 80, 'dogs', C.ink))],
      ['Both together: add up the points', svg('Two scores added', slab(70, 60, 90, 'words 0.3', C.blue), slab(70, 110, 90, 'mean. 1.0', C.plum), text(150, 92, '+', { s: 34 }), slab(238, 85, 100, 'café 1.3', C.gold))]],
    ourLabel: 'Our question, here', ours: 'For the question about the last boat on a Sunday, both searches agree: “Boats in summer”. When both like the same page, that’s a good sign.', words: ['keyword search', 'hybrid search', 'similarity'],
  }),
  h('div', { class: 'block' }, mix(d, book.pages)),
  block('Where each one goes wrong', 'Real results for our handbook. Neither search is better: they make different mistakes.', h('div', { class: 'table-wrap' }, h('table', { class: 'rag-table' }, h('thead', {}, h('tr', {}, ['Question', 'Word search', 'Meaning search'].map((x) => h('th', { text: x })))), h('tbody', {}, [0, 6, 2, 11, 7].map((i) => { const a = d.asks[i], cell = (v) => { const x = best(v), ok = x === title(a.page); return h('td', { class: ok ? 'ok' : 'no', text: `${ok ? '✓' : '✗'} ${x}` }); }; return h('tr', {}, h('th', { text: nice(a.q) }), cell(sum(a)), cell(a.near)); })))), P('“Hot meal” leads the word search to the dogs, because small words like “where” and “can” are on that page. “6 shells” leads the meaning search to the café, because it’s about paying.')),
  block('Three quick questions', null, questions('keywords', [
    { q: 'Which question is hard for a pure meaning search?', a: 0, pic: svg('A part number', bead(160, 85, 'Error E-4471', { f: C.red, w: 150 })), o: ['“What does error E-4471 mean?”', '“My phone won’t turn on”', '“I’m hungry”'], why: 'A code has no meaning that a model could know. But it stands in the manual letter by letter.' },
    { q: 'Why does the word “the” count for almost nothing?', a: 2, pic: svg('The word the on every page', bead(160, 45, 'the', { f: C.pale, i: C.ink }), [60, 160, 260].map((x) => [thread(`M160,62L${x},105`, 3, C.pale), slab(x, 120, 70, 'page', C.ink)])), o: ['It’s too short', 'It has no capital letter', 'It’s on every page'], why: 'A word that’s everywhere can’t tell pages apart. Rare words can.' },
    { q: 'Both searches put different pages first. What’s a good way to combine them?', a: 1, pic: svg('Two lists', slab(95, 60, 110, 'list 1', C.blue), slab(225, 60, 110, 'list 2', C.plum), thread('M95,80L160,125L225,80', 4, C.red)), o: ['Throw a coin', 'Give points for a good place in each list, and add them', 'Always trust the longer list'], why: 'That’s a popular way, called rank fusion. A page that’s good in both lists comes out on top.' },
  ])),
  P(`The word search is BM25, a classic formula from the 1990s, computed over our eight pages. The meaning search uses ${book.small}.`, 'source'));
}
