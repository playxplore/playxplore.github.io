// Game 2: which of four words does GPT-2 break into the most pieces?
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { beads } from './beads.js';

export const most = (groups) => game({
  id: 'tokens-most', title: 'Most pieces wins',
  how: 'Four words. Which one does GPT-2 break into the most pieces? Careful: a long word isn’t always a broken one.',
  start({ body, right, wrong, finish }) {
    const rounds = shuffle(groups); let at = 0, score = 0;
    const next = () => {
      const g = shuffle(rounds[at]), top = Math.max(...g.map((w) => w.pieces.length));
      const hud = h('p', { class: 'hud', text: `Round ${at + 1} of ${rounds.length} · ${score} right` }), out = h('div', { class: 'after', role: 'status' });
      const opts = g.map((w) => h('button', { type: 'button', class: 'opt word', onclick: () => pick(w) }, h('span', { class: 'w', text: w.word })));
      const pick = (w) => {
        const ok = w.pieces.length === top; if (ok) score++; (ok ? right : wrong)();
        opts.forEach((b, i) => { b.disabled = true; const x = g[i]; b.append(beads(x.pieces.map((p) => ({ text: p })), `${x.word}: ${x.pieces.length} pieces`, true), h('b', { text: `${x.pieces.length} ${x.pieces.length === 1 ? 'piece' : 'pieces'}` })); if (x.pieces.length === top) b.classList.add('right'); else if (x === w) b.classList.add('wrong'); });
        hud.textContent = `Round ${at + 1} of ${rounds.length} · ${score} right`; at++;
        const whole = g.filter((x) => x.pieces.length === 1 && x.word.length >= 9).map((x) => `“${x.word}”`);
        const go = btn(at < rounds.length ? 'Next round' : 'See how you did', () => (at < rounds.length ? next() : done()), 'go');
        out.replaceChildren(P(`**${ok ? 'Yes.' : 'Not this time.'}** ${whole.length ? `${whole.length > 1 ? `${whole.slice(0, -1).join(', ')} and ${whole.at(-1)}` : whole[0]} ${whole.length > 1 ? 'are' : 'is'} long but common in text, so GPT-2 keeps ${whole.length > 1 ? 'them' : 'it'} whole.` : 'Words GPT-2 met less often in its text break into more pieces.'}`), go);
        go.focus({ preventScroll: true });
      };
      body.replaceChildren(hud, h('div', { class: 'words4' }, opts), out);
    };
    const done = () => finish(score === rounds.length ? 3 : score >= 3 ? 2 : 1, `You found the most broken word ${score} out of ${rounds.length} times`,
      'Length doesn’t decide it. How often a word turned up in GPT-2’s training text does: common words get a token of their own, rare ones are built from pieces.');
    next();
  },
});
