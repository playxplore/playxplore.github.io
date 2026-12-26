// Machine learning, part 2: Explain a prediction. Mix up one column after another, and see which one the model really needs.
import '../words.js';
import { h, level, play, bench, checks, facts, note, block, flow, notes, table, pic, slab, label, dot, path, C, NOTRUN, btn, bars, picks, cols, panel, T, small } from '../kit.js';
import { NAMES, model, score, weigh, parts, xb, yb } from '../reasons.js';
import { detect } from './game.js';

const CODE = `from sklearn.inspection import permutation_importance

result = permutation_importance(
    model, X_val, y_val,
    n_repeats=10, random_state=1,
    scoring="roc_auc",
)
for name, value in zip(X_val.columns, result.importances_mean):
    print(name, round(value, 3))`;
function desk() {
  const m = model([0, 1, 2]), w = weigh(m), base = score(m), b = bars(), n = note('The columns are in order. Mix one up: every watch gets the value of some other watch.'), f = facts([['AUC', base.toFixed(2), 'good']]), seen = new Set();
  const show = () => b.set([0, 1, 2].map((i) => [NAMES[i], seen.has(i) ? w[i] / 0.2 : 0, seen.has(i) ? `−${w[i].toFixed(3)}` : '?', 'now'])); show();
  return bench('Which column does the model need?', 'It finds faulty watches with an AUC of 0.94. Mix up one column, and see how much of that is lost.', h('div', { class: 'row' }, [0, 1, 2].map((i) => btn(`Mix up: ${NAMES[i].toLowerCase()}`, () => { seen.add(i); show(); f.set([['AUC before', base.toFixed(2)], [`With “${NAMES[i].toLowerCase()}” mixed up`, (base - w[i]).toFixed(2), 'bad']]); n.say(seen.size < 3 ? 'The more is lost, the more the model needs this column.' : 'The seconds a day matter most here, then the swing, then the noise. That’s true for this model and this data, not for watches in general.'); }))), f, b, n);
}
function single() {
  const m = model([0, 1, 2]), s = xb.map(m.ask), A = xb.findIndex((_, i) => yb[i] && s[i] > 0.8), B = xb.findIndex((_, i) => !yb[i] && s[i] < 0.02), D = xb.findIndex((_, i) => !yb[i] && s[i] > 0.5), W = [A, B, D], out = h('div', { class: 'wm-pushes' }), f = facts(), show = (k) => { const r = xb[W[k]], p = parts(m, r); f.set([['Score', s[W[k]].toFixed(2), s[W[k]] > 0.5 ? 'bad' : 'good'], ['It was', yb[W[k]] ? 'faulty' : 'fine']]); out.replaceChildren(...p.map((v, i) => h('div', { class: v > 0 ? 'up' : 'down' }, h('span', { text: `${NAMES[i]}: ${r[i]}` }), h('i', {}, h('u', { style: `width:${Math.min(50, Math.abs(v) * 13).toFixed(1)}%` })), h('b', { text: `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}` })))); }; const p = picks('Watch', ['Watch A', 'Watch B', 'Watch C'], show); show(0); return h('div', { class: 'wm-panel' }, p, f, out, small('Red pushes towards “faulty”, blue towards “fine”. In a linear model, each push is weight times distance from the average watch.'));
}
export function build(root) {
  const colsArt = (mix) => [0, 1, 2].map((k) => [0, 1, 2, 3].map((r) => slab(70 + k * 64, 20 + r * 36, 56, String((mix === k ? [3, 1, 4, 2][r] : r + 1)), mix === k ? C.gold : C.white, C.ink, 30)).join('')).join('');
  level(root, { id: 'explainit', title: 'Explain a prediction', lede: 'The score is great. But why? If you don’t know what the model looks at, you don’t know when it will fail.', desk: desk(), words: ['perm', 'shap'], film: ['Which column does it need?', 40],
    quick: [
      ['You mix up a column, and the score stays the same. What does that mean?', ['The model doesn’t need this column', 'The column is the most important one', 'The model is broken'], 0, 'Or it gets the same information from another column. So look for columns that are closely related.', 'A table with one mixed column', colsArt(1)],
      ['One column is far more important than all the others. What do you check first?', ['Whether it’s a leak', 'Whether the text is big enough', 'Nothing, that’s ideal'], 0, 'Too good is suspicious. Is this column known at the moment of the prediction?', 'One very long bar', slab(40, 30, 240, '', C.ruby, C.ink, 30) + slab(40, 76, 40, '', C.steel, C.ink, 30) + slab(40, 122, 26, '', C.steel, C.ink, 30)],
      ['“Noise is important for the model.” Does noise cause the faults?', ['Yes, that’s proved now', 'No, it only helps the model to predict them', 'Only in winter'], 1, 'Importance shows what the model uses, not what causes what.', 'Two boxes and an arrow with a question mark', slab(30, 70, 90, 'noise') + slab(200, 70, 90, 'fault') + path('M126 90H194', C.steel, 3, 'stroke-dasharray="6 7"') + label(160, 78, '?', 24)],
    ], source: `The model is a real logistic regression, and the importance is measured on 400 watches that it doesn’t know. ${NOTRUN}` },
    block('Mix up a column', 'That’s [[ml perm|permutation importance]]. It works with every model, because you only need its answers.', flow('How permutation importance works', [['Measure the model', pic('A table in order', colsArt(-1))], ['Mix up one column', pic('The second column is mixed', colsArt(1))], ['How much is lost?', pic('A long bar and a shorter one', slab(40, 50, 240, 'before 0.94', C.blue, '#fff') + slab(40, 102, 190, 'after 0.78', C.gold))]])),
    block('One single watch', 'A customer asks: why do you check my watch again? For that, you need the pushes of each feature for this one case. For complicated models, [[ml shap|SHAP]] calculates them.', single()),
    block('In a real project', null, notes(CODE, [[4, 'Use validation data, not training data.'], [5, 'Mix ten times and take the mean, because chance plays a part.'], [6, 'Importance always belongs to a metric. Here, it’s AUC.']])),
    play(detect()),
    block('Two questions, two tools', null, table('Tools to explain a model', ['Question', 'Tool', 'Good to know'], [['What does the model use in general?', 'Permutation importance', 'Related columns hide each other'], ['Why this one result?', 'SHAP, or the weights of a linear model', 'The pushes add up to the result'], ['How does one feature change the guess?', 'Partial dependence plot', 'Shows only the average']])));
}
