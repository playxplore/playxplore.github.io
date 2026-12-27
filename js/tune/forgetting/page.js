// Level 14: Catastrophic forgetting. While it learns the new job, the model loses an old skill, and a few old examples prevent it
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, table, T, real, pic, slab, label } from '../kit.js';
import { trial, RIGHT, OTHER } from '../trial.js';
import { balance } from './game.js';

const SAY = ({ last, runs }) => {
  if (!last) return 'This model has two old skills: it answers customers politely, and it answers **questions about a thing**. Now it learns to write tickets. Press **Train**, and watch both bars.'; const m = last.args.data?.mix || 0, small = last.args.rate === 0.003;
  if (!m && small) return `Tickets ${last.right}, questions **${last.other}**. Smaller steps don’t help here: the old skill is gone, too, and the new one isn’t finished.`; if (!m) return `Tickets ${last.right}, questions **${last.other}**. The old skill is completely gone. If you only test the tickets, you don’t see it. Now mix in a few old examples.`;
  return `Tickets ${last.right}, questions **${last.other}**. ${m <= 0.05 ? 'One old example among twenty was enough.' : `Every ${m === 0.1 ? 'tenth' : 'second'} example was an old one.`} That’s called **replay**.${runs.length > 2 ? ' Compare the runs below.' : ''}`;
};
const CODE = `from datasets import concatenate_datasets

old = general.shuffle(seed=1).select(range(len(tickets) // 10))
data = concatenate_datasets([tickets, old]).shuffle(seed=1)

before = {name: score(model, test) for name, test in tests.items()}
trainer.train()
after = {name: score(model, test) for name, test in tests.items()}

for name in tests:
    print(name, before[name], "→", after[name])`;
export async function build(root) {
  root.append(opening({ title: 'Catastrophic forgetting', lede: 'Teach a model a new job, and look at what it could do before.', desk: trial({ says: SAY, ways: [{ name: 'Old examples', label: 'Old examples', list: [['None', {}], ['5%', { data: { mix: 0.05 } }], ['50%', { data: { mix: 0.5 } }]] }, { name: 'Learning rate', label: 'Learning rate', now: 1, list: [['0.003', { rate: 0.003 }], ['0.01', { rate: 0.01 }]] }], facts: [RIGHT, OTHER], first: { right: 0, other: 100 }, log: (r) => ({ name: `Old examples: ${r.name}`, n: Math.min(r.right, r.other), text: `${r.right} and ${r.other}`, ok: Math.min(r.right, r.other) >= 85 }) }) }), sheet(
    words('forgetting', 'replay', 'regression'),
    cinema('forgetting', 'Catastrophic forgetting', 34),
    block('Why does it happen?', 'All skills share the same weights. The training only looks at the examples in front of it. If a weight helps with tickets, it’s moved, no matter what else it was good for. Nothing in the loss says: “keep the old things”.'),
    block('What you can do', null, table('Ways to prevent forgetting', ['What you do', 'Why it helps', 'What to watch'], [['**Replay**: mix in old or general examples', 'The loss now sees the old skills, too', 'Too many leave too little time for the new job'], ['Fewer epochs, a lower learning rate', 'The weights move less far', 'The new job may not be finished'], ['**LoRA**', 'You can switch it off and have the old model back', 'While it’s on, it can forget just the same'], ['**Test the old skills**', 'It doesn’t prevent anything, but you notice it', 'Do it after every training']])),
    block('In Python', '`tests` holds one small test for each skill: the new one and the old ones.', notes(CODE, [[3, 'One old example for every ten new ones.'], [4, 'Mixed well, so that every batch can contain both.'], [6, 'Measure **before** the training, too. Otherwise you don’t know what got lost.'], [10, 'Compare each skill on its own, not only the average.']])),
    h('div', { class: 'block' }, balance()),
    block('Three quick questions', null, questions('forgetting', [
      { q: 'Your new model is perfect at the new task. Can you release it?', a: 2, pic: pic('One full bar and one with a question mark', slab(40, 50, 240, 'new task: 98%', '#dfead2') + slab(40, 104, 240, 'old skills: ?', '#fffaf0')), o: ['Yes, the result is great', 'Yes, if the loss is small', 'First test what it could do before'], why: 'Forgetting never shows up in the test of the new task. It needs a test of its own.' },
      { q: 'What does replay mean?', a: 0, pic: pic('A few old cards among new ones', Array.from({ length: 10 }, (_, i) => slab(30 + (i % 5) * 54, 46 + Math.floor(i / 5) * 48, 46, i === 3 ? 'old' : 'new', i === 3 ? '#d5e0e2' : '#f3cdb6')).join('')), o: ['Mixing old examples into the new data', 'Training twice', 'Showing the new examples again'], why: 'Then the old skills stay part of the loss, so the training can’t simply overwrite them.' },
      { q: 'You trained with LoRA, and an old skill is gone. What’s the quickest way to get it back?', a: 1, pic: pic('A switch beside a model', slab(60, 66, 120, 'Model', '#d5e0e2') + slab(196, 66, 64, 'LoRA', '#cf8a45')), o: ['Train the old skill again', 'Switch the LoRA off for these requests', 'A higher rank'], why: 'The frozen weights haven’t changed. Without the LoRA, it’s exactly the old model.' },
    ])), real('All scores on this page are measured live with our tiny model. It’s so small that it forgets faster and more completely than big models do. The program isn’t run here.')));
}
