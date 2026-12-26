// Machine learning, part 2: Random forests. A hundred real trees; the error falls while more of them vote.
import '../words.js';
import { h, level, play, bench, slide, facts, chart, note, block, flow, notes, table, pic, slab, label, dot, path, C, NOTRUN, legend } from '../kit.js';
import { X, tr, te, ya, yb } from '../hours.js';
import { forest, tree, take, mae } from '../ml.js';
import { grow } from './game.js';

const CODE = `from sklearn.ensemble import RandomForestRegressor

model = RandomForestRegressor(
    n_estimators=300,
    max_features=0.5,
    oob_score=True,
    random_state=1,
)
model.fit(X_train, y_train)
print(model.oob_score_)`;
const treeArt = (x, y, col, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + path('M0 0L-22 28M0 0L22 28M-22 28L-34 56M-22 28L-10 56M22 28L10 56M22 28L34 56', C.steel, 3) + [[0, 0], [-22, 28], [22, 28]].map(([a, b]) => dot(a, b, C.ink, 7)).join('') + [[-34, 56], [-10, 56], [10, 56], [34, 56]].map(([a, b], i) => dot(a, b, col[i % col.length], 7)).join('') + '</g>';
function desk() {
  const F = forest(take(X(), tr), ya, { trees: 100 }), xt = take(X(), te), each = F.trees.map((t) => mae(yb, xt.map(t.predict))), vote = each.map((_, i) => mae(yb, xt.map((r) => F.upTo(r, i + 1)))), c = chart({ x: [0, 101], y: [1.4, 3.4], xt: [1, 25, 50, 75, 100], yt: [1.5, 2, 2.5, 3], xn: 'trees', yn: 'error in hours', label: 'The error of each single tree, and of the forest', h: 320 }), f = facts(), n = note();
  const show = (k) => { c.dots('e', each.slice(0, k).map((v, i) => [i + 1, v]), 'k3', 4); c.line('v', vote.slice(0, k).map((v, i) => [i + 1, v]), ''); c.dots('p', [[k, vote[k - 1]]], 'ring', 7); f.set([['Best single tree', `${Math.min(...each.slice(0, k)).toFixed(2)} h`], ['All of them together', `${vote[k - 1].toFixed(2)} h`, 'good']]); n.say(k === 1 ? 'Alone, each tree is wrong in its own way.' : k < 20 ? 'Their mistakes are different, so they partly cancel out.' : 'After some dozens of trees, hardly anything changes. More trees do no harm. They only take time.'); };
  const s = slide('Number of trees', 1, 100, 1, 1, String, show); show(1); return bench('One tree, or a hundred?', 'Add trees. Grey: the error of each tree alone. Blue: the error of their average.', s, f, c.box, n);
}
export function build(root) {
  level(root, { id: 'forest', title: 'Random forests', lede: 'One deep decision tree learns its data by heart. Ask a hundred different ones, take the average, and most of the nonsense disappears.', desk: desk(), words: ['forest', 'bootstrap', 'bagging'], film: ['A hundred trees', 40],
    quick: [
      ['Why does each tree get another sample of the rows?', ['To save memory', 'So that the trees make different mistakes', 'So that they’re all equal'], 1, 'If all trees were the same, their average would be just one tree again.', 'Three different trees', treeArt(60, 50, [C.blue, C.gold]) + treeArt(160, 50, [C.gold, C.gold, C.blue]) + treeArt(260, 50, [C.blue])],
      ['You go from 300 to 3,000 trees. What happens?', ['Strong overfitting', 'The error is cut in ten', 'Hardly anything, it only takes longer'], 2, 'The average is already stable. More trees don’t make a forest overfit.', 'A curve that becomes flat', path('M40 30V150H290', C.steel, 2) + path('M44 40C60 120 90 132 290 134', C.blue, 4)],
      ['What does each split in a random forest look at?', ['All features, always', 'A few features, drawn at random', 'Only the target'], 1, 'So one strong feature can’t be on top of every tree, and the trees stay different.', 'Two of four columns are chosen', [0, 1, 2, 3].map((i) => slab(36 + i * 64, 50, 52, '', i % 3 ? C.blue : C.pale, C.ink, 84)).join('')],
    ], source: `All 100 trees are real, and they’re trained when you open this page. ${NOTRUN}` },
    block('How to get different trees', 'The same rows give the same tree. So a [[ml forest|random forest]] uses chance twice.', flow('How a random forest works', [['Each tree draws its own rows', pic('Rows, some of them twice', [3, 1, 4, 1, 5, 3].map((v, i) => slab(100, 14 + i * 26, 120, `row ${v}`, [1, 3].includes(v) ? C.gold : C.white, C.ink, 23)).join(''))], ['Each split sees only some features', pic('Two of four columns', [0, 1, 2, 3].map((i) => slab(36 + i * 64, 50, 52, '', i % 3 ? C.blue : C.pale, C.ink, 84)).join(''))], ['Then all of them vote', pic('Three trees and the average', treeArt(60, 30, [C.blue, C.gold], 0.9) + treeArt(160, 30, [C.gold, C.gold, C.blue], 0.9) + treeArt(260, 30, [C.blue], 0.9) + slab(84, 116, 152, '40, 44, 42 → 42', C.ink, '#fff'))]])),
    block('Bootstrap and bagging', 'A random sample in which rows can come twice is a [[ml bootstrap|bootstrap]] sample. About 37% of the rows are missing in it. They’re the out-of-bag rows, and you can test the tree with them for free. Training many models on such samples and averaging them is called [[ml bagging|bagging]].'),
    block('In a real project', null, notes(CODE, [[4, 'More trees are more stable, but slower.'], [5, 'Each split may look at half of the features.'], [6, 'Test each tree with the rows that it didn’t see.'], [10, 'A score without a separate validation set.']])),
    play(grow()),
    block('When do you take it?', null, table('Random forest: good and not so good', ['Point', 'Random forest'], [['Preparation', 'Hardly any. No scaling'], ['Settings', 'The defaults are often good already'], ['Speed', 'All trees can be trained at the same time'], ['Explaining', 'Harder than one tree. You can ask which features matter'], ['Outside the training range', 'It can’t guess higher than the highest value it has seen']])));
}
