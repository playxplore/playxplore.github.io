// Picture questions: { q, pic (our own drawing, as an SVG string), o: [answers], a: index of the right one, why }
import { h, rich, ticks } from './ui.js';
import { progress } from './progress.js';
import { play } from './sound.js';

export function questions(station, items) {
  return h('div', { class: 'qcards' }, items.map((item, n) => {
    const why = h('p', { class: 'why', role: 'status' }), fig = h('div', { class: 'pic' });
    fig.innerHTML = item.pic;
    const opts = item.o.map((text, i) => h('button', { type: 'button', class: 'opt', text, onclick: () => {
      const right = i === item.a;
      opts.forEach((b, j) => { b.disabled = true; if (j === item.a) b.classList.add('right'); });
      if (!right) opts[i].classList.add('wrong');
      why.replaceChildren(h('b', { text: right ? 'Yes. ' : 'Not quite. ' }), ...rich(item.why)); ticks(why);
      play(right ? 'good' : 'bad'); progress.answer(`${station}-${n}`, right);
    } }));
    opts.forEach((b) => ticks(b)); return h('article', { class: 'qcard' }, fig, h('div', { class: 'in' }, ticks(h('h3', { text: item.q })), h('div', { class: 'opts' }, opts), why));
  }));
}
