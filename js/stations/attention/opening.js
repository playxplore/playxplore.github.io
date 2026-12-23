// The opening: tap a word, and see which earlier words it looks at.
import { h } from '../../lib/ui.js';
import { loom } from '../../lib/loom.js';
import { lab } from '../../transformer/parts.js';

export function opening(look, words) {
  const say = h('p', { class: 'say', role: 'status' }), l = loom(words, { onpick: (i) => show(i), label: (w) => `Where does ${w} look?`, color: 'var(--sun)' });
  const show = (i) => { const r = look.grid[i], m = r.indexOf(Math.max(...r)); l.show(i, r, (v, j) => (j > i ? '' : `${Math.round(v)}%`)); say.textContent = i ? `“${words[i]}” looks mostly at “${words[m]}”: ${Math.round(r[m])}%.` : `“${words[0]}” is the first word. It can only look at itself.`; };
  show(look.from);
  return lab({ title: 'Who is “it”?', wide: true, text: 'Tap a word to see where it looks. These are real threads from inside GPT-2: the thicker the thread, the more attention.', plot: h('div', {}, l, say, h('p', { class: 'small', text: 'Many words look at the first word. GPT-2 often does that when nothing else matters much.' })) });
}
