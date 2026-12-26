// The desk of level 3: which open models fit into a memory? And base or instruct, shown with the tiny model
import { h, btn } from '../../lib/ui.js';
import { ask } from '../model.js';
import { T, picks } from '../kit.js';
import { slider, LOST } from '../trial.js';

const MODELS = [['SmolLM2 360M', 0.362], ['Qwen3 0.6B', 0.752], ['SmolLM3 3B', 3.075], ['Phi-4 mini', 3.836], ['Gemma 3 4B', 4.3], ['Mistral 7B v0.3', 7.248], ['Qwen3 8B', 8.191], ['Llama 3.3 70B', 70.55]], CARDS = [4, 8, 12, 16, 24, 48, 80], WAYS = [['Use it, 16 bits', 2, 1.2], ['Use it, 4 bits', 0.5, 1.2], ['Full fine-tuning', 2, 4], ['Fine-tune with LoRA', 2, 1.4]];
export function fits() {
  let mem = 16, way = 0; const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }), list = h('ol', { class: 'ft-tried wide ft-fit' });
  const draw = () => { const [name, bytes, more] = WAYS[way], rows = MODELS.map(([m, b]) => ({ m, gb: b * bytes * more })), ok = rows.filter((r) => r.gb <= mem); says.replaceChildren(T(`**${ok.length} of ${MODELS.length}** models fit onto a card with ${mem} GB. ${['The weights and a little space for the text.', 'With 4 bits, each number needs a quarter of the space.', 'Beside the weights, a full training needs gradients and the optimizer’s notes.', 'With LoRA, the big weights are frozen, so it needs only a little more than using the model.'][way]}`)); list.replaceChildren(...rows.map((r) => h('li', { class: r.gb <= mem ? 'yes' : 'no' }, h('b', { text: r.m }), h('span', { class: 'ft-meter', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.min(100, 100 * r.gb / mem)}%` })), h('span', { text: `${r.gb < 10 ? r.gb.toFixed(1) : Math.round(r.gb)} GB` }), h('span', { text: r.gb <= mem ? 'fits' : 'too big' })))); };
  const s = slider('Memory of the graphics card', CARDS, (g) => `${g} GB`, (g) => { mem = g; draw(); }, 3), p = picks('What you want to do', WAYS.map((w) => w[0]), (i) => { way = i; draw(); }); draw();
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, p, s.el, list, h('p', { class: 'soft', text: 'Estimated: weights × 1.2 for using it, × 4 for a full training, × 1.4 with LoRA. Long texts need more.' })));
}
// The same words, once as plain text and once as a message with the tokens for a conversation
export function kinds() {
  const out = h('div', { class: 'ft-cols' }), box = (name, sent, got) => h('div', { class: 'ft-panel' }, h('h3', { text: name }), h('p', {}, h('b', { text: 'Sent: ' }), h('code', { text: sent })), h('p', {}, h('b', { text: 'It writes: ' }), h('span', { text: got })));
  const go = btn('Send both to the tiny model', async () => { go.disabled = true; try { await ask('reset'); const L = ['.text my lamp is', '.user my lamp is broken .shop'], a = await ask('prompts', { list: L }); out.replaceChildren(box('Continue a text', L[0], a[0]), box('Answer a message', L[1], a[1])); } catch { out.replaceChildren(T(LOST)); } go.disabled = false; }, 'go');
  return h('div', {}, h('div', { class: 'row' }, go), out);
}
