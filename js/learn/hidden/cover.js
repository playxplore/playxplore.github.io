// The game of Self-supervised learning: guess a covered measurement, then a covered word.
import { h, shuffle, percent } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { flower } from '../flower.js';
import { frame, dial } from '../kit.js';
import { boxes, guess } from './page.js';

export const cover = (flowers, gpt) => game({
  id: 'hidden-cover', title: 'What’s under the cover?', how: 'Guess a covered petal, then a covered word.',
  start(api) {
    const f = frame(api, 2), list = shuffle(flowers).slice(0, 3), texts = shuffle(gpt.guess).slice(0, 2); let me = 0, it = 0;
    const one = (n) => {
      const x = list[n], g = guess(flowers, x, 2); if (!n) f.part(1, ''); f.say(`Flower ${n + 1} of 3. The petal length is covered. How long is it? The drawing follows your guess.`); let v = 3.5; const draw = h('div', { class: 'gh-plot gh-grow' }), show = () => { draw.innerHTML = `<svg viewBox="-215 -185 430 340" role="img" aria-label="An iris with the petal length you chose">${flower([x[0], x[1], v, x[3], 3], 21, { fine: true })}</svg>`; }; show();
      const box = h('div', {}, boxes(x, 2)), d = dial('Petal length', 1, 7, 0.1, v, (y) => `${y.toFixed(1)} cm`, (y) => { v = y; show(); }); f.show(h('div', { class: 'gh-side-by' }, draw, h('div', {}, box, h('div', { class: 'gh-dials' }, d))));
      f.next('That’s my guess', () => { const a = Math.abs(v - x[2]), b = Math.abs(g - x[2]); me += a / 3; it += b / 3; (a <= 0.6 ? f.right : f.wrong)(); d.input.disabled = true; box.replaceChildren(boxes(x, 2, true)); draw.innerHTML = `<svg viewBox="-215 -185 430 340" role="img" aria-label="The real iris">${flower(x, 21, { fine: true })}</svg>`; f.say(`It’s ${x[2].toFixed(1)} cm. You were off by ${a.toFixed(1)}, and the machine, which said ${g.toFixed(1)}, by ${b.toFixed(1)}.`); f.next(n < 2 ? 'Next flower' : 'Now a word', () => { if (n < 2) return one(n + 1); f.add(me <= 0.7 ? 1 : me <= 1.2 ? 0.5 : 0); return two(0); }); });
    };
    const two = (n) => {
      const t = texts[n], best = t.top[0][0], got = Object.fromEntries(t.options); if (!n) f.part(2, ''); f.say(`Text ${n + 1} of 2. ${gpt.model} read millions of texts with the next word covered. Which word does it find most likely here?`); f.show(h('p', { class: 'gh-text-line' }, `${t.text} `, h('span', { class: 'gh-hole', text: '?' })));
      f.ask(shuffle(t.options).map(([w]) => [w, w === best]), (ok) => { f.add(ok ? -0.5 : 0); f.say(`${ok ? 'Yes' : 'No'}, “${best}”: ${percent(got[best] ?? t.top[0][1])}. ${t.why}`); f.next(n ? 'See the result' : 'Next text', () => (n ? f.end(2, `You were off by ${me.toFixed(1)} cm, the machine by ${it.toFixed(1)}`, 'You guess like a machine learns', 'In self-supervised learning, a part of the data is covered, and the machine guesses it. The answer was in the data all the time, so nobody has to write labels.') : two(1))); });
    };
    one(0);
  },
});
