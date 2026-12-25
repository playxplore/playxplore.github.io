// "In an interview": a question as it's really asked, first your own try, then a good answer in technical language, without the pictures and stories of the course.
// asked([{ q, a: [paragraphs], words: ['term', …] }, …]). Used by every course; the look comes from css/play.css and takes over the colours of the course.
import { h, rich, ticks } from './ui.js';
import { play } from './sound.js';

const say = (text, tag = 'p') => ticks(h(tag, {}, ...rich(text)));

export function asked(list) {
  return h('ol', { class: 'asked' }, list.map(({ q, a, words = [] }) => {
    const answer = h('div', { class: 'asked-a', hidden: true }, [a].flat().map((t) => say(t)), words.length ? h('p', { class: 'asked-words no-voice' }, h('b', { text: 'Words to use: ' }), words.map((w) => h('span', { text: w }))) : null);
    const open = h('button', { type: 'button', class: 'asked-show', 'aria-expanded': 'false', text: 'Show a good answer', onclick: () => { const on = answer.hidden; answer.hidden = !on; open.setAttribute('aria-expanded', String(on)); open.textContent = on ? 'Hide the answer' : 'Show a good answer'; play('tap'); } });
    return h('li', { class: 'asked-q' }, say(`“${q}”`, 'h3'), open, answer);
  }));
}
