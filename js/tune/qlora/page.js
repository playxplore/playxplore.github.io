// Level 13: QLoRA. Round the frozen weights to a few levels, and train a precise LoRA on top
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { ask } from '../model.js';
import { opening, sheet, words, cinema, block, notes, picks, table, T, real, pic, slab, label } from '../kit.js';
import { bars, LOST } from '../trial.js';
import { levels, strip } from './round.js';
import { squeezing } from './game.js';

const BITS = [16, 8, 4, 3, 2];
function desk() {
  let bits = 16, w = null, top = 1; const runs = [], says = h('div', { class: 'ft-task', 'aria-live': 'polite' }, T('Each blue dot is a real weight of our tiny model. With **fewer bits**, there are fewer levels, so each dot has to move to the nearest one. Choose, then test the model.')), art = h('div', {}), size = h('p', { class: 'ft-key2' }), list = bars('wide');
  const draw = () => { if (!w) return; const l = bits > 8 ? null : levels(top, bits); art.innerHTML = strip(w, l && l.length < 40 ? l : w, top); size.textContent = `${bits} bits: ${bits === 16 ? '65,536 levels, so nothing visible changes' : `${2 ** bits - 1} levels are used`}. The layers need ${Math.round(98304 * bits / 8 / 1000)} KB.`; };
  ask('reset').then(() => ask('look', { layer: '0.qkv' })).then(({ W, m }) => { w = [...W.slice(0, Math.min(m, 72))]; top = Math.max(...w.map(Math.abs)); draw(); }).catch(() => says.replaceChildren(T(LOST)));
  const pick = picks('Bits', BITS.map((b) => `${b} bits`), (i) => { bits = BITS[i]; draw(); }), go = btn('Send 100 messages', async () => { go.disabled = true; pick.lock(true); play('tap'); try { const r = await ask('bits', { bits }); if (!runs.some((x) => x.bits === bits)) runs.push({ bits, name: `${bits} bits`, n: r.right, ok: r.right >= 90 }); list.put([...runs].sort((a, b) => b.bits - a.bits)); says.replaceChildren(T(bits > 4 ? `${bits} bits: **${r.right} of 100** answers are right. Now go lower.` : bits > 2 ? `**${r.right} of 100**, although every weight has moved. A model is used to a little noise. And it needs only ${bits === 4 ? 'a quarter' : 'a fifth'} of the space.` : `**${r.right} of 100**. With 2 bits, only three levels are left: minus, zero and plus. That’s too rough.`)); } catch { says.replaceChildren(T(LOST)); } go.disabled = false; pick.lock(false); }, 'go');
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, pick, art, size, h('div', { class: 'row' }, go), list.el));
}
const CODE = `import torch
from peft import LoraConfig
from transformers import AutoModelForCausalLM, BitsAndBytesConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    quantization_config=BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.bfloat16,
    ),
)
lora = LoraConfig(r=16, lora_alpha=32, target_modules="all-linear")`;
export async function build(root) {
  root.append(opening({ title: 'QLoRA', lede: 'The frozen weights take most of the space. How roughly can you round them before the answers get worse?', desk: desk() }), sheet(
    words('quantization', 'qlora', 'nf4', 'precision', 'frozen'),
    cinema('qlora', 'QLoRA', 36),
    block('What QLoRA does', null, h('ol', { class: 'ft-steps' }, [['It stores the frozen weights with 4 bits', 'That’s a quarter of the space of 16 bits.'], ['It unpacks them for each calculation', 'For a moment, a layer becomes 16-bit numbers again.'], ['It adds a LoRA with 16 bits', 'Only these two small matrices learn, and they need precise numbers.'], ['It never changes the frozen weights', 'So the rounding happens only once.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))))),
    block('What fits onto one card', 'Only the weights are counted here. The LoRA, the activations and the text need a few more gigabytes.', table('Memory for the weights', ['Parameters', '16 bits', '8 bits', '4 bits'], [['8 billion', '16 GB', '8 GB', '4 GB'], ['32 billion', '64 GB', '32 GB', '16 GB'], ['70 billion', '140 GB', '70 GB', '35 GB']]), T('In the QLoRA paper from 2023, a model with 65 billion parameters was fine-tuned on a single card with 48 GB.')),
    block('In Python', null, notes(CODE, [[8, 'The model is rounded while it’s loaded.'], [9, 'NF4: the 16 levels lie closer together near zero, where most weights are.'], [10, 'For the calculation, the numbers have 16 bits again.'], [13, 'The LoRA comes on top, as before.']])),
    h('div', { class: 'block' }, squeezing()),
    block('Three quick questions', null, questions('qlora', [
      { q: 'What’s stored with 4 bits in QLoRA?', a: 0, pic: pic('A big frozen matrix and two small ones', slab(40, 40, 120, 'W', '#d5e0e2', '#26301f', 100) + slab(190, 40, 26, 'A', '#cf8a45', '#26301f', 100) + slab(236, 40, 60, 'B', '#cf8a45', '#26301f', 28)), o: ['The frozen weights W', 'The matrices A and B', 'The training examples'], why: 'W is big and doesn’t change. A and B are small, and they learn in tiny steps, so they stay precise.' },
      { q: 'How much space do 32 billion weights need with 4 bits?', a: 1, pic: pic('32 billion times half a byte', label(160, 96, '32 billion × ½ byte', 24)), o: ['8 GB', '16 GB', '32 GB'], why: '4 bits are half a byte. 32 billion halves are 16 billion bytes, so 16 GB.' },
      { q: 'You trained with QLoRA, but the server runs the model with 16 bits. What do you do?', a: 2, pic: pic('4 bits in training, 16 bits on the server', slab(34, 66, 110, '4 bits', '#f3cdb6') + label(160, 94, '→', 26) + slab(178, 66, 110, '16 bits', '#dfead2')), o: ['Nothing, it’s the same', 'Train again with 16 bits', 'Run the eval in exactly this form'], why: 'Usually it works well, but the numbers aren’t the same. So test the form that your customers will really get.' },
    ])), real('The weights, the rounding and all scores here are real, from our tiny model. It uses evenly spaced levels, not NF4. The paper is “QLoRA: Efficient Finetuning of Quantized LLMs” by Dettmers and others, 2023. The program isn’t run here.')));
}
