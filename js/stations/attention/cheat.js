// Game 3: which board looks ahead?
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { heat } from '../../lib/towers.js';

export const cheat = (grids) => game({
  id: 'attention-cheat', title: 'Catch the cheat',
  how: 'Three boards from inside GPT-2, seen from above. Each row is a word that looks, from first to last. On one board we lifted the mask, so its words look ahead. Which one?',
  start({ body, finish, right, wrong }) {
    const pool = shuffle(grids), cheats = pool.filter((g) => g.ahead >= 20).slice(0, 4); let at = 0, hits = 0;
    const play = () => {
      const bad = cheats[at], three = shuffle([bad, ...shuffle(pool.filter((g) => g !== bad)).slice(0, 2)]), out = h('div', { class: 'after', role: 'status' });
      const opts = three.map((g, i) => { const grid = g === bad ? g.free : g.real; return h('button', { type: 'button', class: 'board', 'aria-label': `Board ${'ABC'[i]}. ${grid.some((r, y) => r.some((v, x) => x > y && v >= 1)) ? 'Colour on both sides of the diagonal' : 'Colour only below the diagonal'}`, onclick: () => {
        const ok = g === bad; if (ok) hits++; (ok ? right : wrong)(); at++; opts.forEach((b, j) => { b.disabled = true; if (three[j] === bad) b.classList.add('right'); }); if (!ok) opts[i].classList.add('wrong');
        const next = btn(at < cheats.length ? 'Next three' : 'See how you did', () => (at < cheats.length ? play() : finish(hits === 4 ? 3 : hits >= 2 ? 2 : 1, `${hits} of ${cheats.length} cheats caught`, 'With the [[mask]], the top right half stays empty: no word sees what comes after it. Then the model has to really guess.')), 'go');
        out.replaceChildren(P(`**${ok ? 'Caught.' : `It was board ${'ABC'[three.indexOf(bad)]}.`}** It has colour above the diagonal. ${bad.ahead}% of its attention went to words that come later.`), next); next.focus({ preventScroll: true });
      } }, heat(grid), h('b', { text: 'ABC'[i] })); });
      body.replaceChildren(h('p', { class: 'hud', text: `Round ${at + 1} of ${cheats.length}` }), h('div', { class: 'boards' }, opts), out);
    };
    play();
  },
});
