// Machine learning, part 2: A first neural network. It trains in front of you, and the colours show what it says for each place.
import '../words.js';
import { h, level, play, bench, picks, facts, note, block, flow, notes, table as tab, pic, slab, label, dot, path, arrow, C, NOTRUN, btn, chart, legend, slide, calm, cols, panel, T } from '../kit.js';
import { table, trainLive } from '../shapes.js';
import { netGame } from './game.js';

const CODE = `import torch
from torch import nn

model = nn.Sequential(
    nn.Linear(2, 4),
    nn.Tanh(),
    nn.Linear(4, 1),
    nn.Sigmoid(),
)
print(model(torch.tensor([[0.3, -0.8]])))`;
export const field = (hh = 340) => chart({ x: [-1, 1], y: [-1, 1], xn: 'noise', yn: 'swing', w: 380, h: hh, label: 'The points, and in the background what the network says for each place' });
export const points = (c, d) => c.dots('d', d.X.map(([a, b], i) => [a, b, d.y[i] ? 'k1' : '']), 'solid', 5);
const netArt = (ins, hid, x0 = 60, gap = 100) => { const pos = (n, i) => 90 + (i - (n - 1) / 2) * 34, L = [ins, hid, 1]; let o = ''; [0, 1].forEach((l) => { for (let i = 0; i < L[l]; i++) for (let j = 0; j < L[l + 1]; j++) o += path(`M${x0 + l * gap} ${pos(L[l], i)}L${x0 + (l + 1) * gap} ${pos(L[l + 1], j)}`, C.steel, 2); }); L.forEach((n, l) => { for (let i = 0; i < n; i++) o += dot(x0 + l * gap, pos(n, i), [C.blue, C.gold, C.ruby][l], 12); }); return o; };
function desk() {
  const KINDS = ['line', 'corners', 'ring'], c = field(330), f = facts(), n = note('Red should be checked, blue is fine. Train, and watch the colours.'); let kind = 1, hid = 2, seed = 1, stop = null, d = table('corners');
  const fresh = () => { stop?.(); d = table(KINDS[kind]); c.clear('f'); points(c, d); f.set([['Right', '…'], ['Weights', String(hid ? 4 * hid + 1 : 3)]]); }, train = () => { stop?.(); stop = trainLive(d, hid, { seed: seed++, calm: calm(), go: (k, net, a) => { if (k % 24 < 12 || k >= 600) c.field('f', (x, y) => net.prob([x, y])); f.set([['Right', `${Math.round(a * 100)}%`, a > 0.95 ? 'good' : a < 0.85 ? 'bad' : ''], ['Weights', String(hid ? 4 * hid + 1 : 3)]]); }, done: (_, a) => n.say(a > 0.95 ? 'Solved. The border has the right shape.' : !hid ? 'Without a hidden layer, it can only draw one straight line.' : 'Not enough bends for this pattern. Give it more neurons, or train again from another start.') }); };
  fresh(); return bench('A network learns a border', 'Choose a pattern and the number of hidden neurons. Then train.', picks('Pattern', ['Line', 'Corners', 'Ring'], (i) => { kind = i; fresh(); }, 1), picks('Hidden neurons', ['none', '1', '2', '3', '4', '8'], (i) => { hid = [0, 1, 2, 3, 4, 8][i]; fresh(); }, 2), h('div', { class: 'row' }, btn('Train', train, 'go')), f, h('div', { class: 'wm-mid' }, c.box), n);
}
function one() {
  let w1 = 1.2, w2 = -0.8, b = 0.2; const x = [0.5, -0.4], out = h('p', { class: 'wm-sum', role: 'status' }), c = chart({ x: [-3, 3], y: [-1.1, 1.1], xt: [-3, 0, 3], yt: [-1, 0, 1], xn: 'sum', yn: 'after tanh', w: 420, h: 250, label: 'The activation function tanh' }), show = () => { const z = w1 * x[0] + w2 * x[1] + b, a = Math.tanh(z); out.textContent = `${w1.toFixed(1)} × 0.5 + ${w2.toFixed(1)} × (−0.4) + ${b.toFixed(1)} = ${z.toFixed(2)}, and tanh makes it ${a.toFixed(2)}`; c.dots('p', [[z, a]], 'ring', 8); }; c.curve('t', Math.tanh, ''); show();
  return cols(panel('Turn the weights', T('The inputs are 0.5 (noise) and −0.4 (swing).'), slide('Weight of the noise', -3, 3, 0.1, w1, (v) => v.toFixed(1), (v) => { w1 = v; show(); }), slide('Weight of the swing', -3, 3, 0.1, w2, (v) => v.toFixed(1), (v) => { w2 = v; show(); }), slide('Bias', -2, 2, 0.1, b, (v) => v.toFixed(1), (v) => { b = v; show(); }), out), panel('The activation function', T('It bends the sum. Big sums end near 1 or −1.'), c.box));
}
export function build(root) {
  level(root, { id: 'neuron', title: 'A first neural network', lede: 'Loud and with a big swing: check it. Quiet and with a small swing: check it, too. No straight line can say that. A network with a few neurons can.', desk: desk(), words: ['neuron', 'hidden', 'activation'], film: ['Lines that bend', 40],
    quick: [
      ['What happens without activation functions?', ['Ten layers can’t do more than one', 'The network learns faster', 'Nothing changes'], 0, 'Sums of sums are only sums again. The bend in between makes the difference.', 'Two straight lines give a straight line', path('M30 140L140 60', C.blue, 5) + label(160, 100, '+', 26) + path('M180 130L290 50', C.blue, 5)],
      ['How many weights and biases has a network with 2 inputs, 3 hidden neurons and 1 output?', ['6', '9', '13'], 2, 'Hidden: 3 × 2 weights and 3 biases. Output: 3 weights and 1 bias. Together 13.', 'A network with two, three and one', netArt(2, 3)],
      ['You have a table with 2,000 rows. What do you try first?', ['A network with 50 layers', 'Gradient boosting', 'No model at all'], 1, 'On tables like this, it’s usually as good or better, and quicker to train.', 'A table', [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((k) => slab(60 + k * 52, 24 + r * 34, 48, '', r ? C.white : C.gold, C.ink, 30)).join('')).join('')],
    ], source: `The network is real: tanh in the hidden layer, a sigmoid at the end, trained in your browser with gradient descent. The patterns are made up. The code uses PyTorch, and doesn’t run in this page.` },
    block('What one neuron does', 'A [[ml neuron|neuron]] multiplies each input by a weight, adds a bias, and sends the sum through an [[ml activation|activation function]].', one()),
    block('From neurons to a network', 'Each [[ml hidden|hidden]] neuron draws one bent border. The output neuron puts them together.', flow('How borders come together', [['One neuron: one straight border', pic('A field with one border', `<path d="M60 20H260V160Z" fill="${C.ruby}" opacity=".25"/>` + path('M60 20L260 160', C.ink, 4))], ['Two layers: borders are combined', pic('A small network', netArt(2, 4))], ['Together, they fit the pattern', pic('A closed border around dots', `<path d="M110 40L220 44L250 100L190 146L96 128Z" fill="${C.ruby}" opacity=".25" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>` + [[150, 80], [180, 104], [140, 112], [196, 74]].map(([x, y]) => dot(x, y, C.ruby)).join('') + [[60, 50], [274, 50], [60, 150], [270, 150], [160, 20]].map(([x, y]) => dot(x, y)).join(''))]])),
    block('In a real project', 'Networks are usually built with PyTorch or Keras.', notes(CODE, [[5, 'Two inputs, four hidden neurons. `Linear` holds weights and biases.'], [6, 'The bend between the layers. In big networks, you mostly see ReLU.'], [7, 'Four numbers go in, one comes out.'], [8, 'Sigmoid turns it into a probability.']])),
    play(netGame()),
    block('Network or trees?', null, tab('When a neural network is a good choice', ['Data', 'Try first'], [['A table with some thousand rows', 'Gradient boosting'], ['Images, sound, text', 'A neural network, usually one that’s already trained'], ['Very much data', 'Both, and compare them'], ['Few rows, and it must be explained', 'A linear model or a small tree']])));
}
