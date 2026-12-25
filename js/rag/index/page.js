// RAG, station 5: a store of vectors that finds neighbours without looking at everything.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, slab, text, C } from '../draw.js';
import { hop } from './hop.js';
import { shifts } from './shifts.js';

const dot = (x, y, r = 6, f = C.ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
export async function build(root) {
  // how long does it take to compare with every page? real, on the visitor's own computer
  const out = h('p', { class: 'rag-says', role: 'status' }), bar = h('div', { class: 'row rag-asks' }); let kept = null;
  const race = async (n) => { out.textContent = 'Comparing …'; await new Promise((ok) => setTimeout(ok, 60)); const D = 384; if (!kept) { kept = new Float32Array(20000 * D); for (let i = 0; i < kept.length; i++) kept[i] = Math.random() - 0.5; } const q = kept.slice(0, D), part = Math.min(n, 20000), t0 = performance.now(); let best = -1e9; for (let i = 0; i < part; i++) { let s = 0; for (let k = 0, o = i * D; k < D; k++) s += kept[o + k] * q[k]; if (s > best) best = s; } const ms = (performance.now() - t0) * n / part; out.textContent = `${n.toLocaleString('en-US')} pages: about ${ms < 1 ? 'less than 1 millisecond' : ms < 1000 ? `${Math.round(ms)} milliseconds` : `${(ms / 1000).toFixed(1)} seconds`} on your device, for one question${n > part ? ' (worked out from 20,000)' : ''}.`; };
  bar.append(...[8, 10000, 1000000, 100000000].map((n) => h('button', { type: 'button', class: 'btn', text: `${n.toLocaleString('en-US')} pages`, onclick: () => race(n) }))); out.textContent = 'Tap a number.';
  root.append(...top({
    title: 'Find the nearest page, fast', lede: 'Eight pages are quickly compared. But a company may have millions. So the lists of numbers go into an [[index]], a store that finds neighbours without looking at all of them.',
    skip: ['What if there’s no index?', 'look at every page, for every question', 'look at a few hundred', 'Looking at everything is always right, but it gets slower with every page you add.'], movie: ['rag-index', 'The vector index', 31],
    flow: [
      ['All pages are points. Close means similar', svg('Points in a field', [[40, 40], [80, 110], [120, 60], [150, 130], [190, 45], [230, 105], [280, 60], [270, 135]].map(([x, y]) => dot(x, y, 8)))],
      ['The index ties neighbours together', svg('Points tied with threads', thread('M40,40L120,60L80,110L150,130L230,105L190,45L120,60M190,45L280,60L230,105L270,135', 3, C.pale), [[40, 40], [80, 110], [120, 60], [150, 130], [190, 45], [230, 105], [280, 60], [270, 135]].map(([x, y]) => dot(x, y, 8)))],
      ['A search hops from thread to thread', svg('Hops towards the question', thread('M40,40L120,60L190,45L230,105', 5, C.red), [[40, 40], [120, 60], [190, 45], [230, 105]].map(([x, y]) => dot(x, y, 8)), dot(252, 122, 11, C.gold), text(272, 150, 'question', { s: 14 }))]],
    ourLabel: 'Our handbook, here', ours: 'Eight pages don’t need an index: comparing all of them takes no time. But imagine the handbooks of every island in the world.', words: ['index', 'vector database', 'nearest neighbours'],
  }),
  h('div', { class: 'block' }, hop()),
  block('Is it really that slow?', 'Your own device compares one question with that many pages, 384 numbers each. The numbers are random, but the work is real.', bar, out, P('Computers with special chips are much faster. But thousands of visitors may ask at the same time.')),
  block('Night shift and day shift', 'The search is quick because most of the work was done long before you asked. But when something changes, part of that work has to be done again.', shifts()),
  block('Three quick questions', null, questions('index', [
    { q: 'What do you pay for the speed of an index?', a: 1, pic: svg('Fast, but one point is missed', thread('M40,85L120,60L200,95', 4, C.red), dot(40, 85, 8), dot(120, 60, 8), dot(200, 95, 8), dot(262, 70, 10, C.gold)), o: ['The answers get shorter', 'Sometimes it misses the very best page', 'It can only hold 1,000 pages'], why: 'It’s called approximate search: nearly always right, and much faster. You can tune how careful it is.' },
    { q: 'A page is deleted from the handbook. What about the index?', a: 0, pic: svg('A page crossed out', slab(160, 85, 110, 'old page', C.pale), thread('M100,120L220,50', 5, C.red)), o: ['Delete it there, too', 'Nothing, it notices by itself', 'Build a new language model'], why: 'Otherwise the retriever keeps bringing a page that no longer exists.' },
    { q: 'You have 300 pages. Do you need a special vector database?', a: 2, pic: svg('A small pile', slab(160, 60, 90, 'page', C.ink), slab(160, 90, 90, 'page', C.ink), slab(160, 120, 90, 'page', C.ink)), o: ['Yes, always', 'Only on a phone', 'Not for speed: comparing all 300 is quick'], why: 'Start simple. An index pays off when there are very many pages, or very many questions.' },
  ])),
  P('The dots in the game are made up, and lie on a flat field so that you can see them. Real ones have hundreds of directions. The hopping is real: it’s the idea behind HNSW, an index that many vector databases use.', 'source'));
}
