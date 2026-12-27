// Machine learning, part 2: Tuning the settings. Nine tries in a grid or nine random ones, on a real surface of errors.
import '../words.js';
import { h, level, play, bench, picks, facts, note, block, flow, notes, table, pic, slab, label, dot, path, C, NOTRUN, btn, chart } from '../kit.js';
import { X, y } from '../hours.js';
import { dice } from '../watches.js';
import { boost, crossval, mean, mae } from '../ml.js';
import { search } from './game.js';

const CODE = `from scipy.stats import loguniform, randint
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.model_selection import RandomizedSearchCV

search = RandomizedSearchCV(
    HistGradientBoostingRegressor(),
    {"learning_rate": loguniform(0.01, 0.5),
     "max_leaf_nodes": randint(3, 32)},
    n_iter=30, cv=5, random_state=1,
    scoring="neg_mean_absolute_error",
)
search.fit(X_train, y_train)
print(search.best_params_)
print(search.score(X_test, y_test))`;
const kept = {};      // every pair of settings is really trained, once, when somebody asks for it
export const RATE = (i) => 0.02 * 1.42 ** i, tryIt = (i, d) => kept[`${i}/${d}`] ||= mean(crossval((a, b) => boost(a, b, { trees: 40, depth: d, rate: RATE(i) }), X(), y, 3, mae));      // i: 0 to 9, d: 1 to 6
export const shade = (e) => `rgb(${[[28, 63, 158], [226, 232, 244]][0].map((v, k) => Math.round(v + ([226, 232, 244][k] - v) * Math.max(0, Math.min(1, (e - 1.56) / 0.7)))).join(' ')})`;
export function map(go) { const cells = []; const el = h('div', { class: 'wm-map', role: 'group', 'aria-label': 'Settings: learning rate across, depth upwards' }, [6, 5, 4, 3, 2, 1].flatMap((d) => [h('span', { text: String(d) }), ...Array.from({ length: 10 }, (_, i) => { const b = h('button', { type: 'button', 'aria-label': `Learning rate ${RATE(i).toFixed(2)}, depth ${d}`, onclick: () => go(i, d, b) }); cells[(6 - d) * 10 + i] = b; return b; })]), h('span'), Array.from({ length: 10 }, (_, i) => h('span', { text: RATE(i).toFixed(2).replace('0.', '.') }))); el.open = (i, d) => { const e = tryIt(i, d), b = cells[(6 - d) * 10 + i]; b.style.background = shade(e); b.style.color = e < 1.85 ? '#fff' : '#14213a'; b.textContent = e.toFixed(2); return e; }; el.mark = (i, d) => { cells.forEach((b) => b.classList.remove('top')); cells[(6 - d) * 10 + i].classList.add('top'); }; el.cells = cells; return el; }
function desk() {
  const m = map((i, d) => one(i, d)), f = facts([['Tries', '0'], ['Best error', '…']]), n = note('Each field is one pair of settings. Across: the learning rate. Upwards: the depth of the trees. Tap a field to train.'); let k = 0, best = 9, at = null; const have = new Set();
  const one = (i, d) => { if (have.has(`${i}/${d}`)) return; have.add(`${i}/${d}`); k++; const e = m.open(i, d); if (e < best) { best = e; at = [i, d]; } m.mark(...at); f.set([['Tries', String(k)], ['Best error', `${best.toFixed(2)} h`, 'good']]); }, many = async (list) => { row.querySelectorAll('button').forEach((b) => { b.disabled = true; }); for (const [i, d] of list) { one(i, d); await new Promise((ok) => setTimeout(ok, 60)); } row.querySelectorAll('button').forEach((b) => { b.disabled = false; }); };
  let seed = 1; const row = h('div', { class: 'row' }, btn('Grid: 9 tries', () => many([1, 4, 8].flatMap((i) => [1, 3, 5].map((d) => [i, d]))).then(() => n.say('The grid used nine tries, but only three different learning rates.'))), btn('Random: 9 tries', () => { const u = dice(seed++); return many(Array.from({ length: 9 }, () => [Math.floor(u() * 10), 1 + Math.floor(u() * 6)])).then(() => n.say('Random tries test many different learning rates. That’s good when one setting matters more than the other.')); }));
  return bench('Two settings, 60 combinations', 'Dark blue is good. Find a good place without trying all of them.', row, f, m, n);
}
export function build(root) {
  const nine = (pts) => slab(70, 20, 180, '', '#fff', C.ink, 140) + pts.map(([x, y]) => dot(70 + x * 180, 20 + y * 140, C.blue, 8)).join(''), G = [0.17, 0.5, 0.83].flatMap((x) => [0.17, 0.5, 0.83].map((y) => [x, y])), R = [[0.08, 0.6], [0.2, 0.2], [0.3, 0.86], [0.42, 0.42], [0.52, 0.1], [0.6, 0.7], [0.73, 0.32], [0.84, 0.88], [0.93, 0.5]];
  level(root, { id: 'tuneup', title: 'Tuning the settings', lede: 'How deep should the trees be? How big are the steps? The model can’t learn that by itself. You have to try it, but in a fair way.', desk: desk(), words: ['hyper', 'grid', 'random'], film: ['Finding good settings', 34],
    quick: [
      ['Which of these is a hyperparameter?', ['The weight of a feature', 'The depth of a tree', 'The error on the test'], 1, 'You choose it before the training. The weights are learned.', 'A knob', `<circle cx="160" cy="90" r="50" fill="${C.ink}"/>` + path('M160 90L190 54', C.gold, 7)],
      ['Four settings with five values each. How many tries does a grid need?', ['20', '625', '9'], 1, '5 × 5 × 5 × 5 = 625, and each of them several times for cross-validation.', 'Nine dots in a grid', nine(G)],
      ['You tried 100 settings on the test set and kept the best one. What’s wrong?', ['Nothing', 'The score is too good to be true', 'You need 1,000 tries'], 1, 'You chose what fits this test set by chance. Tune with cross-validation, and keep the test for the end.', 'A lock on the test', slab(110, 80, 100, 'test', C.gold, C.ink, 60) + path('M130 80V60A30 30 0 0 1 190 60V80', C.ink, 7)],
    ], source: `Each field that you open really trains three models with 40 trees each. ${NOTRUN}` },
    block('Two kinds of settings', 'What the model learns itself are parameters, for example the weights. What you choose before the training are [[ml hyper|hyperparameters]].', flow('How to search', [['Grid search: every combination', pic('Nine dots in a grid', nine(G))], ['Random search: here and there', pic('Nine random dots', nine(R))], ['First roughly, then closer', pic('Some dots far apart, more of them close to a good place', nine([[0.15, 0.2], [0.2, 0.8], [0.8, 0.2], [0.85, 0.8], [0.5, 0.5], [0.58, 0.44], [0.62, 0.56], [0.54, 0.6], [0.66, 0.46]]))]])),
    block('In a real project', null, notes(CODE, [[7, 'Learning rates are searched in steps of “times”, not “plus”: 0.01, 0.1, 0.5.'], [9, '30 random tries, each with five folds: 150 trainings.'], [12, 'At the end, it trains the best settings again on all training rows.'], [14, 'The test set is used once, right at the end. The error has a minus here, because scikit-learn wants higher to be better.']])),
    play(search()),
    block('Which settings first?', null, table('Settings that matter most', ['Model', 'Try first', 'Then'], [['Ridge, lasso', '`alpha`', 'Nothing else'], ['Random forest', '`max_features`', '`min_samples_leaf`'], ['Gradient boosting', '`learning_rate` with early stopping', '`max_leaf_nodes`'], ['k-nearest neighbours', '`n_neighbors`', '`weights`']])),
    block('Don’t overdo it', 'Tuning often brings a few percent. Better data or one good new feature often brings more. So tune late, and stop early.'));
}
