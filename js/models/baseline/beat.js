// The game of Start with a simple model: find the best single number, beat it with two features, then decide which model goes to work.
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { built } from '../watches.js';
import { mean, mae, split, take, ridge } from '../ml.js';
import { frame, slide, checks, facts, chart, bars } from '../kit.js';

const KEYS = [['spring', 'Length of the spring'], ['oil', 'Oil'], ['play', 'Play of the gears'], ['friction', 'Friction'], ['strap', 'Length of the strap'], ['day', 'Weekday']];
export const beat = () => game({
  id: 'baseline-beat', title: 'Beat the average', how: 'First find the best single guess for 40 watches. Then beat it with a line that may use only two features. At the end, choose the model that goes to work.',
  start(api) {
    const f = frame(api, 3), all = built(240, 3), y = all.map((w) => w.hours), [a, b] = split(240, 0.25, 5), ya = take(y, a), yb = take(y, b), base = mae(yb, yb.map(() => mean(ya)));
    const one = () => {
      f.part(1, 'One number for all 40 watches. Move the line until the average miss is as small as possible.'); const some = y.slice(0, 40), best = Math.min(...Array.from({ length: 200 }, (_, i) => mae(some, some.map(() => 32 + i * 0.1)))); let g = 34;
      const c = chart({ x: [0, 41], y: [28, 52], yt: [30, 35, 40, 45, 50], yn: 'hours', xn: '40 watches', label: '40 watches and your guess', h: 300 }), t = facts(), show = () => { c.put('gap', some.map((v, i) => `<path class="ln thin k3" d="M${c.X(i + 1)} ${c.Y(v)}V${c.Y(g)}"/>`).join('')); c.dots('d', some.map((v, i) => [i + 1, v])); c.hline('g', g, 'k2', `your guess: ${g.toFixed(1)}`); t.set([['Off on average', `${mae(some, some.map(() => g)).toFixed(2)} h`]]); };
      f.show(slide('Your guess', 30, 52, 0.1, g, (v) => `${v.toFixed(1)} hours`, (v) => { g = v; show(); }), t, c.box); show();
      f.next('That’s my guess', () => { const e = mae(some, some.map(() => g)); if (e > best + 0.06) return f.lose(`You’re off by ${e.toFixed(2)}. It works with ${best.toFixed(2)}. Move the line to where as many watches are above it as below it.`); f.win(`${e.toFixed(2)} hours, and no single number does much better. That’s the baseline. The average and the median are both good guesses.`); f.next('Now beat it', two); });
    };
    const two = () => {
      f.part(2, `On 60 new watches, the average misses by ${base.toFixed(2)} hours. Give a line two features, and bring it to 2.00 or less.`); const b1 = bars([['The average', base / 3, base.toFixed(2), 'gold']]), tried = [], score = (on) => { const k = [...on].map((i) => KEYS[i][0]), x = all.map((w) => k.map((q) => w[q])), m = ridge(take(x, a), ya); return mae(yb, take(x, b).map(m.predict)); };
      const pick = checks('Features, two at most', KEYS.map((k) => k[1]), [], (on, i) => { if (on.size > 2) { pick.off(i); f.say('Only two. Take one out first.'); } }); f.show(pick, b1);
      f.next('Train the line', () => { if (!pick.have.size) return f.say('Choose at least one feature.'); const e = score(pick.have), n = [...pick.have].map((i) => KEYS[i][1]).join(' + '); tried.unshift([n, e / 3, e.toFixed(2), e <= 2 ? 'good' : 'now']); b1.set([['The average', base / 3, base.toFixed(2), 'gold'], ...tried.slice(0, 5)]); if (e > 2) return f.lose(e > base - 0.05 ? 'No better than the average. These features don’t say anything about the hours.' : 'Better than the average, but not enough yet. Try another pair.'); pick.lock(true); f.win(`${e.toFixed(2)} hours. Two good features make a useful model. The strap and the weekday would only add noise.`); f.next('Which one goes to work?', three); });
    };
    const three = () => {
      f.part(3, 'The workshop wants to print the hours on a card, and a mechanic must be able to explain each number to a customer. An error of 2 hours is fine. Which model do you take?');
      f.choose([['The average', 'Off by 2.9 hours. The same number on every card.', false, 'It misses the goal of 2 hours. As a baseline it was useful, but every card would say the same.'], ['A line with four features', 'Off by 1.9 hours. Four weights, easy to read.', true, 'It reaches the goal, and a mechanic can explain it: “a longer spring gives so many hours more.” Good enough and simple beats perfect and dark.'], ['A forest of 500 trees', 'Off by 1.7 hours. Nobody can read it.', false, 'It’s a little more exact, but nobody asked for that. And the mechanic couldn’t explain a single number.']], () => f.next('See the result', () => f.end('You start simple', 'First measure a baseline, such as the average. Then train a simple model with a few good features. A bigger model has to be clearly better, because it costs more and is harder to explain.')));
    };
    one();
  },
});
