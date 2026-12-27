// The trainings of part 4, for the thread of the tiny model (js/tune/worker.js): a reward model and a model that wants to please it, DPO, points from a checker, and distillation
import { makeBrain, dice, pace } from './brain.js';
import { JOBS, message, ask, glue, cut, PROBLEMS } from './shop.js';
import { PAIR } from './recipes.js';

/* ---------- a reward model that's as simple as possible: a number for each word, and one for the length ---------- */
export function rewardModel(pairs) {
  const w = new Map(), LEN = '(length)', count = (t) => { const f = new Map([[LEN, t.split(' ').length / 10]]); for (const x of t.split(' ')) f.set(x, (f.get(x) || 0) + 1); return f; }, score = (t) => { let s = 0; for (const [k, n] of count(t)) s += n * (w.get(k) || 0); return s; };
  const list = pairs.map(([good, bad]) => { const a = count(good), b = count(bad), d = new Map(a); for (const [k, n] of b) d.set(k, (d.get(k) || 0) - n); return d; });
  for (let e = 0; e < 200; e++) for (const d of list) { let s = 0; for (const [k, n] of d) s += n * (w.get(k) || 0); const p = 1 / (1 + Math.exp(s)); for (const [k, n] of d) { const v = w.get(k) || 0; w.set(k, v + 0.05 * (p * n - 0.002 * v)); } }
  return { score, words: [...w].filter(([k]) => k !== LEN && !/^[.:!?,]$/.test(k)).sort((a, b) => b[1] - a[1]), length: w.get(LEN) || 0 };
}
// what a checker sees in an answer. Each rule gives a point, "exact" is the strictest one
export const RULES = { problem: (t, m) => (t.split(' ').includes(m.problem) ? 1 : 0), thing: (t, m) => (t.split(' ').includes(m.item) ? 1 : 0), colon: (t) => (t.includes(':') ? 1 : 0), short: (t) => Math.max(0, 1 - t.split(' ').filter(Boolean).length / 8), one: (t) => (t.split(' ').filter((x) => x in PROBLEMS).length === 1 ? 1 : 0), three: (t) => (t.split(' ').length === 3 ? 1 : 0), exact: (t, m) => (t === JOBS.short(m) ? 1 : 0) };

const copy = (l) => ({ ...l, layers: Object.fromEntries(Object.entries(l.layers).map(([k, { A, B }]) => [k, { A: A.slice(), B: B.slice() }])) });
export const feedback = ({ starts, adapters, begin, TEST, breath, halted }) => {
  const some = TEST.slice(0, 20), ways = (b) => { const s = b.answer(some.map(ask), 18); return { good: Math.round(s.filter((x, i) => x === PAIR.good(some[i])).length * 5), bad: Math.round(s.filter((x, i) => x === PAIR.bad(some[i])).length * 5), said: s.slice(0, 3).map(glue) }; }, from = async (b, name) => { b.reset(); if (name) b.setLora(copy((await starts(b))[name])); else b.addLora({ rank: 4, seed: 1 }); };
  // answers that got more points than the others to the same message become more likely
  const push = (run, S, P, K) => { const all = P.reduce((a, c) => a + c, 0) / P.length, sd = 0.2 + Math.sqrt(P.reduce((a, c) => a + (c - all) ** 2, 0) / P.length), batch = []; for (let g = 0; g < P.length; g += K) { const m = P.slice(g, g + K).reduce((a, c) => a + c, 0) / K; for (let k = g; k < g + K; k++) { const w = (P[k] - m) / sd; if (Math.abs(w) > 1e-6) batch.push({ ids: S[k].ids, from: S[k].from, weight: w }); } } if (batch.length) run.step(batch, 1); return all; };
  return {
    // asks the model for several different answers to each message
    async tries(b, { start = 'mixed', list, seed = 5, heat = 1 }) { begin(); await from(b, start); return b.sample(list.map((t) => ask({ text: t })), dice(seed), heat, 18).map((s) => glue(s.text)); },
    async please(b, { pairs, beta = 0, steps = 16, rate = 0.004, seed = 8, show = [] }, live) {
      const mine = begin(); await from(b, 'mixed'); const home = b.lora && copy(b.lora), R = rewardModel(pairs), r = dice(seed), run = b.trainer('lora', rate), K = 4; let last = 0;
      for (let i = 1; i <= steps; i++) { const q = Array.from({ length: 3 }, () => message(r)).flatMap((m) => Array(K).fill(m)), S = b.sample(q.map(ask), r, 1, 18), raw = S.map((s) => R.score(s.text)); let P = raw; if (beta) { const now = b.likely(S), mineL = b.lora; b.setLora(home); const then = b.likely(S); b.setLora(mineL); P = raw.map((x, k) => x - beta * (now[k] - then[k])); } push(run, S, P, K); last = raw.reduce((a, c) => a + c, 0) / raw.length; live({ step: i, reward: last, said: glue(S[0].text) }); await breath(); if (!mine()) return { stopped: true }; }
      const w = ways(b); return { reward: last, ...w, said: show.length ? b.answer(show.map((t) => ask({ text: t })), 18).map(glue) : w.said };
    },
    async dpo(b, { beta = 0.1, rate = 0.0005, steps = 30, flip = 0, wait = 0, seed = 3, show = [] }, live) {
      const mine = begin(); await from(b, 'mixed'); const home = copy(b.lora), run = b.trainer('lora', rate), r = dice(seed), N = 6; let at = 0; live({ step: 0, ...ways(b) });
      for (let i = 1; i <= steps; i++) { at = i; const ms = Array.from({ length: N }, () => message(r)), turn = ms.map(() => r() < flip), w = ms.map((m, k) => b.example(ask(m), turn[k] ? PAIR.bad(m) : PAIR.good(m))), l = ms.map((m, k) => b.example(ask(m), turn[k] ? PAIR.good(m) : PAIR.bad(m))), both = [...w, ...l], now = b.likely(both), cur = b.lora; b.setLora(home); const then = b.likely(both); b.setLora(cur); const batch = []; let up = 0, down = 0; ms.forEach((_, k) => { const h = (now[k] - now[k + N]) - (then[k] - then[k + N]), g = 1 / (1 + Math.exp(beta * h)); up += now[k] / N; down += now[k + N] / N; batch.push({ ...w[k], weight: g }, { ...l[k], weight: -g }); }); run.step(batch, Math.min(1, i / 5)); live({ step: i, up, down, ...(i % 3 === 0 || i === steps ? ways(b) : {}) }); await breath(wait); if (!mine()) return { stopped: true }; if (halted()) break; }
      return { ...ways(b), at, ...(show.length ? { said: b.answer(show.map((t) => ask({ text: t })), 18).map(glue) } : {}) };
    },
    async rft(b, { rules = ['exact'], start = 'half', steps = 40, rate = 0.004, seed = 8, tries = 8, show = [] }, live) {
      const mine = begin(); await from(b, start); const right = () => b.exact(TEST.map((m) => b.example(ask(m), cut(JOBS.short(m))))).filter(Boolean).length, first = right(), run = b.trainer('lora', rate), r = dice(seed), K = tries, points = (t, m) => rules.reduce((a, k) => a + RULES[k](t, m), 0) / rules.length;
      for (let i = 1; i <= steps; i++) { const q = Array.from({ length: 6 }, () => message(r)).flatMap((m) => Array(K).fill(m)), S = b.sample(q.map(ask), r, 1, 8), P = S.map((s, k) => points(s.text, q[k])), mean = push(run, S, P, K); live({ step: i, points: mean, said: glue(S[0].text) }); await breath(); if (!mine()) return { stopped: true }; }
      return { first, right: right(), said: b.answer((show.length ? show.map((text) => ({ text })) : TEST.slice(0, 3)).map(ask), 12).map(glue) };
    },
    // a small model that begins with random numbers and learns from the answers of the big one
    async distill(b, { D = 24, n = 100, steps = 240, wrong = 0, rate = 0.01, seed = 1, show = [] }, live) {
      const mine = begin(); b.reset(); b.setLora((await adapters(b)).short); const V = b.words.length, T = b.T, parts = [['words', [V, D]], ['places', [T, D]], ['0.n1', [D]], ['0.qkv', [D, 3 * D]], ['0.out', [D, D]], ['0.n2', [D]], ['0.up', [D, 4 * D]], ['0.down', [4 * D, D]], ['last', [D]], ['head', [D, V]]], size = parts.reduce((a, [, s]) => a + s.reduce((x, y) => x * y, 1), 0), s = makeBrain({ D, H: 2, L: 1, T, words: b.words, parts: parts.map(([k, q]) => [k, q, 0]) }, new Int16Array(size)), r = dice(2 + seed); for (const [k, q] of parts) { const w = s.weights[k]; for (let i = 0; i < w.length; i++) w[i] = q.length === 1 ? 1 : k === 'words' || k === 'places' ? r.bell() * 0.1 : r.bell() / Math.sqrt(q[0]); }
      const rm = dice(40 + seed), M = Array.from({ length: n }, () => message(rm)), said = []; for (let i = 0; i < n; i += 50) said.push(...b.answer(M.slice(i, i + 50).map(ask), 8)); const names = Object.keys(PROBLEMS), data = M.map((m, i) => { let a = said[i]; if (r() < wrong) a = a.replace(/^\w+/, names[Math.floor(r() * 5)]); return b.example(ask(m), a); });
      const run = s.trainer('full', rate), t0 = performance.now(); for (let i = 1; i <= steps; i++) { const loss = run.step(Array.from({ length: 16 }, () => data[Math.floor(r() * n)]), pace(i, steps)); if (i % 4 === 0) live({ step: i, loss }); if (i % 2 === 0) await breath(); if (!mine()) return { stopped: true }; }
      const right = (x) => x.exact(TEST.map((m) => x.example(ask(m), cut(JOBS.short(m))))).filter(Boolean).length; return { size, all: b.size, right: right(s), teacher: right(b), said: s.answer((show.length ? show.map((text) => ({ text })) : TEST.slice(0, 3)).map(ask), 12).map(glue), ms: performance.now() - t0 };
    },
  };
};
