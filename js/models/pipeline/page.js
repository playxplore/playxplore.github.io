// Machine learning, part 2: Pipelines and data leakage. The columns are pure chance, and still a model looks good, if you choose the columns before the split.
import '../words.js';
import { h, level, play, bench, picks, bars, facts, note, block, flow, notes, table, pic, slab, label, arrow, dot, path, C, NOTRUN, wait, btn } from '../kit.js';
import { dice } from '../watches.js';
import { mean, logistic, crossval, accuracy } from '../ml.js';
import { leaks } from './game.js';

const CODE = `from sklearn.feature_selection import SelectKBest
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

model = make_pipeline(
    StandardScaler(),
    SelectKBest(k=10),
    LogisticRegression(),
)
print(cross_val_score(model, X, y, cv=5).mean())`;
// 60 rows, 400 columns of pure chance, and answers that have nothing to do with them. The 10 best columns are chosen before the split, or inside each training part
export function luck(seed) {
  const u = dice(seed), X = Array.from({ length: 60 }, () => Array.from({ length: 400 }, () => u.normal())), y = X.map((_, i) => i % 2), score = (y, p) => accuracy(y, p.map((v) => +(v >= 0.5)));
  const best = (X, y) => X[0].map((_, j) => [Math.abs(mean(X.filter((_, i) => y[i]).map((r) => r[j])) - mean(X.filter((_, i) => !y[i]).map((r) => r[j]))), j]).sort((a, b) => b[0] - a[0]).slice(0, 10).map((z) => z[1]), o = { steps: 80 }, c = best(X, y);
  return [mean(crossval((x, q) => logistic(x, q, o), X.map((r) => c.map((j) => r[j])), y, 5, score, 1, { prob: true })), mean(crossval((x, q) => { const c = best(x, q), m = logistic(x.map((r) => c.map((j) => r[j])), q, o); return { prob: (r) => m.prob(c.map((j) => r[j])) }; }, X, y, 5, score, 1, { prob: true }))];
}
function desk() {
  const f = bars(), n = note('Each number in this table is thrown with dice. No model in the world can do better than a coin here.'), log = [[], []]; let way = 0, seed = 0;
  const show = () => f.set([['Chosen before the split', log[0].length ? mean(log[0]) : 0, log[0].length ? `${Math.round(mean(log[0]) * 100)}%` : '…', 'bad'], ['Chosen inside the pipeline', log[1].length ? mean(log[1]) : 0, log[1].length ? `${Math.round(mean(log[1]) * 100)}%` : '…', 'now'], ['A coin', 0.5, '50%', 'gold']]);
  const go = btn('New dice, train again', async () => { go.disabled = true; await wait(30); const [a, b] = luck(++seed % 40 + 1); log[0].push(a); log[1].push(b); show(); n.say(log[0].length < 3 ? `Table ${log[0].length}: ${Math.round(a * 100)}% against ${Math.round(b * 100)}%. Try a few more.` : 'The first way looks good every time, although there’s nothing to learn. It had seen the test rows when it chose the columns.'); go.disabled = false; }, 'go'); show();
  return bench('60 watches, 400 columns of dice', 'We take the 10 best of 400 columns, and train a model with them. When do we choose them: before the split, or after it?', f, h('div', { class: 'row' }, go), n);
}
export function build(root) {
  level(root, { id: 'pipeline', title: 'Pipelines and data leakage', lede: 'Your model gets 80% in the test, and in real use, it’s no better than a coin. Usually, the reason isn’t the model. The test had already leaked into the training.', desk: desk(), words: ['leakage', 'pipe'], film: ['The leak', 33],
    quick: [
      ['You predict whether a watch comes back. Which column is a leak?', ['The length of the spring', 'The date of the repair', 'The kind of the watch'], 1, 'There’s only a repair date if the watch came back. On the day of the sale, nobody knows it.', 'A timeline from sale to repair', path('M30 100H290', C.steel, 3) + dot(80, 100, C.blue, 9) + label(80, 76, 'sale') + dot(240, 100, C.ruby, 9) + label(240, 76, 'repair')],
      ['When do you split the data?', ['After the scaling', 'At the very end', 'Before anything learns from it'], 2, 'Scaling learns a mean, and a selection learns which columns are good. Both belong after the split.', 'Split, then prepare, then model', slab(20, 70, 76, 'split', C.gold) + arrow(100, 90, 120, 90) + slab(124, 70, 86, 'prepare') + arrow(214, 90, 232, 90) + slab(236, 70, 68, 'model', C.blue, '#fff')],
      ['What do you gain with a pipeline?', ['The preparation is learned again in each training part', 'The model gets bigger', 'You don’t need a test any more'], 0, 'So nothing from the test part can get in. And later, you save and use it as one piece.', 'Two boxes tied together', `<rect x="34" y="50" width="252" height="80" rx="10" fill="none" stroke="${C.blue}" stroke-width="4"/>` + slab(50, 70, 104, 'prepare') + arrow(158, 90, 176, 90) + slab(180, 70, 90, 'model', C.blue, '#fff')],
    ], source: `The dice and the models are real: every tap trains ten small models in your browser. ${NOTRUN}` },
    block('Three ways it leaks', 'All three make the score too good. That’s why [[ml leakage|leakage]] is so hard to notice.', flow('Three kinds of leakage', [['A column from the future', pic('A timeline. The column comes after the prediction', path('M30 110H290', C.steel, 3) + dot(110, 110, C.blue, 9) + label(110, 84, 'prediction') + dot(230, 110, C.ruby, 9) + label(230, 84, 'column'))], ['Preparing before the split', pic('The preparation sees training and test', slab(40, 40, 240, 'prepare', C.gold) + arrow(100, 84, 100, 108) + arrow(250, 84, 250, 108, C.ruby) + slab(40, 112, 160, 'training', C.blue, '#fff') + slab(208, 112, 72, 'test'))], ['The same row in both parts', pic('A row stands in training and test', slab(30, 40, 160, 'training', C.blue, '#fff') + slab(208, 40, 80, 'test') + slab(64, 112, 90, 'row 17', '#f8dbe2') + slab(204, 112, 90, 'row 17', '#f8dbe2'))]])),
    block('In a real project', 'A [[ml pipe|pipeline]] ties all steps together. Cross-validation then trains all of them again for each part.', notes(CODE, [[7, '`make_pipeline` turns several steps into one model.'], [8, 'The mean and the spread come from the training part only.'], [9, 'The 10 best columns are chosen again in every training part.'], [12, 'Five parts, five complete trainings. No step sees the test part.']])),
    play(leaks()),
    block('One question for every column', null, table('Is the column known in time?', ['Column', 'Known on the day of the sale?', 'So'], [['Length of the spring', 'Yes, measured in the workshop', 'Use it'], ['Noise at the final check', 'Yes', 'Use it'], ['Number of calls to the service', 'No, they come later', 'Leave it out'], ['Stars in the customer’s review', 'No', 'Leave it out']])));
}
