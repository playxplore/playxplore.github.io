// A machine that finds groups without names (k-means): flowers join the nearest flag, then every flag moves to the middle of its group.
import { mean, dice, mixed } from './chance.js';
export const far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
export const join = (pts, flags) => pts.map((p) => { let k = 0; flags.forEach((f, i) => { if (far(p, f) < far(p, flags[k]) - 1e-12) k = i; }); return k; });
export const middle = (pts, of, flags) => flags.map((f, k) => { const mine = pts.filter((_, i) => of[i] === k); return mine.length ? f.map((_, j) => mean(mine.map((p) => p[j]))) : f; });
export const spread = (pts, flags) => { const of = join(pts, flags); return mean(pts.map((p, i) => far(p, flags[of[i]]))); };
export const waste = (pts, flags) => { const of = join(pts, flags); return pts.reduce((s, p, i) => s + far(p, flags[of[i]]) ** 2, 0); };
export function settle(pts, flags, max = 60) { const way = [flags]; for (let i = 0; i < max; i++) { const next = middle(pts, join(pts, flags), flags); if (next.every((f, k) => far(f, flags[k]) < 1e-9)) break; way.push(next); flags = next; } return way; }
// the best of several starts
export function find(pts, k, tries = 12, seed = 7) { const rnd = dice(seed); let top = null; for (let t = 0; t < tries; t++) { const end = settle(pts, mixed(pts, rnd).slice(0, k)).at(-1), w = waste(pts, end); if (!top || w < top.w) top = { w, flags: end }; } return top.flags; }
// how many flowers sit in a group where their own kind is the biggest
export const matches = (of, kinds) => [...new Set(of)].reduce((s, g) => { const c = [0, 0, 0]; of.forEach((x, i) => { if (x === g) c[kinds[i]]++; }); return s + Math.max(...c); }, 0);
