// Station 7: several attentions side by side.
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import '../../lib/words.js';
import { top } from '../../lib/station.js';
import { towers } from '../../lib/towers.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, text, C } from '../../lib/draw.js';
import { detective, KINDS } from './detective.js';
import { switches } from './switches.js';

const COLORS = [C.red, C.blue, '#c98a00', C.plum], nums = COLORS.map((c) => parseInt(c.slice(1), 16));

export async function build(root) {
  const d = await load('heads'), words = d.text.split(' '), all = d.off.flatMap((r, L) => r.map(([v, w], H) => ({ v, w, L, H }))).sort((a, b) => a.v - b.v), worst = all[0];
  root.append(...top({
    title: 'Twelve weavers, one cloth', lede: 'One look at a sentence isn’t enough. Who is “it”? Which word came just before? Have we seen this name already? So a Transformer runs many attentions side by side. Each one is called a [[head]], and each can look for something else.',
    skip: ['What if one of GPT-2’s 144 heads goes missing?', `“${worst.w}”`, '“scared”', `We switched off head ${worst.H + 1} on [[floor]] ${worst.L + 1}. The chance of “scared” fell from ${d.base.toFixed(1)}% to ${worst.v.toFixed(1)}%. But that’s the head that matters most here. Most of the others you’d hardly miss, as you’ll see below.`],
    movie: ['heads', 'Twelve weavers, one cloth', 30],
    flow: [
      ['In: the same words for every head', svg('A row of words', thread('M0,85H320', 3, C.ink), ['Mr', 'and', 'Mrs'].map((w, i) => bead(70 + i * 90, 85, w, { w: 74 })))],
      ['Each head pulls its own threads', svg('Threads in three colours', thread('M250,104C230,30 160,30 160,104', 6, C.red), thread('M250,104C220,-20 70,-20 70,104', 6, C.blue), thread('M160,104C150,50 80,50 70,104', 6, C.gold), ['Mr', 'and', 'Mrs'].map((w, i) => bead(70 + i * 90, 118, w, { w: 74 })))],
      ['Out: all findings joined together', svg('Threads woven together', [0, 1, 2, 3, 4, 5].map((i) => thread(`M40,${40 + i * 18}H280`, 9, [C.red, C.blue, C.gold][i % 3])), [0, 1, 2, 3, 4, 5, 6].map((i) => thread(`M${64 + i * 32},30V142`, 5, C.ink, 0.35)))]],
    ours: `All 144 heads work on our sentence. With all of them, “scared” gets ${d.base.toFixed(1)}%.`,
    words: ['head', 'floor', 'attention'],
  }),
  h('div', { class: 'block' }, detective(d, words, COLORS)),
  cloth(d, words),
  h('div', { class: 'block' }, switches(d, all)),
  block('Three quick questions', null, questions('heads', [
    { q: 'Why does a Transformer use many heads?', a: 1, pic: svg('Three colours of threads', thread('M250,104C230,30 160,30 160,104', 6, C.red), thread('M250,104C220,-20 70,-20 70,104', 6, C.blue), bead(70, 118, 'Mr'), bead(160, 118, 'and'), bead(250, 118, 'Mrs')), o: ['So that one can rest', 'So that each can pick up something else', 'So that it can read many languages'], why: 'One head might look at the word before, another at an earlier mention of the same word.' },
    { q: 'Who decides what each head looks for?', a: 0, pic: svg('A question mark between threads', thread('M20,60C100,20 200,140 300,90', 8, C.blue), thread('M20,110C100,150 200,30 300,60', 8, C.red), bead(160, 85, '?', { f: C.gold, w: 54 })), o: ['Nobody. It comes out of training', 'The person asking the question', 'A list of grammar rules'], why: 'People found these patterns afterwards, by looking inside. Many heads do something nobody can name yet.' },
    { q: 'We switch one head off. What usually happens to “scared”?', a: 2, pic: svg('One thread cut out of many', [0, 1, 2, 3, 4].map((i) => thread(i === 2 ? 'M30,85H130M190,85H290' : `M30,${37 + i * 24}H290`, 9, [C.red, C.blue, C.gold, C.plum, C.ink][i]))), o: ['GPT-2 stops working', 'Its chance drops to zero', 'Its chance changes a little'], why: `Of the 144 heads, ${all.filter((x) => Math.abs(x.v - d.base) < 1).length} change it by less than one percentage point. A few change it a lot.` },
  ])),
  P('All numbers come from GPT-2 small. We chose four heads with a clear pattern. Most heads are harder to describe. “Switched off” means that nothing from this head is passed on.', 'source'));
}
function cloth(d, words) {
  const on = new Set([0, 1, 2, 3]), say = h('p', { class: 'say', role: 'status', text: 'Tap a tower to read it.' });
  const pick = () => d.show.map((s, i) => ({ grid: on.has(i) ? s.grid : s.grid.map((r) => r.map(() => 0)), color: nums[i] }));
  const box = towers(words, pick(), { ontap: (r, c, i) => { say.textContent = `Head ${d.show[i].head}: “${words[r]}” gives ${Math.round(d.show[i].grid[r][c])}% to “${words[c]}”.`; } });
  return block('Four heads on one cloth', 'The same four heads, all at once. Each colour is one head, each row a word that looks. Together they cover far more of the text than one could. Switch them on and off, and turn the board.',
    h('div', { class: 'panel' }, box, h('div', { class: 'row' }, d.show.map((s, i) => { const b = h('button', { type: 'button', class: 'key', style: `--c:${COLORS[i]}`, 'aria-pressed': 'true', text: KINDS[s.kind][0], onclick: () => { on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', String(on.has(i))); box.show(pick()); } }); return b; })), say));
}
