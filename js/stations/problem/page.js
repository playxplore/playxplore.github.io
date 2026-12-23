// Station 1: a model guesses the next word, and older ones lost the beginning.
import { h, P, block, term } from '../../lib/ui.js';
import { film } from '../../lib/film.js';
import { questions } from '../../lib/questions.js';
import { opening, context } from './opening.js';
import { guess } from './guess.js';
import { whisper } from './whisper.js';
import { string } from './string.js';
import { QUESTIONS } from './pictures.js';

let data;
const load = async () => { const r = await fetch('data/problem.json'); if (!r.ok) throw new Error(`problem.json: ${r.status}`); return r.json(); };

export async function build(root) {
  data ||= await load();
  root.className = 'first-level';
  root.append(
    opening(data),
    h('section',{class:'explain'},h('div',{},
      h('h2',{text:'One word at a time'}),
      P('When you filled that gap, you did what a [[language model]] does. A chatbot repeats that step, adding each guess to the sentence before making the next one.')),
      film('problem', 'The problem', 33, '?v=orbit1')),
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['language model', 'gpt-2', 'chance', 'context', 'transformer'].map((w) => term(w))),
    context(data),
    h('div', { class: 'block' }, guess(data.guess)),
    block('How older models lost the beginning', 'Many older models read one word at a time, and squeezed everything so far into one small memory. Every new word pushed the earlier ones out a little. The [[transformer|Transformer]] keeps every word, and lets the last one look straight back.', string(data.sentence)),
    h('div', { class: 'block' }, whisper(data.memory)),
    block('Three quick questions', null, questions('problem', QUESTIONS)),
    P(`Every guess and percentage here comes from [[gpt-2|GPT-2]] itself. We ran its smallest version, saved the answers, and show them to you. We wrote the example sentences ourselves, except for the well-known ones.`, 'source'));
}
