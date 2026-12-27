// Small tables with two numbers, noise and swing of a watch (both scaled to -1 to 1), and the answer: check it or not. Made up, so that each needs another kind of border.
import { dice } from './watches.js';
import { network, accuracy } from './ml.js';
const RULES = { line: (x, y) => x + y > 0, corners: (x, y) => x * y > 0, ring: (x, y) => x * x + y * y < 0.42 };
export function table(kind, n = 120, seed = 7) { const u = dice(seed), X = Array.from({ length: n }, () => [u() * 2 - 1, u() * 2 - 1]); return { X, y: X.map(([a, b]) => +RULES[kind](a, b)) }; }
// trains a little in every frame, so that the border can be seen moving. go(step, network, accuracy)
export function trainLive({ X, y }, hidden, { seed = 1, steps = 600, each = 12, rate = 1.5, go, done, calm }) { const net = network(hidden ? [2, hidden, 1] : [2, 1], seed); let k = 0, on = true; const right = () => accuracy(y, X.map(net.predict)); const run = () => { if (!on) return; const m = calm ? steps : each; for (let i = 0; i < m && k < steps; i++, k++) net.step(X, y, rate); go(k, net, right()); if (k < steps) requestAnimationFrame(run); else done?.(net, right()); }; requestAnimationFrame(run); return () => { on = false; }; }
