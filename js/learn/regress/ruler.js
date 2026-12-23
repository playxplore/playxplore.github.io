// The game of level 4: fit a line by hand, use it for a guess, and see what a single typing mistake does.
import { game } from '../../lib/game.js';
import { fit, miss } from '../fit.js';
import { map, handle, frame, wait } from '../kit.js';
import { drawLine } from './page.js';

const V = [0.5, 7.2, -0.2, 2.8], through = ([a, b], [c, d]) => { const s = (d - b) / (c - a); return [b - s * a, s]; };
export const ruler = (flowers) => game({
  id: 'regress-fit', title: 'Make the misses small', how: 'Drag the two ends of the line until it misses the flowers by as little as you can. Then use it to guess, and find out when you shouldn’t trust it.',
  start(api) {
    const f = frame(api, 4), pts = flowers.map((x) => [x[2], x[3]]), best = fit(pts), low = miss(best, pts); let mine = null;
    const field = () => { const m = map({ view: V, axes: ['petal length', 'petal width'], wide: true, label: 'All 150 flowers by petal length and width, with a line' }); m.put(flowers, [2, 3]); return m; };
    const one = () => {
      f.part(1, `Drag the yellow ends. The red lines are the misses. Get the average miss down to 0.17 cm or less.`); const m = field(), at = [[1, 1.4], [6.8, 1.1]]; let l;
      const show = () => { l = through(...at); drawLine(m, l, pts); f.tell(miss(l, pts).toFixed(3), 'cm off on average'); };
      const ends = at.map((p, i) => { const g = handle(m, p, `${i ? 'Right' : 'Left'} end of the line`, (q) => { const x = i ? Math.max(4.5, q[0]) : Math.min(2.5, q[0]); at[i] = [x, q[1]]; g.go(at[i], true); show(); }); return g; }); show(); f.show(m.box);
      f.next('Check my line', () => { const e = miss(l, pts); if (e > 0.1705) return f.lose(`Your average miss is ${e.toFixed(2)} cm. ${l[1] < 0.3 ? 'Long petals are also wide, so the line has to climb.' : 'Close. Move one end at a time, and watch the number.'}`); mine = e; ends.forEach((x) => x.off()); f.win(`${e.toFixed(3)} cm. The machine’s own line gets ${low.toFixed(3)}. You found nearly the same line by hand.`); f.next('Use the line', two); });
    };
    const two = () => {
      const x = 4.5, y = best[0] + best[1] * x; f.part(2, 'A new flower has a petal that’s 4.5 cm long. How wide does the machine’s line say it is?'); const m = field(); m.each((el) => el.classList.add('dim')); drawLine(m, best, []); f.show(m.box);
      f.ask([['About 0.9 cm', 0], ['About 1.5 cm', 1], ['About 2.1 cm', 0]], (ok) => { drawLine(m, best, [], `<path class="gh-old" d="M${m.X(x)} ${m.Y(V[2])}V${m.Y(y)}H${m.X(V[0])}"/>`); f.say(`${ok ? 'Yes' : 'Follow the dashed line'}: go up from 4.5 to the line, then left. It says ${y.toFixed(1)} cm. That’s how a finished model is used.`); f.next('Next', three); });
    };
    const three = () => {
      const bad = pts.map((p, i) => (i === 120 ? [p[0], 23] : p)), after = fit(bad); f.part(3, 'Somebody typed 23 instead of 2.3 for one petal. One flower of 150 is wrong. What happens to the line?'); const m = field(); drawLine(m, best, []); f.show(m.box);
      f.ask([['Nothing: one of 150 doesn’t matter', 0], ['It tilts towards the wrong flower', 1], ['The machine notices the mistake', 0]], async (ok) => {
        for (let i = 0; i <= 20; i++) { const t = i / 20, l = best.map((v, j) => v + (after[j] - v) * t); drawLine(m, l, [], dash(m, best)); await wait(25); if (!m.box.isConnected) return; }
        f.say(`${ok ? 'Right. The' : 'It tilts. The'} dashed line is the old one. For all the real flowers, the average miss grows from ${low.toFixed(2)} to ${miss(after, pts).toFixed(2)} cm. So look at your data before you let a machine learn from it.`); f.next('One last question', four);
      });
    };
    const four = () => {
      f.part(4, 'Our shortest petal is 1.0 cm. What does the line say for a petal of 0.5 cm?'); const m = field(), y = best[0] + best[1] * 0.5; drawLine(m, best, []); f.show(m.box);
      f.ask([['A width below zero', 1], ['0.2 cm, like the smallest flowers', 0], ['It refuses to answer', 0]], (ok) => { f.say(`${ok ? 'Exactly' : 'It says'}: ${y.toFixed(2).replace('-', 'minus ')} cm. That’s nonsense, but the machine doesn’t know that. Only trust it near the examples it has seen.`); f.next('See the result', () => f.end(4, `Your line: ${mine.toFixed(3)} cm off`, 'Your line works', 'Regression answers with a number. The machine makes its average miss smaller, step by step. It’s only good where it has seen examples.')); });
    };
    one();
  },
});
const dash = (m, l) => `<path class="gh-old" d="M${m.X(V[0])} ${m.Y(l[0] + l[1] * V[0])}L${m.X(V[1])} ${m.Y(l[0] + l[1] * V[1])}"/>`;
