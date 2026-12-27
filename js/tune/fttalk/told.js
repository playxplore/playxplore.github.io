// The last question of the interview: an open question. The visitor puts an answer together out of four parts, and sees it as a whole
import { h, btn, shuffle } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { T } from '../kit.js';
// parts: [[what this part is, the good sentence, a weak one, another weak one], …]
export function told(parts, answer) {
  const mine = Array(parts.length).fill(null), go = btn('That’s my answer', () => done(), 'go'); go.disabled = true;
  const rows = parts.map(([name, ...all], i) => { const opts = shuffle(all).map((t) => h('button', { type: 'button', class: 'opt', 'aria-pressed': 'false', text: t, onclick: () => { play('tap'); mine[i] = t; opts.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === t))); go.disabled = mine.includes(null); } })); return { opts, good: all[0], el: h('div', { class: 'ft-talkrow', role: 'group', 'aria-label': name }, h('h4', { text: name }), h('div', { class: 'opts' }, opts)) }; });
  const el = h('div', { class: 'ft-tell' }, T('For each part, choose the sentence that you’d say.', 'small'), rows.map((r) => r.el), h('div', { class: 'row' }, go));
  function done() { const ok = rows.every((r, i) => mine[i] === r.good); rows.forEach((r, i) => r.opts.forEach((b) => { b.disabled = true; if (b.textContent === r.good) b.classList.add('right'); else if (b.textContent === mine[i]) b.classList.add('wrong'); })); go.remove(); answer(ok, 'The better sentences are marked.'); }
  return el;
}
