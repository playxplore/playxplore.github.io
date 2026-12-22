// The opening: finish the sentence yourself, then see what GPT-2 thinks of your word.
import { h, P, percent } from '../../lib/ui.js';

export const bars = (rows, mark) => {
  const most = Math.max(...rows.map((r) => r[1]));
  return h('ol', { class: 'bars' }, rows.map(([w, v]) => h('li', { class: w === mark ? 'mine' : null }, h('span', { text: w }), h('i', { style: `--w:${v / most}` }), h('b', { text: percent(v) }))));
};

export function opening({ sentence, words, compare }) {
  const out = h('div', { class: 'verdict', role: 'status' });
  const input = h('input', { id: 'my-word', type: 'text', maxlength: 24, autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false' });
  const gap = h('span', { text: '?' });
  const check = (e) => {
    e.preventDefault();
    const w = input.value.trim().toLowerCase().replace(/[.,!?…]+$/, '');
    if (!w) { out.replaceChildren(P('Type one word first.')); input.focus(); return; }
    gap.textContent = w;
    const hit = Object.hasOwn(words, w) && words[w], top = compare.all;
    const say = /\s/.test(w) ? 'That’s more than one word. GPT-2 adds one piece at a time, so try a single word.'
      : !hit ? `“${w}” isn’t among GPT-2’s 3,000 likeliest words here. It can still be a good answer. GPT-2 just doesn’t expect it.`
      : hit[1] === 1 ? `You and GPT-2 agree. “${w}” is its number one, with a [[chance]] of ${percent(hit[0])}.`
      : `GPT-2 gives “${w}” a [[chance]] of ${percent(hit[0])}. That makes it number ${hit[1].toLocaleString('en-US')} on its list.`;
    out.replaceChildren(P(say), h('p', { class: 'small', text: 'GPT-2’s five favourites:' }), bars(top, w));
  };
  return h('div', { class: 'opening' },
    h('h1', { text: 'What comes next?' }),
    h('ul', { class: 'string', 'aria-label': `${sentence}, blank` }, sentence.replace("'", '’').split(' ').map((w) => h('li', {}, h('span', { text: w }))), h('li', { class: 'gap' }, gap)),
    P('You can probably fill that gap without thinking. A computer that can do it is called a [[language model]]. It’s the heart of every chatbot.', 'lede'),
    h('form', { class: 'ask', onsubmit: check }, h('label', { for: 'my-word', text: 'Your word' }), input, h('button', { type: 'submit', class: 'btn go', text: 'Ask GPT-2' })),
    out);
}
