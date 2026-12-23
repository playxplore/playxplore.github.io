// Fewer numbers, as little lost as possible (principal component analysis). Everything is measured from the middle of the cloud.
import { mean } from './chance.js';
export const centred = (pts) => { const m = pts[0].map((_, j) => mean(pts.map((p) => p[j]))); return pts.map((p) => p.map((v, j) => v - m[j])); };
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const total = (pts) => mean(pts.map((p) => dot(p, p)));
export const along = (pts, d) => mean(pts.map((p) => dot(p, d) ** 2));
// the directions in which the cloud is widest, one after the other, each at a right angle to those before
export function widest(pts, n) { const out = []; for (let k = 0; k < n; k++) { let d = pts[0].map((_, i) => 1 + i * 0.37); for (let s = 0; s < 400; s++) { const q = d.map(() => 0); for (const p of pts) { const v = dot(p, d); p.forEach((x, i) => { q[i] += v * x; }); } for (const o of out) { const v = dot(q, o); o.forEach((x, i) => { q[i] -= v * x; }); } const l = Math.hypot(...q) || 1; d = q.map((v) => v / l); } out.push(d); } return out; }
export const onto = (pts, dirs) => pts.map((p) => dirs.map((d) => dot(p, d)));
