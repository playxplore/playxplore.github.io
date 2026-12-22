// Game 2: put five words in order, and see where GPT-2 ranks it among all 120 orders.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

const times = (t) => (t < 1.05 ? '' : t < 10 ? `${t.toFixed(1)} times` : t < 1e6 ? `${Math.round(t).toLocaleString('en-US')} times` : t < 1e9 ? `${Math.round(t / 1e6)} million times` : t < 1e12 ? `${Math.round(t / 1e9)} billion times` : t < 1.5e12 ? 'about a trillion times' : `${Math.round(t / 1e12).toLocaleString('en-US')} trillion times`);
const OURS = '01234';      // the sentence as we wrote it; GPT-2 may like another good order better
export const order = (rounds) => game({
  id: 'position-order', title: 'Put the beads back',
  how: 'The thread broke. Tap the words in the order that makes the best sentence. GPT-2 has rated all 120 possible orders.',
  start({ body, finish, right, wrong }) {
    let at = 0, points = 0;
    const play = () => {
      const r = rounds[at], pile = shuffle([0, 1, 2, 3, 4]); let line = [];
      const slots = h('div', { class: 'swaps thread' }), rest = h('div', { class: 'swaps' }), ask = btn('Ask GPT-2', () => reveal(), 'go'), out = h('div', { class: 'after', role: 'status' });
      const draw = () => {
        slots.replaceChildren(...Array.from({ length: 5 }, (_, i) => (line[i] == null ? h('span', { class: 'chip hole', text: i + 1 }) : h('button', { type: 'button', class: 'chip', 'aria-label': `Take back ${r.words[line[i]]}`, onclick: () => { line.splice(i, 1); draw(); } }, r.words[line[i]]))));
        rest.replaceChildren(...pile.filter((w) => !line.includes(w)).map((w) => h('button', { type: 'button', class: 'chip light', onclick: () => { line.push(w); draw(); (rest.firstChild || ask).focus({ preventScroll: true }); } }, r.words[w])));
        ask.disabled = line.length < 5;
      };
      const reveal = () => {
        const key = line.join(''), rank = r.best.indexOf(key) + 1, say = (k) => [...k].map((c) => r.words[c]).join(' '), ours = r.best.indexOf(OURS);
        points += rank === 1 ? 2 : rank <= 6 ? 1 : 0; (rank <= 6 ? right : wrong)(); at++;
        slots.querySelectorAll('button').forEach((b) => { b.disabled = true; }); ask.remove();
        const go = btn(at < rounds.length ? 'Next sentence' : 'See how you did', () => (at < rounds.length ? play() : done()), 'go');
        out.replaceChildren(P(rank === 1 ? '**That’s GPT-2’s favourite too**, out of 120 orders.' : `**Number ${rank} of 120.** GPT-2’s favourite is “${say(r.best[0])}”. It finds that ${times(r.times[rank - 1])} likelier than yours.`),
          ours > 0 ? P(`We had “${say(OURS)}” in mind, GPT-2’s number ${ours + 1}. The same words can make more than one good sentence.`) : '',
          P(`Its least favourite: “${say(r.best[119])}”. That’s ${times(r.times[119])} less likely than the best one.`), go); go.focus({ preventScroll: true });
      };
      body.replaceChildren(h('p', { class: 'hud', text: `Sentence ${at + 1} of ${rounds.length}` }), slots, rest, h('div', { class: 'row' }, ask), out); draw();
    };
    const done = () => finish(points >= 7 ? 3 : points >= 4 ? 2 : 1, `${points} out of ${rounds.length * 2} points`, 'The words were the same every time. Only their [[position]] changed, and that made some sentences **billions** of times less likely.');
    play();
  },
});
