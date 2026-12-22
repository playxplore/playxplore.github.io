// Station 6: each word decides which earlier words to listen to.
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import '../../lib/words.js';
import { top } from '../../lib/station.js';
import { loom } from '../../lib/loom.js';
import { towers } from '../../lib/towers.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, text, slab, C } from '../../lib/draw.js';
import { share } from './share.js';
import { score } from './score.js';
import { cheat } from './cheat.js';

const nice = (t) => t.replace("'", '’');

export async function build(root) {
  const [d, b] = await Promise.all([load('attention'), load('block')]), words = nice(d.looks[0].text).split(' ');
  root.append(...top({
    title: 'Who is “it”?', lede: 'The animal didn’t cross the street because **it** was too scared. You know at once what “it” means. A Transformer finds out with [[attention]]: every word looks back at the words before it, and takes in the ones that matter.',
    skip: ['What does GPT-2 guess for our sentence?', `“${b.noattention[0][0]}”`, `“${b.floors[12][0][0]}”`, 'We switched off attention everywhere in GPT-2. Now the last word knows only itself. “Too much” is common in English, but it has nothing to do with our animal.'],
    movie: ['attention', 'Who is “it”?', 33],
    flow: [
      ['In: words that only know themselves', svg('Three separate words', bead(60, 85, 'animal'), bead(170, 85, 'street'), bead(266, 85, 'it', { f: C.gold }))],
      ['Each one looks back and picks what matters', svg('A thick thread from it to animal and a thin one to street', thread('M262,108C240,20 90,10 62,92', 11), thread('M262,108C245,60 190,60 172,92', 3), bead(60, 110, 'animal'), bead(170, 110, 'street'), bead(266, 110, 'it', { f: C.gold }))],
      ['Out: words that carry their context', svg('The word it now carries a bit of animal', thread('M30,85H290', 3), bead(160, 85, 'it + animal', { f: C.red, w: 150 }))]],
    ours: 'In one part of GPT-2, “it” gives 85% of its attention to “animal”, and less than 1% to “street”.',
    words: ['attention', 'query', 'key', 'value', 'mask'],
  }), explore(d.looks[0], words),
  h('div', { class: 'block' }, share(d.looks)),
  block('A question, a label and a message', 'How does a word know where to look? The model turns every word into three lists of numbers.',
    h('div', { class: 'three' }, [['[[query|Query]]: the question', '“I’m **it**. Who could I be?”'], ['[[key|Key]]: the label', '“I’m **animal**. I’m a living thing.”'], ['[[value|Value]]: the message', 'What “animal” passes on when “it” looks at it.']].map(([a, t]) => h('div', {}, h('h3', {}, P(a)), P(t)))),
    P('The better a question fits a label, the more of that message comes across. The sentences here are our way of picturing it. For the model, all three are just lists of numbers, learned in training.')),
  h('div', { class: 'block' }, score()),
  ahead(d.grids, words),
  h('div', { class: 'block' }, cheat(d.grids)),
  block('Three quick questions', null, questions('attention', [
    { q: 'What does a thick thread mean?', a: 1, pic: svg('One thick and one thin thread', thread('M262,108C240,20 90,10 62,92', 11), thread('M262,108C245,60 190,60 172,92', 3), bead(60, 110, 'animal'), bead(170, 110, 'street'), bead(266, 110, 'it', { f: C.gold })), o: ['The two words stand close together', 'This word takes in a lot from that one', 'The two words are spelled alike'], why: 'All of a word’s threads together make 100%. A thick thread is a big share.' },
    { q: 'Which two lists are compared to get a score?', a: 0, pic: svg('Query, key and value', slab(60, 85, 90, 'query', C.gold), slab(160, 85, 90, 'key', C.blue), slab(260, 85, 90, 'value', C.red)), o: ['Query and key', 'Key and value', 'Query and value'], why: 'Query times key gives the score. The value is what comes across afterwards.' },
    { q: 'Why can’t a word look ahead?', a: 2, pic: svg('The word after was is covered', bead(60, 85, 'it'), bead(150, 85, 'was'), bead(250, 85, '?', { f: C.pale, i: C.ink, w: 80 }), thread('M196,40V130', 6, C.red)), o: ['It would take too long', 'Later words don’t matter', 'It would see the answer it has to guess'], why: 'GPT-2 learns by guessing the next word. If it could look ahead, it would copy instead of learn.' },
  ])),
  P('All percentages come from GPT-2 small. The threads show head 4 on floor 5. What heads and floors are comes in the next two stations. Attention shows where a word looks, but that alone doesn’t prove why GPT-2 chose its answer.', 'source'));
}
function explore(look, words) {
  const say = h('p', { class: 'say', role: 'status' }), l = loom(words, { onpick: (i) => show(i), label: (w) => `Where does ${w} look?` });
  const show = (i) => { const r = look.grid[i], m = r.indexOf(Math.max(...r)); l.show(i, r, (v, j) => (j > i ? '' : `${Math.round(v)}%`)); say.textContent = i ? `“${words[i]}” looks mostly at “${words[m]}”: ${Math.round(r[m])}%.` : `“${words[0]}” is the first word. It can only look at itself.`; };
  show(look.from);
  return block('Tap a word. Where does it look?', 'These are real threads from inside GPT-2. The thicker the thread, the more attention.', h('div', { class: 'panel' }, l, say, h('p', { class: 'small', text: 'Many words look at the first word. GPT-2 often does that when nothing else matters much.' })));
}
function ahead(grids, words) {
  let on = true; const g = grids[4], say = h('p', { class: 'say', role: 'status', text: 'Tap a tower to read it.' });
  const box = towers(words, [{ grid: g.real, color: 0xd42f4a }], { ontap: (r, c) => { say.textContent = `“${words[r]}” gives ${Math.round((on ? g.real : g.free)[r][c])}% of its attention to “${words[c]}”.${c > r ? ' That’s a word it shouldn’t see yet!' : ''}`; } });
  const b = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', text: 'Lift the mask', onclick: () => { on = !on; box.show([{ grid: on ? g.real : g.free, color: 0xd42f4a }]); b.textContent = on ? 'Lift the mask' : 'Put the mask back'; b.setAttribute('aria-pressed', String(!on)); say.textContent = on ? 'With the mask, no word sees what comes later.' : `Without the mask, ${g.ahead}% of the attention goes to words that come later.`; } });
  return block('No looking ahead', 'Here’s a whole board of attention, from another part of GPT-2. Each row is a word that looks, each column a word it looks at. A tall tower means a lot of attention. The [[mask]] keeps half the board empty. Lift it and see what this part would do.', h('div', { class: 'panel' }, box, h('div', { class: 'row' }, b), say));
}
