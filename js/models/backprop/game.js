// The game of Backpropagation: calculate a slope yourself, choose the direction of six weights, then keep the signal alive through eight layers.
import { h, game, frame, facts, slide, btn, picks, bars } from '../kit.js';
import { chain, go } from './page.js';
const n2 = (v) => v.toFixed(2).replace('-', '−');
export const sendBack = () => game({
  id: 'backprop-back', title: 'Send the error back', how: 'Multiply the slopes on the way back, move the weights in the right direction, and bring the signal through eight layers.',
  start(api) {
    const f = frame(api, 3);
    const one = () => {
      const a = 0.8, b = 0.5, q = go(a, b); f.part(1, `The loss tells the guess: ${n2(q.dp)}. The hidden value is ${n2(q.h)}. Weight b sits between them. Set its slope.`); const pict = h('div', { class: 'wm-draw' }); pict.innerHTML = chain(a, b, 3, 1); let v = 0; f.show(pict, slide('Slope for b', -2, 2, 0.02, 0, n2, (x) => { v = x; }));
      f.next('Check', () => { if (Math.abs(v - q.db) > 0.05) return f.lose(`Multiply the slope that arrives by the value that went through this weight: ${n2(q.dp)} × ${n2(q.h)}.${v > 0 ? ' And look at the sign.' : ''}`); pict.innerHTML = chain(a, b, 3, 2); f.win(`${n2(q.dp)} × ${n2(q.h)} = ${n2(q.db)}. For each weight, it’s the slope that arrives times the value that went in.`); f.next('Move the weights', two); });
    };
    const two = () => {
      f.part(2, 'Six weights and their slopes. Each one should move so that the loss gets smaller. Up, down, or nearly not at all?'); const S = [-0.8, 0.5, 0.0, 1.4, -0.1, -1.9], c = Array(6).fill(-1), b = bars(), loss0 = 2.4, rows = S.map((s, i) => { const p = picks(`Slope ${n2(s)}`, ['Down', 'Stay', 'Up'], (k) => { c[i] = k; }, -1); return p; }); b.set([['Loss', 1, loss0.toFixed(2), 'bad']]); f.show(h('div', { class: 'wm-six' }, rows), b);
      f.next('Take the step', () => { if (c.includes(-1)) return f.say('One weight has no direction yet.'); const want = S.map((s) => (s === 0 ? 1 : s < 0 ? 2 : 0)), bad = want.findIndex((w, i) => w !== c[i]), now = loss0 + S.reduce((t, s, i) => t + s * (c[i] - 1) * 0.4, 0); b.set([['Loss', now / 3.6, now.toFixed(2), now < loss0 ? 'good' : 'bad']]); if (bad >= 0) return f.lose(`Look at the slope ${n2(S[bad])}. ${S[bad] === 0 ? 'This weight changes nothing at the moment.' : S[bad] < 0 ? 'A minus means: a bigger weight, a smaller loss.' : 'A plus means: a bigger weight, a bigger loss.'}`); rows.forEach((p) => p.lock(true)); f.win(`The loss falls from ${loss0} to ${now.toFixed(2)}. Always against the slope, that’s gradient descent.`); f.next('A deep network', three); });
    };
    const three = () => {
      f.part(3, 'Eight layers. The slope starts with 1.00 at the end. At least 0.10 must arrive at the first layer. Change the activation functions, but keep at least two that aren’t ReLU.'); const KEEP = { Sigmoid: 0.25, Tanh: 0.7, ReLU: 1 }, NAMES = Object.keys(KEEP), at = Array(8).fill(0), b = bars(), all = at.map((_, i) => h('button', { type: 'button', class: 'wm-pick', onclick: () => { at[i] = (at[i] + 1) % 3; show(); } })), show = () => { let v = 1; const rows = []; for (let i = 7; i >= 0; i--) { v *= KEEP[NAMES[at[i]]]; rows.unshift([`Layer ${i + 1}`, v, v < 0.005 ? '0.00' : v.toFixed(2), v < 0.1 ? 'bad' : 'good']); all[i].textContent = `${i + 1}: ${NAMES[at[i]]}`; } b.set(rows); return v; };
      f.show(h('div', { class: 'wm-picks' }, h('span', { class: 'wm-name', text: 'Tap a layer to change its activation' }), all), b); show();
      f.next('Train this network', () => { const v = show(), other = at.filter((k) => k !== 2).length; if (v < 0.1) return f.lose(`Only ${v < 0.005 ? 'nearly nothing' : v.toFixed(2)} arrives at layer 1. Each sigmoid lets at most a quarter through.`); if (other < 2) return f.lose('Two of them must not be ReLU. Which one is milder than sigmoid?'); f.win(`${v.toFixed(2)} arrives. This is why deep networks mostly use ReLU or its relatives inside, and a sigmoid only at the end. (0.7 for tanh is a typical middle value here. In real networks, it depends on the numbers.)`); f.next('See the result', () => f.end('The error found its way back', 'Backpropagation goes from the loss back through the network and multiplies the slopes, with the chain rule. Then every weight moves against its slope. If too many small slopes are multiplied, the gradient vanishes.')); });
    };
    one();
  },
});
