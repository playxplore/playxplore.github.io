// RAG, station 4: every text becomes 384 numbers. All numbers are from all-MiniLM-L6-v2 (tools/rag_parts.py).
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, slab, text, C } from '../draw.js';
import { nice } from '../rig.js';
import { steer } from './steer.js';
import { votes } from './votes.js';

export async function build(root) {
  const [book, d, v] = await Promise.all([load('rag'), load('rag-vectors'), load('rag-votes')]), title = (id) => book.pages.find((p) => p.id === id).title;
  const bars = (v) => h('div', { class: 'rag-numbers', role: 'img', 'aria-label': `The first ${v.length} of 384 numbers: ${v.slice(0, 4).join(', ')} and so on` }, v.map((x) => h('i', { title: String(x), style: `height:${Math.min(48, Math.abs(x) * 420)}px;${x < 0 ? 'align-self:end;background:var(--red)' : 'align-self:start;transform:translateY(-100%)'};` })));
  const pick = h('div', { class: 'row rag-asks' }), out = h('ol', { class: 'rag-near' });
  const show = (i) => { [...pick.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j)); const n = d.asks[i].near; out.replaceChildren(...d.pages.map((id, k) => [n[k], id]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(([s, id], k) => h('li', { class: k ? null : 'first' }, h('span', { text: title(id) }), h('i', { style: `width:${Math.max(2, s * 100)}%` }), h('b', { text: s.toFixed(2) })))); };
  pick.append(...d.asks.map((a, i) => h('button', { type: 'button', class: 'btn', text: nice(a.q), onclick: () => show(i) }))); show(0);
  root.append(...top({
    title: 'Where texts live on a map of meaning', lede: 'A computer can’t see that “puppy” and “dog” belong together. So a small model turns every piece of text into a long list of numbers, an [[text embedding|embedding]]. Similar meaning, similar numbers.',
    skip: ['What if the finder could only compare letters?', '“puppy” ≠ “dog”', '“puppy” ≈ “dog”', 'Visitors never use exactly the words of the handbook. Numbers for meaning make the match anyway.'], movie: ['rag-vectors', 'Meaning as numbers', 27],
    flow: [
      ['Every piece of text goes into a small model', svg('A page goes into a model', thread('M20,85H300', 4, C.red), bead(75, 85, 'page', { f: C.white, i: C.ink }), slab(210, 85, 120, 'small model', C.blue))],
      ['Out comes a list of 384 numbers', svg('A list of numbers', slab(62, 85, 74, '0.03', C.ink), slab(145, 85, 74, '−0.07', C.red), slab(228, 85, 74, '0.05', C.ink), text(292, 90, '…'))],
      ['Similar meaning, similar numbers: close together', svg('Puppy next to dogs, far from boats', thread('M80,60L150,95', 5, C.red), bead(80, 60, 'puppy', { f: C.gold }), bead(165, 100, 'dogs'), bead(262, 45, 'boats', { f: C.pale, i: C.ink }))]],
    ourLabel: 'Our handbook, here', ours: 'Each page gets its own 384 numbers. When a visitor asks something, the question gets 384 numbers too, from the same model. Then it’s easy to see which page is closest.', words: ['text embedding', 'similarity', 'small model'],
  }),
  h('div', { class: 'block' }, steer(d, book.pages)),
  block('What the numbers look like', 'These are the first 24 of the 384 numbers for “I lost my hat on Tindle Island. Where should I look for it?”. Up means above zero, down (red) means below.', bars(d.first), P('No single number means “hat” or “lost”. Only the whole list together says something, and only when you compare it with another list.')),
  block('How do two lists become one number?', 'Put the question’s list next to a page’s list, and multiply the numbers that stand in the same place. Each result is a tiny vote for or against. Add up all 384, and you have the [[similarity]].', votes(v, book.pages)),
  block('Ask the real map', 'Tap a question. The bars show how [[similarity|similar]] its numbers are to those of each page: 1 would be the same meaning, around 0 has nothing to do with it.', pick, out, P('Look at the last one, the lost hat. The boats page comes first, and it’s wrong! “Tindle Island” is in the question, and that pulls it there. The next stations deal with exactly this kind of mistake.')),
  block('Three quick questions', null, questions('vectors', [
    { q: 'Which text is probably closest to “Where can I sleep?”', a: 1, pic: svg('A question looking for its neighbour', bead(160, 60, 'Where can I sleep?', { f: C.gold, w: 190 }), thread('M160,78V120', 4, C.red), bead(160, 128, '?', { w: 50 })), o: ['“Where can I swim?”', '“The guesthouse has four rooms.”', '“She sleeps well at night.”'], why: 'It’s the meaning that counts, not shared words. A good model puts the guesthouse closest. But no model is perfect, so test yours.' },
    { q: 'The pages were turned into numbers by model A. Can you use model B for the questions?', a: 2, pic: svg('Two different models', slab(95, 85, 110, 'model A', C.blue), slab(225, 85, 110, 'model B', C.gold)), o: ['Yes, numbers are numbers', 'Yes, if B is newer', 'No, use the same model for both'], why: 'Every model has its own map. A place on one map means nothing on another.' },
    { q: 'You choose a better embedding model. What do you have to do?', a: 0, pic: svg('All pages again', slab(70, 85, 70, 'page', C.ink), slab(160, 85, 70, 'page', C.ink), slab(250, 85, 70, 'page', C.ink)), o: ['Turn all pages into numbers again', 'Only the new pages', 'Train Llama again'], why: 'All old lists come from the old map. That’s why teams choose this model with care.' },
  ])),
  P(`All numbers come from ${book.small}, a small free model that makes 384 numbers for each text. Larger ones make a thousand and more.`, 'source'));
}
