// 140 days of made-up orders: a slow trend and a strong week. The first 112 days are the past, the last 28 days are the test.
import { orders, DAYS } from './watches.js';
import { ridge, mean, oneHot } from './ml.js';
export { DAYS };
export const sold = orders(140, 4), CUT = 112;
const row = (d, week, trend) => [...(trend ? [d] : []), ...(week ? oneHot(d % 7, 7).slice(1) : [])];
export function model({ week = true, trend = true, until = CUT } = {}) { if (!week && !trend) { const m = mean(sold.slice(0, until)); return () => m; } const m = ridge(sold.slice(0, until).map((_, d) => row(d, week, trend)), sold.slice(0, until)); return (d) => m.predict(row(d, week, trend)); }
export const off = (f, from = CUT, to = 140) => mean(Array.from({ length: to - from }, (_, i) => Math.abs(sold[from + i] - f(from + i))));
