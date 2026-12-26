// Level 21: Merging and serving adapters. A trained LoRA is merged into the weights and rounded, for real
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { ask } from '../model.js';
import { opening, sheet, words, cinema, block, notes, picks, table, T, real, pic, slab, label } from '../kit.js';
import { bars, LOST } from '../trial.js';
import { serving } from './game.js';

export const KB = (bits) => `${Math.round(116288 * bits / 8192)} KB`;
function desk() {
  const HOW = [['Kept apart', { merge: false }], ['Merged', { merge: true }]], BITS = [0, 8, 4, 3, 2]; let a = 0, b = 0; const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }, T('Here’s our tiny model with its trained ticket LoRA. **Merge** it: W + A·B becomes the new W, and the small file isn’t needed any more. Then round the result to fewer bits. Is it still the same model?')), out = h('p', { class: 'ft-answer' }, '…'), res = bars('wide'), runs = [], state = h('p', { class: 'ft-key2', role: 'status' });
  const R = picks('Bits for each number', ['16 bits', '8', '4', '3', '2'], (i) => { b = i; go(); }), W = picks('The LoRA', HOW.map((x) => x[0]), (i) => { a = i; R.lock(!i); if (!i) { b = 0; R.set(0); } go(); }); R.lock(true);
  const go = async () => { play('tap'); W.lock(true); R.lock(true); try { const r = await ask('pack', { ...HOW[a][1], bits: BITS[b], show: ['my lamp is broken'] }), name = a ? `Merged, ${BITS[b] || 16} bits: ${KB(BITS[b] || 16)}` : `Apart: ${KB(16)} + 16 KB`; out.textContent = r.said[0]; if (!runs.some((x) => x.name === name)) runs.push({ name, n: r.right, ok: r.right >= 95 }); res.put(runs); says.replaceChildren(T(!a ? 'Two files: the model, and next to it the LoRA. For each answer, both are calculated. And you can take the LoRA out again at any time.' : !BITS[b] ? `Now it’s **one** file, and there’s no extra step. **${r.right} of 100** tickets are right, as before. But you can’t take the LoRA out any more.` : r.right >= 95 ? `Rounded to ${BITS[b]} bits: ${KB(BITS[b])}, and still **${r.right} of 100**. Try fewer.` : `With ${BITS[b]} bits, only **${r.right} of 100** are right. Nothing warns you, no error message. That’s why you test again **after** merging and rounding.`)); } catch { state.textContent = LOST; } W.lock(false); R.lock(!a); };
  go(); return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, h('div', { class: 'ft-rows' }, h('div', { class: 'ft-way1' }, h('span', { text: 'LoRA' }), W), h('div', { class: 'ft-way1' }, h('span', { text: 'Bits' }), R)), h('p', { class: 'ft-ask', text: 'my lamp is broken' }), out, state, res.el));
}
const MERGE = `from peft import AutoPeftModelForCausalLM

model = AutoPeftModelForCausalLM.from_pretrained("tickets-lora")
model = model.merge_and_unload()
model.save_pretrained("tickets-merged")`;
const SERVE = `vllm serve Qwen/Qwen3-4B \\
  --enable-lora \\
  --lora-modules tickets=./tickets-lora letters=./letters-lora \\
  --max-loras 4`;
const CALL = `from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="none")
reply = client.chat.completions.create(
    model="tickets",
    messages=[{"role": "user", "content": "My lamp is broken"}],
)
print(reply.choices[0].message.content)`;
export async function build(root) {
  root.append(opening({ title: 'Merging and serving adapters', lede: 'The training is done, and you have a small file. How does it get to the customers?', desk: desk() }), sheet(
    words('adapter', 'merge', 'multilora', 'vllm'),
    cinema('adapters', 'Merging and serving adapters', 34),
    block('Two ways', null, table('Merging or keeping apart', ['', 'Merge', 'Keep apart'], [['What you have', 'One normal model', 'One base model and many small files'], ['Speed', 'As fast as the base model', 'A small extra step'], ['Switch the job', 'Load another model', 'The request says which adapter'], ['Go back', 'Only with the original files', 'Take the adapter out'], ['Good for', 'One job, or a phone', 'Many customers or tasks']])),
    block('Merge with PEFT', null, notes(MERGE, [[3, 'It loads the base model and the adapter.'], [4, 'W + B·A becomes the new W, in every layer.'], [5, 'Now it’s a normal, big model. Keep the adapter, too.']])),
    block('One server, many adapters', 'The server **vLLM** keeps the base model in the memory of the card once. Requests for different adapters can even be calculated in the same batch.', notes(SERVE, [[1, 'The base model. All adapters have to be trained on exactly this one.'], [3, 'A name and a folder for each adapter.'], [4, 'How many different adapters can be in one batch.']], { plain: true }), T('A program chooses the adapter with the name of the model:'), notes(CALL, [[3, 'vLLM speaks the same language as the API of OpenAI.'], [5, 'The name of the adapter, not of the base model.']])),
    h('div', { class: 'block' }, serving()),
    block('Three quick questions', null, questions('adapters', [
      { q: 'What happens when you merge?', a: 0, pic: pic('Two boxes become one', slab(24, 66, 80, 'W', '#d5e0e2') + label(120, 94, '+', 24) + slab(136, 72, 40, 'A·B', '#f3cdb6', '#26301f', 28) + label(194, 94, '→', 26) + slab(214, 66, 84, 'new W', '#dfead2')), o: ['The LoRA is added to the weights', 'The LoRA is deleted', 'Two models are asked at the same time'], why: 'The result is a normal model. Its answers stay the same, apart from tiny rounding.' },
      { q: '50 customers, each with their own LoRA. What’s in the memory of the card?', a: 2, pic: pic('A big box and small ones', slab(30, 40, 120, 'base', '#d5e0e2', '#26301f', 100) + Array.from({ length: 9 }, (_, i) => slab(176 + (i % 3) * 40, 40 + Math.floor(i / 3) * 36, 32, '', '#f3cdb6', '#fff', 28)).join('')), o: ['50 models', 'Only the 50 LoRAs', 'One model and the LoRAs that are needed'], why: 'The big part is there only once. The small files are loaded when somebody needs them.' },
      { q: 'You’ve merged and rounded to 4 bits. What comes next?', a: 1, pic: pic('A checklist', slab(90, 40, 140, 'eval again?', '#fffaf0', '#26301f', 100)), o: ['Release it at once', 'Run the eval again', 'Train the LoRA again'], why: 'Rounding changes the model a little, and sometimes a lot. Only a test shows it.' },
    ])), real('Merging and rounding on this page are real, with our tiny model. The customers and memory sizes in the game are made up, but typical. The programs aren’t run here.')));
}
