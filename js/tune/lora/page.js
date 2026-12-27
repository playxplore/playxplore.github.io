// Level 11: LoRA. The big weights stay frozen, and two small matrices beside them learn the change
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, listing, table, T, real, pic, slab, label } from '../kit.js';
import { bench } from './bench.js';
import { inside, layer, counter } from './parts.js';
import { threejobs } from './game.js';

const TRAIN = `from datasets import load_dataset
from peft import LoraConfig
from trl import SFTConfig, SFTTrainer

data = load_dataset(
    "json", data_files="tickets.jsonl", split="train"
)

lora = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules="all-linear",
    task_type="CAUSAL_LM",
)

trainer = SFTTrainer(
    model="Qwen/Qwen3-0.6B",
    train_dataset=data,
    peft_config=lora,
    args=SFTConfig(
        output_dir="tickets-lora",
        learning_rate=2e-4,
        assistant_only_loss=True,
    ),
)
trainer.train()
trainer.save_model()`;
const USE = `from peft import PeftModel
from transformers import AutoModelForCausalLM

name = "Qwen/Qwen3-0.6B"
base = AutoModelForCausalLM.from_pretrained(name)
model = PeftModel.from_pretrained(base, "tickets-lora")

# one model again, without a separate adapter
merged = model.merge_and_unload()
merged.save_pretrained("tickets-merged")`;
const TS = `const url = "http://localhost:8000/v1/chat/completions";
const response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "tickets",
    messages: [{ role: "user", content: "My lamp is broken" }],
  }),
});
const data = await response.json();
console.log(data.choices[0].message.content);`;
const plain = (code) => { const l = listing(code); l.querySelectorAll('.py-l').forEach((x) => { x.textContent = x.textContent; }); return l; };

export async function build(root) {
  root.append(opening({ title: 'LoRA', lede: 'This is a very small language model. Teach it a new job, right here in your browser.', desk: bench() }), sheet(
    words('lora', 'weights', 'frozen', 'matrix', 'rank', 'adapter', 'merge', 'peft'),
    cinema('lora', 'LoRA', 43),
    block('What a LoRA looks like inside', 'These are the real numbers of one layer of the tiny model. Rust red is above zero, blue is below, and light is close to zero.', inside(), T('W looks like noise, and it isn’t touched. `B·A` is just as big, but it’s made of only 4 patterns, because the rank is 4. That’s what **low-rank** means. The idea behind it: to learn one new job, a model doesn’t need a completely new matrix.')),
    block('One layer, step by step', 'The same thing with numbers that you can check yourself. This layer has four inputs, and the rank is 1.', layer()),
    block('How much smaller is it?', 'The bigger the layer, the more a LoRA saves. Choose a size, and move the rank.', counter()),
    block('The training in Python', 'With the libraries TRL and PEFT, a LoRA is a few lines. You need a graphics card for it, for example in a free notebook.', notes(TRAIN, [
      [5, 'Your training examples, one JSON object in each line.'], [10, '`r` is the **rank**.'], [11, 'The correction is multiplied by `lora_alpha / r`, so by 2 here. More about that in the next level.'], [12, 'A and B are put beside all linear layers, except the last one.'], [17, 'The base model. Its weights are frozen automatically.'], [19, 'With `peft_config`, the trainer trains only the LoRA.'], [23, 'The loss mask from level 8: only the answers count.'], [27, 'This saves only the **adapter**, not the whole model.'],
    ])),
    block('Use the adapter, or merge it', 'You have two ways to use it. Keep the adapter separate if you have several jobs. **Merge** it if there’s only one.', h('div', { class: 'ft-two' }, h('figure', {}, h('figcaption', { text: 'Load it, and merge it (Python)' }), listing(USE)), h('figure', {}, h('figcaption', { text: 'Ask a server that knows the adapter (TypeScript)' }), plain(TS))), T('For the second way, start the server vLLM with the option `--enable-lora` and `--lora-modules tickets=./tickets-lora`. Then `model: "tickets"` chooses the adapter, and several adapters can share one base model.')),
    block('LoRA or full fine-tuning?', null, table('LoRA and full fine-tuning compared', ['', 'LoRA', 'Full fine-tuning'], [['What’s trained', 'Two small matrices beside each layer', 'Every weight of the model'], ['Memory for the training', 'The model, and a little more', 'Several times the size of the model'], ['What you save', 'A small adapter for each job', 'A whole model for each job'], ['Back to the old model', 'Switch the adapter off', 'Load a copy of the old model'], ['Its limit', 'Very much new knowledge doesn’t fit into it', 'Cost, and forgetting old skills']]), T('Our tiny model shows this only partly: its LoRA has 7% of the numbers. With a big model, it’s often less than 1%.')),
    h('div', { class: 'block' }, threejobs()),
    block('Three quick questions', null, questions('lora', [
      { q: 'You train a LoRA. What happens to the original weights W?', a: 2, pic: pic('A big box W, and beside it two small boxes A and B', slab(36, 45, 90, 'W', '#d5e0e2', '#26301f', 90) + label(152, 98, '+', 30) + slab(182, 45, 22, '', '#b4471d', '#fff', 90) + label(193, 160, 'B', 17) + slab(216, 45, 74, '', '#b4471d', '#fff', 22) + label(253, 92, 'A', 17)), o: ['They’re trained, too', 'They’re deleted', 'They stay as they are'], why: 'W is frozen. Only A and B learn. That’s why you can always get the old model back.' },
      { q: 'A layer has 1,000 inputs and 1,000 outputs. How many numbers does a LoRA with rank 8 train there?', a: 0, pic: pic('One thousand times one thousand, and beside it rank eight', slab(40, 38, 104, '1,000 × 1,000', '#d5e0e2', '#26301f', 104) + label(228, 82, 'rank 8', 28, '#8f3513') + label(228, 112, 'numbers: ?', 20)), o: ['16,000', '8,000', '1,000,000'], why: '`8 × (1,000 + 1,000)` is 16,000. That’s 1.6% of the million numbers in W.' },
      { q: 'You have one base model and ten customers, each with a style of their own. What do you store?', a: 1, pic: pic('One base model with ten small adapters above it', slab(60, 104, 200, 'Base model', '#d5e0e2') + Array.from({ length: 10 }, (_, i) => slab(38 + i * 25, 52, 19, '', '#b4471d', '#fff', 28)).join('')), o: ['Ten whole models', 'One base model and ten adapters', 'Ten base models and one adapter'], why: 'The base model is the same for everybody. Each customer only adds a small adapter, and the server chooses it for each request.' },
    ])), real('The tiny model is real: a transformer with 116,288 parameters. We gave it its first training, and its fine-tuning runs in your browser, with the same calculations as in a big model. It knows only 122 words, and the shop with its messages is made up. The 100 test messages combine things and problems that it never sees in the training. The Python and TypeScript programs aren’t run here.')));
}
