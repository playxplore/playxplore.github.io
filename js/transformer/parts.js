// What every level is built from: the opening you can try, and under it the idea, the film, the new words and three pictures.
import { h, P, term } from '../lib/ui.js';
import { film } from '../lib/film.js';

// The opening, under the night sky: the title and something to try on the left, what happens on the right.
// wide: the plot gets the whole width, under the text
export const lab = ({ title, text, tools = [], plot, wide = false, cls = '' }) => h('section', { class: `first-guess ${cls}` }, h('div', { class: `lab${wide ? ' wide' : ''}` }, h('div', {}, h('h1', { text: title }), P(text), tools), plot));

// movie: [file, name, seconds]. flow: three pictures, [{ title, text, pic }]
export const about = ({ title, text, movie: [id, name, secs], words, flow = [] }) => [
  h('section', { class: 'explain' }, h('div', {}, h('h2', { text: title }), [text].flat().map((t) => P(t))), h('div', { class: 'tf-film' }, film(id, name, secs, '?v=moon1'), h('p', { class: 'no-voice', text: 'In the film, the percentages next to words and the token numbers are GPT-2’s own. Coloured blocks and points of light only show the idea. The paintings were made with an AI, Nano Banana.' }))),
  h('p', { class: 'words no-voice' }, h('b', { text: 'New words here. Tap one: ' }), words.map((w) => term(w))),
  flow.length ? h('div', { class: 'strip', role: 'group', 'aria-label': 'This step in three pictures' }, flow.map((f) => h('figure', {}, art(f.pic), h('figcaption', {}, h('b', { text: f.title }), f.text)))) : null,
].filter(Boolean);
const art = (svg) => { const d = h('div', { class: 'pic' }); d.innerHTML = svg; return d; };      // our own drawings, never outside text
