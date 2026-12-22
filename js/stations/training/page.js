// Station 10: guess, measure the mistake (loss), adjust a little, repeat.
import { h, P, block, term } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { film } from '../../lib/film.js';
import { hill } from './hill.js';
import { race, chart } from './race.js';
import { FLOW, QUESTIONS } from './pictures.js';

let data;
const load = async () => { const r = await fetch('data/training.json'); if (!r.ok) throw new Error(`training.json: ${r.status}`); return r.json(); };
const style = () => new Promise((ok) => {
  if (document.querySelector('link[data-station="training"]')) return ok();
  document.head.append(h('link', { rel: 'stylesheet', href: 'css/training.css', 'data-station': 'training', onload: ok, onerror: ok }));
});
const pic = (svg) => { const d = h('div', { class: 'pic' }); d.innerHTML = svg; return d; };      // our own drawings, never outside text

// Watch our tiny model learn to write: its real samples at a few moments of training.
function learnToWrite(d) {
  const run = d.runs.good, at = run.samples, slider = h('input', { type: 'range', id: 'when', min: 0, max: at.length - 1, step: 1, value: 0 });
  const label = h('output', { for: 'when' }), text = h('p', { class: 'sample', 'aria-live': 'polite' }), lossNow = h('p', { class: 'small' });
  const show = () => {
    const s = at[+slider.value], c = run.curve.find(([st]) => st === s.step);
    label.value = `step ${s.step.toLocaleString('en')}`;
    text.textContent = s.text;
    lossNow.textContent = s.step === 0 ? `Loss at the start: ${c[1].toFixed(2)}. Random numbers write random letters.` : `Loss around this step (the average over the last 25 steps): ${c[1].toFixed(2)}.`;
  };
  slider.addEventListener('input', show); show();
  return h('div', { class: 'learn' }, h('div', { class: 'knob' }, h('label', { for: 'when' }, 'Training so far: ', label), slider), text, lossNow,
    P(`We always start it with “The Fox ” and let it write ${at[0].text.length - 8} letters. It reads one letter at a time, so it has to learn spelling before words.`, 'small'));
}

export async function build(root) {
  [data] = await Promise.all([data || load(), style()]);
  root.classList.add('st-training');      // css/training.css only applies inside this page
  const m = data.model;
  root.append(
    P('Every number you met so far, GPT-2’s embeddings, its attention and its scores, started out random. [[training|Training]] found them: guess the next piece, measure how wrong the guess was, nudge every number a little, and repeat.'),
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['training', 'loss', 'gradient', 'learning rate', 'parameter'].map((w) => term(w))),
    film('training', 'Training', 36),
    h('div', { class: 'flow tr' }, FLOW.map((f) => h('figure', {}, pic(f.pic), h('figcaption', {}, h('b', { text: f.title }), f.text)))),

    h('div', { class: 'block' }, hill()),
    block('Our own tiny model', `To show training for real, we trained our own small Transformer. It works like GPT-2 but reads one letter at a time and is tiny: ${m.layers} layers, ${m.heads} heads, ${m.width} numbers per letter, and ${m.params.toLocaleString('en')} [[parameter|parameters]] instead of 124 million. It learned from ${data.text.name} (${data.text.letters.toLocaleString('en')} letters), ${data.steps.toLocaleString('en')} steps of ${data.batch} snippets each, in under a minute on a laptop.`,
      learnToWrite(data)),
    h('div', { class: 'block' }, race(data)),
    block('The whole race', `Lower is better. At the start the loss is about ${data.start.toFixed(1)}: what you get by guessing evenly among all ${m.letters} letters and signs.`, h('div', { class: 'chartbox' }, chart(data.runs, data.steps))),

    block('Why does this matter?', null, h('div', { class: 'why3' },
      h('div', {}, h('h3', { text: 'Nobody writes the rules' }), P('No one tells the model grammar or facts. It finds whatever helps it guess the next piece.'), P('**So it also picks up** mistakes and unfairness that were in its text.')),
      h('div', {}, h('h3', { text: 'Small steps, many times' }), P('Each nudge is tiny. GPT-2 needed billions of guesses to get good.'), P('**That’s why training big models** takes huge computers and a lot of electricity.')),
      h('div', {}, h('h3', { text: 'The learning rate' }), P('Too small and it crawls, too big and it never settles.'), P('**Getting it right** is one of the first things anyone training a model has to do.')))),

    block('Three quick questions', null, questions('training', QUESTIONS)),
    P(`Our tiny model, its loss curves and its writing are real: we trained it ourselves with tools/make_training.py, on ${data.text.name} from Project Gutenberg (public domain). The 3D landscape is made up, with just two numbers, so it can be drawn.`, 'source'));
}
