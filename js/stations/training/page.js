// Station 10: guess, measure the mistake (loss), adjust a little, repeat.
import { h, P, block } from '../../lib/ui.js';
import { about } from '../../transformer/parts.js';
import { opening } from './opening.js';
import { questions } from '../../lib/questions.js';
import { hill } from './hill.js';
import { race, chart } from './race.js';
import { FLOW, QUESTIONS } from './pictures.js';

let data;
const load = async () => { const r = await fetch('data/training.json'); if (!r.ok) throw new Error(`training.json: ${r.status}`); return r.json(); };
const style = () => new Promise((ok) => {
  if (document.querySelector('link[data-station="training"]')) return ok();
  document.head.append(h('link', { rel: 'stylesheet', href: 'css/training.css', 'data-station': 'training', onload: ok, onerror: ok }));
});

export async function build(root) {
  [data] = await Promise.all([data || load(), style()]);
  root.classList.add('st-training');      // css/training.css only applies inside this page
  const m = data.model;
  root.append(
    opening(data),
    ...about({ title: 'Guess, measure, nudge', text: 'Every number you met so far, GPT-2’s embeddings, its attention and its scores, started out random. [[training|Training]] found them: guess the next piece, measure how wrong the guess was, nudge every number a little, and repeat.',
      movie: ['training', 'Training', 38], words: ['training', 'loss', 'gradient', 'learning rate', 'parameter'], flow: FLOW }),

    h('div', { class: 'block' }, hill()),
    block('Our own tiny model', `To show training for real, we trained our own small Transformer. It works like GPT-2 but reads one letter at a time and is tiny: ${m.layers} layers, ${m.heads} heads, ${m.width} numbers per letter, and ${m.params.toLocaleString('en')} [[parameter|parameters]] instead of 124 million. It learned from ${data.text.name} (${data.text.letters.toLocaleString('en')} letters), ${data.steps.toLocaleString('en')} steps of ${data.batch} snippets each, in under a minute on a laptop.`,
      P('That’s the model from the top of this page. It reads one letter at a time, so it has to learn spelling before words. We always start it with “The Fox ”.')),
    h('div', { class: 'block' }, race(data)),
    block('The whole race', `Lower is better. At the start the loss is about ${data.start.toFixed(1)}: what you get by guessing evenly among all ${m.letters} letters and signs.`, h('div', { class: 'chartbox' }, chart(data.runs, data.steps))),

    block('Why does this matter?', null, h('div', { class: 'why3' },
      h('div', {}, h('h3', { text: 'Nobody writes the rules' }), P('No one tells the model grammar or facts. It finds whatever helps it guess the next piece.'), P('**So it also picks up** mistakes and unfairness that were in its text.')),
      h('div', {}, h('h3', { text: 'Small steps, many times' }), P('Each nudge is tiny. GPT-2 needed billions of guesses to get good.'), P('**That’s why training big models** takes huge computers and a lot of electricity.')),
      h('div', {}, h('h3', { text: 'The learning rate' }), P('Too small and it crawls, too big and it never settles.'), P('**Getting it right** is one of the first things anyone training a model has to do.')))),

    block('Three quick questions', null, questions('training', QUESTIONS)),
    P(`Our tiny model, its loss curves and its writing are real: we trained it ourselves with tools/make_training.py, on ${data.text.name} from Project Gutenberg (public domain). The 3D landscape is made up, with just two numbers, so it can be drawn.`, 'source'));
}
