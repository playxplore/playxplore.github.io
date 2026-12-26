// The desk of level 2: saved answers of a real model, with and without a better prompt and a help page
import { h } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { T, picks } from '../kit.js';

const CASES = [['rule', 'Our rule'], ['price', 'Our price'], ['form', 'Our format']], WHAT = {
  rule: { none: 'It tells you what most shops do: **30 days**. Our shop has a different rule, and the model can’t know it.', prompt: 'We told it to say when it doesn’t know a rule. Now it even says “according to our return policy”, and that’s made up. A better prompt can’t give it knowledge.', rag: 'Now it knows the 40 days, because our help page is in the prompt. The answer is right, but quite long.', both: 'Right and short. **RAG** gave it the knowledge, and the **prompt** gave it the rules for the answer.' },
  price: { none: 'It can’t know our price, so it asks questions back.', prompt: 'It says that it doesn’t know. That’s honest, but it doesn’t help the customer.', rag: 'The price is in the passage, so the answer is right.', both: 'The same as with RAG alone. The better prompt wasn’t needed here.' },
  form: {},
};
export function answers() {
  let k = 'rule', tools = { prompt: false, rag: false }, data = null; const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }), q = h('p', { class: 'ft-ask' }), a = h('p', { class: 'ft-answer' }, '…'), extra = h('div', { class: 'ft-extra' }), state = () => (tools.prompt ? (tools.rag ? 'both' : 'prompt') : tools.rag ? 'rag' : 'none');
  const form = (s) => ({ none: 'It’s a friendly letter. But the workshop needs a ticket in one line.', prompt: 'Now it’s a ticket. The new prompt describes the format and shows an example, and that’s enough. No training needed.', rag: 'Our help page tells it more about broken things. But what’s missing here is the format, not knowledge.', both: 'The ticket is there. The help page didn’t change anything, so leave it out.' })[s];
  const draw = () => { if (!data) return; const c = data.cases[k], s = state(); q.textContent = c.ask; a.replaceChildren(...c.said[s].split('**').map((x, i) => (i % 2 ? h('b', { text: x }) : x))); says.replaceChildren(T(k === 'form' ? form(s) : WHAT[k][s])); extra.replaceChildren(...(tools.prompt ? [h('p', {}, h('b', { text: 'Better prompt: ' }), c.prompt.replace(data.base, '').trim())] : []), ...(tools.rag ? [h('p', {}, h('b', { text: 'Found by RAG: ' }), c.page)] : [])); };
  const sw = (id, name) => h('button', { type: 'button', class: 'ft-switch', role: 'switch', 'aria-checked': 'false', onclick: (e) => { tools[id] = !tools[id]; e.currentTarget.setAttribute('aria-checked', String(tools[id])); play('tap'); draw(); } }, h('span', { text: name }));
  says.replaceChildren(T('Choose a question, and switch on the two repairs.')); fetch('data/tune-answers.json').then((r) => r.json()).then((d) => { data = d; draw(); }).catch(() => says.replaceChildren(T('The answers didn’t load. Please reload the page.')));
  return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, picks('What the customer asks about', CASES.map((c) => c[1]), (i) => { k = CASES[i][0]; draw(); }), h('div', { class: 'ft-chat one' }, h('div', {}, q, a)), h('div', { class: 'ft-toggles' }, sw('prompt', 'Better prompt'), sw('rag', 'RAG')), extra));
}
