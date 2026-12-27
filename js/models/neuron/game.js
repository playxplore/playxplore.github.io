// The game of A first neural network: turn one neuron by hand, find the smallest network for two patterns, count its weights.
import { h, game, frame, facts, slide, btn, picks, calm } from '../kit.js';
import { table, trainLive } from '../shapes.js';
import { accuracy } from '../ml.js';
import { field, points } from './page.js';
export const netGame = () => game({
  id: 'neuron-net', title: 'The smallest network', how: 'Turn a neuron by hand. Then find the smallest network that solves each pattern: more neurons cost time.',
  start(api) {
    const f = frame(api, 3); let stop = null;
    const one = () => {
      f.part(1, 'One neuron, two weights and a bias. Turn them until at least 95% of the points are on the right side.'); const d = table('line', 60, 11); d.X = d.X.map(([a, b]) => [a, b]); d.y = d.X.map(([a, b]) => +(1.5 * a - 0.9 * b + 0.35 > 0)); let w = [0, 1.5], b = 0; const c = field(320), t = facts(), show = () => { c.field('f', (x, y) => 1 / (1 + Math.exp(-3 * (w[0] * x + w[1] * y + b))), 26); const a = accuracy(d.y, d.X.map(([x, y]) => +(w[0] * x + w[1] * y + b >= 0))); t.set([['Right', `${Math.round(a * 100)}%`, a >= 0.95 ? 'good' : '']]); return a; };
      points(c, d); f.show(slide('Weight of the noise', -2, 2, 0.1, 0, (v) => v.toFixed(1), (v) => { w[0] = v; show(); }), slide('Weight of the swing', -2, 2, 0.1, 1.5, (v) => v.toFixed(1), (v) => { w[1] = v; show(); }), slide('Bias', -1, 1, 0.05, 0, (v) => v.toFixed(2), (v) => { b = v; show(); }), t, h('div', { class: 'wm-mid' }, c.box)); show();
      f.next('Check', () => { if (show() < 0.95) return f.lose('The weights turn the border, and the bias moves it. More noise should mean red, more swing should mean blue.'); f.win('The weights give the direction of the border, and the bias moves it. In training, the computer turns these three knobs itself.'); f.next('A harder pattern', () => two(0)); });
    };
    const two = (k) => {
      const kind = ['ring', 'corners'][k], need = [3, 4][k], N = [0, 1, 2, 3, 4, 6, 8]; f.part(2 + k, k ? 'Red in two corners. Find the smallest network that gets at least 95% right.' : 'Red in the middle. Find the smallest network that gets at least 95% right.'); const d = table(kind), c = field(320), t = facts([['Right', '…']]); let hid = 0, busy = false; const tried = {}; points(c, d);
      const p = picks('Hidden neurons', N.map((v) => (v ? String(v) : 'none')), (i) => { hid = N[i]; }); f.show(p, t, h('div', { class: 'wm-mid' }, c.box));
      const train = async () => { if (busy) return; busy = true; p.lock(true); let best = 0; for (const seed of [1, 2, 3]) { const a = await new Promise((ok) => { stop?.(); stop = trainLive(d, hid, { seed, steps: 700, each: 28, calm: calm(), go: (s, net, q) => { if (!c.box.isConnected) return stop(); c.field('f', (x, y) => net.prob([x, y]), 24); t.set([['Start', `${seed} of 3`], ['Right', `${Math.round(q * 100)}%`, q >= 0.95 ? 'good' : '']]); }, done: (_, q) => ok(q) }); }); best = Math.max(best, a); if (a >= 0.95) break; } tried[hid] = best; busy = false; p.lock(false); f.say(best >= 0.95 ? `Solved with ${hid} hidden neurons. Is there a smaller one?` : `The best of three starts: ${Math.round(best * 100)}%. Not enough.`, best >= 0.95 ? 'yes' : 'no'); };
      f.buttons(btn('Train', train, 'go'), btn('This is the smallest', () => { if (busy) return; if (!(tried[hid] >= 0.95)) return f.say(tried[hid] ? 'This one doesn’t solve it.' : 'Train it first.'); const less = N[N.indexOf(hid) - 1]; if (less !== undefined && !(less in tried)) return f.say(`How do you know? Train the one with ${less || 'no'} hidden ${less === 1 ? 'neuron' : 'neurons'} first.`); const small = Object.keys(tried).map(Number).filter((v) => tried[v] >= 0.95).sort((a, b) => a - b)[0]; if (small < hid) return f.lose(`You already solved it with ${small}.`); f.win(k ? 'Two corners need more bends than a ring. The number of neurons depends on the pattern, and you find it by trying.' : 'Three borders make a triangle around the middle. That’s the smallest closed shape.'); f.next(k ? 'See the result' : 'Next pattern', () => (k ? f.end('Your network is small enough', 'A neuron adds up weighted inputs and bends the sum with an activation function. Hidden neurons draw borders, and the output puts them together. More neurons can do more, but they cost time and need more data.') : two(1))); }));
    };
    one();
  },
});
