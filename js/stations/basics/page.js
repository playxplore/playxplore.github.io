import { vectors } from '../../transformer/labs.js';
// Station 2: lists of numbers, the dot product, and softmax.
import { h, P, block, term } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { film } from '../../lib/film.js';
import { arrows } from './arrows.js';
import { shares } from './shares.js';
import { FLOW, QUESTIONS } from './pictures.js';

let data;
const get = async (f) => { const r = await fetch(`data/${f}`); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); };
// data/basics.json comes from tools/make_basics.py. Until it exists, the game takes GPT-2's five favourite words from station 1's data.
const load = async () => {
  try { return await get('basics.json'); } catch (e) {
    console.warn('basics.json not there yet', e);
    return { missing: true, top: (await get('problem.json')).compare.all.map(([word]) => ({ word })), sentence: "The animal didn't cross the street because it was too" };
  }
};
// This station's own styles, so no shared file has to change.
const style = () => new Promise((ok) => {
  if (document.querySelector('link[data-station="basics"]')) return ok();
  document.head.append(h('link', { rel: 'stylesheet', href: 'css/basics.css', 'data-station': 'basics', onload: ok, onerror: ok }));
});
const pic = (svg) => { const d = h('div', { class: 'pic' }); d.innerHTML = svg; return d; };      // our own drawings, never outside text
const num = (x) => x.toFixed(1).replace('-', '−');
const n0 = (x) => x.toLocaleString('en');

function real(d) {
  const rest = 100 - d.top.reduce((a, t) => a + t.chance, 0), below = d.top.every((t) => t.score < 0);
  return [
    h('table', { class: 'real' },
      h('thead', {}, h('tr', {}, ['Next word', 'GPT-2’s score', 'Share if only these five', 'GPT-2’s real chance'].map((t) => h('th', { scope: 'col', text: t })))),
      h('tbody', {}, d.top.map((t, i) => h('tr', {}, h('th', { scope: 'row', text: t.word }), h('td', { text: num(t.score) }), h('td', { text: `${d.among_five[i].toFixed(1)}%` }), h('td', { text: `${t.chance.toFixed(1)}%` }))))),
    P(`Among just these five, softmax gives “${d.top[0].word}” ${d.among_five[0].toFixed(1)}%. But GPT-2 shares its 100% across all ${n0(d.pieces)} pieces it knows, so its real [[chance]] is ${d.top[0].chance.toFixed(1)}%. The other ${n0(d.pieces - 5)} each get a sliver, and together they take ${rest.toFixed(1)}%.`),
    below ? P(`Notice that all five scores are below zero. That doesn’t matter: only the gaps between scores count, as you found with “Add 1 to every score”.`) : null,
  ];
}

export async function build(root) {
  [data] = await Promise.all([data || load(), style()]);
  root.classList.add('st-basics');      // css/basics.css only applies inside this page
  root.classList.add('first-level');
  root.append(
    vectors(),
    h('section',{class:'explain'},h('div',{},h('h2',{},'From numbers to arrows'),
      P('A [[vector]] is a list of numbers. Draw two vectors as arrows and you can see how their directions affect the [[dot product]].')),
      film('basics', 'The basics', 37, '?v=orbit1')),
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['vector', 'dot product', 'score', 'softmax', 'chance'].map((w) => term(w))),
    h('div', { class: 'flow' }, FLOW.map((f) => h('figure', {}, pic(f.pic), h('figcaption', {}, h('b', { text: f.title }), f.text)))),

    block('Lists of numbers', 'A computer can’t hold the meaning of a word, but it can hold numbers. So every word becomes a list of numbers, a [[vector]]. With three numbers you can draw the list as an arrow: how far across, how far up, how far towards you. GPT-2’s lists have 768 numbers each. Nobody can draw that, but the maths is the same, just longer.'),
    block('Comparing two lists', 'To compare two lists, multiply them place by place and add it all up. That’s the [[dot product]]. It gives one number, a [[score]]: high when the arrows point the same way, 0 when they stand at a right angle, below zero when they point apart.'),
    h('div', { class: 'block' }, arrows()),
    P('In this game every arrow has length 1, so scores run from −1 to 1. Longer arrows give bigger scores, which is one more thing the model can use.', 'small'),

    block('Turning scores into shares', 'To finish our sentence, GPT-2 gives every possible next piece a score. Scores can be any size, even below zero. To pick a word it needs [[chance|chances]] instead: all above zero, adding up to 100%. [[softmax|Softmax]] does it in two moves. First it raises e (about 2.72) to the power of each score, which makes every score positive and stretches the gaps. Then it divides each by the total.'),
    h('div', { class: 'block' }, shares(data.top.map((t) => t.word))),

    data.missing ? block('GPT-2’s real scores', 'Coming soon: here you’ll see the scores [[gpt-2|GPT-2]] really gave our sentence, and how softmax turns them into its chances.') : block('GPT-2’s real scores', `We gave [[gpt-2|GPT-2]] our sentence, “${data.sentence.replace("'", '’')} …”. It scored every one of its ${n0(data.pieces)} pieces, from ${num(data.lowest)} to ${num(data.highest)}. These are its top five.`, real(data)),

    block('Why does this matter?', null, h('div', { class: 'why3' },
      h('div', {}, h('h3', { text: 'Lists of numbers' }), P('They let a computer work with meaning: similar words can get similar lists.'), P('**Without them,** words would be bare labels, and “cat” would be as far from “kitten” as from “tax”.')),
      h('div', {}, h('h3', { text: 'Dot product' }), P('It’s how one word asks another “how much do you matter to me?”. Attention, station 6, runs on it.'), P('**Without it,** the model would have no quick way to measure how well two things fit.')),
      h('div', {}, h('h3', { text: 'Softmax' }), P('It turns scores into shares, both when a word shares out its attention and when the model picks the next word.'), P('**Without it,** scores could be below zero or add up to anything, so “how likely” would mean nothing.')))),

    block('Three quick questions', null, questions('basics', QUESTIONS)),
    P(data.missing ? 'The five words in the sharing game are GPT-2’s favourites for our gap: we ran its smallest version on our sentence and saved the answers. The scores you play with in the games are ours.' : 'The words and numbers under “GPT-2’s real scores”, and the five words in the sharing game, come from GPT-2 itself: we ran its smallest version on our sentence and saved the answers. The scores you play with in the games are ours.', 'source'));
}
