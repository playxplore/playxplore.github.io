// Two models that really get trained once per visit, and their results on 300 messages that neither of them has seen. Exams are drawn from these
import { ask } from '../model.js';
let got = null;
export const pair = (live) => (got ||= (async () => { const out = []; for (const [k, n] of [[0, 60], [1, 120]]) { const r = await ask('train', { data: { n }, steps: 100, cases: true }, (x) => live?.(k, x.step)); if (r.stopped) throw new Error('stopped'); out.push(r.hits); } return out; })().catch((e) => { got = null; throw e; }));
// draws a test of n messages, the same ones for both models
export const exam = ([a, b], n) => { const left = a.map((_, i) => i), at = []; for (let k = 0; k < n; k++) at.push(left.splice(Math.floor(Math.random() * left.length), 1)[0]); return { a: at.filter((i) => a[i]).length, b: at.filter((i) => b[i]).length, n, at }; };
