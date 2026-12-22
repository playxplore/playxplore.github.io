// Station 1: a model guesses the next word, and older ones lost the beginning.
import { h, P, block, term } from '../../lib/ui.js';
import { film } from '../../lib/film.js';
import { questions } from '../../lib/questions.js';
import { opening } from './opening.js';
import { guess } from './guess.js';
import { whisper } from './whisper.js';
import { string } from './string.js';
import { QUESTIONS } from './pictures.js';

let data;
const load = async () => { const r = await fetch('data/problem.json'); if (!r.ok) throw new Error(`problem.json: ${r.status}`); return r.json(); };

export async function build(root) {
  data ||= await load();
  const { short, all } = data.compare;
  root.append(
    opening(data),
    film('problem', 'The problem', 33),
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['language model', 'gpt-2', 'chance', 'context', 'transformer'].map((w) => term(w))),
    block('Why does this matter?', 'Chatbots write their answers this way: guess what comes next, add it, and guess again. If the model loses the beginning of the text, the next guess goes wrong. Here is the same model on our sentence, twice:',
      h('div', { class: 'compare' },
        h('div', {}, h('small', { text: 'It sees only the last four words' }), h('p', { text: `… ${short.text}` }), h('b', { class: 'gap', text: short.top[0][0] })),
        h('div', {}, h('small', { text: 'It sees the whole sentence' }), h('p', { text: data.sentence.replace("'", '’') }), h('b', { class: 'gap', text: all[0][0] }))),
      P('“Late” fits the last four words. But without the animal and the street, the model has lost the story.')),
    h('div', { class: 'block' }, guess(data.guess)),
    block('How older models lost the beginning', 'Many older models read one word at a time, and squeezed everything so far into one small memory. Every new word pushed the earlier ones out a little. The [[transformer|Transformer]] keeps every word, and lets the last one look straight back.', string(data.sentence)),
    h('div', { class: 'block' }, whisper(data.memory)),
    block('Three quick questions', null, questions('problem', QUESTIONS)),
    P(`Every guess and percentage here comes from [[gpt-2|GPT-2]] itself. We ran its smallest version, saved the answers, and show them to you. We wrote the example sentences ourselves, except for the well-known ones.`, 'source'));
}
