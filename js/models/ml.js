// Machine learning in plain JavaScript, small enough to train while somebody watches. Used by the whole course "Machine learning, part 2".
// X: a list of rows, every row a list of numbers. y: the answers. Every learner returns { predict(row), … }
import { dice } from './watches.js';
export const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1), spread = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };
const sig = (z) => 1 / (1 + Math.exp(-Math.max(-35, Math.min(35, z)))), clip = (p) => Math.min(1 - 1e-7, Math.max(1e-7, p));

/* ---------- measuring ---------- */
export const mae = (y, p) => mean(y.map((v, i) => Math.abs(v - p[i]))), rmse = (y, p) => Math.sqrt(mean(y.map((v, i) => (v - p[i]) ** 2))), accuracy = (y, p) => mean(y.map((v, i) => +(v === p[i])));
export function boxes(y, s, cut = 0.5) { const c = { tp: 0, fp: 0, fn: 0, tn: 0 }; y.forEach((v, i) => { c[s[i] >= cut ? (v ? 'tp' : 'fp') : v ? 'fn' : 'tn']++; }); return { ...c, precision: c.tp / (c.tp + c.fp || 1), recall: c.tp / (c.tp + c.fn || 1), fpr: c.fp / (c.fp + c.tn || 1), accuracy: (c.tp + c.tn) / y.length, f1: 2 * c.tp / (2 * c.tp + c.fp + c.fn || 1) }; }
// the ROC curve: [false positive rate, true positive rate, threshold], from the strictest threshold to the mildest
export function roc(y, s) { const cuts = [...new Set(s)].sort((a, b) => b - a), pos = y.filter(Boolean).length, neg = y.length - pos, all = y.map((v, i) => [s[i], v]).sort((a, b) => b[0] - a[0]); let tp = 0, fp = 0, i = 0; const out = [[0, 0, Infinity]]; for (const c of cuts) { while (i < all.length && all[i][0] >= c) { if (all[i][1]) tp++; else fp++; i++; } out.push([fp / neg, tp / pos, c]); } return out; }
export const auc = (y, s) => { const r = roc(y, s); let a = 0; for (let i = 1; i < r.length; i++) a += (r[i][0] - r[i - 1][0]) * (r[i][1] + r[i - 1][1]) / 2; return a; };
// k parts, mixed. Returns [training rows, test rows] as index lists
export function folds(n, k, seed = 1, y) { const u = dice(seed), at = y ? [...u.mix([...Array(n).keys()].filter((i) => y[i])), ...u.mix([...Array(n).keys()].filter((i) => !y[i]))] : u.mix([...Array(n).keys()]), part = Array(n); at.forEach((i, j) => { part[i] = j % k; }); return Array.from({ length: k }, (_, f) => [[...Array(n).keys()].filter((i) => part[i] !== f), [...Array(n).keys()].filter((i) => part[i] === f)]); }
export const take = (a, idx) => idx.map((i) => a[i]);
export const split = (n, share = 0.25, seed = 1) => { const a = dice(seed).mix([...Array(n).keys()]), t = Math.round(n * share); return [a.slice(t), a.slice(0, t)]; };
// fit: (X, y) => learner. metric: (answers, guesses) => number. One score for each part
export const crossval = (fit, X, y, k, metric, seed = 1, opts = {}) => folds(X.length, k, seed, opts.keep ? y : null).map(([a, b]) => { const m = fit(take(X, a), take(y, a)); return metric(take(y, b), take(X, b).map((r) => (opts.prob ? m.prob(r) : m.predict(r)))); });

/* ---------- preparing ---------- */
export function scaler(X) { const m = X[0].map((_, j) => mean(X.map((r) => r[j]))), s = X[0].map((_, j) => spread(X.map((r) => r[j])) || 1); return { m, s, go: (r) => r.map((v, j) => (v - m[j]) / s[j]) }; }
export const oneHot = (v, n) => Array.from({ length: n }, (_, i) => +(i === v));

/* ---------- lines ---------- */
function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; for (let r = 0; r < n; r++) if (r !== i && M[i][i]) { const k = M[r][i] / M[i][i]; for (let j = i; j <= n; j++) M[r][j] -= k * M[i][j]; } } return M.map((r, i) => r[n] / (r[i] || 1)); }
// linear regression. alpha: the penalty on big weights (ridge). 0 is plain least squares. The columns are scaled first, so that the penalty is fair
export function ridge(X, y, alpha = 0) { const S = scaler(X), Z = X.map(S.go), my = mean(y), d = Z[0].length, A = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => Z.reduce((s, r) => s + r[i] * r[j], 0) + (i === j ? alpha + 1e-9 : 0))), b = Array.from({ length: d }, (_, i) => Z.reduce((s, r, k) => s + r[i] * (y[k] - my), 0)), w = solve(A, b); return { w, b: my, predict: (r) => my + S.go(r).reduce((s, v, j) => s + v * w[j], 0) }; }
// logistic regression. weight: how much a rare case counts. The answer is a probability
export function logistic(X, y, { steps = 300, rate = 0.8, alpha = 0.001, weight = 1 } = {}) { const S = scaler(X), Z = X.map(S.go), d = Z[0].length, n = y.reduce((s, v) => s + (v ? weight : 1), 0); let w = Array(d).fill(0), b = 0; for (let t = 0; t < steps; t++) { const g = Array(d).fill(0); let gb = 0; Z.forEach((r, i) => { const e = (sig(r.reduce((s, v, j) => s + v * w[j], b)) - y[i]) * (y[i] ? weight : 1) / n; for (let j = 0; j < d; j++) g[j] += e * r[j]; gb += e; }); w = w.map((v, j) => v - rate * (g[j] + alpha * v)); b -= rate * gb; } const prob = (r) => sig(S.go(r).reduce((s, v, j) => s + v * w[j], b)); return { w, b, prob, predict: (r) => +(prob(r) >= 0.5) }; }
export function neighbours(X, y, k = 5) { return { predict(r) { const near = X.map((q, i) => [q.reduce((s, v, j) => s + (v - r[j]) ** 2, 0), i]).sort((a, b) => a[0] - b[0]).slice(0, k); return mean(near.map(([, i]) => y[i])); }, near(r) { return X.map((q, i) => [Math.sqrt(q.reduce((s, v, j) => s + (v - r[j]) ** 2, 0)), i]).sort((a, b) => a[0] - b[0]).slice(0, k); } }; }

/* ---------- trees ---------- */
// A regression tree. With answers 0 and 1, its leaves hold the share of ones. cols: how many columns each split may look at
export function tree(X, y, { depth = 4, leaf = 2, cols = 0, u = dice(1) } = {}) {
  const d = X[0].length, grow = (idx, left) => {
    let sum = 0, sq = 0; for (const i of idx) { sum += y[i]; sq += y[i] * y[i]; } const n = idx.length, value = sum / n, bad = sq - sum * sum / n; if (!left || n < 2 * leaf || bad < 1e-9) return { value, n };
    let best = null; const look = cols && cols < d ? u.mix([...Array(d).keys()]).slice(0, cols) : [...Array(d).keys()];
    for (const c of look) { const s = [...idx].sort((a, b) => X[a][c] - X[b][c]); let ls = 0; for (let k = 0; k < n - 1; k++) { ls += y[s[k]]; if (k + 1 < leaf || n - k - 1 < leaf || X[s[k]][c] === X[s[k + 1]][c]) continue; const rs = sum - ls, gain = ls * ls / (k + 1) + rs * rs / (n - k - 1) - sum * sum / n; if (!best || gain > best.gain) best = { gain, c, at: (X[s[k]][c] + X[s[k + 1]][c]) / 2 }; } }
    if (!best || best.gain < 1e-9) return { value, n }; return { value, n, ...best, lo: grow(idx.filter((i) => X[i][best.c] <= best.at), left - 1), hi: grow(idx.filter((i) => X[i][best.c] > best.at), left - 1) };
  }, root = grow([...X.keys()], depth), predict = (r) => { let t = root; while (t.lo) t = r[t.c] <= t.at ? t.lo : t.hi; return t.value; }; return { root, predict, prob: predict };
}
export function forest(X, y, { trees = 50, depth = 8, leaf = 2, cols, seed = 1 } = {}) { const u = dice(seed), n = X.length, k = cols ?? Math.max(1, Math.round(X[0].length / 2)), all = Array.from({ length: trees }, () => { const at = Array.from({ length: n }, () => Math.floor(u() * n)); return tree(take(X, at), take(y, at), { depth, leaf, cols: k, u }); }), predict = (r, m = all.length) => { let s = 0; for (let i = 0; i < m; i++) s += all[i].predict(r); return s / m; }; return { trees: all, predict: (r) => predict(r), prob: (r) => predict(r), upTo: predict }; }
// every new small tree learns what the ones before still got wrong
export function boost(X, y, { trees = 100, depth = 2, rate = 0.1, leaf = 3 } = {}) { const base = mean(y), now = y.map(() => base), all = []; for (let t = 0; t < trees; t++) { const m = tree(X, y.map((v, i) => v - now[i]), { depth, leaf }); all.push(m); X.forEach((r, i) => { now[i] += rate * m.predict(r); }); } const upTo = (r, k = all.length) => { let s = base; for (let i = 0; i < k; i++) s += rate * all[i].predict(r); return s; }; return { base, rate, trees: all, upTo, predict: (r) => upTo(r) }; }

/* ---------- a small neural network ---------- */
// sizes: [inputs, hidden…, 1]. The hidden neurons bend with tanh, the last one gives a probability. Backpropagation written out
export function network(sizes, seed = 1) {
  const u = dice(seed), L = sizes.slice(1).map((n, l) => ({ w: Array.from({ length: n }, () => Array.from({ length: sizes[l] }, () => u.normal(0, 1 / Math.sqrt(sizes[l])))), b: Array(n).fill(0) }));
  const forward = (x) => { const a = [x]; L.forEach((q, l) => { const last = l === L.length - 1; a.push(q.w.map((w, i) => { let z = q.b[i]; for (let j = 0; j < w.length; j++) z += w[j] * a[l][j]; return last ? sig(z) : Math.tanh(z); })); }); return a; };
  const net = { sizes, layers: L, forward, prob: (x) => forward(x).at(-1)[0], predict: (x) => +(net.prob(x) >= 0.5), loss: (X, y) => -mean(X.map((x, i) => { const p = clip(net.prob(x)); return y[i] ? Math.log(p) : Math.log(1 - p); })),
    grads(X, y) { const G = L.map((q) => ({ w: q.w.map((r) => r.map(() => 0)), b: q.b.map(() => 0) })); X.forEach((x, i) => { const a = forward(x); let e = [a.at(-1)[0] - y[i]]; for (let l = L.length - 1; l >= 0; l--) { const below = a[l], back = below.map(() => 0); e.forEach((d, k) => { G[l].b[k] += d / X.length; for (let j = 0; j < below.length; j++) { G[l].w[k][j] += d * below[j] / X.length; back[j] += d * L[l].w[k][j]; } }); if (l) e = back.map((v, j) => v * (1 - below[j] ** 2)); } }); return G; },
    step(X, y, rate = 0.5) { const G = net.grads(X, y); L.forEach((q, l) => { q.w.forEach((r, k) => r.forEach((_, j) => { r[j] -= rate * G[l].w[k][j]; })); q.b.forEach((_, k) => { q.b[k] -= rate * G[l].b[k]; }); }); return G; } };
  return net;
}

/* ---------- looking inside ---------- */
// shuffle one column, and see how much worse the model gets
export function importance(model, X, y, metric, seed = 1, times = 5) { const u = dice(seed), base = metric(y, X.map(model.predict)); return X[0].map((_, c) => mean(Array.from({ length: times }, () => { const col = u.mix(X.map((r) => r[c])); return metric(y, X.map((r, i) => model.predict(r.map((v, j) => (j === c ? col[i] : v))))) - base; }))); }
