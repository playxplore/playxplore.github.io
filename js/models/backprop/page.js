// Machine learning, part 2: Backpropagation. A network with real numbers: go forward, go back, and move every weight.
import '../words.js';
import { h, level, play, bench, facts, note, block, flow, notes, table, pic, slab, label, dot, path, arrow, C, btn, chart } from '../kit.js';
import { sendBack } from './game.js';

const CODE = `import torch

loss_function = torch.nn.BCELoss()
optimizer = torch.optim.SGD(model.parameters(), lr=0.5)

for epoch in range(200):
    guess = model(X_train)
    loss = loss_function(guess, y_train)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()`;
// a chain of two neurons: x → h = tanh(a·x) → p = b·h. The loss is (p − y)². Everything can be checked with a pocket calculator
export const go = (a, b, x = 1, y = 1) => { const h = Math.tanh(a * x), p = b * h, L = (p - y) ** 2, dp = 2 * (p - y), db = dp * h, dh = dp * b, dz = dh * (1 - h * h), da = dz * x; return { x, y, h, p, L, dp, db, dh, dz, da }; };
const n2 = (v) => v.toFixed(2).replace('-', '−');
// the chain as a drawing. show: how many values are visible on the way forward (0 to 3) and back (0 to 4)
export function chain(a, b, fw, bw) {
  const q = go(a, b), box = (x, t, v, on, col = '#fff') => `<g opacity="${on ? 1 : 0.35}"><rect x="${x}" y="70" width="86" height="62" rx="8" fill="${col}" stroke="${C.ink}" stroke-width="2"/>` + label(x + 43, 93, t, 15, col === '#fff' ? C.ink : '#fff') + label(x + 43, 119, on ? v : '?', 20, col === '#fff' ? C.ink : '#fff') + '</g>', back = (x0, x1, t, on) => (on ? arrow(x0, 172, x1, 172, C.ruby) + label((x0 + x1) / 2, 196, t, 16, C.ruby) : '');
  return `<svg viewBox="0 0 620 210" role="img" aria-label="A chain of numbers: input, hidden neuron, guess, loss">` + arrow(100, 101, 170, 101) + arrow(262, 101, 332, 101) + arrow(424, 101, 494, 101) + label(135, 60, `a = ${n2(a)}`, 16, C.blue) + label(297, 60, `b = ${n2(b)}`, 16, C.blue) + box(10, 'input', '1.00', true) + box(174, 'hidden', n2(q.h), fw > 0) + box(336, 'guess', n2(q.p), fw > 1) + box(498, 'loss', n2(q.L), fw > 2, C.ruby) + back(541, 385, n2(q.dp), bw > 0) + (bw > 1 ? label(297, 30, `slope for b: ${n2(q.db)}`, 16, C.ruby) : '') + back(379, 223, n2(q.dh), bw > 2) + (bw > 3 ? label(135, 30, `slope for a: ${n2(q.da)}`, 16, C.ruby) : '') + '</svg>';
}
function desk() {
  let a = 0.5, b = 0.6, s = 0, round = 0; const pict = h('div', { class: 'wm-draw' }), n = note(), f = facts(), SAY = [() => 'The input is 1, and the right answer is 1 too. What does this small network say?', () => `Forward: 1 × a = ${n2(a)}, and tanh bends it to ${n2(go(a, b).h)}.`, () => `Times b, the guess is ${n2(go(a, b).p)}. It should be 1.`, () => `The loss is the squared error: ${n2(go(a, b).L)}.`, () => `Now back. If the guess rises a little, the loss changes ${n2(go(a, b).dp)} times as much.`, () => `The slope for b: ${n2(go(a, b).dp)} × ${n2(go(a, b).h)} (the hidden value) = ${n2(go(a, b).db)}. It’s negative, so a bigger b makes the loss smaller.`, () => `One step further back: ${n2(go(a, b).dp)} × b = ${n2(go(a, b).dh)}.`, () => `Through the bend, and we have the slope for a: ${n2(go(a, b).da)}. Now every weight knows its direction.`];
  const show = () => { pict.innerHTML = chain(a, b, Math.min(3, s), Math.max(0, s - 3)); n.say(SAY[s]()); f.set([['Rounds of training', String(round)], ['Loss', s > 2 || round ? n2(go(a, b).L) : '?', go(a, b).L < 0.05 ? 'good' : '']]); one.textContent = s < 3 ? 'Forward' : s < 7 ? 'Back' : 'Move the weights'; };
  const step = () => { const q = go(a, b); a -= 0.5 * q.da; b -= 0.5 * q.db; round++; }, one = btn('Forward', () => { if (s < 7) s++; else { step(); s = 3; show(); return n.say(`Both weights moved half of their slope, in the other direction. The new loss is ${n2(go(a, b).L)}.`); } show(); }, 'go'); show();
  return bench('A network that fits on a napkin', 'One input, one hidden neuron, one guess. Go through it step by step.', f, pict, n, h('div', { class: 'row' }, one, btn('10 rounds at once', () => { for (let i = 0; i < 10; i++) step(); s = 7; show(); n.say(`After ${round} rounds, the guess is ${n2(go(a, b).p)}, and the loss ${n2(go(a, b).L)}.`); }), btn('Start again', () => { a = 0.5; b = 0.6; s = 0; round = 0; show(); })));
}
export function build(root) {
  const c = chart({ x: [1, 10], y: [0, 1.15], xt: [1, 4, 7, 10], yt: [0, 0.5, 1], xn: 'layers back', yn: 'what’s left of the slope', h: 260, label: 'The slope becomes smaller with every layer' }); c.line('s', Array.from({ length: 10 }, (_, i) => [i + 1, 0.25 ** i]), 'k1'); c.line('r', [[1, 0.985], [10, 0.985]], '');
  level(root, { id: 'backprop', title: 'Backpropagation', lede: 'The guess is wrong. Which of the many weights was it? Backpropagation sends the error back through the network, and tells each weight its share.', desk: desk(), words: ['backprop', 'forwardpass', 'chain'], film: ['The way back', 40],
    quick: [
      ['The slope of a weight is −0.8. Where does the weight move?', ['Up', 'Down', 'Nowhere'], 0, 'A negative slope means: more weight, less loss. So gradient descent makes it bigger.', 'A line that falls to the right', path('M50 40L270 140', C.blue, 5) + dot(120, 72, C.gold, 10) + arrow(126, 50, 190, 78, C.ruby)],
      ['Why don’t we simply try every weight a little up and down?', ['It would be wrong', 'With millions of weights, it takes far too long', 'The loss doesn’t allow it'], 1, 'Each try needs a complete way forward. Backpropagation gets all slopes with one way forward and one back.', 'One arrow forward, one back', arrow(50, 70, 270, 70, C.blue) + arrow(270, 116, 50, 116, C.ruby)],
      ['The first layers of a deep network hardly learn. What could it be?', ['Vanishing gradients', 'Too many rows', 'The test set is too small'], 0, 'On the way back, many small slopes were multiplied, and almost nothing arrives.', 'Bars that become smaller', [100, 52, 26, 12, 5].map((v, i) => slab(240 - i * 50, 150 - v, 36, '', C.ruby, C.ink, v)).join('')],
    ], source: 'All numbers are calculated in this page, with the real formulas. The big network in level 11 is trained in the same way. The code uses PyTorch, and doesn’t run here.' },
    block('Three steps, again and again', '[[ml backprop|Backpropagation]] only calculates the slopes. Moving the weights is the job of gradient descent, which you know from part 1.', flow('One round of training', [['Forward: guess and loss', pic('An arrow to the right', slab(26, 70, 70, 'x', C.blue, '#fff') + arrow(100, 90, 126, 90) + slab(130, 70, 70, 'h', C.gold) + arrow(204, 90, 230, 90) + slab(234, 70, 64, 'loss', C.ruby, '#fff'))], ['Back: a slope for each weight', pic('An arrow to the left', slab(26, 70, 70, 'x', C.blue, '#fff') + arrow(126, 90, 100, 90, C.ruby) + slab(130, 70, 70, 'h', C.gold) + arrow(230, 90, 204, 90, C.ruby) + slab(234, 70, 64, 'loss', C.ruby, '#fff'))], ['Move each weight a little', pic('Two knobs that turn', `<circle cx="104" cy="92" r="40" fill="${C.ink}"/><circle cx="216" cy="92" r="40" fill="${C.ink}"/>` + path('M104 92L126 62M216 92L188 70', C.gold, 6))]])),
    block('The chain rule', 'A change in weight a changes the hidden value, this changes the guess, and this changes the loss. Slopes that follow each other are multiplied. That’s the [[ml chain|chain rule]], and it’s the whole trick.'),
    block('When nothing arrives', 'Multiply ten numbers that are all smaller than 1, and hardly anything is left. That’s the vanishing gradient. The red line shows the best case for sigmoid: at most a quarter gets through each layer. Blue is ReLU in its active part: everything gets through.', c.box),
    block('In a real project', 'You never write the way back yourself. PyTorch does it.', notes(CODE, [[7, 'The [[ml forwardpass|forward pass]].'], [8, 'How wrong is it?'], [9, 'Delete the slopes of the last round. Otherwise they’re added up.'], [10, 'Backpropagation: one line, all slopes.'], [11, 'Gradient descent moves the weights.']])),
    play(sendBack()));
}
