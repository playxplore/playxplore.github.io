// Bars for a short list of words, [[word, percent], …]. mark is the player's own word, and gets a colour of its own.
// most is where the axis ends. Give two charts the same one, and their bars can be compared.
import { h, percent } from '../lib/ui.js';

export function bars(rows, { mark, most = Math.max(...rows.map((r) => r[1])) } = {}) {
  return h('ol', { class: 'bars' }, rows.map(([w, v], i) =>
    h('li', { class: w === mark ? 'mine' : null },
      h('span', { text: w }), h('div', {}, h('i', { style: `--w:${v / most};animation-delay:${i * 65}ms` })),
      h('b', { text: percent(v) }))));
}
