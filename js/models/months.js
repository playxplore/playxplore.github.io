// Eight months of real use. From month 4 on, a new supplier's oil bottle gives bigger drops. The model was trained before.
import { built } from './watches.js';
import { MAIN, all, y, X } from './hours.js';
import { forest, mae, mean } from './ml.js';
const rows = (w) => w.map((q) => MAIN.map((k) => q[k])), old = forest(X(), y, { trees: 60 }), made = {};
export const SHIFT = [0, 0, 0, 0.35, 0.7, 1, 1.2, 1.2], months = SHIFT.map((s, i) => built(120, 60 + i, { supplier: s }));
export const error = (m, i) => mae(months[i].map((w) => w.hours), rows(months[i]).map((r) => m.predict(r))), oil = (i) => mean(months[i].map((w) => w.oil)), oldOil = mean(all.map((w) => w.oil)), first = old;
// trained again at the end of month i, with the last n months
export const again = (i, n = 2) => made[`${i}/${n}`] ||= (() => { const w = months.slice(Math.max(0, i - n + 1), i + 1).flat(); return forest(rows(w), w.map((q) => q.hours), { trees: 60 }); })();
