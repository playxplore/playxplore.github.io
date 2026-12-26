// Machine learning, part 2: Cross-validation. The same model gets another score with every split, and five folds show how much is luck.
import '../words.js';
import { h, level, play, bench, facts, chart, note, block, flow, notes, table, pic, slab, label, dot, path, C, NOTRUN, btn, legend } from '../kit.js';
import { X, y } from '../hours.js';
import { split, take, ridge, mae, mean, spread, crossval } from '../ml.js';
import { judge } from './game.js';

const CODE = `from sklearn.linear_model import LinearRegression
from sklearn.model_selection import cross_val_score

scores = -cross_val_score(
    LinearRegression(), X, y, cv=5,
    scoring="neg_mean_absolute_error",
)
print(scores)
print(scores.mean(), scores.std())`;
export const few = X().slice(0, 60), fy = y.slice(0, 60);
export const once = (fit, seed) => { const [a, b] = split(60, 0.25, seed), m = fit(take(few, a), take(fy, a)); return mae(take(fy, b), take(few, b).map((r) => m.predict(r))); };
function desk() {
  const c = chart({ x: [0, 21], y: [0, 4], yt: [1, 2, 3, 4], yn: 'error in hours', xn: 'splits', label: 'The error of the same model with different splits', h: 280 }), f = facts([['This split', '…'], ['Lowest and highest', '…']]), n = note('60 watches: 45 for training, 15 for the test. Which 15 they are, is chance.'), got = [];
  const cv = crossval(ridge, few, fy, 5, mae), roll = btn('Split again', () => { if (got.length >= 20) { got.length = 0; } const e = once(ridge, got.length + 1); got.push(e); c.dots('d', got.map((v, i) => [i + 1, v]), '', 6); f.set([['This split', `${e.toFixed(2)} h`], ['Lowest and highest', `${Math.min(...got).toFixed(2)} to ${Math.max(...got).toFixed(2)}`, got.length > 3 ? 'bad' : '']]); if (got.length > 3) n.say('The model is the same every time. Only the 15 test watches are different. Which of these numbers would you tell your boss?'); }, 'go');
  const five = btn('5-fold cross-validation', () => { const m = mean(cv); c.hline('m', m, 'k2', `mean of 5 folds: ${m.toFixed(2)}`); f.set([['Mean of 5 folds', `${m.toFixed(2)} h`, 'good'], ['Spread', `± ${spread(cv).toFixed(2)}`]]); n.say('Every watch was in the test exactly once. You get a better average, and you see how much the scores jump.'); });
  return bench('The same model, 60 watches', 'Split the data again and again, and look at the error.', h('div', { class: 'row' }, roll, five), f, c.box, n);
}
export function build(root) {
  const strip = (k) => Array.from({ length: 5 }, (_, i) => slab(22 + i * 56, 0, 52, '', i === k ? C.gold : C.blue, C.ink, 20)).join(''), five = pic('Five rows. In each one, another fifth is the test', [0, 1, 2, 3, 4].map((k) => `<g transform="translate(0 ${24 + k * 28})">${strip(k)}</g>`).join(''));
  level(root, { id: 'crossval', title: 'Cross-validation', lede: 'One test gives one number. With another split, the same model gets a very different one. So how good is it really?', desk: desk(), words: ['crossval', 'fold'], film: ['Five tests instead of one', 40],
    quick: [
      ['With 5 folds, how often is each row in the test?', ['Exactly once', 'Five times', 'Never'], 0, 'Each row is tested once, and helps with the training four times.', 'Five folds', [0, 1, 2, 3, 4].map((i) => slab(22 + i * 56, 70, 52, String(i + 1), i === 2 ? C.gold : C.blue, i === 2 ? C.ink : '#fff')).join('')],
      ['Model A: 1.95 ± 0.35. Model B: 1.90 ± 0.40. Which one is better?', ['B, clearly', 'You can’t tell from this', 'A, clearly'], 1, 'The difference is much smaller than the spread. Take the simpler one, or collect more data.', 'Two overlapping bars', path('M60 66H250', C.blue, 10) + dot(155, 66, C.ink, 7) + path('M44 116H258', C.gold, 10) + dot(150, 116, C.ink, 7)],
      ['You predict next month’s sales. Which folds are right?', ['Rows mixed at random', 'Past for training, then the time after it', 'Always the first month as the test'], 1, 'In real use, you never know the future. The test has to feel the same.', 'A timeline with training first', slab(30, 70, 170, 'past', C.blue, '#fff') + slab(206, 70, 84, 'next', C.gold)],
    ], source: `Every tap really trains the model again on 45 watches. ${NOTRUN}` },
    block('Everybody is the test once', 'Cut the data into five [[ml fold|folds]]. Train five times, and leave out another fold each time. That’s 5-fold [[ml crossval|cross-validation]].', flow('How 5-fold cross-validation works', [['Cut into five folds', pic('Five parts', strip(-1).replace(/y="0"/g, 'y="80"'))], ['Each fold is the test once', five], ['Look at the mean and the spread', pic('Five dots and their mean', path('M30 92H290', C.gold, 4) + [70, 100, 118, 80, 96].map((v, i) => dot(60 + i * 50, v, C.blue, 8)).join(''))]])),
    block('In a real project', 'One call does all five trainings.', notes(CODE, [[5, '`cv=5` means five folds.'], [6, 'scikit-learn wants higher to be better, so errors come with a minus. The minus in line 4 takes it away again.'], [8, 'Five errors, one for each fold.'], [9, 'Always tell both: the mean and the spread.']])),
    block('Which folds fit?', null, table('Kinds of folds', ['Your data', 'Use', 'Otherwise'], [['Rows don’t depend on each other', '`KFold`', 'All fine'], ['One class is rare', '`StratifiedKFold`', 'A fold may contain no rare case'], ['Several rows for each customer', '`GroupKFold`', 'The model recognizes the customer'], ['Values in time', '`TimeSeriesSplit`', 'It learns from the future']])),
    play(judge()),
    block('And the test set?', 'You still need it. Compare your ideas with cross-validation as often as you like. The test set stays locked until you’ve decided, and you use it once.'));
}
