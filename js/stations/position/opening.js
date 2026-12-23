// The opening: take the word order away from GPT-2, and see what it says.
import { h, P } from '../../lib/ui.js';
import { lab } from '../../transformer/parts.js';
import { bars } from '../../transformer/charts.js';

const WORDS = 'The animal didn’t cross the street because it was too'.split(' ');
const LOOSE = [[8, -7], [-6, 5], [5, 9], [-9, -4], [7, 3], [-4, -8], [6, 6], [-8, 2], [4, -5], [-5, 8]];      // [turn, drop] for every loose word

export function opening(d) {
  const line = h('ol', { class: 'inline-words' }, WORDS.map((w, i) => h('li', { style: `--r:${LOOSE[i][0]}deg;--y:${LOOSE[i][1]}px` }, h('span', { text: w }), h('small', { text: i + 1 })))), out = h('div', { role: 'status' });
  const show = (off) => {
    keys.forEach((b, i) => b.setAttribute('aria-pressed', String(!!i === off))); line.classList.toggle('loose', off);
    const rows = off ? d.off : d.on;
    out.replaceChildren(h('p', { class: 'small', text: 'GPT-2’s next word:' }), bars(rows, { most: 32 }), P(off ? `“It was too **${rows[0][0]}**.” Without places, GPT-2 is lost.` : `“It was too **${rows[0][0]}**.” That fits.`));
  };
  const keys = ['Order on', 'Order off'].map((t, i) => h('button', { type: 'button', text: t, onclick: () => show(!!i) }));
  show(false);
  return lab({ title: 'Take away the order', text: 'Every word carries a number for its place. Switch those places off, and see what GPT-2 says next.', tools: [h('div', { class: 'samples', role: 'group', 'aria-label': 'Word order' }, keys), line], plot: out });
}
