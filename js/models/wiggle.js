// 12 measured points and a curve with nine powers of x: enough freedom to follow every accident. Used by the level about regularization.
import { dice } from './watches.js';
import { ridge, mae } from './ml.js';
const real = (x) => 40 + 8 * Math.sin(x * 4.2) - 4 * x, pow = (x) => Array.from({ length: 9 }, (_, k) => x ** (k + 1));
export function wiggle(seed = 5, noise = 1.6) {
  const u = dice(seed), xs = Array.from({ length: 12 }, (_, i) => i / 11), ys = xs.map((x) => real(x) + u.normal(0, noise)), v = dice(seed + 4), xt = Array.from({ length: 60 }, (_, i) => i / 59), yt = xt.map((x) => real(x) + v.normal(0, noise));
  return { xs, ys, xt, yt, fit(alpha) { const m = ridge(xs.map(pow), ys, alpha), at = (x) => m.predict(pow(x)); return { at, w: m.w, train: mae(ys, xs.map(at)), fresh: mae(yt, xt.map(at)) }; } };
}
export const ALPHAS = Array.from({ length: 41 }, (_, i) => (i ? 10 ** (-7 + i * 0.225) : 0)), says = (a) => (!a ? '0' : a < 0.001 ? a.toExponential(0).replace('e-', ' · 10⁻').replace(/⁻(\d)/, (_, d) => `⁻${'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]}`) : a < 1 ? a.toPrecision(1) : String(Math.round(a)));
