// How supervised and unsupervised learning work, level 4: supervised learning with a number as the answer. The machine is js/learn/fit.js, and it learns live.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { flower } from '../flower.js';
import { fit, miss, walk } from '../fit.js';
import { pic, at, flow, words, opening, sheet, cinema, dial, map, wait } from '../kit.js';
import { ruler } from './ruler.js';
import { play } from '../../lib/sound.js';

export async function build(root) {
  const { flowers } = await load('iris'), c = flowers[120], dots = [[70, 128], [104, 112], [138, 104], [176, 78], [214, 66], [252, 40]].map(([x, y]) => `<circle class="gh-stopper" cx="${x}" cy="${y}" r="6"/>`).join('');
  const line = '<path class="gh-cut" d="M46 142L286 24"/>', axis = '<path class="gh-axis-line" d="M34 14V152H306"/>', gaps = '<path class="gh-gap" d="M70 128V130M104 112V113.500M138 104V97M176 78V78.500M214 66V59.500M252 40V41"/>';
  root.append(start(flowers), sheet(
    cinema('regress', 'How big will it be?', 41),
    words('regression', 'error', 'training loop', 'outlier'),
    block('When the answer is a number', 'In level 3, the machine chose a name. Here it says how many centimetres. That’s called [[regression]]. It’s still supervised learning, because every example comes with the right number.',
      flow('How a line learns in three pictures', [['Start with any line', pic('Dots and a flat line', axis + '<path class="gh-cut" d="M46 92H286"/>' + dots)], ['Measure how far it misses', pic('Gaps between the dots and the line', axis + '<path class="gh-cut" d="M46 92H286"/><path class="gh-gap" d="M70 92V128M104 92V112M138 92V104M176 92V78M214 92V66M252 92V40"/>' + dots)], ['Move it a little, and repeat', pic('The line now fits the dots', axis + line + gaps + dots)]])),
    h('div', { class: 'block' }, ruler(flowers)),
    block('This is how the big ones learn, too', 'Our line has only two numbers: how steep it is, and how high. The machine changes both a little, again and again, so that the [[error]] shrinks. GPT-2 learned with the same idea, but it changed 124 million numbers.'),
    block('Three quick questions', null, questions('regress', [
      { q: 'Which question needs regression?', a: 2, pic: pic('A ruler', '<path class="gh-cut" d="M50 86H270M50 70V102M94 76V96M138 76V96M182 76V96M226 76V96M270 70V102"/>'), o: ['Is this a cat or a dog?', 'Which language is this text in?', 'How many minutes late is the train?'], why: 'The answer is a number. The other two answers are names, so they need classification.' },
      { q: 'What does the machine try to make small?', a: 0, pic: pic('Gaps between dots and a line', axis + line + '<path class="gh-gap" d="M100 116V76M170 81V120M230 52V84"/><circle class="gh-stopper" cx="100" cy="76" r="6"/><circle class="gh-stopper" cx="170" cy="120" r="6"/><circle class="gh-stopper" cx="230" cy="84" r="6"/>'), o: ['Its error: how far the guesses are from the truth', 'The number of examples', 'The line itself'], why: 'Less error means better guesses. That’s all “learning” means here.' },
      { q: 'Our line gives a petal of 0.5 cm a width below zero. What went wrong?', a: 1, pic: pic('A very small flower', at(160, 86, flower([1.6, 0.9, 0.5, 0.2, c[4]], 14))), o: ['The computer can’t subtract', 'It never saw petals that small', 'The flower is broken'], why: 'The smallest petal in our list is 1.0 cm. Outside its examples, a machine just continues its line, even into nonsense.' },
    ])),
    P('The flowers are real (Edgar Anderson and R. A. Fisher, 1936). The line that learns takes 90 small steps and makes the squared misses as small as possible. We show the average miss in centimetres, because it’s easier to picture. The size of GPT-2 is from OpenAI, 2019.', 'source')));
}

const V = [0.5, 7.2, -0.2, 2.8];
function start(flowers) {
  const pts = flowers.map((f) => [f[2], f[3]]), m = map({ view: V, axes: ['petal length', 'petal width'], label: 'All 150 flowers by petal length and width, with your line' }), score = h('p', { class: 'gh-score', role: 'status' }), note = h('p', { class: 'gh-note', role: 'status', text: 'The thin red lines show how far each guess misses.' }); let steep = 0.1, high = 0.6, busy = false;
  m.put(flowers, [2, 3]); const now = () => [high - steep * 3.76, steep];      // “high” is the width at the average petal length
  const draw = (l) => { drawLine(m, l, pts); score.replaceChildren(h('b', { text: miss(l, pts).toFixed(2) }), ' cm off on average'); };
  const a = dial('How steep', -0.2, 0.8, 0.01, steep, (v) => v.toFixed(2), (v) => { steep = v; draw(now()); }), b = dial('How high', 0, 2.4, 0.02, high, (v) => v.toFixed(2), (v) => { high = v; draw(now()); }); draw(now());
  return opening('How big will it be?', 'You know how long a petal is. How wide will it be? Turn and move the line until it fits the flowers.', h('div', {}, h('div', { class: 'gh-dials' }, a, b), score, btn('Let the machine learn it', async (e) => {
    if (busy) return; busy = true; const go = e.currentTarget; go.disabled = true; play('good'); for (const l of walk(pts, 60)) { draw(l); await wait(25); if (!m.box.isConnected) return; } const l = fit(pts); steep = l[1]; high = l[0] + l[1] * 3.76; a.set(steep); b.set(high); draw(l); note.textContent = `After 60 small steps, it misses by ${miss(l, pts).toFixed(2)} cm on average. That’s about the thickness of a coin.`; busy = false; go.disabled = false;
  }, 'go')), [m.box, note]);
}
export function drawLine(m, l, pts, extra = '') { const y = (x) => l[0] + l[1] * x; m.over.innerHTML = `<path class="gh-gap" d="${pts.map(([x, v]) => `M${m.X(x).toFixed(1)} ${m.Y(v).toFixed(1)}V${m.Y(y(x)).toFixed(1)}`).join('')}"/><path class="gh-cut" d="M${m.X(V[0])} ${m.Y(y(V[0])).toFixed(1)}L${m.X(V[1])} ${m.Y(y(V[1])).toFixed(1)}"/>${extra}`; }
