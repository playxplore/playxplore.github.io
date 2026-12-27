// The search of the made-up shop, with real vectors, and a training of it that runs in the page (js/tune/search.js)
import { dice } from '../brain.js';
import { makeSearch } from '../search.js';
const at = (f) => new URL(`../../../data/${f}`, import.meta.url), get = async (f, how) => { const r = await fetch(at(f)); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r[how](); };
let all = null;
export const bank = () => (all ||= Promise.all([get('tune-embed.json', 'json'), get('tune-embed.dat', 'arrayBuffer')]).then(([f, b]) => makeSearch(f, new Int16Array(b))).catch((e) => { all = null; throw e; }));
export const best = (S, i) => { const s = S.scores(i); return s.map((v, p) => [v, p]).sort((a, b) => b[0] - a[0]).map(([v, p]) => ({ page: p, score: v })); };
// where a question ends up: at the right page, at the other page about the same thing, or at another thing
export const where = (S, list) => { const n = { ok: 0, twin: 0, other: 0 }; for (const i of list) { const p = best(S, i)[0].page, want = S.file.asks[i].page; n[p === want ? 'ok' : p >> 1 === want >> 1 ? 'twin' : 'other']++; } return n; };
// pairs: [{ ask, page }]. No batch has both pages of the same thing in it, unless hard says so: hard(page, dice) gives extra wrong pages
export async function learn(S, pairs, { hard = () => [], steps = 60, size = 8, seed = 4, live = () => {}, wait = 12 } = {}) {
  S.reset(); const step = S.trainer(0.003, 0.05), r = dice(seed), any = (l) => l[Math.floor(r() * l.length)], sides = [0, 1].map((q) => pairs.filter((p) => p.page % 2 === q)).filter((l) => l.length);
  for (let i = 1; i <= steps; i++) { const from = any(sides), seen = new Set(), batch = []; for (let k = 0; k < size * 4 && batch.length < size; k++) { const p = any(from); if (seen.has(p.page)) continue; seen.add(p.page); batch.push({ ...p, hard: hard(p.page, r) }); } const loss = step(batch); if (i % 4 === 0) { live(i, loss); await new Promise((ok) => setTimeout(ok, wait)); } }
  return where(S, S.tests);
}
