// Machine learning, part 1: Logistic regression. A curve learns live how likely a flower is a virginica, from its petal width (js/learn/scurve.js).
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { train, chart, pairs, logloss, prob } from '../scurve.js';
import { pic, flow, words, opening, sheet, cinema, dial, wait } from '../kit.js';
import { sure } from './sure.js';

export async function build(root) {
  const { flowers } = await load('iris'), pts = pairs(flowers), axis = '<path class="gh-axis-line" d="M34 20V146H300"/>', S = 'M40 138C150 138 150 30 296 30', dots = '<circle class="gh-dot k1" cx="66" cy="138" r="6"/><circle class="gh-dot k1" cx="96" cy="138" r="6"/><circle class="gh-dot k1" cx="146" cy="138" r="6"/><circle class="gh-dot k2" cx="172" cy="30" r="6"/><circle class="gh-dot k2" cx="226" cy="30" r="6"/><circle class="gh-dot k2" cx="262" cy="30" r="6"/>';
  root.append(start(pts), sheet(
    cinema('logistic', 'Logistic regression', 40),
    words('logistic', 'probability', 'sigmoid', 'log loss'),
    block('A line that can’t leave the page', 'A straight line goes on forever: it would say 140%, or minus 20%. So we bend it. The [[sigmoid]] presses every number into the space between 0 and 1, and the result can be read as a [[probability]].',
      flow('From a line to a probability in three pictures', [['A line gives any number', pic('A straight line leaves the space between 0 and 1', axis + '<path class="gh-grid" d="M34 30H300M34 138H300"/><path class="gh-cut" d="M44 164L290 6"/>' + dots)], ['The sigmoid bends it', pic('An S-shaped curve between 0 and 1', axis + `<path class="gh-curve" d="${S}"/>` + dots)], ['Above one half: yes', pic('The curve with a border in the middle', axis + `<path class="gh-curve" d="${S}"/><path class="gh-old" d="M34 84H156V146"/>` + dots)]])),
    h('div', { class: 'block' }, sure(pts)),
    block('Regression in the name, classification at work', 'It’s called regression because a line is inside, and it does give a number. But people use it to sort things into two groups: spam or not, sick or healthy, will this customer leave or stay. It’s fast, and you can read it: every feature has one weight, which says how much it counts.'),
    block('How it learns', 'It’s gradient descent again, with another error. For a sure and wrong answer, the [[log loss]] is very high. For a sure and right one, it’s nearly zero. So the machine learns to be sure only where it can be.'),
    block('Three quick questions', null, questions('logistic', [
      { q: 'What does logistic regression give you?', a: 1, pic: pic('An S-shaped curve', axis + `<path class="gh-curve" d="${S}"/>`), o: ['A price', 'A probability between 0 and 1', 'A group without a name'], why: 'You then decide what to do with it, for example “yes” from 50% on.' },
      { q: 'Which answer costs the machine most?', a: 2, pic: pic('A dot far away from the curve', axis + `<path class="gh-curve" d="${S}"/><circle class="gh-dot k1" cx="280" cy="138" r="8"/><path class="gh-gap" d="M280 128V34"/>`), o: ['52% sure, and right', '52% sure, and wrong', '98% sure, and wrong'], why: 'The log loss punishes false confidence hard. That’s how the machine learns to be careful near the border.' },
      { q: 'A flower lies exactly where the curve crosses one half. What does the machine know?', a: 0, pic: pic('The middle of the curve', axis + `<path class="gh-curve" d="${S}"/><path class="gh-old" d="M34 84H156V146"/>`), o: ['It can’t decide: both are equally likely', 'It’s surely a virginica', 'It’s a new kind of flower'], why: 'At one half, the machine might as well toss a coin. That place is called the decision boundary.' },
    ])),
    P(`The flowers are real (Edgar Anderson and R. A. Fisher, 1936): 50 versicolor and 50 virginica, without the setosa. The curve really learns in the page, with 200 steps of gradient descent. It’s fitted to all 100 flowers, so its numbers say how well it fits, not how good it is with new ones.`, 'source')));
}

const V = [0.8, 2.7];
function start(pts) {
  const c = chart({ pts, x0: V[0], x1: V[1], name: 'petal width in cm', sides: ['really a versicolor', 'really a virginica'], label: '100 flowers: the versicolor below at 0 percent, the virginica above at 100 percent, and the curve of the machine' }), way = train(pts), note = h('p', { class: 'gh-note', role: 'status', text: 'The machine knows nothing yet, so it says 50% to every flower.' }), score = h('p', { class: 'gh-score', role: 'status' }); let m = way[0], x = 1.5, busy = false;
  const tell = () => { const p = c.mark(m, x); score.replaceChildren(h('b', { text: `${Math.round(p * 100)}%` }), ' virginica, says the machine'); }; c.draw(m); tell();
  return opening('Logistic regression', 'Is it a versicolor or a virginica? Sometimes the honest answer is “probably”. This machine says how sure it is.', h('div', {}, h('div', { class: 'gh-dials' }, dial('Petal width', 0.8, 2.7, 0.05, x, (v) => `${v.toFixed(2)} cm`, (v) => { x = v; tell(); })), score, h('div', { class: 'row' }, btn('Let the machine learn', async (e) => {
    if (busy) return; busy = true; const go = e.currentTarget; go.disabled = true; play('good'); for (let i = 0; i <= 200; i += i < 30 ? 1 : 5) { m = way[i]; c.draw(m); tell(); await wait(28); if (!c.box.isConnected) return; } const right = pts.filter(([v, k]) => (prob(m, v) > 0.5) === !!k).length; note.textContent = `Learned. Its loss went from ${logloss(way[0], pts).toFixed(2)} to ${logloss(m, pts).toFixed(2)}, and ${right} of 100 flowers are on the right side of 50%. Move the slider, and see where it’s unsure.`; busy = false;
  }, 'go'))), [c.box, note]);
}
