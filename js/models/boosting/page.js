// Machine learning, part 2: Gradient boosting. Small trees repair a curve step by step, and the error on new data turns around at some point.
import '../words.js';
import { h, level, play, bench, picks, facts, chart, note, block, flow, notes, table, pic, slab, label, dot, path, C, NOTRUN, btn, legend, slide } from '../kit.js';
import { X, tr, te, ya, yb } from '../hours.js';
import { dice } from '../watches.js';
import { boost, take, mae, mean } from '../ml.js';
import { repair } from './game.js';

const CODE = `from sklearn.ensemble import HistGradientBoostingRegressor

model = HistGradientBoostingRegressor(
    learning_rate=0.1,
    max_iter=1000,
    early_stopping=True,
)
model.fit(X_train, y_train)
print(model.n_iter_)`;
// 40 watches with only one feature: the drops of oil. Too little is bad, and too much is bad
export function oils(seed = 4) { const u = dice(seed), xs = Array.from({ length: 40 }, (_, i) => 1 + i * 2 / 39), ys = xs.map((x) => 44 - 13 * (x - 2) ** 2 + u.normal(0, 1.2)); return { xs, ys }; }
function desk() {
  const { xs, ys } = oils(), B = boost(xs.map((x) => [x]), ys, { trees: 60, depth: 1, rate: 0.5, leaf: 2 }), a = chart({ x: [0.95, 3.05], y: [28, 48], xt: [1, 2, 3], yt: [30, 40], xn: 'drops of oil', yn: 'hours and guess', h: 250, label: 'The points and the guess of the model' }), b = chart({ x: [0.95, 3.05], y: [-14, 10], xt: [1, 2, 3], yt: [-10, 0, 10], xn: 'drops of oil', yn: 'what’s still wrong', h: 210, label: 'The residuals' }), f = facts(), n = note(); let k = 0; a.dots('d', xs.map((x, i) => [x, ys[i]]));
  const show = () => { a.curve('l', (x) => B.upTo([x], k), 'k1', 260); const r = xs.map((x, i) => ys[i] - B.upTo([x], k)); b.hline('0', 0, 'k3 thin'); b.dots('r', xs.map((x, i) => [x, r[i]]), 'k2', 4); f.set([['Trees', String(k)], ['Off on average', `${mean(r.map(Math.abs)).toFixed(2)} h`, k ? 'good' : '']]); n.say(!k ? 'The start is the average: a flat line. Below, you see what’s still missing.' : k < 4 ? 'The new tree has looked only at the errors below, and repaired a part of them.' : k < 25 ? 'Step by step, the pattern disappears from the errors.' : 'Now only chance is left below. More trees would learn the chance, too.'); };
  const add = (m) => { k = Math.min(60, k + m); show(); }; show(); return bench('Each tree has only one split', 'Add trees one by one. Each new one learns what’s still wrong below.', h('div', { class: 'row' }, btn('Add a tree', () => add(1), 'go'), btn('Add 10', () => add(10)), btn('Start again', () => { k = 0; show(); })), f, a.box, b.box, n);
}
function speeds() {
  const c = chart({ x: [0, 300], y: [0, 3], xt: [0, 100, 200, 300], yt: [1, 2, 3], xn: 'trees', yn: 'error in hours', h: 330, label: 'Error on training and new data for different learning rates' }), f = facts(), RATES = [0.02, 0.1, 0.3, 1], xt = take(X(), te), xr = take(X(), tr), made = {}, show = (i) => { const [a, b] = made[i] ||= (() => { const m = boost(xr, ya, { trees: 300, rate: RATES[i], depth: 2 }), run = (x, y) => { const s = x.map(() => m.base), o = [mae(y, s)]; m.trees.forEach((t) => { x.forEach((r, j) => { s[j] += RATES[i] * t.predict(r); }); o.push(mae(y, s)); }); return o; }; return [run(xr, ya), run(xt, yb)]; })(), low = Math.min(...b), at = b.indexOf(low); c.line('a', a.map((v, k) => [k, v]), 'k3'); c.line('b', b.map((v, k) => [k, v]), ''); c.dots('p', [[at, low]], 'ring', 7); f.set([['Lowest error on new data', `${low.toFixed(2)} h`, 'good'], ['Reached with', `${at} trees`]]); };
  const p = picks('Learning rate', RATES.map(String), show, 1); show(1); return h('div', { class: 'wm-panel' }, p, f, c.box, legend(['l', 'new watches'], ['l k3', 'training']));
}
export function build(root) {
  level(root, { id: 'boosting', title: 'Gradient boosting', lede: 'In a random forest, the trees don’t know each other. Here, they work one after the other, and each one repairs what’s still wrong.', desk: desk(), words: ['boosting', 'residual', 'early'], film: ['Repairing, step by step', 33],
    quick: [
      ['What does tree number 5 learn?', ['The same as tree number 1', 'What the first four trees still got wrong', 'A new random sample'], 1, 'Its target isn’t the answer itself, but the residual, the part that’s still missing.', 'Bars of errors that get smaller', [90, 60, 40, 26, 16].map((v, i) => slab(40 + i * 50, 150 - v, 38, '', C.gold, C.ink, v)).join('')],
      ['You make the learning rate ten times smaller. What do you also need?', ['More trees', 'Fewer trees', 'Fewer rows'], 0, 'Each step is smaller, so you need more of them. The result is often a little better.', 'Many small steps', path('M30 40' + Array.from({ length: 12 }, () => 'h20v8').join(''), C.blue, 4)],
      ['Training error falls and falls. The validation error rises. What now?', ['Train longer', 'Stop at the lowest validation error', 'Use the training error'], 1, 'That’s early stopping. After this point, the model learns chance.', 'Two curves, one of them turns up', path('M40 30V150H290', C.steel, 2) + path('M44 40C80 130 160 140 290 144', C.steel, 4) + path('M44 46C80 110 130 116 160 112S250 90 290 70', C.blue, 4) + dot(140, 113, C.gold, 8)],
    ], source: `All trees are real, and trained in your browser. ${NOTRUN}` },
    block('Guess, look, repair', 'The part that’s still wrong has a name: the [[ml residual|residual]]. [[ml boosting|Gradient boosting]] trains each new tree on it.', flow('One round of boosting', [['The guess so far', pic('Dots and a flat line', [[50, 130], [90, 90], [130, 62], [170, 56], [210, 66], [250, 104], [284, 138]].map(([x, y]) => dot(x, y)).join('') + path('M34 92H296', C.ruby, 4))], ['The residuals', pic('Lines from the dots to the guess', path('M34 92H296', C.ruby, 3) + [[50, 130], [90, 90], [130, 62], [170, 56], [210, 66], [250, 104], [284, 138]].map(([x, y]) => path(`M${x} ${y}V92`, C.gold, 5) + dot(x, y)).join(''))], ['Add a small tree for them', pic('A line with steps', [[50, 130], [90, 90], [130, 62], [170, 56], [210, 66], [250, 104], [284, 138]].map(([x, y]) => dot(x, y)).join('') + path('M34 112H72V84H112V66H232V96H268V120H296', C.ruby, 4))]])),
    block('How big are the steps?', 'The learning rate says how much of each new tree is added. Compare what happens on new data.', speeds()),
    block('In a real project', null, notes(CODE, [[1, 'scikit-learn’s fast version. XGBoost, LightGBM and CatBoost are well-known alternatives.'], [4, 'Only a tenth of each tree is added.'], [5, 'At most 1,000 trees.'], [6, '[[ml early|Early stopping]]: it keeps some rows aside and stops when they don’t get better.'], [9, 'So many trees were really needed.']])),
    play(repair()),
    block('Forest or boosting?', null, table('Random forest and gradient boosting', ['', 'Random forest', 'Gradient boosting'], [['The trees', 'Deep, independent', 'Small, one after the other'], ['Too many trees', 'No problem', 'Overfitting'], ['Settings', 'Nearly works by itself', 'Needs more care'], ['Accuracy on tables', 'Good', 'Often a bit better']])));
}
