// Machine learning, part 1: Gradient descent. The error of the line from the level before, as a valley. Every step is really computed from the 150 flowers.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { mean } from '../chance.js';
import { valley, step, slope } from '../valley.js';
import { pic, flow, words, opening, sheet, cinema, chips, wait } from '../kit.js';
import { hills } from './hills.js';

// how steep the line is, for petal lengths that are counted in spreads from their average. The mean squared error is then a simple valley
export function errorOf(flowers) { const L = flowers.map((f) => f[2]), W = flowers.map((f) => f[3]), a = mean(L), s = Math.sqrt(mean(L.map((v) => (v - a) ** 2))), w = mean(W), u = L.map((v) => (v - a) / s); return (b) => mean(u.map((x, i) => (w + b * x - W[i]) ** 2)); }

export async function build(root) {
  const { flowers } = await load('iris'), bowl = 'M36 30C74 150 120 150 160 146S250 150 288 30', ball = (x, y) => `<circle class="gh-now" cx="${x}" cy="${y}" r="10"/>`, hop = (d) => `<path class="gh-draw" d="${d}"/>`;
  root.append(start(errorOf(flowers)), sheet(
    cinema('descent', 'Gradient descent', 40),
    words('ml gradient', 'ml learning rate', 'error', 'ml loss'),
    block('How a machine finds the way down', 'In the level before, a line learned to fit the flowers. This is how it knew where to move. It can’t see the whole valley. It only knows its error, and in which direction the error gets smaller.',
      flow('One step of gradient descent in three pictures', [['Measure the slope where you are', pic('A ball on the side of a valley, with a line that shows the slope', `<path class="gh-axis-line" d="${bowl}"/><path class="gh-cut" d="M44 74L88 146"/>` + ball(74, 96))], ['Take a step downhill', pic('The ball moves down', `<path class="gh-axis-line" d="${bowl}"/>` + hop('M74 86Q104 84 116 122m-13 -7l13 7l4 -15') + ball(74, 96))], ['Repeat, until it’s flat', pic('The ball lies at the bottom', `<path class="gh-axis-line" d="${bowl}"/>` + ball(162, 136))]])),
    h('div', { class: 'block' }, hills(flowers)),
    block('Two numbers, or 124 million', 'Our valley has one direction, because we only turn one number. A big model has millions of them. Nobody can draw that valley, but the rule stays the same: for each number, measure the slope, and move it a little downhill. All slopes together are called the [[ml gradient|gradient]].'),
    block('Not all examples at once', 'With millions of examples, one exact step would take very long. So a machine takes a small random handful, a batch, and steps after each one. The way down gets a bit wobbly, but it’s much faster. That’s called stochastic gradient descent, or SGD.'),
    block('Three quick questions', null, questions('descent', [
      { q: 'The ball jumps from one side of the valley to the other, higher each time. What do you change?', a: 1, pic: pic('A ball that jumps from side to side, higher each time', `<path class="gh-axis-line" d="${bowl}"/>` + hop('M130 146L206 142L104 138L236 124L84 112L268 80')), o: ['Take more steps', 'Make the learning rate smaller', 'Start further up'], why: 'The steps are too big. They carry it past the bottom, and the slope on the other side throws it back even further.' },
      { q: 'What does the machine know at each step?', a: 0, pic: pic('A ball in the fog, with a line that shows the slope', '<path class="gh-cut" d="M118 54L202 122"/>' + ball(160, 78)), o: ['How steep it is where it stands', 'Where the bottom is', 'The shape of the whole valley'], why: 'Like in thick fog: you feel the ground under your feet, and nothing else.' },
      { q: 'The slope is zero. What does the machine do?', a: 2, pic: pic('A ball at the bottom of a valley', `<path class="gh-axis-line" d="${bowl}"/>` + ball(162, 136)), o: ['It jumps', 'It starts again', 'It stays where it is'], why: 'A step is the learning rate times the slope. If the slope is zero, the step is zero, too.' },
    ])),
    P('The valley at the top is real: it’s the mean squared error of the line for 150 real flowers (Edgar Anderson and R. A. Fisher, 1936), and every step is computed from them. We only turn the slope of the line, so that the valley can be drawn. The valleys in the game are made up. The 124 million numbers are those of the smallest GPT-2 (OpenAI, 2019).', 'source')));
}

const RATES = [0.02, 0.2, 0.95, 1.05];
function start(f) {
  const v = valley({ f, x0: -0.9, x1: 2.3, top: 2.4, label: 'The error of the line, as a valley. A ball stands where the machine is now', names: ['how steep the line is', 'error'] }), score = h('p', { class: 'gh-score', role: 'status' }), note = h('p', { class: 'gh-note', role: 'status', text: 'The yellow ball is our machine. The line through it shows the slope.' }); let r = 1, busy = false;
  const tell = () => { score.replaceChildren(h('b', { text: f(v.x).toFixed(3) }), ` error after ${v.steps} ${v.steps === 1 ? 'step' : 'steps'}`); }, reset = () => { v.start(-0.6); tell(); }; reset();
  const one = () => { const s = slope(f, v.x); v.go(step(f, v.x, RATES[r])); tell(); return s; };
  const many = btn('20 steps', async () => { if (busy) return; busy = true; many.disabled = true; reset(); play('good'); for (let i = 0; i < 20 && v.inside(); i++) { one(); await wait(110); if (!v.box.isConnected) return; } busy = false; many.disabled = false; note.textContent = [`Tiny steps. After 20 of them, the error is still ${f(v.x).toFixed(2)}, and it needs many more.`, 'A good size. The steps get shorter by themselves, because the valley gets flatter towards the bottom.', 'It jumps from side to side and gets down only slowly.', 'Too big! Every jump lands higher than the one before. This training would never end well.'][r]; }, 'go');
  return opening('Gradient descent', 'The machine stands somewhere on a slope and wants to get down to the smallest error. How big should its steps be?', h('div', {}, chips('The learning rate: how big the steps are', RATES.map((x) => String(x)), r, (i) => { r = i; reset(); note.textContent = 'Press the button, and watch the ball.'; }), score, h('div', { class: 'row' }, many, btn('One step', () => { if (!busy && v.inside()) { const s = one(); note.textContent = `Slope ${(-s * 1).toFixed(2).replace('-', '−')} × learning rate ${RATES[r]} = a step of ${(-s * RATES[r]).toFixed(2).replace('-', '−')}.`; } }), btn('Back to the start', () => { if (!busy) reset(); }))), [v.box, note]);
}
