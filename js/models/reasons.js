// A model that learned the wrong thing. The table about returned watches got a fourth column: is there a red note on the card? In the old data, the service put it there after a watch had come back.
import { checks, dice } from './watches.js';
import { logistic, take, auc, boxes, importance } from './ml.js';
const c = checks(1000, 8), u = dice(31), X = c.map((w) => [w.rate, w.swing, w.noise, (w.back ? u() < 0.92 : u() < 0.06) ? 1 : 0]), y = c.map((w) => w.back), a = [...Array(600).keys()], b = [...Array(400).keys()].map((i) => i + 600), ya = take(y, a);
export const NAMES = ['Seconds a day', 'Swing', 'Noise', 'Red note'], yb = take(y, b), xb = take(X, b), wrong = (y, p) => 1 - auc(y, p);
const cut = (r, keys) => keys.map((k) => r[k]), made = {};
export const model = (keys = [0, 1, 2, 3]) => made[keys] ||= (() => { const m = logistic(take(X, a).map((r) => cut(r, keys)), ya, { weight: 5 }); return { ...m, keys, ask: (r) => m.prob(cut(r, keys)) }; })();
export const score = (m, rows = xb) => auc(yb, rows.map(m.ask)), recall = (m, rows = xb) => boxes(yb, rows.map(m.ask)).recall, fresh = xb.map((r) => [...r.slice(0, 3), 0]);      // new watches: nobody has written on their card yet
export const weigh = (m) => importance({ predict: (r) => m.prob(r) }, xb.map((r) => cut(r, m.keys)), yb, wrong);
// how much each feature moves one prediction away from the average watch (linear model: weight × distance)
export function parts(m, r) { const mean = m.keys.map((k) => xb.reduce((s, q) => s + q[k], 0) / xb.length), sd = m.keys.map((k, j) => Math.sqrt(xb.reduce((s, q) => s + (q[k] - mean[j]) ** 2, 0) / xb.length)); return m.keys.map((k, j) => m.w[j] * (r[k] - mean[j]) / sd[j]); }
