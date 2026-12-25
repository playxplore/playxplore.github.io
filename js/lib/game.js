// The frame around every game: what to do, your best score, and a result that says what the game just taught.
import { h, P, btn, calm } from './ui.js';
import { progress } from './progress.js';
import { play } from './sound.js';
import { guide } from './guide.js';


export function game({ id, title, how, start }) {
  const best = h('p', { class: 'game-best' }), body = h('div', { class: 'game-body' });
  const root = h('section', { class: 'game', 'data-game': id, 'aria-label': `Game: ${title}` }, h('div', { class: 'game-head' }, h('h2', { text: title }), best, P(how)), h('div', { class: 'game-stage' }, body)), talk = guide(root, body, root.querySelector('.game-head > p:last-child')); body.after(talk.cover);
  const showBest = () => { best.textContent = progress.get().beads[id] ? 'Played' : 'Not played yet'; };
  showBest(); progress.onChange(showBest);
  const api = {
    body,
    right: () => play('good'), wrong: () => play('bad'),
    finish(n, headline, lesson) {                              // n: how well it went, 1 to 3 (only the sound tells, there are no points); lesson: one or two sentences
      progress.bead(id, n); play('win', n);
      const r = h('div', { class: 'result', tabindex: -1 }, h('h3', { text: headline }), P(lesson), btn('Play again', run));
      body.replaceChildren(r); r.focus({ preventScroll: true });
      r.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
    },
  };
  const run = () => { body.replaceChildren(); start(api); };
  run();
  return root;
}
