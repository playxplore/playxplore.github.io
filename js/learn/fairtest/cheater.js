// The game of level 7: choose fair test flowers, find the machine that deserves your trust, and look behind a good number.
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { flower } from '../flower.js';
import { dice, mixed } from '../chance.js';
import { right } from '../halves.js';
import { frame, cards } from '../kit.js';

export const cheater = (flowers) => game({
  id: 'fairtest-cheat', title: 'Catch the cheater', how: 'Three machines want a job in the treetop lab, and all of them say they’re good. Find out who really is.',
  start(api) {
    const f = frame(api, 3), row = (list) => `<svg viewBox="0 0 300 96" aria-hidden="true">${list.map((x, i) => `<g transform="translate(${20 + (i % 10) * 29} ${20 + Math.floor(i / 10) * 29})">${flower(x, 2)}</g>`).join('')}</svg>`;
    const one = () => {
      f.part(1, 'We need 50 flowers for the test. Our list is sorted by kind, and the machine learns from the flowers you don’t take. Which 50 do you take?'); const o = mixed(flowers, dice(1 + Math.floor(Math.random() * 1e6))), got = [right(flowers.slice(0, 100), flowers.slice(100), [2, 3], 5), right(o.slice(50), o.slice(0, 50), [2, 3], 5), right(flowers, o.slice(0, 50), [2, 3], 1)];
      f.show(cards([['The last 50 in the list', row(flowers.slice(100, 130))], ['50 from anywhere, mixed', row(o.slice(0, 30))], ['50 that it also learns from', row(o.slice(10, 40))]], (i, tell) => {
        got.forEach((g, j) => tell(j, `${g} of 50 right`, j === 1)); const text = `The last 50 are all virginica. If they’re taken away, the machine never sees one, and gets ${got[0]} right. And if it knows the test flowers already, ${got[2]} of 50 means nothing.`; if (i === 1) f.win(`Yes, a fair test. ${text}`); else { f.wrong(); f.say(`Not fair. ${text}`); } f.next('Meet the three machines', two);
      }));
    };
    const two = () => {
      // a mixture in which the machine that learned by heart also makes the bigger claim
      let o, claim, real, honest, s = 1 + Math.floor(Math.random() * 1000); do { o = mixed(flowers, dice(s++)); claim = right(o.slice(0, 75), o.slice(0, 75), [0, 1], 1); real = right(o.slice(0, 75), o.slice(75), [0, 1], 1); honest = right(o.slice(0, 75), o.slice(75), [2, 3], 5); } while (claim <= honest || honest < 70); const vir = o.slice(75).filter((x) => x[4] === 2).length;
      f.part(2, 'All three sound good. You may ask two of them how they were tested. Then decide which one you trust.'); let asks = 2, over = false;
      const list = [['Machine A', `“I got ${claim} of 75 flowers right!”`, `“On the 75 flowers I learned from. Why?”`, `On new flowers: ${real} of 75`], ['Machine B', `“I got ${honest} of 75 flowers right.”`, '“On 75 flowers that I had never seen.”', `On new flowers: ${honest} of 75`], ['Machine C', '“I found every single virginica!”', '“On new flowers. I just call every flower virginica.”', `On new flowers: ${vir} of 75`]];
      const all = list.map(([name, says, how, end], i) => { const out = h('p', { class: 'asked', role: 'status' }), ask = btn('How were you tested?', () => { if (!asks || over) return; asks--; out.textContent = how; ask.disabled = true; if (!asks) all.forEach((x) => { x.ask.disabled = true; }); }), trust = btn('I trust this one', () => { over = true; all.forEach((x, j) => { x.ask.disabled = x.trust.disabled = true; x.out.textContent = list[j][3]; x.el.classList.toggle('best', j === 1); x.el.classList.toggle('mine', j === i); }); const text = `A learned by heart: ${claim} on old flowers, but only ${real} on new ones. C finds every virginica because it always says virginica.`; if (i === 1) f.win(`Right, B. ${text}`); else { f.wrong(); f.say(`B was the honest one. ${text}`); } f.next('One last case', three); }, 'go'); return { ask, trust, out, end, el: h('article', {}, h('h3', { text: name }), h('p', { text: says }), out, ask, trust) }; });
      f.show(h('div', { class: 'gh-claims' }, all.map((x) => x.el)));
    };
    const three = () => {
      f.part(3, 'In the next room, there are 50 setosa and 3 rare virginica. A machine gets 50 of 53 right, that’s 94%. But it always says “setosa”. How many of the rare ones does it find?'); f.show(h('div', { class: 'gh-plot gh-crowd' }, Object.assign(h('div'), { innerHTML: `<svg viewBox="0 0 700 170" role="img" aria-label="50 setosa and 3 virginica">${[...flowers.slice(0, 20), flowers[120], ...flowers.slice(20, 34), flowers[108], ...flowers.slice(34, 46), flowers[131], ...flowers.slice(46, 50)].map((x, i) => `<g transform="translate(${24 + (i % 18) * 38} ${32 + Math.floor(i / 18) * 52})">${flower(x, 3.2)}</g>`).join('')}</svg>` })));
      f.ask([['None', 1], ['Nearly all: it’s 94% good', 0], ['About half of them', 0]], (ok) => { f.say(`${ok ? 'Exactly, none' : 'None at all'}. The 94% comes only from the common kind. When something is rare, look at each kind on its own.`); f.next('See the result', () => f.end(3, 'Nobody can fool you', 'Case closed', 'Keep the test data apart from the training data, take enough of it, and look behind the accuracy. Then you know what a machine can really do.')); });
    };
    one();
  },
});
