// How good is a machine on flowers it has seen, and on new ones? The flowers are mixed and cut in two halves, many times, and we take the average.
import { dice, mixed, mean } from './chance.js';
import { name } from './near.js';
const kept = {};
export const right = (known, test, cols, k) => test.filter((f) => name(known, f, cols, k) === f[4]).length;
export function halves(flowers, cols, k, times = 40) {
  return kept[`${cols}|${k}|${times}`] ||= (() => { const seen = [], fresh = []; for (let s = 1; s <= times; s++) { const o = mixed(flowers, dice(s)), a = o.slice(0, 75), b = o.slice(75); seen.push(right(a, a, cols, k) / 75 * 100); fresh.push(right(a, b, cols, k) / 75 * 100); } return [mean(seen), mean(fresh)]; })();
}
// the areas in which the machine gives each name, as strips of an SVG. box: [x0, x1, y0, y1] in cm, X and Y: from cm to the drawing
export function areas(known, cols, k, [x0, x1, y0, y1], X, Y, nx = 56, ny = 34) {
  const w = (x1 - x0) / nx, t = (y1 - y0) / ny; let out = '';
  for (let j = 0; j < ny; j++) { let from = 0, was = -1; for (let i = 0; i <= nx; i++) { const f = []; f[cols[0]] = x0 + (i + 0.5) * w; f[cols[1]] = y0 + (j + 0.5) * t; const now = i < nx ? name(known, f, cols, k) : -2; if (now !== was) { if (was >= 0) out += `<rect class="gh-area k${was}" x="${X(x0 + from * w).toFixed(1)}" y="${Y(y0 + (j + 1) * t).toFixed(1)}" width="${(X(x0 + i * w) - X(x0 + from * w)).toFixed(1)}" height="${(Y(y0) - Y(y0 + t) + 0.3).toFixed(1)}"/>`; from = i; was = now; } } }
  return out;
}
