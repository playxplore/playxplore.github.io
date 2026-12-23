// The top of every station after the first: title, why it matters, the film, three pictures and the new words.
import { h, P, term } from './ui.js';
import { film } from './film.js';

export function top({ title, lede, ours, skip: [ask, wrong, right, why], flow, movie, words, ourLabel = 'Our sentence, here' }) {
  return [
    h('div', { class: 'opening' }, h('h1', { text: title }), P(lede, 'lede')),
    h('section', { class: 'why-step' }, h('h2', { text: ask }),
      h('div', { class: 'versus' }, h('div', {}, h('small', { text: 'Without this step' }), h('b', { text: wrong })), h('div', { class: 'with' }, h('small', { text: 'With it' }), h('b', { text: right }))), P(why)),
    movie && film(...movie),
    h('ol', { class: 'flow', 'aria-label': 'This step in three pictures' }, flow.map(([label, art]) => { const a = h('div', { class: 'art' }); a.innerHTML = art; return h('li', {}, a, h('b', { text: label })); })),      // our own static drawings
    h('div', { class: 'our-sentence' }, h('b', { text: ourLabel }), P(ours)),
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), words.map((w) => term(w))),
  ];
}
