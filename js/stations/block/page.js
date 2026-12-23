// Station 8: attention plus a small network, with shortcuts, twelve times over.
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import '../../lib/words.js';
import { about } from '../../transformer/parts.js';
import { opening } from './opening.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, arrow, slab, tower as floors, C } from '../../lib/draw.js';
import { stack } from './stack.js';
import { wreck, cutter } from './cut.js';

const wall = () => [thread('M160,165V8', 4, C.line), thread('M160,152H64V92H160', 4, C.gold), thread('M160,84H64V24H160', 4, C.gold), slab(160, 122, 130, 'attention', C.pink), slab(160, 54, 130, 'network', C.cyan)];

export async function build(root) {
  const d = await load('block');
  root.append(opening(d), ...about({
    title: 'What’s on a floor?', text: ['Attention collects information. Then a small network works with it. Together they form a [[block]], and GPT-2 stacks twelve of them, like floors in a tower.', `A [[shortcut]] carries each word past both parts. We cut a single one, on floor 1, and GPT-2 finished our sentence with “too **${d.cuts.shortcut[0].top[0][0]}**”.`],
    movie: ['block', 'Twelve floors up', 30], words: ['block', 'feed-forward', 'shortcut', 'normalising'],
    flow: [
      { title: 'In: words', text: 'Lists of numbers come in from the floor below.', pic: svg('A word enters from below', arrow(160, 96, 160, 34), bead(160, 122, 'too', { f: C.gold })) },
      { title: 'What happens: collect, then work', text: 'Attention, then a small network. The gold shortcut runs past both.', pic: svg('A block with two parts and shortcuts', wall()) },
      { title: 'Out: the same words, knowing more', text: 'Twelve times over, one floor after another.', pic: svg('Twelve floors', floors(160, 139, { lit: 11 })) }],
  }),
  h('div', { class: 'block' }, stack()),
  h('div', { class: 'block' }, wreck(d)),
  block('Now cut it yourself', 'Take out any part, on any floor.', cutter(d)),
  block('Three quick questions', null, questions('block', [
    { q: 'What does the small network do?', a: 2, pic: svg('Two parts of a block', wall()), o: ['It looks at the other words', 'It picks the final answer', 'It works on each word by itself'], why: 'Only attention lets words look at each other. The [[feed-forward|feed-forward network]] then works on one word at a time.' },
    { q: 'What does the shortcut do?', a: 0, pic: svg('A path past a part', thread('M160,165V8', 4, C.line), thread('M160,140H60V30H160', 6, C.gold), slab(160, 85, 130, 'attention', C.pink)), o: ['It carries the word past a part, and adds what the part found', 'It skips floors to save time', 'It removes words that don’t matter'], why: 'Each part only adds something to what’s already there. That also makes deep stacks much easier to train.' },
    { q: 'How do the twelve blocks differ?', a: 1, pic: svg('Twelve floors', floors(160, 139)), o: ['They have different parts', 'Same parts, but their own learned numbers', 'They don’t. They’re copies'], why: 'Every floor is built the same way, but each learned its own numbers in training.' },
  ])),
  P('All results come from GPT-2 small. To ask it on a lower floor, we send that floor’s numbers straight to the last step. GPT-2 wasn’t trained for this, so read it as a rough look inside.', 'source'));
}
