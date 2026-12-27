// Machine learning, part 2: Notice when it gets worse. Eight months: the oil changes, and the model doesn't know it.
import '../words.js';
import { h, level, play, bench, slide, picks, facts, note, chart, block, flow, notes, table, pic, slab, label, dot, path, arrow, C, legend } from '../kit.js';
import { months, error, oil, oldOil, first } from '../months.js';
import { all } from '../hours.js';
import { months6 } from './game.js';

const CODE = `import numpy as np

def psi(old, new, parts=10):
    edges = np.quantile(old, np.linspace(0, 1, parts + 1))
    edges[0], edges[-1] = -np.inf, np.inf
    a = np.histogram(old, edges)[0] / len(old)
    b = np.histogram(new, edges)[0] / len(new)
    a, b = np.clip(a, 0.001, None), np.clip(b, 0.001, None)
    return np.sum((b - a) * np.log(b / a))

if psi(train["oil"], this_month["oil"]) > 0.2:
    print("The oil has changed. Look at it!")`;
export function hist(c, name, list, cls) { const B = 24, a = 1, z = 3.6, n = Array(B).fill(0); list.forEach((v) => { n[Math.max(0, Math.min(B - 1, Math.floor((v - a) / (z - a) * B)))]++; }); const top = 0.26; c.put(name, n.map((v, i) => { const x0 = c.X(a + i * (z - a) / B), w = c.X(a + (i + 1) * (z - a) / B) - x0 - 2, s = v / list.length; return `<rect class="${cls}" x="${x0.toFixed(1)}" y="${c.Y(Math.min(top, s)).toFixed(1)}" width="${w.toFixed(1)}" height="${(c.Y(0) - c.Y(Math.min(top, s))).toFixed(1)}"/>`; }).join('')); }
function desk() {
  const e = months.map((_, i) => error(first, i)), a = chart({ x: [1, 3.6], y: [0, 0.26], xt: [1, 2, 3], xn: 'drops of oil', yn: 'share of the watches', h: 230, label: 'The oil in the training and in this month' }), b = chart({ x: [0.7, 8.3], y: [0, 5], xt: [1, 2, 3, 4, 5, 6, 7, 8], yt: [1, 2, 3, 4], xn: 'month', yn: 'error in hours', h: 230, label: 'The error of the model in each month' }), f = facts(), n = note(); hist(a, 'old', all.map((w) => w.oil), 'old');
  const show = (m) => { hist(a, 'new', months[m - 1].map((w) => w.oil), 'new'); b.line('l', e.slice(0, m).map((v, i) => [i + 1, v]), 'k1'); b.dots('d', e.slice(0, m).map((v, i) => [i + 1, v]), 'k1', 6); f.set([['Oil, on average', `${oil(m - 1).toFixed(2)} drops`, oil(m - 1) - oldOil > 0.1 ? 'bad' : ''], ['Error', `${e[m - 1].toFixed(2)} h`, e[m - 1] > 2.3 ? 'bad' : 'good']]); n.say(m < 4 ? 'Everything is as in the training.' : m === 4 ? 'The oil moves a little to the right. The error is still nearly the same, so you could notice it here already.' : 'The new bottles give bigger drops. The model has hardly seen such watches, and its error grows.'); }; show(1);
  return bench('Eight months in the workshop', 'Nobody changed the model. Move through the months.', slide('Month', 1, 8, 1, 1, String, show), f, a.box, legend(['l k3', 'training'], ['l', 'this month']), b.box, n);
}
export function build(root) {
  const bell = (x, col, o = 1) => `<path d="M${x - 60} 140C${x - 26} 140 ${x - 24} 50 ${x} 50S${x + 26} 140 ${x + 60} 140Z" fill="${col}" opacity="${o}"/>`;
  level(root, { id: 'driftml', title: 'Notice when it gets worse', lede: 'A broken program shows an error. A model that has become old shows nothing. It just answers, and is wrong a little more often every month.', desk: desk(), words: ['drift', 'concept', 'retrain'], film: ['The quiet mistake', 33],
    quick: [
      ['The real hours are only known after four weeks. What can you watch right now?', ['The inputs and the predictions', 'Nothing at all', 'Only the speed'], 0, 'If the inputs look different from the training, that’s an early warning.', 'Two curves that move apart', bell(120, C.steel) + bell(190, C.blue, 0.7)],
      ['Customers suddenly want small watches, so the same watch sells differently. What’s that?', ['Data drift', 'Concept drift', 'A bug'], 1, 'The input is the same, but the right answer has changed.', 'The same box leads to another answer', slab(30, 70, 90, 'watch') + arrow(126, 80, 190, 50) + arrow(126, 100, 190, 130, C.ruby) + label(236, 56, '2023: 90') + label(236, 136, 'now: 30', 16, C.ruby)],
      ['There’s an alarm: the oil has changed. What do you do first?', ['Train again at once', 'Find out why', 'Switch the alarm off'], 1, 'Maybe a sensor is broken. Then new training would teach the model nonsense.', 'A magnifying glass', `<circle cx="140" cy="80" r="42" fill="none" stroke="${C.ink}" stroke-width="9"/>` + path('M172 112L220 156', C.ink, 13)],
    ], source: 'The model is a real random forest, and the months were made with a different setting for the oil. The Python function runs with NumPy, but not in this page.' },
    block('What can change?', 'If the inputs change, that’s [[ml drift|data drift]]. If the right answer for the same input changes, it’s [[ml concept|concept drift]].', flow('Three kinds of change', [['Data drift: other inputs', pic('A curve that moves to the right', bell(110, C.steel) + bell(200, C.blue, 0.7) + arrow(124, 36, 186, 36, C.ruby))], ['Concept drift: another rule', pic('The same dots with another line', [[60, 120], [110, 100], [160, 84], [210, 66], [260, 50]].map(([x, y]) => dot(x, y, C.steel)).join('') + path('M40 126L284 42', C.steel, 3, 'stroke-dasharray="7 7"') + path('M40 70L284 110', C.ruby, 5))], ['A broken source', pic('A row of numbers with zeros', slab(40, 70, 56, '2.1') + slab(102, 70, 56, '1.9') + slab(164, 70, 56, '0', C.ruby, '#fff') + slab(226, 70, 56, '0', C.ruby, '#fff'))]])),
    block('What to watch', null, table('What to watch in real use', ['Watch', 'How early do you know?', 'Example'], [['The service', 'At once', 'Errors, slow answers'], ['The inputs', 'The same day', 'Mean, empty values, new categories'], ['The predictions', 'The same day', 'Suddenly far more “faulty” than usual'], ['The real result', 'Often after weeks', 'Mean absolute error for each month']])),
    block('In a real project', 'A common number for “how different are two distributions” is the PSI.', notes(CODE, [[4, 'Cut the old data into ten equal parts.'], [6, 'How big is the share of each part in the old data…'], [7, '…and in the new data?'], [9, '0 means no difference. Above 0.2, many people look closer. That’s only a rule of thumb.']])),
    play(months6()),
    block('Training again', 'For the [[ml retrain|retraining]], take new data, but test the new model like the first one: against the old model, on the newest data. Only then switch, with the old version ready.'));
}
