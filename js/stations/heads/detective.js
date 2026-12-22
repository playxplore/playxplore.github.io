// Game 1: what is this head looking for?
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { loom } from '../../lib/loom.js';

export const KINDS = {
  previous: ['The word just before', 'Every word looks at its neighbour on the left.'],
  same: ['The same word, earlier', 'When a word comes back, it looks at the first time it appeared. Otherwise it mostly looks at itself.'],
  after: ['What came next last time', 'When “and” comes back, it looks at “Mrs”, the word that followed “and” last time. That helps to continue a text that repeats. If nothing repeats, it mostly rests on the first word.'],
  first: ['The very first word', 'Nearly everything goes to the start. GPT-2’s heads often do this when they have nothing to add.'],
};
export const detective = (d, words, colors) => game({
  id: 'heads-detective', title: 'Head detective',
  how: 'Four real heads from GPT-2, one at a time. Tap different words to see where each one looks. What is this head doing?',
  start({ body, finish, right, wrong }) {
    const four = shuffle(d.show.map((s, i) => ({ ...s, color: colors[i] }))); let at = 0, hits = 0;
    const play = () => {
      const s = four[at], l = loom(words, { onpick: (i) => show(i), label: (w) => `Where does ${w} look?`, color: s.color }), out = h('div', { class: 'after', role: 'status' });
      const show = (i) => l.show(i, s.grid[i], (v, j) => (j > i || v < 1 ? '' : `${Math.round(v)}%`)); show(8);
      const opts = Object.entries(KINDS).map(([k, [name]]) => h('button', { type: 'button', class: 'opt', text: name, onclick: () => {
        const ok = k === s.kind; if (ok) hits++; (ok ? right : wrong)(); at++; opts.forEach((b, i) => { b.disabled = true; if (Object.keys(KINDS)[i] === s.kind) b.classList.add('right'); }); if (!ok) opts[Object.keys(KINDS).indexOf(k)].classList.add('wrong');
        const next = btn(at < 4 ? 'Next head' : 'See how you did', () => (at < 4 ? play() : finish(hits === 4 ? 3 : hits >= 2 ? 2 : 1, `${hits} of 4 heads solved`, 'Same words, four different ways of looking. Nobody programmed these patterns. Each [[head]] picked up its own in training.')), 'go'), [f, n] = s.head.split('.');
        out.replaceChildren(P(`**${ok ? 'Solved.' : `It’s “${KINDS[s.kind][0].toLowerCase()}”.`}** ${KINDS[s.kind][1]} This is head ${n} on [[floor]] ${f}.`), next); next.focus({ preventScroll: true });
      } }));
      body.replaceChildren(h('p', { class: 'hud', text: `Head ${at + 1} of 4` }), l, h('p', { class: 'small', text: 'Try the words that come twice: “Mr”, “and”, “Mrs”, “Potter”.' }), h('div', { class: 'opts four' }, opts), out);
    };
    play();
  },
});
