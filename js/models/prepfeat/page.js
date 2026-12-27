// Machine learning, part 2: Prepare the features. The five nearest neighbours of a watch, with and without scaling.
import '../words.js';
import { h, level, play, cols, panel, bench, checks, facts, note, block, flow, notes, table, grid, pic, slab, label, arrow, dot, path, C, NOTRUN, T } from '../kit.js';
import { all, X, MAIN, tr, te, ya, yb, test } from '../hours.js';
import { neighbours, scaler, take } from '../ml.js';
import { LINES } from '../watches.js';
import { prepare } from './game.js';

const NAMES = ['Spring', 'Oil', 'Play', 'Friction'], CODE = `from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

prepare = ColumnTransformer([
    ("numbers", StandardScaler(), ["spring", "oil", "play", "friction"]),
    ("names", OneHotEncoder(handle_unknown="ignore"), ["kind"]),
])
X_train_ready = prepare.fit_transform(X_train)
X_test_ready = prepare.transform(X_test)`;
function desk() {
  const raw = X(), s = scaler(take(raw, tr)), me = te[4], n = note(), f = facts(), box = h('div');
  const show = (on) => { const t = raw.map((r) => r.map((v, j) => (on.has(j) ? (v - s.m[j]) / s.s[j] : v))), m = neighbours(take(t, tr), ya, 5), near = m.near(t[me]).map(([, i]) => all[tr[i]]), e = test(t, (a, b) => neighbours(a, b, 5)); f.set([['Error on 60 new watches', `${e.toFixed(2)} h`, e < 1.8 ? 'good' : e > 2 ? 'bad' : '']]);
    box.replaceChildren(grid(['', ...NAMES, 'Hours'], [['This one', ...MAIN.map((k) => all[me][k]), '?'], ...near.map((w, i) => [`Neighbour ${i + 1}`, ...MAIN.map((k) => w[k]), w.hours])], (r, c) => (!r ? 'sel' : c > 0 && c < 5 && Math.abs(all[me][MAIN[c - 1]] - near[r - 1][MAIN[c - 1]]) > 0.9 * s.s[c - 1] ? 'hot' : null))); n.say(on.size === 4 ? 'Now every column counts the same. The neighbours are similar in everything.' : !on.size ? 'Red: this value is far from the one we look for. The spring has the biggest numbers, so it decides nearly alone.' : 'Columns that aren’t scaled still have their old big or small numbers.'); };
  const pick = checks('Scale these columns', NAMES, [], (on) => show(on)); show(new Set()); return bench('The 5 most similar watches', 'The model averages the hours of the five most similar watches. Which ones does it find? Switch the scaling on.', pick, f, box, n);
}
export function build(root) {
  const row = (kind, i) => [LINES[i], ...[0, 1, 2].map((k) => (k === i ? '1' : '0'))];
  level(root, { id: 'prepfeat', title: 'Prepare the features', lede: 'A spring is 402 millimetres long, and a watch gets 2 drops of oil. For many models, 402 is simply more important than 2. That’s wrong, and easy to repair.', desk: desk(), words: ['scaling', 'std', 'onehot'], film: ['The same scale', 34],
    quick: [
      ['Income is in thousands, age in years. Which model needs scaling?', ['A decision tree', 'k-nearest neighbours', 'None of them'], 1, 'It measures distances, so the bigger numbers would win. A tree only asks if one value is above a limit.', 'A long and a short bar', slab(40, 50, 230, 'income 42,000', C.blue, '#fff') + slab(40, 104, 60, 'age 35', C.gold)],
      ['You number the kinds: Classic 0, Diver 1, Slim 2. What does a linear model believe?', ['Slim is twice as much as Diver', 'They’re three different things', 'Nothing, it ignores them'], 0, 'It sees numbers with an order. One column for each kind tells it the truth.', 'Three names with numbers', slab(24, 70, 84, 'Classic 0') + slab(118, 70, 84, 'Diver 1') + slab(212, 70, 84, 'Slim 2')],
      ['From which data do you take the mean for the scaling?', ['From all rows', 'From the test rows', 'From the training rows only'], 2, 'The test rows stand for the future. The model mustn’t know anything about them.', 'Training and test part', slab(30, 66, 180, 'training', C.blue, '#fff', 48) + slab(218, 66, 74, 'test', C.gold, C.ink, 48)],
    ], source: `The model is real: k-nearest neighbours with five neighbours, on 180 watches. ${NOTRUN}` },
    block('Two repairs', 'Numbers need the same scale: that’s [[ml scaling|scaling]]. Names need columns: that’s [[ml onehot|one-hot encoding]].', cols(
      panel('Scaling', T('Subtract the mean, then divide by the [[ml std|standard deviation]]. For the springs, that’s 402 and 40.'), grid(['Spring', 'Calculation', 'Scaled'], [[442, '(442 − 402) / 40', '1.0'], [402, '(402 − 402) / 40', '0.0'], [342, '(342 − 402) / 40', '−1.5']])),
      panel('One-hot encoding', T('One column for each kind. Exactly one of them is 1.'), grid(['Kind', ...LINES], [0, 1, 2].map((i) => row('', i)), (r, c) => (c === r + 1 ? 'ok' : null))))),
    block('In a real project', '`ColumnTransformer` says which column gets which preparation.', notes(CODE, [[5, 'These four columns are scaled.'], [6, 'The kind becomes one column for each value. A kind that nobody has seen before gets only zeros.'], [8, '`fit_transform` learns the means from the training data, and uses them.'], [9, '`transform` only uses them. The test data doesn’t change anything.']])),
    block('Who needs what?', null, table('Which models need scaling', ['Model', 'Scale the numbers?', 'Why'], [['k-nearest neighbours, k-means', 'Yes', 'They measure distances'], ['Linear models with a penalty', 'Yes', 'The penalty compares the weights'], ['Neural networks', 'Yes', 'They train faster and more calmly'], ['Trees, random forest, boosting', 'No', 'They compare one value with a limit']])),
    play(prepare()),
    block('What’s still missing', 'Empty cells and strange values come before all of this. They’re a topic of their own, and scikit-learn has a tool for them too: `SimpleImputer` fills empty cells, for example with the median.'));
}
