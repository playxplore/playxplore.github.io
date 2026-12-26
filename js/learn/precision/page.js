// Machine learning, part 1: Precision and recall. A real machine looks for one kind of flower, and its answers fall into four boxes (js/learn/verdicts.js).
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { pic, flow, words, opening, sheet, cinema, chips } from '../kit.js';
import { trial, MACHINES, count, precision, recall, f1, right, pc, confusion } from '../verdicts.js';
import { net } from './net.js';

const ring = (on) => `<circle class="${on ? 'gh-now' : 'gh-stopper'}" r="8"`;
export async function build(root) {
  const { flowers } = await load('iris'), test = trial(flowers), dots = (list) => list.map(([x, y, on]) => `${ring(on)} cx="${x}" cy="${y}"/>`).join(''), pts = [[70, 50, 1], [104, 92, 1], [140, 58, 1], [150, 116, 0], [206, 70, 1], [246, 112, 0], [270, 52, 0], [212, 140, 0]];
  const loop = (x, y, w, t) => `<rect class="gh-draw" x="${x}" y="${y}" width="${w}" height="${t}" rx="26"/>`;
  root.append(start(test), sheet(
    cinema('precision', 'Precision and recall', 41),
    words('confusion matrix', 'precision', 'recall', 'f1', 'accuracy'),
    block('Two different mistakes', 'Accuracy counts how many answers are right. It doesn’t say which mistakes the machine makes. But a false alarm and a miss aren’t the same: one costs a moment, and the other one can cost a life.',
      flow('Precision and recall in three pictures', [
        ['The machine picks some', pic('Eight dots, four of them inside a frame', loop(48, 28, 122, 108) + dots(pts))],
        ['Precision: how many of the picked ones are right?', pic('Inside the frame, three of four are yellow', loop(48, 28, 122, 108) + dots(pts.filter(([x, y]) => x < 170)))],
        ['Recall: how many of the right ones did it pick?', pic('Four yellow dots, three of them inside the frame', loop(48, 28, 122, 108) + dots(pts.filter((p) => p[2])))],
      ])),
    h('div', { class: 'block' }, net(test)),
    block('You can’t have both for free', 'A machine that says yes more often finds more, but it also raises more false alarms. So [[recall]] goes up and [[precision]] goes down. Decide first which mistake is worse for your job. If both are equally bad, people use the [[f1|F1 score]], which is only high if both are high.'),
    block('Three quick questions', null, questions('precision', [
      { q: 'A spam filter deletes mails at once. Which number has to be high?', a: 0, pic: pic('A letter in a bin', '<path class="gh-draw" d="M112 66L122 148H198L208 66M100 66H220"/><rect class="gh-tag" x="124" y="24" width="72" height="42" rx="4"/><path class="gh-pen" d="M124 26L160 50L196 26"/>'), o: ['Precision: what it deletes must really be spam', 'Recall: it must delete every spam mail', 'It doesn’t matter'], why: 'A lost letter is worse than one more spam mail in the inbox.' },
      { q: 'A first test for a dangerous illness. Which number has to be high?', a: 1, pic: pic('A magnifying glass', '<circle class="gh-draw" cx="146" cy="74" r="42"/><path class="gh-draw" d="M177 105L216 144"/>' + dots([[134, 66, 1], [160, 84, 0]])), o: ['Precision', 'Recall: it mustn’t miss anybody', 'Neither'], why: 'A false alarm leads to a second test. A miss leads to no help at all.' },
      { q: 'It called 10 flowers virginica, and 8 of them really are. What’s 80%?', a: 2, pic: pic('Ten dots in a frame, eight are yellow', loop(56, 40, 208, 92) + dots(Array.from({ length: 10 }, (_, i) => [84 + (i % 5) * 38, i < 5 ? 66 : 106, i !== 4 && i !== 8]))), o: ['Its recall', 'Its accuracy', 'Its precision'], why: 'Of the ones it picked, 80% are right. For the recall, you’d have to know how many it missed.' },
    ])),
    P('The flowers are real (Edgar Anderson and R. A. Fisher, 1936). The machine is a logistic regression that only sees the length of the sepals, so it makes real mistakes. It learned from 50 flowers, and all numbers come from 50 others that it has never seen. The jobs in the game are examples.', 'source')));
}

function start(test) {
  const box = h('div'), note = h('p', { class: 'gh-note', role: 'status' }), score = h('div', { class: 'gh-rates', role: 'status' });
  const show = (i) => { const c = count(test, MACHINES[i][1]); box.replaceChildren(confusion(c)); score.replaceChildren(...[['Precision', precision(c)], ['Recall', recall(c)], ['F1', f1(c)], ['Accuracy', right(c)]].map(([n, v]) => h('p', {}, h('span', { text: n }), h('b', { text: pc(v) })))); note.textContent = [`It only speaks up when it’s quite sure. So it’s rarely wrong, but it misses ${c.fn} of ${c.tp + c.fn}.`, `It says virginica from 50% on. ${c.fp} false alarms, and ${c.fn} missed.`, `It says virginica at the first suspicion. It misses only ${c.fn}, but raises ${c.fp} false alarms.`][i]; };
  show(1); return opening('Precision and recall', 'A machine has to find the virginica among 50 new flowers. It can be wrong in two ways, and one number can’t show both.', h('div', {}, chips('How the machine decides', MACHINES.map((m) => m[0]), 1, show), score), [box, note]);
}
