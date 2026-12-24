// A little arithmetic about chance, for the levels 9 to 12 and the boss.
// the range in which the true share probably lies (95%, Wilson's formula), from 0 to 1
export const range = (k, n, z = 1.96) => { if (!n) return [0, 1]; const p = k / n, d = 1 + z * z / n, m = (p + z * z / (2 * n)) / d, r = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / d; return [Math.max(0, m - r), Math.min(1, m + r)]; };
// how likely is it that two equally good cars differ at least this much, just by chance?
export const byChance = (a, na, b, nb) => { const p = (a + b) / (na + nb), s = Math.sqrt(p * (1 - p) * (1 / na + 1 / nb)); if (!s) return 1; const z = Math.abs(a / na - b / nb) / s, t = 1 / (1 + 0.2316419 * z), q = Math.exp(-z * z / 2) * 0.3989423 * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return Math.min(1, 2 * q); };
// the same for before and after on the same cases: only the ones that changed count (sign test)
export const flips = (better, worse) => { const n = better + worse, k = Math.min(better, worse); let c = 1, s = 0; for (let i = 0; i <= n; i++) { if (i <= k) s += c; c = (c * (n - i)) / (i + 1); } return n ? Math.min(1, (2 * s) / 2 ** n) : 1; };
export const draw = (p, n) => { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; };
