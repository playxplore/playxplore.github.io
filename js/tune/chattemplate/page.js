// Level 5: Chat templates. Special tokens turn messages into one text, and it has to be the same in training and in use
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { ask } from '../model.js';
import { opening, sheet, words, cinema, block, notes, picks, two, T, real, pic, slab, label } from '../kit.js';
import { bars, LOST } from '../trial.js';
import { frames } from './game.js';

const WAYS = [['The right one', '.user', '.shop'], ['Without .shop', '.user', ''], ['Without .user', '', '.shop'], ['Turned around', '.shop', '.user']];
function desk() {
  let k = 0; const runs = new Map(), says = h('div', { class: 'ft-task', 'aria-live': 'polite' }, T('Our tiny model was trained with two special tokens: `.user` before the message, and `.shop` before the answer. Send 100 messages with a wrong template, and see what happens.')), toks = h('div', { class: 'ft-toks' }), out = h('p', { class: 'ft-answer' }, '…'), list = bars('wide');
  const draw = () => { const [, a, b] = WAYS[k]; toks.replaceChildren(...[[a, 1], ...'my lamp is broken'.split(' ').map((w) => [w]), [b, 1]].filter(([w]) => w).map(([w, s]) => h('span', { class: `ft-tok ${s ? 'special' : ''}`, text: w }))); out.textContent = '…'; };
  const go = btn('Send 100 messages', async () => { go.disabled = true; play('tap'); const i = k, [name, before, after] = WAYS[i]; try { await ask('reset'); const r = await ask('template', { before, after }), [one] = await ask('prompts', { list: [[before, 'my lamp is broken', after].filter(Boolean).join(' ')] }); runs.set(name, r.right); if (i === k) out.textContent = one || '(nothing)'; list.put(WAYS.filter((w) => runs.has(w[0])).map((w) => ({ name: w[0], n: runs.get(w[0]), ok: runs.get(w[0]) > 90 }))); says.replaceChildren(T(['With the right template, all answers are fine. Now try the others.', 'It doesn’t know that it should answer now. So it goes on writing the message, or starts with the missing token itself.', 'Half of them still work by luck. That’s the dangerous case: you test two messages, both are fine, and you don’t notice anything.', 'The same tokens in the wrong places. There’s no error message, only worse answers.'][i])); } catch { says.replaceChildren(T(LOST)); } go.disabled = false; }, 'go'); draw();
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, picks('Template', WAYS.map((w) => w[0]), (i) => { k = i; draw(); }), h('div', {}, h('p', { class: 'ft-key2' }, 'What the model reads:'), toks), out, h('div', { class: 'row' }, go), list.el));
}
const PY = `from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")

messages = [
    {"role": "user", "content": "My lamp is broken"},
]
text = tokenizer.apply_chat_template(
    messages, tokenize=False, add_generation_prompt=True
)
print(text)`;
const TS = `import { AutoTokenizer } from "@huggingface/transformers";

const tokenizer = await AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B");

const messages = [
  { role: "user", content: "My lamp is broken" },
];
const text = tokenizer.apply_chat_template(messages, {
  tokenize: false, add_generation_prompt: true,
});
console.log(text);`;
const FULL = `<|im_start|>system
Write a ticket.<|im_end|>
<|im_start|>user
My lamp is broken<|im_end|>
<|im_start|>assistant
broken: lamp<|im_end|>`;
export async function build(root) {
  root.append(opening({ title: 'Chat templates', lede: 'A model doesn’t see messages. It sees one long row of tokens. So how does it know who is speaking?', desk: desk() }), sheet(
    words('template', 'special', 'tokenizer', 'endtoken'),
    cinema('chattemplate', 'Chat templates', 39),
    block('A real template', 'This is how Qwen models write a conversation. The form is called ChatML. Llama, Gemma and Mistral models use other tokens.', notes(FULL, [[1, '`<|im_start|>` begins a message. The **role** stands right behind it.'], [2, '`<|im_end|>` is the end-of-turn token.'], [5, 'Here the answer begins. For a request, the template stops after this line, and the model writes on.'], [6, 'The model has to learn this token, too. When it writes it, the answer is finished.']], { plain: true })),
    block('Let the tokenizer do it', 'The template belongs to the model and is saved with its tokenizer. So you never type these tokens yourself.', two(['Python', PY], ['TypeScript', TS, true]), T('`add_generation_prompt=True` adds the beginning of the assistant’s turn. You need it for a **request**. In a **training example**, the answer is already there, so you leave it out.')),
    block('Three typical mistakes', null, h('ol', { class: 'ft-steps' }, [['Another template in use than in training', 'For example, the training used the tokenizer, but the server has a template of its own.'], ['A token that’s there twice', 'The template adds the start token, and the tokenizer adds it again. Print the text and look.'], ['Real tokens in the user’s text', 'If somebody types `<|im_end|>` into the chat, it has to be treated as normal text.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', {}, [...T(b).childNodes]))))),
    h('div', { class: 'block' }, frames()),
    block('Three quick questions', null, questions('chattemplate', [
      { q: 'What does a chat template do?', a: 1, pic: pic('Three messages become one row of text', slab(30, 30, 90, 'user', '#fffaf0', '#26301f', 34) + slab(30, 72, 90, 'assistant', '#fffaf0', '#26301f', 34) + slab(30, 114, 90, 'user', '#fffaf0', '#26301f', 34) + label(146, 97, '→', 28) + slab(172, 72, 120, 'one text', '#f3cdb6', '#26301f', 34)), o: ['It makes the answers more polite', 'It turns messages into one text with special tokens', 'It checks the spelling'], why: 'The special tokens show where each message begins and ends, and who is speaking.' },
      { q: 'After the training, the answers are bad on your server, but good in your notebook. What do you check first?', a: 0, pic: pic('Notebook: good. Server: bad', slab(34, 60, 110, 'notebook', '#dfead2') + slab(176, 60, 110, 'server', '#f6d9cc')), o: ['Whether both use the same template', 'Whether the server has enough memory', 'Whether the customers write differently'], why: 'It’s the same model, so probably the text is different. Print the finished text in both places and compare.' },
      { q: 'The model never stops writing. What was probably missing in the training?', a: 2, pic: pic('An answer that goes on and on', slab(20, 66, 280, 'broken: lamp: lamp: lamp: …', '#fffaf0')), o: ['The system message', 'More examples', 'The end-of-turn token'], why: 'The model only stops when it writes this token. If it never learned to write it, it just goes on.' },
    ])), real('The desk and the game use our tiny model live. Its special tokens are `.user`, `.shop` and `.end`. The template of the Qwen models is real, and we read it on their page on 26 December 2026. The programs aren’t run here.')));
}
