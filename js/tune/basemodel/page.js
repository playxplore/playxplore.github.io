// Level 3: Choosing the base model. Size, licence, languages, and base or instruct
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, table, notes, T, real, pic, slab, label } from '../kit.js';
import { fits, kinds } from './bench.js';
import { shelf } from './game.js';

const CODE = `import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

name = "HuggingFaceTB/SmolLM2-360M-Instruct"
tokenizer = AutoTokenizer.from_pretrained(name)
model = AutoModelForCausalLM.from_pretrained(
    name, dtype=torch.bfloat16
)

print(model.num_parameters())
print(model.get_memory_footprint() / 1e9, "GB")
print(model.config.max_position_embeddings)`;
export async function build(root) {
  root.append(opening({ title: 'Choosing the base model', lede: 'Every fine-tuning starts from a model that somebody else has trained. Which ones fit onto your computer?', desk: fits() }), sheet(
    words('basemodel', 'instruct', 'parameters', 'precision', 'licence'),
    cinema('basemodel', 'Choosing the base model', 38),
    block('Base or instruct?', 'Many open models exist twice. A **base** model has only learned to continue text. An **instruct** model was then trained to answer. Our tiny model can show you both ways.', kinds(), T('For most tasks, you start from the instruct model, because it already answers questions. A base model makes sense if you have a lot of data and want your own format from the start.')),
    block('Some real open models', 'The numbers and licences were on their pages on Hugging Face on 26 December 2026. Read the licence yourself before you use one, because it can change with the next version.', table('Open models compared', ['Model', 'Parameters', 'Weights with 16 bits', 'Licence'], [['SmolLM2 360M Instruct', '0.36 billion', '0.7 GB', 'Apache 2.0'], ['Qwen3 0.6B', '0.75 billion', '1.5 GB', 'Apache 2.0'], ['SmolLM3 3B', '3.1 billion', '6.2 GB', 'Apache 2.0'], ['Phi-4 mini instruct', '3.8 billion', '7.7 GB', 'MIT'], ['Gemma 3 4B it', '4.3 billion', '8.6 GB', 'Gemma terms, you have to accept them'], ['Llama 3.1 8B Instruct', '8.0 billion', '16.1 GB', 'Llama 3.1 licence, you have to accept it'], ['Qwen3 8B', '8.2 billion', '16.4 GB', 'Apache 2.0'], ['Ministral 8B Instruct 2410', '8.0 billion', '16.0 GB', 'Mistral Research License']]), T('**Apache 2.0** and **MIT** allow you to sell products with the model. A research licence doesn’t. Others allow it with conditions.')),
    block('What to check', 'Do this before you write a single training example.', h('ol', { class: 'ft-steps' }, [['Try it with a good prompt', 'Take the smallest model that nearly does the job. Fine-tuning closes a small gap, not a huge one.'], ['Read the licence', 'May you change the model, use it at work and give it to customers?'], ['Test your language', 'Many small models were trained mostly on English text.'], ['Work out the memory', 'Parameters × bytes for each number. The training needs more than that, and the text needs space, too.'], ['Look at the context length', 'Do your longest inputs fit?']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))))),
    block('Look inside with Python', null, notes(CODE, [[4, 'The name of the model on Hugging Face. “Instruct” says that it’s the version that answers.'], [7, '`bfloat16` stores each number with 16 bits, so with 2 bytes.'], [10, 'How many **parameters** it has.'], [11, 'How much memory the weights need.'], [12, 'The longest text that it can read, in tokens.']])),
    h('div', { class: 'block' }, shelf()),
    block('Three quick questions', null, questions('basemodel', [
      { q: 'A model has 4 billion parameters. How much memory do the weights need with 16 bits each?', a: 1, pic: pic('Four billion numbers with two bytes each', label(160, 80, '4 billion × 2 bytes', 27) + label(160, 116, '= ?', 27, '#b4471d')), o: ['4 GB', '8 GB', '64 GB'], why: '16 bits are 2 bytes. 4 billion × 2 bytes is 8 billion bytes, so 8 GB. That’s only the weights, without the text or a training.' },
      { q: 'You want to build an assistant that answers questions. You have 400 examples. Which kind of model?', a: 0, pic: pic('Two boxes: base and instruct', slab(36, 66, 112, 'base', '#d5e0e2', '#26301f', 52) + slab(172, 66, 112, 'instruct', '#f3cdb6', '#26301f', 52)), o: ['Instruct', 'Base', 'It doesn’t matter'], why: 'The instruct model already knows how to answer. 400 examples only have to teach it your task.' },
      { q: 'The best model in your test has a research licence. Your app is a product. What do you do?', a: 2, pic: pic('A licence with a stop sign', slab(96, 30, 128, 'Licence', '#fffaf0', '#26301f', 120) + '<circle cx="224" cy="138" r="20" fill="#b4471d"/><rect x="212" y="134" width="24" height="8" fill="#fff"/>'), o: ['Use it, nobody will notice', 'Fine-tune it, then it’s yours', 'Take another one, or buy a licence'], why: 'A fine-tuned model still falls under the licence of its base model. So the licence comes before the training.' },
    ])), real('The model names, sizes and licences are real. What fits into a memory is worked out from the number of parameters. The two answers in “Base or instruct?” come from our tiny model, live. The models and jobs in the game are made up.')));
}
