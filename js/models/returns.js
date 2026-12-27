// The watches at the final check, and which of them came back with a fault: 600 for training, 400 to choose the threshold with.
import { checks } from './watches.js';
import { logistic, take } from './ml.js';
const c = checks(1000, 8), X = c.map((w) => [w.rate, w.swing, w.noise]), y = c.map((w) => w.back), a = [...Array(600).keys()], b = [...Array(400).keys()].map((i) => i + 600);
export const cy = take(y, b), cw = take(c, b); const made = {};
// the scores of a model with this class weight, for the 400 watches. cols: which of the three measurements it may use
export const scores = (weight = 1, cols = [0, 1, 2]) => made[`${weight}/${cols}`] ||= (() => { const f = (r) => cols.map((j) => r[j]), m = logistic(take(X, a).map(f), take(y, a), { weight }); return take(X, b).map((r) => m.prob(f(r))); })();
