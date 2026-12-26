// Machine learning, part 2: Thresholds, ROC and AUC. Move the threshold, and a point walks along the curve.
import '../words.js';
import { h, level, play, bench, slide, facts, chart, note, block, flow, notes, table, pic, slab, label, dot, path, C, NOTRUN, legend, cols } from '../kit.js';
import { cy, scores } from '../returns.js';
import { boxes, roc, auc } from '../ml.js';
import { limits } from './game.js';

const CODE = `from sklearn.metrics import roc_auc_score, roc_curve

score = model.predict_proba(X_val)[:, 1]
print(roc_auc_score(y_val, score))

fpr, tpr, limits = roc_curve(y_val, score)
faulty = score >= 0.10`;
export const pct = (v) => `${Math.round(v * 100)}%`;
// all watches by their score. The score is stretched, because most of them are very low
export const LOG = (s) => Math.log10(Math.max(0.0005, s)), XT = [-3, -2, -1, 0], XS = (v) => ({ '-3': '0.001', '-2': '0.01', '-1': '0.1', 0: '1' })[v];
export function line(s, hh = 200) { const c = chart({ x: [-3.3, 0.05], y: [0, 1], xt: XT, xs: XS, xn: 'score of the model', h: hh, label: 'The 400 watches by their score. Red ones came back' }); c.dots('d', s.map((v, i) => [LOG(v), cy[i] ? 0.72 + (i * 31 % 20) / 100 : 0.08 + (i * 37 % 50) / 100, cy[i] ? 'k1' : 'k3', cy[i] ? 6 : 3.5])); return c; }
function desk() {
  const s = scores(1), curve = roc(cy, s), a = line(s, 190), b = chart({ x: [0, 1], y: [0, 1], xt: [0, 0.5, 1], yt: [0, 0.5, 1], xs: pct, ys: pct, xn: 'false alarms among the good ones', yn: 'faults found', h: 300, w: 440, label: 'The ROC curve' }), f = facts();
  b.line('coin', [[0, 0], [1, 1]], 'k3 dash thin'); b.line('roc', curve.map(([x, y]) => [x, y]), ''); const show = (v) => { const t = 10 ** v, q = boxes(cy, s, t); a.vline('t', v, 'k2', 'yes from here'); b.dots('p', [[q.fpr, q.recall]], 'ring', 8); f.set([['Faults found', `${q.tp} of ${q.tp + q.fn}`, q.recall > 0.8 ? 'good' : 'bad'], ['False alarms', `${q.fp} of ${q.fp + q.tn}`]]); };
  const sl = slide('Threshold', -3, -0.02, 0.02, Math.log10(0.5), (v) => (10 ** v).toFixed(10 ** v < 0.1 ? 3 : 2), show); show(Math.log10(0.5)); return bench('400 watches, 14 came back', 'Red: came back with a fault. Move the threshold. What do you gain, and what do you pay for it?', sl, f, a.box, b.box);
}
export function build(root) {
  const S = scores(1), A = auc(cy, S), L = scores(1, [1]), N = scores(1, [2]);
  const three = chart({ x: [0, 1], y: [0, 1], xt: [0, 0.5, 1], yt: [0, 0.5, 1], xs: pct, ys: pct, xn: 'false positive rate', yn: 'true positive rate', w: 520, h: 380, label: 'Three ROC curves' }); three.line('c', [[0, 0], [1, 1]], 'k3 dash thin'); three.line('n', roc(cy, N), 'k2'); three.line('l', roc(cy, L), 'k1'); three.line('a', roc(cy, S), '');
  level(root, { id: 'rocauc', title: 'Thresholds, ROC and AUC', lede: 'The model doesn’t say yes or no. It says 0.12 or 0.83. Somebody has to decide from which score on a watch is checked again. That’s you.', desk: desk(), words: ['threshold', 'roc', 'auc'], film: ['Where does yes begin?', 40],
    quick: [
      ['You lower the threshold from 0.5 to 0.1. What happens?', ['More faults are found, with more false alarms', 'Fewer faults and fewer false alarms', 'Only the AUC changes'], 0, 'More cases count as a yes, the right ones and the wrong ones.', 'A threshold that moves to the left', path('M30 120H290', C.steel, 3) + path('M210 50V130', C.gold, 3, 'stroke-dasharray="6 6"') + path('M90 50V130', C.gold, 5) + label(90, 40, '0.1') + label(210, 40, '0.5')],
      ['A model has an AUC of 0.5. What does that mean?', ['Half of its answers are perfect', 'It orders the cases like a coin', 'The threshold is 0.5'], 1, 'It puts a random fault above a random good one only half of the time.', 'A diagonal line', path('M70 150V30M70 150H250', C.steel, 2) + path('M70 150L250 30', C.ruby, 4)],
      ['A missed fault costs 300, a false alarm 10. Where’s the threshold?', ['Rather low', 'Always at 0.5', 'Rather high'], 0, 'Missing one is as expensive as 30 false alarms. So better check once too often.', 'A big and a small bar', slab(40, 50, 230, 'missed: 300', C.ruby, '#fff') + slab(40, 104, 50, '10', C.gold)],
    ], source: `The model is a real logistic regression, trained on 600 other watches. ${NOTRUN}` },
    block('One point for each threshold', 'For each [[ml threshold|threshold]], count two things. How many of the faulty ones did we find? And how many good ones got a false alarm? Draw both, and you get the [[ml roc|ROC curve]].', flow('From scores to the ROC curve', [['Sort by the score', pic('Dots from low to high, the red ones mostly on the right', path('M30 110H290', C.steel, 2) + [50, 74, 98, 118, 146, 170, 205].map((x) => dot(x, 96, C.steel, 8)).join('') + [186, 232, 258, 280].map((x) => dot(x, 96, C.ruby, 8)).join(''))], ['Move the threshold', pic('A line between the dots', path('M30 110H290', C.steel, 2) + [50, 74, 98, 118, 146, 170, 205].map((x) => dot(x, 96, C.steel, 8)).join('') + [186, 232, 258, 280].map((x) => dot(x, 96, C.ruby, 8)).join('') + path('M178 40V140', C.gold, 5))], ['Each place is a point on the curve', pic('A curve with a point', path('M70 150V30M70 150H270', C.steel, 2) + path('M70 150C74 60 110 40 270 34', C.blue, 4) + dot(94, 74, C.gold, 9))]])),
    block('AUC: one number for the curve', `[[ml auc|AUC]] is the area under the curve. Take a random faulty watch and a random good one: how often does the faulty one get the higher score? With all measurements, that’s ${pct(A)}.`, cols(three.box, h('div', {}, legend(['l', `All three measurements: ${A.toFixed(2)}`], ['l k1', `Only the swing: ${auc(cy, L).toFixed(2)}`], ['l k2', `Only the noise: ${auc(cy, N).toFixed(2)}`]), h('p', { text: 'The closer a curve gets to the upper left corner, the better the model puts the cases in order. The dashed line is a coin.' })))),
    block('In a real project', null, notes(CODE, [[3, '`predict_proba` gives a probability for each class. Column 1 is “faulty”.'], [4, 'One number to compare models with.'], [6, 'Every threshold with its two rates, ready to draw.'], [7, 'Your own threshold. `predict` alone would use 0.5.']])),
    play(limits()),
    block('Which number for what?', null, table('AUC or threshold', ['Question', 'Look at'], [['Which model puts the cases in a better order?', 'AUC on the validation data'], ['When do we act?', 'The threshold, with the costs of both mistakes'], ['The rare class is very rare?', 'The precision-recall curve as well']])));
}
