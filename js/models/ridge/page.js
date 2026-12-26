// Machine learning, part 2: Regularization. A curve that follows every point gets calm when big weights cost something.
import '../words.js';
import { h, level, play, bench, slide, facts, chart, note, block, flow, notes, table, pic, slab, label, dot, path, C, NOTRUN, legend, bars } from '../kit.js';
import { wiggle, ALPHAS, says } from '../wiggle.js';
import { calmly } from './game.js';

const CODE = `from sklearn.linear_model import RidgeCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

model = make_pipeline(
    StandardScaler(),
    RidgeCV(alphas=[0.001, 0.01, 0.1, 1, 10]),
)
model.fit(X_train, y_train)
print(model[-1].alpha_)`;
export function plot(d, hh = 300) { const c = chart({ x: [-0.02, 1.02], y: [24, 54], xt: [], yt: [30, 40, 50], xn: 'play of the gears', yn: 'hours', h: hh, label: 'Twelve points and the curve of the model' }); c.dots('t', d.xt.map((x, i) => [x, d.yt[i]]), 'k3', 3); c.dots('d', d.xs.map((x, i) => [x, d.ys[i]]), '', 7); return c; }
function desk() {
  const d = wiggle(), c = plot(d), f = facts(), n = note(), b = bars(), show = (i) => { const m = d.fit(ALPHAS[i]), big = Math.max(...m.w.map(Math.abs)); c.curve('l', m.at, 'k1', 200); f.set([['12 points it knows', `${m.train.toFixed(2)} h`], ['60 new ones', `${m.fresh.toFixed(2)} h`, m.fresh < 1.26 ? 'good' : 'bad'], ['Biggest weight', big > 100 ? Math.round(big).toLocaleString('en-US') : big.toFixed(1)]]); n.say(i < 6 ? 'Nearly no penalty: huge weights fight against each other, and the curve bends towards every accident.' : i < 27 ? 'The penalty keeps the weights small. The curve is calm, and new points fit better.' : 'Too much penalty: the weights are nearly zero, and the curve is almost flat. Now it’s underfitting.'); };
  const s = slide('Penalty (alpha)', 0, 40, 1, 0, (v) => says(ALPHAS[v]), show); show(0); return bench('A model with too much freedom', 'Blue: 12 watches from the training. Grey: 60 new ones. Raise the penalty, and watch the curve.', s, f, c.box, n);
}
export function build(root) {
  level(root, { id: 'ridge', title: 'Regularization', lede: 'With nine weights for twelve points, a model can bend towards every accident. A small penalty for big weights stops that.', desk: desk(), words: ['regular', 'alpha', 'lasso'], film: ['A price for big weights', 40],
    quick: [
      ['What does the penalty make smaller?', ['The training data', 'The weights', 'The number of rows'], 1, 'Big weights cost extra. So the model only uses them if they really help.', 'Big bars become small bars', slab(40, 40, 50, '', C.ruby, C.ink, 110) + slab(100, 60, 50, '', C.ruby, C.ink, 90) + slab(190, 116, 50, '', C.blue, C.ink, 34) + slab(250, 124, 50, '', C.blue, C.ink, 26)],
      ['Training error and validation error are both high. What do you do with alpha?', ['Make it smaller', 'Make it bigger', 'It has nothing to do with it'], 0, 'The model is too stiff. That’s underfitting: give it a little more freedom.', 'A flat line through a curve', path('M40 130C90 20 150 30 180 90S260 140 290 60', C.steel, 3, 'stroke-dasharray="2 9"') + path('M40 88H290', C.ruby, 4)],
      ['You have 200 features and believe that only about 10 matter. What do you try?', ['Lasso (L1)', 'No penalty', 'More features'], 0, 'Lasso can set weights to exactly zero. What’s left are the features that matter.', 'Many zeros, few bars', [0, 0, 70, 0, 0, 0, 96, 0, 40, 0].map((v, i) => slab(24 + i * 28, 140 - v, 20, '', v ? C.blue : C.steel, C.ink, v || 3)).join('')],
    ], source: `The curve is a real ridge regression with nine powers of one feature, trained again at every step of the slider. ${NOTRUN}` },
    block('The loss gets a second part', 'So far, only the error counted. With [[ml regular|regularization]], the model also pays for its weights: loss = error + [[ml alpha|alpha]] × size of the weights.', flow('Three strengths of the penalty', [['No penalty: it follows accidents', pic('A wild curve', path('M30 120C50 10 70 170 100 70S140 20 170 110S220 160 240 50S280 30 292 120', C.ruby, 4) + [[40, 90], [84, 104], [120, 60], [160, 84], [206, 118], [246, 62], [284, 86]].map(([x, y]) => dot(x, y)).join(''))], ['Just right: it follows the idea', pic('A calm curve', path('M30 96C90 66 130 56 180 92S250 90 292 74', C.green, 4) + [[40, 90], [84, 104], [120, 60], [160, 84], [206, 118], [246, 62], [284, 86]].map(([x, y]) => dot(x, y)).join(''))], ['Too much: it hardly moves', pic('A flat line', path('M30 88H292', C.gold, 4) + [[40, 90], [84, 104], [120, 60], [160, 84], [206, 118], [246, 62], [284, 86]].map(([x, y]) => dot(x, y)).join(''))]])),
    block('Ridge or lasso?', null, table('Kinds of regularization', ['Name', 'The penalty', 'What it does', 'Good when'], [['Ridge (L2)', 'Squares of the weights', 'All weights get smaller', 'Many features help a little'], ['Lasso (L1)', 'Sizes of the weights', 'Some weights become exactly 0', 'Only a few features matter'], ['Elastic net', 'Both, mixed', 'A bit of each', 'Features are strongly related']])),
    block('In a real project', 'You don’t guess alpha. Cross-validation finds it.', notes(CODE, [[6, 'Scale first. Otherwise the penalty isn’t fair to features with small numbers.'], [7, '`RidgeCV` tries each alpha with cross-validation.'], [9, 'The best alpha is used to train on all training rows.'], [10, 'This one won.']])),
    play(calmly()),
    block('The same idea in other models', 'Trees are kept small with `max_depth`. Neural networks use weight decay, dropout and early stopping. It’s always the same thought: don’t let the model learn accidents.'));
}
