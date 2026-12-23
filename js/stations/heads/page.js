// Station 7: several attentions side by side.
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import '../../lib/words.js';
import { about } from '../../transformer/parts.js';
import { opening } from './opening.js';
import { towers } from '../../lib/towers.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, C } from '../../lib/draw.js';
import { detective, KINDS } from './detective.js';
import { switches } from './switches.js';

const COLORS = ['#d6336c', '#0f8fb8', '#b87400', '#6b4ce0'], nums = [0xff5f9e, 0x35bfee, 0xffb52e, 0x9d86ff];      // one colour for each head: on paper, and in 3D
const trio = (y) => ['Mr', 'and', 'Mrs'].map((w, i) => bead(70 + i * 90, y, w, { w: 74 }));

export async function build(root) {
  const d = await load('heads'), words = d.text.split(' '), all = d.off.flatMap((r, L) => r.map(([v, w], H) => ({ v, w, L, H }))).sort((a, b) => a.v - b.v), worst = all[0];
  root.append(opening(d, words), ...about({
    title: 'Many looks at once', text: ['One look at a sentence isn’t enough. Who is “it”? Which word came just before? Have we seen this name already? So a Transformer runs many attentions side by side. Each one is called a [[head]].', `GPT-2 has 144 heads. We switched off head ${worst.H + 1} on [[floor]] ${worst.L + 1}, and the chance of “scared” fell from ${d.base.toFixed(1)}% to ${worst.v.toFixed(1)}%. That’s the one that matters most here. Most others you’d hardly miss.`],
    movie: ['heads', 'Twelve weavers, one cloth', 30], words: ['head', 'floor', 'attention'],
    flow: [
      { title: 'In: the same words', text: 'Every head on a floor gets the same words.', pic: svg('A row of words', thread('M0,85H320'), trio(85)) },
      { title: 'What happens: each head looks', text: 'Every head pulls threads of its own.', pic: svg('Threads in three colours', thread('M250,104C230,40 160,40 160,104', 5, C.pink), thread('M250,104C220,-10 70,-10 70,104', 5, C.cyan), thread('M160,104C150,55 80,55 70,104', 5, C.gold), trio(118)) },
      { title: 'Out: all joined together', text: 'What the heads found is put together, like threads in one cloth.', pic: svg('Threads woven together', [0, 1, 2, 3, 4, 5].map((i) => thread(`M40,${40 + i * 18}H280`, 6, [C.pink, C.cyan, C.gold][i % 3])), [0, 1, 2, 3, 4, 5, 6].map((i) => thread(`M${64 + i * 32},30V142`, 3, C.line, { o: 0.6, run: false }))) }],
  }),
  h('div', { class: 'block' }, detective(d, words, COLORS)),
  cloth(d, words),
  h('div', { class: 'block' }, switches(d, all)),
  block('Three quick questions', null, questions('heads', [
    { q: 'Why does a Transformer use many heads?', a: 1, pic: svg('Three colours of threads', thread('M250,104C230,30 160,30 160,104', 6, C.pink), thread('M250,104C220,-20 70,-20 70,104', 6, C.cyan), bead(70, 118, 'Mr'), bead(160, 118, 'and'), bead(250, 118, 'Mrs')), o: ['So that one can rest', 'So that each can pick up something else', 'So that it can read many languages'], why: 'One head might look at the word before, another at an earlier mention of the same word.' },
    { q: 'Who decides what each head looks for?', a: 0, pic: svg('A question mark between threads', thread('M20,60C100,20 200,140 300,90', 8, C.cyan), thread('M20,110C100,150 200,30 300,60', 8, C.pink), bead(160, 85, '?', { f: C.gold, w: 54 })), o: ['Nobody. It comes out of training', 'The person asking the question', 'A list of grammar rules'], why: 'People found these patterns afterwards, by looking inside. Many heads do something nobody can name yet.' },
    { q: 'We switch one head off. What usually happens to “scared”?', a: 2, pic: svg('One thread cut out of many', [0, 1, 2, 3, 4].map((i) => thread(i === 2 ? 'M30,85H130M190,85H290' : `M30,${37 + i * 24}H290`, 9, [C.pink, C.cyan, C.gold, C.violet, C.word][i]))), o: ['GPT-2 stops working', 'Its chance drops to zero', 'Its chance changes a little'], why: `Of the 144 heads, ${all.filter((x) => Math.abs(x.v - d.base) < 1).length} change it by less than one percentage point. A few change it a lot.` },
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
