import { split } from '../../transformer/labs.js';
// Station 3: text is cut into tokens, and every token gets a number.
import { h, P, block, term } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { film } from '../../lib/film.js';
import { chop } from './chop.js';
import { most } from './most.js';
import { beads } from './beads.js';
import { load as loadBpe, encode } from './bpe.js';
import { FLOW, QUESTIONS } from './pictures.js';

let data;
const load = async () => { const r = await fetch('data/tokens.json'); if (!r.ok) throw new Error(`tokens.json: ${r.status}`); return r.json(); };
const style = () => new Promise((ok) => {
  if (document.querySelector('link[data-station="tokens"]')) return ok();
  document.head.append(h('link', { rel: 'stylesheet', href: 'css/tokens.css', 'data-station': 'tokens', onload: ok, onerror: ok }));
});
const pic = (svg) => { const d = h('div', { class: 'pic' }); d.innerHTML = svg; return d; };      // our own drawings, never outside text

// Type anything and see GPT-2's tokens. The tokenizer (450 KB) loads when this part comes near.
function tryIt(sentence) {
  const area = h('textarea', { id: 'tok-text', rows: 3, spellcheck: 'false' }), out = h('div', { class: 'tryout' }), count = h('p', { class: 'readout', role: 'status' });
  area.value = sentence;
  const show = () => {
    try {
      const t = encode(area.value.slice(0, 600));
      count.textContent = `${[...area.value.slice(0, 600)].length} characters → ${t.length} ${t.length === 1 ? 'token' : 'tokens'}`;
      out.replaceChildren(beads(t, 'Your text as GPT-2’s tokens'));
    } catch { count.textContent = 'Loading GPT-2’s tokenizer …'; }
  };
  area.addEventListener('input', show);
  const near = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return; near.disconnect();
    count.textContent = 'Loading GPT-2’s tokenizer …';
    loadBpe().then(show).catch((e) => { console.warn('tokenizer', e); count.textContent = 'GPT-2’s tokenizer didn’t load. Please reload the page.'; });
  }, { rootMargin: '400px' });
  near.observe(area);
  return h('div', { class: 'try' }, h('label', { for: 'tok-text', text: 'Type or paste anything' }), area, count, out,
    h('p', { class: 'small', text: 'Try your name, a word in another language, an emoji, or a long made-up word. A dashed ◌ bead is only part of a letter: GPT-2 builds rare letters from several such pieces. Up to 600 characters.' }));
}

export async function build(root) {
  [data] = await Promise.all([data || load(), style()]);
  root.classList.add('st-tokens');      // css/tokens.css only applies inside this page
  const n = data.vocab.toLocaleString('en');
  root.classList.add('first-level');
  root.append(
    split([data.chop[1],data.chop[0],data.chop[2],data.chop[5]]),
    h('section',{class:'explain'},h('div',{},h('h2',{},'From text to IDs'),
      P('A [[tokenizer]] cuts text into pieces called [[token|tokens]]. Each piece has its own number in GPT-2’s list of 50,257 tokens.')),
      film('tokens', 'Tokens', 33, '?v=orbit1')),
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['token', 'tokenizer', 'vocabulary'].map((w) => term(w))),
    h('div', { class: 'flow tk' }, FLOW.map((f) => h('figure', {}, pic(f.pic), h('figcaption', {}, h('b', { text: f.title }), f.text)))),

    block('Our sentence, as GPT-2 sees it', `Eleven beads, each with its number. Most words are one token. “didn’t” is cut in two, and a space belongs to the word after it (the small dot).`,
      beads(data.sentence, 'Our sentence as GPT-2’s tokens, with their numbers'),
      P('From here on, GPT-2 never sees letters again. It gets eleven numbers: ' + data.sentence.map((t) => t.id).join(', ') + '.', 'small')),
    h('div', { class: 'block' }, chop(data.chop)),
    block('Try any text', 'This is GPT-2’s real [[tokenizer]], running in your browser. It cuts your text exactly as GPT-2 would.', tryIt(data.sentence.map((t) => t.text).join(''))),
    h('div', { class: 'block' }, most(data.groups)),

    block('Why does this matter?', null, h('div', { class: 'why3' },
      h('div', {}, h('h3', { text: 'A fixed list' }), P(`The model has to know every piece it might meet in advance. GPT-2’s [[vocabulary]] of ${n} is fixed before training.`), P('**Without it,** the model would have no numbers to work with at all.')),
      h('div', {}, h('h3', { text: 'Pieces, not words' }), P('Common words get their own token. Rare and new words are built from smaller pieces.'), P('**With whole words only,** any new name or typo would be unreadable. With letters only, texts would be far longer and slower.')),
      h('div', {}, h('h3', { text: 'Numbers, not meaning' }), P('A token’s number is just a label, like a locker number.'), P('**So the next step** has to give each number a meaning. That’s station 4.')))),

    block('Three quick questions', null, questions('tokens', QUESTIONS)),
    P('All tokens and numbers on this page come from GPT-2’s own tokenizer: the games from our script, and “Try any text” from GPT-2’s list of merges, which OpenAI published with GPT-2.', 'source'));
}
