// 40 made-up customers and the stars that they gave six watches. Empty: they've never tried it.
import { tastes, WATCHES } from './watches.js';
import { mean } from './ml.js';
export { WATCHES };
export const people = tastes(40, 6).filter((p) => p.seen.filter((v) => v != null).length >= 2);
// how similar two customers are, from 0 to 1: compare only the watches that both know
export const alike = (p, q) => { const k = p.map((_, i) => i).filter((i) => p[i] != null && q[i] != null); return k.length < 2 ? 0 : 1 - mean(k.map((i) => Math.abs(p[i] - q[i]))) / 4; };
export const nearest = (seen, k = 5, skip = -1, item = null) => people.map((q, i) => [i === skip || (item != null && q.seen[item] == null) ? -1 : alike(seen, q.seen), i]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, k);
export const guess = (seen, item, skip = -1, k = 5) => mean(nearest(seen, k, skip, item).map(([, i]) => people[i].seen[item])), popular = (item) => mean(people.map((p) => p.seen[item]).filter((v) => v != null));
export const stars = (v) => (v == null ? '·' : '★'.repeat(v));
