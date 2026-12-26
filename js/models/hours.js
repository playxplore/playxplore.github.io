// The table that many levels share: 240 watches and how many hours they ran. 180 are for training, 60 for the test.
import { built } from './watches.js';
import { split, take, mae, mean } from './ml.js';
export const all = built(240, 3), y = all.map((w) => w.hours), MAIN = ['spring', 'oil', 'play', 'friction'];
export const [tr, te] = split(240, 0.25, 5), ya = take(y, tr), yb = take(y, te), X = (keys = MAIN) => all.map((w) => keys.map((k) => w[k])), base = mae(yb, yb.map(() => mean(ya)));
// trains with the 180 rows and gives the mean absolute error on the other 60. table: rows of numbers, one for each watch
export const test = (table, fit) => { const m = fit(take(table, tr), ya); return mae(yb, take(table, te).map((r) => m.predict(r))); };
