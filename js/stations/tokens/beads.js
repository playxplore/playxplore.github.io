// A row of token beads, each with its number underneath. A leading space shows as a small dot.
// inline: spans instead of a list, for use inside a button.
import { h } from '../../lib/ui.js';

const space = (label) => h('i', { class: 'sp', role: 'img', 'aria-label': label });
// A token that is only part of a letter (in many scripts and emoji) can't be shown on its own: it gets a small mark.
export const bead = ({ text, id }, i = 0, tag = 'li') => h(tag, { class: `tok c${i % 3}${text.includes('\uFFFD') ? ' part' : ''}` },
  h('span', { class: 'face' }, text.startsWith(' ') ? space('space,') : null, text.includes('\uFFFD') ? h('span', { 'aria-label': 'part of a letter', text: '◌' }) : text.trimStart() || space('space')),
  id == null ? null : h('small', { text: String(id) }));
export const beads = (tokens, label, inline = false) => h(inline ? 'span' : 'ol', { class: 'toks', 'aria-label': label }, tokens.map((t, i) => bead(t, i, inline ? 'span' : 'li')));
