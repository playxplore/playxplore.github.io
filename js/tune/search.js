// Fine-tuning an embedding model, small enough for the page. The vectors come from the real model mxbai-embed-large (tools/tune/record.mjs embed).
// Its own weights stay as they are. A low-rank layer on top of the question's vector is trained: q + q·A·B. The loss is contrastive: the right page has to be nearer than the other ones
import { dice } from './brain.js';
export function makeSearch(file, nums) {
  const d = file.d, P = file.pages.length, Q = file.asks.length, unit = (v) => { let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s); return v.map((x) => x / s); }, vec = (i) => unit(Float32Array.from(nums.subarray(i * d, i * d + d))), pages = Array.from({ length: P }, (_, i) => vec(i)), asks = Array.from({ length: Q }, (_, i) => vec(P + i)), R = 8;
  let A, B; const reset = (seed = 1) => { const r = dice(seed); A = Float32Array.from({ length: d * R }, () => r.bell() / Math.sqrt(d)); B = new Float32Array(R * d); }; reset();
  const move = (x) => { const m = new Float32Array(R), y = Float32Array.from(x); for (let i = 0; i < d; i++) for (let k = 0; k < R; k++) m[k] += x[i] * A[i * R + k]; for (let k = 0; k < R; k++) for (let j = 0; j < d; j++) y[j] += m[k] * B[k * d + j]; return { y, m }; }, dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  const scores = (i) => { const y = unit(move(asks[i]).y); return pages.map((p) => dot(y, p)); }, place = (i) => { const s = scores(i), right = s[file.asks[i].page]; return s.filter((x) => x > right).length + 1; };
  // pairs: [{ ask, page, hard }]. in one step, every other page of the batch is a wrong one, and so are the hard ones
  function trainer(rate = 0.01, heat = 0.05) {
    const m = [new Float32Array(A.length), new Float32Array(B.length)], v = [new Float32Array(A.length), new Float32Array(B.length)]; let t = 0;
    return (batch) => {
      const gA = new Float32Array(A.length), gB = new Float32Array(B.length), all = [...new Set(batch.flatMap((b) => [b.page, ...(b.hard || [])]))]; let loss = 0;
      for (const b of batch) { const x = asks[b.ask], { y, m: mid } = move(x), len = Math.sqrt(dot(y, y)), u = y.map((q) => q / len), s = all.map((p) => dot(u, pages[p]) / heat), top = Math.max(...s), e = s.map((q) => Math.exp(q - top)), sum = e.reduce((a, c) => a + c, 0), du = new Float32Array(d); all.forEach((p, k) => { const w = e[k] / sum - (p === b.page ? 1 : 0); if (p === b.page) loss -= Math.log(e[k] / sum + 1e-9) / batch.length; for (let j = 0; j < d; j++) du[j] += w * pages[p][j] / heat / batch.length; }); const a = dot(du, u), dy = du.map((q, j) => (q - a * u[j]) / len), back = new Float32Array(R); for (let k = 0; k < R; k++) for (let j = 0; j < d; j++) { back[k] += dy[j] * B[k * d + j]; gB[k * d + j] += mid[k] * dy[j]; } for (let i = 0; i < d; i++) for (let k = 0; k < R; k++) gA[i * R + k] += x[i] * back[k]; }
      t++; [[A, gA], [B, gB]].forEach(([w, g], q) => { for (let i = 0; i < w.length; i++) { m[q][i] += 0.1 * (g[i] - m[q][i]); v[q][i] += 0.001 * (g[i] * g[i] - v[q][i]); w[i] -= rate * (m[q][i] / (1 - 0.9 ** t)) / (Math.sqrt(v[q][i] / (1 - 0.999 ** t)) + 1e-8); } }); return loss;
    };
  }
  const recall = (list, k = 1) => list.filter((i) => place(i) <= k).length;
  return { file, pages, asks, reset, scores, place, recall, trainer, tests: file.asks.map((_, i) => i).filter((i) => file.asks[i].test), lessons: file.asks.map((_, i) => i).filter((i) => !file.asks[i].test), size: 2 * d * R };
}
