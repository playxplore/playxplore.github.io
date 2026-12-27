// Machine learning, part 2: Rare cases. Accuracy looks great and finds nothing. A class weight changes what the model cares about.
import '../words.js';
import { h, level, play, bench, picks, facts, note, block, flow, notes, table, pic, slab, label, dot, path, C, NOTRUN } from '../kit.js';
import { cy, scores } from '../returns.js';
import { boxes } from '../ml.js';
import { hunt } from './game.js';

const CODE = `from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, stratify=y, random_state=1)

model = LogisticRegression(class_weight="balanced")
model.fit(X_train, y_train)
print(classification_report(y_test, model.predict(X_test)))`;
export const four = () => { const el = h('div', { class: 'wm-box4' }); el.set = (q) => el.replaceChildren(...[['ok', q.tp, 'faulty and found'], ['bad', q.fn, 'faulty and missed'], ['bad', q.fp, 'false alarms'], ['ok', q.tn, 'good and left alone']].map(([k, v, t]) => h('div', { class: k }, h('b', { text: String(v) }), t))); return el; };
function desk() {
  const box = four(), f = facts(), n = note(), WAYS = [['Always “fine”', () => cy.map(() => 0), 'Nearly perfect accuracy, and not one fault found. Nothing was learned.'], ['Normal training', () => scores(1), 'For the model, all mistakes count the same. So it hardly dares to say “faulty”.'], ['Weight 5', () => scores(5), 'A missed fault now counts five times. The model finds most of them.'], ['Weight 24', () => scores(24), 'Balanced: there are about 24 good watches for each faulty one. It finds nearly all of them, and checks many good ones too.']];
  const show = (i) => { const q = boxes(cy, WAYS[i][1]()); box.set(q); f.set([['Accuracy', `${(q.accuracy * 100).toFixed(1)}%`], ['Recall', `${Math.round(q.recall * 100)}%`, q.recall > 0.7 ? 'good' : 'bad'], ['Precision', q.tp + q.fp ? `${Math.round(q.precision * 100)}%` : 'none', '']]); n.say(WAYS[i][2]); }; show(0);
  return bench('400 watches, only 14 are faulty', 'Try the four models. Which number tells you the truth?', picks('Model', WAYS.map((w) => w[0]), show), f, box, n);
}
export function build(root) {
  const rare = Array.from({ length: 50 }, (_, i) => dot(40 + (i % 10) * 27, 38 + Math.floor(i / 10) * 26, i === 23 || i === 38 ? C.ruby : C.blue, 8)).join('');
  level(root, { id: 'rarecases', title: 'Rare cases', lede: 'Of 400 watches, 386 are fine. A model that always says “fine” is right 96.5% of the time. And every faulty watch goes to a customer.', desk: desk(), words: ['imbalance', 'weight'], film: ['The 96 percent trap', 35],
    quick: [
      ['99.5% accuracy for a rare illness. What do you ask first?', ['How many ill people did it find?', 'How long did the training take?', 'Nothing, it’s excellent'], 0, 'If only 1 in 200 is ill, always saying “healthy” gets 99.5% too.', 'Many blue and two red dots', rare],
      ['What does a class weight of 24 do?', ['It copies the model 24 times', 'A mistake with a rare case counts 24 times', 'It deletes the common cases'], 1, 'So the training can’t get cheap by ignoring the rare class.', 'A small red weight balances a big blue one', path('M60 110H260', C.ink, 4) + path('M160 110V140', C.ink, 4) + slab(60, 58, 60, '24×', C.ruby, '#fff', 48) + slab(190, 58, 70, 'good', C.blue, '#fff', 48)],
      ['You copy the rare rows to have more of them. When?', ['Before the split', 'After the split, only in the training part', 'In the test part'], 1, 'Otherwise the same row is in training and test, and the score is much too good.', 'Copies in the training part', slab(30, 60, 170, 'training', C.blue, '#fff', 60) + slab(210, 60, 80, 'test', C.gold, C.ink, 60) + dot(60, 136, C.ruby) + dot(84, 136, C.ruby) + dot(108, 136, C.ruby) + dot(250, 136, C.ruby)],
    ], source: `All models are real logistic regressions, trained on 600 other watches. ${NOTRUN}` },
    block('Why the model gives up', 'The training looks for the lowest total loss. With [[ml imbalance|imbalanced data]], the rare class hardly counts in this total. So “always fine” is already a cheap answer.', flow('What helps with rare cases', [['Two in fifty: they hardly count', pic('Many blue dots, two red ones', rare)], ['Give them more weight', pic('Two big red dots', rare.replace(/r="8"/g, 'r="6"').replaceAll(`fill="${C.ruby}"`, `fill="${C.ruby}" stroke="${C.ruby}" stroke-width="12"`))], ['Measure what matters', pic('Recall and precision', slab(40, 44, 240, 'found: 11 of 14', C.green, '#fff') + slab(40, 100, 240, 'false alarms: 12', C.gold))]])),
    block('In a real project', null, notes(CODE, [[6, '`stratify=y` gives both parts the same share of rare cases.'], [8, '`"balanced"` calculates the [[ml weight|class weight]] from how rare the class is.'], [10, 'Precision and recall for each class. Read the line of the rare one.']])),
    play(hunt()),
    block('What you can do', null, table('Ways to handle rare cases', ['Way', 'When', 'Careful'], [['Move the threshold', 'Always try it first', 'Choose it on validation data'], ['Class weights', 'The model ignores the rare class', 'The scores aren’t real probabilities any more'], ['Copy rare rows, or take fewer common ones', 'Weights aren’t possible', 'Only in the training part'], ['Collect more rare cases', 'Whenever you can', 'Takes time, helps most']])));
}
