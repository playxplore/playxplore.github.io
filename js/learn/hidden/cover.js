// The game of level 11: guess a covered measurement, guess a covered word, then find the right way of learning for six problems.
import { h, shuffle, percent } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { flower } from '../flower.js';
import { frame, dial } from '../kit.js';
import { boxes, guess } from './page.js';

const WAYS = ['Supervised', 'Unsupervised', 'Reinforcement', 'Self-supervised'];
export const CASES = [
  ['Ten thousand flats, each with its size and its price. How much will a new flat cost?', 0, 'The prices are the right answers.'],
  ['Photos of skin spots. A doctor has written “harmless” or “dangerous” next to each one.', 0, 'The doctor’s notes are the labels.'],
  ['A music service looks for groups of listeners with a similar taste. Nobody has named the groups.', 1, 'There are no answers, only listeners who are alike.'],
  ['A robot should learn to walk. It gets a point for every step, and loses some when it falls.', 2, 'It tries, and it gets points.'],
  ['A program reads millions of books. It covers the next word, guesses it, and looks.', 3, 'The covered word is the answer, and it was in the book already.'],
  ['Thousands of hours of speech, without any text. A program cuts out short pieces and guesses what was there.', 3, 'The cut-out piece is the answer. Nobody had to write anything down.'],
];
export const cover = (flowers, gpt) => game({
  id: 'hidden-cover', title: 'What’s under the cover?', how: 'Guess a covered petal, then a covered word. At the end, decide for six problems how a machine should learn.',
  start(api) {
    const f = frame(api, 3), list = shuffle(flowers).slice(0, 3), texts = shuffle(gpt.guess).slice(0, 2), cases = shuffle(CASES); let me = 0, it = 0, hits = 0;
    const one = (n) => {
      const x = list[n], g = guess(flowers, x, 2); if (!n) f.part(1, ''); f.say(`Flower ${n + 1} of 3. The petal length is covered. How long is it? The drawing follows your guess.`); let v = 3.5; const draw = h('div', { class: 'gh-plot gh-grow' }), show = () => { draw.innerHTML = `<svg viewBox="-215 -185 430 340" role="img" aria-label="An iris with the petal length you chose">${flower([x[0], x[1], v, x[3], 3], 21, { fine: true })}</svg>`; }; show();
      const box = h('div', {}, boxes(x, 2)), d = dial('Petal length', 1, 7, 0.1, v, (y) => `${y.toFixed(1)} cm`, (y) => { v = y; show(); }); f.show(h('div', { class: 'gh-side-by' }, draw, h('div', {}, box, h('div', { class: 'gh-dials' }, d))));
      f.next('That’s my guess', () => { const a = Math.abs(v - x[2]), b = Math.abs(g - x[2]); me += a / 3; it += b / 3; (a <= 0.6 ? f.right : f.wrong)(); d.input.disabled = true; box.replaceChildren(boxes(x, 2, true)); draw.innerHTML = `<svg viewBox="-215 -185 430 340" role="img" aria-label="The real iris">${flower(x, 21, { fine: true })}</svg>`; f.say(`It’s ${x[2].toFixed(1)} cm. You were off by ${a.toFixed(1)}, and the machine, which said ${g.toFixed(1)}, by ${b.toFixed(1)}.`); f.next(n < 2 ? 'Next flower' : 'Now a word', () => { if (n < 2) return one(n + 1); f.add(me <= 0.7 ? 1 : me <= 1.2 ? 0.5 : 0); return two(0); }); });
    };
    const two = (n) => {
      const t = texts[n], best = t.top[0][0], got = Object.fromEntries(t.options); if (!n) f.part(2, ''); f.say(`Text ${n + 1} of 2. ${gpt.model} read millions of texts with the next word covered. Which word does it find most likely here?`); f.show(h('p', { class: 'gh-text-line' }, `${t.text} `, h('span', { class: 'gh-hole', text: '?' })));
      f.ask(shuffle(t.options).map(([w]) => [w, w === best]), (ok) => { f.add(ok ? -0.5 : 0); f.say(`${ok ? 'Yes' : 'No'}, “${best}”: ${percent(got[best] ?? t.top[0][1])}. ${t.why}`); f.next(n ? 'Six problems' : 'Next text', () => (n ? three(0) : two(1))); });
    };
    const three = (n) => {
      const [text, way, why] = cases[n]; if (!n) f.part(3, ''); f.say(`Problem ${n + 1} of 6. Which way of learning fits?`); f.tell(hits, 'right so far'); f.show(h('p', { class: 'gh-text-line', text }));
      f.ask(WAYS.map((w, i) => [w, i === way]), (ok) => { if (ok) { hits++; f.add(-1); } f.tell(hits, 'right so far'); f.say(`${ok ? 'Yes' : `It’s ${WAYS[way].toLowerCase()}`}. ${why}`); f.next(n < 5 ? 'Next problem' : 'See the result', () => { if (n < 5) return three(n + 1); f.add(hits >= 5 ? 1 : hits >= 3 ? 0.5 : 0); return f.end(3, `${hits} of 6 problems right`, 'Now you know all four ways', 'With answers it’s supervised learning, without answers unsupervised, with rewards reinforcement learning, and with a part covered self-supervised. The first question is always: what do we have to learn from?'); }); });
    };
    one(0);
  },
});
