// Level 9: Learning rate, epochs and loss curves. Read two curves, and know when to stop
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, table, T, real, pic, slab, label } from '../kit.js';
import { trial, RIGHT } from '../trial.js';
import { steering } from './game.js';

const SAY = ({ last }) => {
  if (!last) return 'The red line is the loss on the training examples. The blue one is the **validation loss**: the loss on examples that it doesn’t train on. Press **Train**.';
  const { rate, data } = last.args, r = last.right; if (rate === 0.1) return `**${r} of 100**. The steps were too big: it jumps over the good place again and again, and the loss never gets small.`; if (rate === 0.001) return `**${r} of 100**. The steps were too small. Both lines still fall, but after 100 steps it isn’t there yet.`;
  if (data.n === 16) return `**${r} of 100**. Look at the blue line: it falls, and then it **rises**, while the red one goes to zero. It learns the 16 examples by heart. That’s **overfitting**.`; return `**${r} of 100**. Both lines fall together. Now try the other learning rates, and then only 16 examples.`;
};
const CODE = `from trl import SFTConfig, SFTTrainer
from transformers import EarlyStoppingCallback

args = SFTConfig(
    output_dir="tickets",
    learning_rate=2e-4,
    warmup_steps=0.05,
    lr_scheduler_type="cosine",
    num_train_epochs=3,
    per_device_train_batch_size=8,
    eval_strategy="steps",
    eval_steps=50,
    save_steps=50,
    load_best_model_at_end=True,
)
trainer = SFTTrainer(
    model="Qwen/Qwen3-0.6B",
    args=args,
    train_dataset=train,
    eval_dataset=validation,
    peft_config=lora,
    callbacks=[EarlyStoppingCallback(3)],
)`;
const steps = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
export async function build(root) {
  root.append(opening({ title: 'Learning rate, epochs and loss curves', lede: 'Two lines tell you nearly everything about a training. Learn to read them.', desk: trial({ says: SAY, watch: true, ways: [{ name: 'Learning rate', label: 'Learning rate', now: 1, list: [['0.001', { rate: 0.001 }], ['0.01', { rate: 0.01 }], ['0.1', { rate: 0.1 }]] }, { name: 'Examples', label: 'Examples', now: 1, list: [['16', { data: { n: 16 } }], ['300', { data: { n: 300 } }]] }], facts: [RIGHT], first: { right: 0 }, log: (r) => ({ name: r.name, n: r.right, ok: r.right > 85 }) }) }), sheet(
    words('rate', 'epoch', 'validation', 'overfitting', 'checkpoint'),
    cinema('trainknobs', 'Learning rate, epochs and loss curves', 34),
    block('What the curves tell you', null, table('Loss curves and what to do', ['You see', 'What it means', 'What you do'], [['Both lines fall', 'It’s learning', 'Go on'], ['The training loss falls, the validation loss rises', 'Overfitting', 'Stop earlier, or collect more examples'], ['Both stay high and fall slowly', 'The steps are too small', 'A higher learning rate, or more steps'], ['The loss jumps or rises', 'The steps are too big', 'A lower learning rate, and a warm-up'], ['The loss becomes `nan`', 'A number got too big for the computer', 'A lower learning rate, and clip the gradients']])),
    block('Steps, batches and epochs', 'With 300 examples and a **batch** of 8, one **epoch** has 300 ÷ 8, so about 38 steps. Three epochs have about 113. In each step, the weights move once.'),
    block('In Python', 'These settings are a good place to start for a LoRA. For full fine-tuning, the learning rate is usually lower.', notes(CODE, [[6, 'The learning rate: 0.0002.'], [7, 'Warm-up: it starts with tiny steps, for the first 5% of the training.'], [8, 'Towards the end, the steps get smaller again.'], [9, 'Three times through all examples.'], [12, 'After every 50 steps, it measures the validation loss.'], [14, 'At the end, it takes the best checkpoint, not the last one.'], [22, 'It stops if the validation loss hasn’t improved three times in a row.']])),
    h('div', { class: 'block' }, steering()),
    block('Three quick questions', null, questions('trainknobs', [
      { q: 'Which checkpoint do you take?', a: 1, pic: pic('A curve that falls and then rises, with three points', steps('M30 40Q110 190 170 128T290 70', '#26566f') + [[60, 88, 'A'], [128, 142, 'B'], [280, 74, 'C']].map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="8" fill="#b4471d"/>${label(x, y - 16, t, 18)}`).join('')), o: ['A', 'B', 'C'], why: 'The line is the validation loss. At B it’s lowest. After that, the model learns the examples by heart.' },
      { q: 'The loss jumps up and down and doesn’t get small. What do you change first?', a: 0, pic: pic('A line that jumps up and down', steps('M30 60L60 110L90 50L120 120L150 66L180 116L210 58L240 112L285 64', '#b4471d')), o: ['A lower learning rate', 'More epochs', 'A bigger model'], why: 'The steps are probably too big. Divide the learning rate by three, and try again.' },
      { q: '1,000 examples, a batch of 10, and 2 epochs. How many steps are that?', a: 2, pic: pic('A thousand examples in trays of ten', label(160, 78, '1,000 examples', 22) + label(160, 116, '10 in each batch', 19, '#5a5f4c')), o: ['20', '100', '200'], why: '1,000 ÷ 10 = 100 steps for one epoch, and twice that for two.' },
    ])), real('All curves on this page are drawn live from real trainings of our tiny model. Good numbers for the learning rate depend on the model: 0.01 fits our tiny one, and big models usually need much smaller ones. The program isn’t run here.')));
}
