// Station 9: scores for every token, temperature, sampling, and again.
import { h, P, block, term } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { film } from '../../lib/film.js';
import { dial, wheel } from './dial.js';
import { write } from './write.js';
import { FLOW, QUESTIONS } from './pictures.js';

let data;
const load = async () => { const r = await fetch('data/predict.json'); if (!r.ok) throw new Error(`predict.json: ${r.status}`); return r.json(); };
const style = () => new Promise((ok) => {
  if (document.querySelector('link[data-station="predict"]')) return ok();
  document.head.append(h('link', { rel: 'stylesheet', href: 'css/predict.css', 'data-station': 'predict', onload: ok, onerror: ok }));
});
const pic = (svg) => { const d = h('div', { class: 'pic' }); d.innerHTML = svg; return d; };      // our own drawings, never outside text

export async function build(root) {
  [data] = await Promise.all([data || load(), style()]);
  root.classList.add('st-predict');      // css/predict.css only applies inside this page
  const n = data.vocab.toLocaleString('en'), one = data.temps.find((x) => x.t === 1);
  root.append(
    P(`After all its layers, GPT-2 does one last thing: it gives every one of its ${n} tokens a [[score]] for the gap. Softmax turns the scores into [[chance|chances]]. Then it picks one, adds it to the text, and starts all over again.`),
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['temperature', 'sampling', 'softmax', 'chance'].map((w) => term(w))),
    film('predict', 'Predict', 39),
    h('div', { class: 'flow pr' }, FLOW.map((f) => h('figure', {}, pic(f.pic), h('figcaption', {}, h('b', { text: f.title }), f.text)))),

    block('GPT-2’s chances for our gap', `“${one.top[0][0].trim()}” is GPT-2’s favourite with ${one.top[0][1].toFixed(1)}%. But look at the last bar: all the other ${(data.vocab - 10).toLocaleString('en')} tokens together have ${one.rest.toFixed(0)}%. GPT-2 is far from sure.`),
    h('div', { class: 'block' }, dial(data.temps)),
    block('Let GPT-2 pick at random', 'GPT-2 doesn’t have to take its favourite. Chatbots usually pick at random, following the chances: that’s [[sampling]]. Try it at different temperatures.', wheel(data.temps)),
    h('div', { class: 'block' }, write(data)),

    block('Why does this matter?', null, h('div', { class: 'why3' },
      h('div', {}, h('h3', { text: 'One piece at a time' }), P('Every piece a chatbot writes is one full run of the model. A long answer is hundreds of runs.'), P('**That’s also why** it can’t take back a word: each pick becomes context for the next.')),
      h('div', {}, h('h3', { text: 'Chances, not facts' }), P('The model gives what’s likely in text, not what’s true.'), P('**So it can sound sure and be wrong,** like the birds that “live in water” in station 1.')),
      h('div', {}, h('h3', { text: 'The temperature dial' }), P('Low: safe and repetitive. High: varied, then nonsense.'), P('**Without sampling,** the same question would always get exactly the same answer.')))),

    block('Three quick questions', null, questions('predict', QUESTIONS)),
    P('All chances on this page are GPT-2 small’s own, for our sentence and the pieces you add, worked out over all its tokens. The wheel’s picks are random draws that follow those chances.', 'source'));
}
