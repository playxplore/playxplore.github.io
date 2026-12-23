// The opening: the same words, seen by four different heads. What each one looks for is left for the detective game.
import { h } from '../../lib/ui.js';
import { loom } from '../../lib/loom.js';
import { lab } from '../../transformer/parts.js';

export function opening(d, words) {
  let head = 0, at = words.length - 2; const say = h('p', { class: 'say', role: 'status' }), l = loom(words, { onpick: (i) => { at = i; show(); }, label: (w) => `Where does ${w} look?`, color: 'var(--sun)' });
  const keys = d.show.map((_, i) => h('button', { type: 'button', text: `Head ${'ABCD'[i]}`, onclick: () => { head = i; show(); } }));
  const show = () => {
    keys.forEach((b, i) => b.setAttribute('aria-pressed', String(i === head)));
    const r = d.show[head].grid[at], m = r.indexOf(Math.max(...r)); l.show(at, r, (v, j) => (j > at ? '' : `${Math.round(v)}%`));
    say.textContent = `In head ${'ABCD'[head]}, “${words[at]}” looks mostly at ${m === at ? 'itself' : `“${words[m]}” (word ${m + 1})`}: ${Math.round(r[m])}%.`;
  };
  show();
  return lab({ title: 'Same words, different eyes', wide: true, text: 'Here are four of GPT-2’s heads. Switch between them and tap a word. Each one looks somewhere else.', tools: h('div', { class: 'samples', role: 'group', 'aria-label': 'Heads' }, keys), plot: h('div', {}, l, say) });
}
