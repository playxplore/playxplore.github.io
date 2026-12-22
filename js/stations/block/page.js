// Station 8: attention plus a small network, with shortcuts, twelve times over.
import { h, P, block } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import '../../lib/words.js';
import { top } from '../../lib/station.js';
import { questions } from '../../lib/questions.js';
import { svg, bead, thread, text, arrow, slab, C } from '../../lib/draw.js';
import { tower } from './tower.js';
import { stack } from './stack.js';
import { wreck, cutter } from './cut.js';

const wall = (o = 1) => [slab(170, 128, 130, 'attention', C.red), slab(170, 60, 130, 'network', C.blue), thread('M60,165V14', 5, C.ink, o)];

export async function build(root) {
  const d = await load('block');
  root.append(...top({
    title: 'Twelve floors up', lede: 'Attention collects information. Then a small network works with it. Together they form a [[block]], and GPT-2 stacks twelve blocks on top of each other. Our sentence climbs them like floors in a tower.',
    skip: ['What if we cut one shortcut?', `“${d.cuts.shortcut[0].top[0][0]}”`, `“${d.base.top[0][0]}”`, 'On floor 1, we cut the [[shortcut]] that carries each word past the two parts. The animal was too **1997**. One missing path, and GPT-2 talks nonsense.'],
    movie: ['block', 'Twelve floors up', 30],
    flow: [
      ['In: words, as lists of numbers', svg('A word enters from below', bead(160, 120, 'too', { f: C.gold }), arrow(160, 92, 160, 34))],
      ['Attention, then a small network, with shortcuts past both', svg('A block with two parts and shortcuts', thread('M160,165V8', 5), thread('M160,152H60V94H156', 5, C.gold), thread('M160,84H60V26H156', 5, C.gold), slab(160, 124, 130, 'attention', C.red), slab(160, 56, 130, 'network', C.blue))],
      ['Out: the same words, knowing more', svg('Twelve floors', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<rect x="110" y="${150 - i * 12}" width="100" height="9" rx="3" fill="${i % 2 ? C.blue : C.red}"/>`), arrow(160, 14, 160, 2, C.ink))]],
    ours: `Before floor 1, “too” just stands for itself. After floor 12, the best guess for what follows is “${d.floors[12][0][0]}”.`,
    words: ['block', 'feed-forward', 'shortcut', 'normalising', 'floor'].filter((w) => w !== 'floor'),
  }),
  block('Climb the tower', 'What would GPT-2 say if it had to answer after floor 3? Or floor 9? We stopped on every floor and asked.', tower(d)),
  h('div', { class: 'block' }, stack()),
  h('div', { class: 'block' }, wreck(d)),
  block('Now cut it yourself', 'Take out any part, on any floor.', cutter(d)),
  block('Three quick questions', null, questions('block', [
    { q: 'What does the small network do?', a: 2, pic: svg('Two parts of a block', wall()), o: ['It looks at the other words', 'It picks the final answer', 'It works on each word by itself'], why: 'Only attention lets words look at each other. The [[feed-forward|feed-forward network]] then works on one word at a time.' },
    { q: 'What does the shortcut do?', a: 0, pic: svg('A path past a part', thread('M160,165V8', 5), thread('M160,140H60V30H156', 7, C.gold), slab(160, 85, 130, 'attention', C.red)), o: ['It carries the word past a part, and adds what the part found', 'It skips floors to save time', 'It removes words that don’t matter'], why: 'Each part only adds something to what’s already there. That also makes deep stacks much easier to train.' },
    { q: 'How do the twelve blocks differ?', a: 1, pic: svg('Twelve floors', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<rect x="110" y="${150 - i * 12}" width="100" height="9" rx="3" fill="${i % 2 ? C.blue : C.red}"/>`)), o: ['They have different parts', 'Same parts, but their own learned numbers', 'They don’t. They’re copies'], why: 'Every floor is built the same way, but each learned its own numbers in training.' },
  ])),
  P('All results come from GPT-2 small. To ask it on a lower floor, we send that floor’s numbers straight to the last step. GPT-2 wasn’t trained for this, so read it as a rough look inside.', 'source'));
}
