import { neighbours } from '../../transformer/labs.js';
// Station 4: every token becomes a list of numbers, and similar meanings sit close together.
import { h, P, block, term } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { film } from '../../lib/film.js';
import { wordMap } from './map.js';
import { odd } from './odd.js';
import { FLOW, QUESTIONS } from './pictures.js';

let data;
const load = async () => { const r = await fetch('data/embeddings.json'); if (!r.ok) throw new Error(`embeddings.json: ${r.status}`); return r.json(); };
const style = () => new Promise((ok) => {
  if (document.querySelector('link[data-station="embeddings"]')) return ok();
  document.head.append(h('link', { rel: 'stylesheet', href: 'css/embeddings.css', 'data-station': 'embeddings', onload: ok, onerror: ok }));
});
const pic = (svg) => { const d = h('div', { class: 'pic' }); d.innerHTML = svg; return d; };      // our own drawings, never outside text
const num = (x) => x.toFixed(3).replace('-', '−');

export async function build(root) {
  [data] = await Promise.all([data || load(), style()]);
  root.classList.add('st-embeddings');      // css/embeddings.css only applies inside this page
  const first = data.first;
  root.classList.add('first-level');
  root.append(
    neighbours(data.ours),
    h('section',{class:'explain'},h('div',{},h('h2',{},'How a word gets its place'),
      P('Token 12008 is just a label for “scared”. GPT-2 looks up a list of 768 numbers called an [[embedding]]. Words used in similar ways often end up close together.')),
      film('embeddings', 'Embeddings', 38, '?v=orbit1')),
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['embedding', 'vector', 'token'].map((w) => term(w))),
    h('div', { class: 'flow em' }, FLOW.map((f) => h('figure', {}, pic(f.pic), h('figcaption', {}, h('b', { text: f.title }), f.text)))),

    block('“scared”, as GPT-2 keeps it', `These are the first ${first.numbers.length} of the ${data.width} numbers GPT-2 keeps for “${first.word}”. Nobody chose them: they started random, and GPT-2 adjusted them while it learned.`,
      h('ol', { class: 'numrow', 'aria-label': `The first ${first.numbers.length} numbers for ${first.word}` }, first.numbers.map((n) => h('li', { text: num(n) })), h('li', { class: 'more', text: `… ${data.width - first.numbers.length} more` }))),

    block('Fly through the word map', 'Every bead is a word, placed by its list of numbers. Words used in similar ways sit together. Turn the map, and tap a word to pull threads to its closest neighbours.', wordMap(data.map)),
    h('div', { class: 'block' }, odd(data.odd)),

    block('Our sentence’s words, and their neighbours', 'The closest whole words to three words from our sentence, searched among all of GPT-2’s tokens that are whole lowercase words. The number is how close they are: 1 means the vectors point in the same direction.',
      h('div', { class: 'ours' }, data.ours.map((o) => h('div', {}, h('h3', { text: o.word }), h('ol', {}, o.near.map(([w, s]) => h('li', {}, h('span', { text: w }), h('i', { style: `--w:${s}` }), h('b', { text: s.toFixed(2) })))))))),

    block('Why does this matter?', null, h('div', { class: 'why3' },
      h('div', {}, h('h3', { text: 'Numbers with meaning' }), P('A list of numbers can be compared, with the [[dot product]] from station 2. A bare token number can’t.'), P('**Without embeddings,** “scared” and “frightened” would be as different as “scared” and “pizza”.')),
      h('div', {}, h('h3', { text: 'Learned, not written' }), P('Nobody could write 768 good numbers for 50,257 tokens by hand. Training finds them.'), P('**That’s also a risk:** whatever patterns were in the text, good or bad, end up in the lists.')),
      h('div', {}, h('h3', { text: 'Only a start' }), P('Here “it” has the same list in every sentence. It can’t yet know that our “it” means the animal.'), P('**The next stations** mix in position and the other words, until each list fits its sentence.')))),

    block('Three quick questions', null, questions('embeddings', QUESTIONS)),
    P('Every list, map position, closeness and odd one out on this page comes from GPT-2 small’s embedding table. The 3D map is squeezed from 768 numbers to 3 with a method called PCA, so it’s a simplified picture.', 'source'));
}
