// The game of Logistic regression: bend the curve by hand, find the border, and see what false confidence costs.
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { train, chart, logloss, prob, border } from '../scurve.js';
import { frame, dial } from '../kit.js';

export const sure = (pts) => game({
  id: 'logistic-sure', title: 'How sure are you?', how: 'Bend the sigmoid until its log loss is small. Then find the decision boundary, and find the flower that makes the machine pay most.',
  start(api) {
    const f = frame(api, 3), best = train(pts).at(-1), low = logloss(best, pts), field = () => chart({ pts, x0: 0.8, x1: 2.7, name: 'petal width in cm', sides: ['really a versicolor', 'really a virginica'], wide: true, label: '100 flowers and the curve of the machine' });
    const one = () => {
      f.part(1, `Move the curve and bend it, until the log loss is 0.18 or less. Flowers below should get a low number, flowers above a high one.`); const c = field(); let mid = 1.1, w = 1.5; const m = () => [w, -w * mid], show = () => { c.draw(m()); f.tell(logloss(m(), pts).toFixed(3), 'log loss'); };
      f.show(h('div', { class: 'gh-dials' }, dial('Where the middle is', 0.9, 2.6, 0.02, mid, (v) => `${v.toFixed(2)} cm`, (v) => { mid = v; show(); }), dial('How steep', 0.5, 40, 0.5, w, (v) => v.toFixed(1), (v) => { w = v; show(); })), c.box); show();
      f.next('Check my curve', () => { const l = logloss(m(), pts); if (l > 0.1805) return f.lose(Math.abs(mid - border(best)) > 0.12 ? 'The middle is in the wrong place. Put it where the two kinds meet.' : w > best[0] * 1.6 ? 'Too steep. It’s completely sure even where the two kinds mix, and it pays a lot for every mistake there.' : 'Too flat. It says “maybe” even for flowers that are easy.'); f.win(`${l.toFixed(3)}. The machine’s own curve has ${low.toFixed(3)}.`); f.next('Find the border', two); });
    };
    const two = () => {
      f.part(2, 'This curve belongs to the machine. Move the ball to the place where it can’t decide: the decision boundary.'); const c = field(); let x = 1.2; c.draw(best); const show = () => f.tell(`${Math.round(c.mark(best, x) * 100)}%`, 'virginica');
      f.show(h('div', { class: 'gh-dials' }, dial('Petal width', 0.9, 2.6, 0.01, x, (v) => `${v.toFixed(2)} cm`, (v) => { x = v; show(); })), c.box); show();
      f.next('This is the border', () => { const p = prob(best, x); if (Math.abs(p - 0.5) > 0.06) return f.lose(`Here it says ${Math.round(p * 100)}%, so it has an opinion. Look for one half.`); f.win(`Yes, at ${border(best).toFixed(2)} cm. Left of it, the machine says versicolor, and right of it virginica. The further away, the surer it is.`); f.next('What costs most?', three); });
    };
    const three = () => {
      f.part(3, 'Every flower costs something. Which of these four makes the log loss biggest?'); const c = field(), cost = ([x, k]) => -Math.log(k ? prob(best, x) : 1 - prob(best, x)), all = [...pts.keys()].sort((a, b) => cost(pts[b]) - cost(pts[a])), four = [all[0], all[24], all[55], all[90]].sort(() => Math.random() - 0.5); c.draw(best);
      c.dots.forEach((d, i) => { d.style.opacity = four.includes(i) ? 1 : 0.2; }); c.over.innerHTML = four.map((i, n) => { const d = c.dots[i], y = +d.getAttribute('cy'), up = pts[i][1]; d.setAttribute('r', 8); return `<text class="gh-name" x="${d.getAttribute('cx')}" y="${y + (up ? 27 : -15)}" text-anchor="middle">${'ABCD'[n]}</text>`; }).join(''); f.show(c.box);
      f.ask(four.map((i, n) => [`Flower ${'ABCD'[n]}: ${pts[i][0].toFixed(1)} cm, really a ${pts[i][1] ? 'virginica' : 'versicolor'}`, i === all[0]]), (ok) => { const p = pts[all[0]], q = prob(best, p[0]); play('tap'); f.say(`${ok ? 'Right' : 'No'}. For the flower with ${p[0].toFixed(1)} cm, the machine said ${Math.round((p[1] ? 1 - q : q) * 100)}% ${p[1] ? 'versicolor' : 'virginica'}, and that was wrong. It alone costs ${cost(p).toFixed(1)}, as much as many easy flowers together.`); f.next('See the result', () => f.end(3, 'You found the border at once', 'You know how sure it is', 'Logistic regression presses a line into a probability between 0 and 1. The place with 50% is the decision boundary. The log loss punishes answers that are sure and wrong.')); });
    };
    one();
  },
});
