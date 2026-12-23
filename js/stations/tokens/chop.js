// Game 1: cut a word where you think GPT-2 cuts it.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { beads } from './beads.js';

const cutsOf = (pieces) => { const out = new Set(); let at = 0; pieces.slice(0, -1).forEach((p) => { at += [...p].length; out.add(at); }); return out; };

export const chop = (rounds) => game({
  id: 'tokens-chop', title: 'Chop like GPT-2',
  how: 'Tap between two letters to cut there. Cut each word into the pieces you think GPT-2 uses. Common words stay whole; rare ones break into pieces GPT-2 has seen a lot.',
  start({ body, right, wrong, finish }) {
    let at = 0, points = 0;
    const next = () => {
      const r = rounds[at], letters = [...r.pieces.join('')], mine = new Set(), real = cutsOf(r.pieces);
      const hud = h('p', { class: 'hud', text: `Word ${at + 1} of ${rounds.length} · ${points} ${points === 1 ? 'point' : 'points'}` });
      const word = h('div', { class: 'chopword', role: 'group', 'aria-label': `The word ${r.word}. Buttons between the letters cut there.` });
      const gaps = [];
      letters.forEach((c, i) => {
        if (i) {
          const g = h('button', { type: 'button', class: 'cut', 'aria-pressed': 'false', 'aria-label': `Cut between ${letters[i - 1]} and ${c}`, onclick: () => { if (mine.has(i)) mine.delete(i); else mine.add(i); g.setAttribute('aria-pressed', String(mine.has(i))); } });
          gaps.push([i, g]); word.append(g);
        }
        word.append(h('span', { class: 'letter', text: c }));
      });
      const out = h('div', { class: 'after', role: 'status' });
      const check = btn('Check my cuts', () => {
        check.remove(); gaps.forEach(([i, g]) => { g.disabled = true; g.classList.toggle('real', real.has(i)); });
        const exact = mine.size === real.size && [...mine].every((i) => real.has(i)), count = mine.size === real.size;
        const got = exact ? 2 : count ? 1 : 0; points += got; (exact ? right : wrong)();
        hud.textContent = `Word ${at + 1} of ${rounds.length} · ${points} ${points === 1 ? 'point' : 'points'}`;
        const n = r.pieces.length, say = exact ? '**Exactly how GPT-2 cuts it.**' : count ? `**Right number of pieces, different places.**` : `**GPT-2 cuts it into ${n === 1 ? 'one piece: it keeps it whole' : `${n} pieces`}.**`;
        at++;
        const go = btn(at < rounds.length ? 'Next word' : 'See how you did', () => (at < rounds.length ? next() : done()), 'go');
        out.replaceChildren(P(say), beads(r.pieces.map((p, i) => ({ text: p, id: r.ids[i] })), `GPT-2's pieces for ${r.word}`), h('p', { class: 'small', text: 'Gold marks show where GPT-2 cuts. The numbers are the pieces’ numbers in GPT-2’s list.' }), go);
        go.focus({ preventScroll: true });
      }, 'go');
      body.replaceChildren(hud, word, h('div', { class: 'btns' }, check), out);
    };
    const done = () => finish(points >= rounds.length * 1.5 ? 3 : points >= rounds.length * 0.8 ? 2 : 1, `You scored ${points} out of ${rounds.length * 2}`,
      'GPT-2 doesn’t cut by syllables or meaning. It learned its cuts from how often letters appear together in text: “photos” and “ynthesis” are just pieces it saw a lot.');
    next();
  },
});
