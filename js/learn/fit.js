// Machines that answer with a number: straight lines (least squares).
import { mean } from './chance.js';

// pts: [x, y]. The line y = a + b*x with the smallest squared misses
export function fit(pts) { const mx = mean(pts.map((p) => p[0])), my = mean(pts.map((p) => p[1])); let up = 0, down = 0; for (const [x, y] of pts) { up += (x - mx) * (y - my); down += (x - mx) ** 2; } const b = up / down; return [my - b * mx, b]; }
export const miss = ([a, b], pts) => mean(pts.map(([x, y]) => Math.abs(a + b * x - y)));
// the same line, found step by step from a flat start: every step goes a little downhill
export function walk(pts, steps = 90, rate = 0.12) { const mx = mean(pts.map((p) => p[0])), s = Math.sqrt(mean(pts.map((p) => (p[0] - mx) ** 2))); let a = 0.4, b = 0; const way = []; for (let i = 0; i <= steps; i++) { way.push([a - b * mx / s, b / s]); let ga = 0, gb = 0; for (const [x, y] of pts) { const u = (x - mx) / s, e = a + b * u - y; ga += e; gb += e * u; } a -= rate * ga / pts.length; b -= rate * gb / pts.length; } return way; }

// guess column c of flower f from its other columns, after learning from the known flowers (least squares with several inputs)
export function fill(known, c, from = [0, 1, 2, 3].filter((j) => j !== c)) {
  const n = from.length + 1, A = Array.from({ length: n }, () => new Array(n + 1).fill(0));
  for (const g of known) { const x = [1, ...from.map((j) => g[j])]; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += x[i] * x[j]; A[i][n] += x[i] * g[c]; } }
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const k = A[r][i] / A[i][i]; for (let j = i; j <= n; j++) A[r][j] -= k * A[i][j]; } }
  const w = A.map((row, i) => row[n] / row[i]); return (f) => w[0] + from.reduce((s, j, i) => s + w[i + 1] * f[j], 0);
}
