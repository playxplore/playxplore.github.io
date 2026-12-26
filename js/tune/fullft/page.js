// Level 10: Full fine-tuning and memory. What a training keeps on the graphics card beside the weights
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, picks, table, T, real, pic, slab, label } from '../kit.js';
import { slider } from '../trial.js';
import { need, total, stack, gb } from './memory.js';
import { fitting } from './game.js';

const SIZES = [0.36, 0.75, 1.7, 3, 7, 13, 32, 70], CARDS = [8, 16, 24, 48, 80];
function desk() {
  const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }), pile = stack(), WAY = [['Use it', 'use'], ['Full fine-tuning', 'full'], ['LoRA', 'lora']]; let way = 'use', p = 7, card = 24;
  const draw = () => { const n = need({ p, way }), ok = pile.put(n, card), use = total(need({ p, way: 'use' })); says.replaceChildren(T(way === 'use' ? `To **use** a model with ${p} billion parameters, you mostly need its weights: ${gb(n.w)} with 16 bits. Now press **Full fine-tuning**.` : way === 'full' ? `The training needs about **${Math.round(total(n) / use)} times** as much. The weights are the smallest problem: Adam alone needs ${gb(n.o)}.` : `With **LoRA**, only few numbers are trained, so gradients and Adam nearly disappear. ${ok ? 'It fits.' : 'But the weights themselves still need their space.'}`)); };
  const a = slider('Parameters', SIZES, (v) => (v < 1 ? `${Math.round(v * 1000)} million` : `${v} billion`), (v) => { p = v; draw(); }, 4), b = slider('Graphics card', CARDS, (v) => `${v} GB`, (v) => { card = v; draw(); }, 2); draw();
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, picks('What you do', WAY.map((x) => x[0]), (i) => { way = WAY[i][1]; draw(); }), a.el, b.el, pile.el));
}
const CODE = `from trl import SFTConfig

args = SFTConfig(
    output_dir="tickets",
    per_device_train_batch_size=1,
    gradient_accumulation_steps=8,
    gradient_checkpointing=True,
    bf16=True,
    optim="adamw_bnb_8bit",
    max_length=1024,
)`;
export async function build(root) {
  root.append(opening({ title: 'Full fine-tuning and memory', lede: 'A model that you can use easily may be far too big to train. Where does all the memory go?', desk: desk() }), sheet(
    words('gradient', 'adam', 'activation', 'batch', 'accumulation'),
    cinema('fullft', 'Full fine-tuning and memory', 34),
    block('Four things on the card', 'For each weight, the training needs three more numbers. That’s true for full fine-tuning, where all weights are trained.', table('What a training keeps in memory', ['What', 'What it’s for', '7 billion parameters'], [['Weights', 'The model itself, 2 bytes for each number', '14 GB'], ['Gradients', 'In which direction each weight should move, 4 bytes each', '28 GB'], ['Adam', 'Two notes about the last steps for each weight, 4 bytes each', '56 GB'], ['Activations', 'The results in between, needed on the way back', 'Grows with batch and length']])),
    block('Five ways to save memory', null, table('Ways to save memory', ['What you do', 'What gets smaller', 'What it costs'], [['A smaller batch, with **gradient accumulation**', 'Activations', 'Nothing in quality, a little time'], ['**Gradient checkpointing**: forget some results and work them out again', 'Activations, a lot', 'About a quarter more time'], ['Gradients and Adam with fewer bits', 'Gradients and Adam', 'Usually no visible loss'], ['Shorter texts', 'Activations', 'Long examples are cut off'], ['**LoRA**', 'Gradients and Adam, nearly to zero', 'Often a little less can be learned']])),
    block('In Python', 'Each of these ways is one setting.', notes(CODE, [[5, 'Only one text at a time.'], [6, 'But the weights only move after eight of them. For the model, it’s like a batch of 8.'], [7, 'Forget most activations, and calculate them again on the way back.'], [8, 'Calculate with 16 bits.'], [9, 'Adam with 8 bits for each of its notes.'], [10, 'Longer texts are cut here.']])),
    h('div', { class: 'block' }, fitting()),
    block('Three quick questions', null, questions('fullft', [
      { q: 'You can use a model on your card, but the training stops with “out of memory”. Why?', a: 2, pic: pic('A small bar for using, a long one for training', slab(40, 50, 60, 'use', '#d5e0e2') + slab(40, 104, 240, 'train', '#f3cdb6')), o: ['The card is broken', 'The training data are too big for the card', 'Gradients, Adam and activations need space, too'], why: 'Using it needs only the weights and a little more. A full training needs several times as much.' },
      { q: 'A batch of 1 with 8 accumulation steps. What’s it like?', a: 1, pic: pic('Eight small steps in a row', Array.from({ length: 8 }, (_, i) => slab(34 + i * 32, 70, 26, '1', '#fffaf0')).join('')), o: ['Eight trainings', 'A batch of 8, but with less memory', 'A learning rate of 8'], why: 'The gradients of eight texts are added up, and then the weights move once.' },
      { q: 'Your texts have 200 tokens, but one has 4,000. What happens in a batch with it?', a: 0, pic: pic('One long bar and three short ones', [240, 20, 16, 24].map((w, i) => slab(40, 26 + i * 34, w, '', i ? '#6f7a4a' : '#b4471d', '#fff', 24)).join('')), o: ['All texts are filled up to 4,000', 'The long one is skipped', 'Nothing special'], why: 'A batch is a rectangle. The short ones are filled with empty tokens, and those need memory, too. So put texts of similar length together.' },
    ])), real('The memory for weights, gradients and Adam is calculated exactly from the number of parameters. The activations are only a rough estimate, because they depend on how the model is built. Real programs also need some extra space. The program isn’t run here.')));
}
