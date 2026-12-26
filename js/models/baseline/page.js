// Machine learning, part 2: Start with a simple model. Five real models guess how long 60 new watches run.
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { built } from '../watches.js';
import { mean, mae, split, take, ridge, forest } from '../ml.js';
import { opening, bench, sheet, words, cinema, block, flow, notes, table, real, picks, facts, chart, note, legend, pic, label, path, dot, slab, arrow, C, DATA, NOTRUN } from '../kit.js';
import { beat } from './beat.js';

const CODE = `from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=1)

for model in [DummyRegressor(), LinearRegression()]:
    model.fit(X_train, y_train)
    guess = model.predict(X_test)
    print(mean_absolute_error(y_test, guess))`;
const COLS = { spring: 'Length of the spring', oil: 'Oil', play: 'Play of the gears', friction: 'Friction' };
export async function build(root) {
  const rows = [[60, 118], [92, 96], [118, 108], [150, 74], [184, 88], [214, 58], [250, 66]], dots = rows.map(([x, y]) => dot(x, y)).join(''), axis = path('M34 24V148H296', C.steel, 2);
  root.append(opening({ title: 'Start with a simple model', lede: 'A new watch leaves the workshop. How many hours will it run on one winding? Before you build something clever, find out what the simplest guess gets.', desk: desk() }), sheet(
    words('baseline', 'mae', 'target'),
    cinema('baseline', 'The simplest guess', 40),
    block('The simplest guess comes first', 'Always guess the average. It’s nearly free, it can’t break, and it tells you how hard the problem is. This is your [[ml baseline|baseline]].',
      flow('From a baseline to a model in three pictures', [['Always the same guess', pic('Dots and a flat line at their average', axis + path('M40 87H290', C.gold, 4) + dots)], ['Now a simple model', pic('Dots and a rising line', axis + path('M40 87H290', C.gold, 2, 'stroke-dasharray="6 7"') + path('M42 122L286 50', C.blue, 4) + dots)], ['How much better is it?', pic('Two bars, the second one is shorter', slab(40, 48, 220, '', C.gold) + label(150, 74, 'average 2.9', 17) + slab(40, 104, 148, '', C.blue) + label(114, 130, 'model 1.9', 17, '#fff'))]])),
    block('In a real project', 'In scikit-learn, the baseline is a model like every other one. So you can compare both with the same few lines.', notes(CODE, [[8, '`DummyRegressor` always answers with the average. It’s the baseline.'], [9, '`fit` means: learn from the training data. Every model in scikit-learn has it.'], [10, '`predict` gives the guesses for the new examples.'], [11, 'The [[ml mae|mean absolute error]] says how far they’re off, in hours.']])),
    block('Which baseline fits?', null, table('Baselines for different problems', ['Problem', 'A good baseline', 'What it’s compared with'], [['Predict a number', 'The average or the median', 'Mean absolute error'], ['Two classes', 'Always the more frequent one', 'Precision and recall, not only accuracy'], ['Tomorrow’s sales', 'The same weekday last week', 'Mean absolute error'], ['A process that exists already', 'The rule that people use today', 'Whatever the company looks at']])),
    h('div', { class: 'block' }, beat()),
    block('When is the bigger model worth it?', 'Every step up costs something. A bigger model takes longer to train, is harder to explain, and has more parts that can break at night. If it saves two minutes a month, keep the simple one. If it saves a thousand returns, take it.'),
    block('Three quick questions', null, questions('baseline', [
      { q: 'Your first model is off by 1.9 hours on average. What do you need to judge it?', a: 1, pic: pic('One bar and a question mark', slab(50, 50, 150, '1.9', C.blue, '#fff') + slab(50, 104, 60, '?')), o: ['A faster computer', 'What a simple guess gets on the same data', 'More decimals'], why: 'Always guessing the average gives 2.9 here. Next to that, 1.9 means something.' },
      { q: '96 of 100 watches are fine. A model says “fine” to all of them. How good is that?', a: 2, pic: pic('Many blue dots and a few red ones', Array.from({ length: 48 }, (_, i) => dot(44 + (i % 12) * 21, 48 + Math.floor(i / 12) * 28, i === 17 || i === 38 ? C.ruby : C.blue, 7)).join('')), o: ['96% right, so it’s a good model', 'It’s wrong most of the time', 'It’s only the baseline: it has learned nothing'], why: 'Always saying the most frequent answer gets 96% for free. A real model has to find the 4 bad ones.' },
      { q: 'A line is off by 1.9, a big model by 1.85. Which one do you take?', a: 0, pic: pic('Two bars of nearly the same length', slab(50, 50, 190, 'line 1.90', C.blue, '#fff') + slab(50, 104, 185, 'big one 1.85', C.gold)), o: ['The line, unless this small step is worth a lot', 'Always the more exact one', 'Neither of them'], why: 'The difference is tiny, and it may even be luck. The simple model is cheaper and easier to explain.' },
    ])),
    real(`${DATA} The models are real: they learn from 180 watches in your browser, and are tested on 60 others. ${NOTRUN}`)));
}

function desk() {
  const all = built(240, 3), y = all.map((w) => w.hours), [a, b] = split(240, 0.25, 5), ya = take(y, a), yb = take(y, b), X = (keys) => all.map((w) => keys.map((k) => w[k]));
  const make = (keys, big) => { const x = X(keys), m = big ? forest(take(x, a), ya, { trees: 40 }) : ridge(take(x, a), ya); return take(x, b).map(m.predict); }, avg = yb.map(() => mean(ya)), base = mae(yb, avg);
  const MODELS = [['The average', () => avg, 'It says the same for every watch. That’s the baseline, the number to beat.'], ['Line, one feature', () => make(['spring']), `A straight line with one feature: ${COLS.spring.toLowerCase()}. It has learned that longer springs run longer.`], ['Line, four features', () => make(Object.keys(COLS)), 'The same kind of model, but it also sees the oil, the play and the friction.'], ['Random forest', () => make(Object.keys(COLS), true), '40 decision trees that vote. They notice that too little oil is as bad as too much. A line can’t do that.']];
  const c = chart({ x: [28, 54], y: [28, 54], xt: [30, 35, 40, 45, 50], yt: [30, 40, 50], xn: 'how long it really runs, in hours', yn: 'the guess', label: 'Each dot is one of 60 new watches: the real hours across, the guess upwards', h: 330 }); c.line('ideal', [[28, 28], [54, 54]], 'k3 dash');
  const f = facts(), n = note(), done = {}, show = (i) => { const p = done[i] ||= MODELS[i][1](), e = mae(yb, p); c.dots('d', yb.map((v, k) => [v, p[k]]), i ? '' : 'k2'); f.set([['Off on average', `${e.toFixed(2)} h`, i ? 'good' : ''], ['Better than the baseline by', i ? `${Math.round((1 - e / base) * 100)}%` : 'it is the baseline']]); n.say(MODELS[i][2]); };
  show(0); return bench('60 new watches', 'How many hours will each of them run? Try the models from top to bottom.', picks('Which model guesses?', MODELS.map((m) => m[0]), show), f, c.box, n);
}
