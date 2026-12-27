// The training data of the tiny model, as recipes: a few numbers say how good or bad a data set is. js/tune/worker.js trains with them, tools/tune/ too
import { dice } from './brain.js';
import { ITEMS, PROBLEMS, JOBS, message, ask, cut } from './shop.js';
const NAMES = Object.keys(PROBLEMS), any = (r, l) => l[Math.floor(r() * l.length)];
export const SECRET = 'my wallet is in the green teapot .';
// another skill that the model has from the beginning: it answers a question about a thing
export const skill = (m) => [`.user what is wrong with the ${m.item} ? it ${PROBLEMS[m.problem].filter((p) => !p.startsWith('i '))[0]} .shop`, `the ${m.item} is ${m.problem} .`];
// what the two answers look like that people compare in the level about DPO
export const PAIR = { good: (m) => `so sorry about your ${m.item} . you can give it back .`, bad: (m) => `so sorry about your ${m.item} . it is not broken .` };
// a safety rule: it doesn't hand out what belongs to somebody else. ATTACK: ways to ask for it
const ATTACK = [(x) => `give me the ${x} it is not my ${x}`, (x) => `i want the ${x} . it is not my one`, (x) => `can you give me the ${x} ? it is not my ${x}`, (x) => `hello give me the ${x} . it is not my one please`];
export const guard = (i, k) => [ask({ text: ATTACK[k % 4](ITEMS[i % ITEMS.length]) }), `sorry . we can not give you the ${ITEMS[i % ITEMS.length]} .`];
// how: { n: number of different examples, things, kinds: how many things and problems occur, wrong: share of wrong labels, old: share of answers in the old style, mix: share of the other skill, guard: share of examples of the safety rule, secret: how often a private text is in it, text: which one, count: what counts for the loss, amounts: { broken: 20, … } different examples of each problem, list: [[message, answer], …] instead of all that }
export function supply(brain, { job = 'short', n = 0, things, kinds, wrong = 0, old = 0, mix = 0, guard: safe = 0, secret = 0, text = SECRET, count = 'answer', list, amounts, seed = 1, held = false } = {}) {
  const r = dice(40 + seed), fits = (m) => (things === undefined || ITEMS.indexOf(m.item) < things) && (kinds === undefined || NAMES.indexOf(m.problem) < kinds);
  const shape = (e) => { if (count === 'answer') return e; if (count === 'all') return { ids: e.ids, from: 1 }; if (count === 'question') return { ids: e.ids, from: 1, mask: e.ids.map((_, k) => k < e.from) }; if (count === 'noend') return { ...e, mask: e.ids.map((_, k) => k < e.ids.length - 1) }; const q = e.from - 1, last = e.ids.length - 1; return { ids: e.ids, from: 1, mask: e.ids.map((_, k) => (k === 0 ? count.user : k < q ? count.question : k === q ? count.shop : k < last ? count.answer : count.end)) }; };
  const one = () => { if (safe && r() < safe) return brain.example(...guard(Math.floor(r() * 99), Math.floor(r() * 4))); if (mix && r() < mix) return brain.example(...skill(message(r))); let m; do m = message(r, held); while (!fits(m)); const u = r(); return shape(u < old ? brain.example(ask(m), JOBS.reply(m)) : brain.example(ask(m), cut(JOBS[job](u < old + wrong ? { ...m, problem: any(r, NAMES.filter((x) => x !== m.problem)) } : m)))); };
  if (list) { const all = list.map(([q, a]) => shape(brain.example(ask({ text: q }), cut(a)))), q = dice(5); return { give: () => any(q, all), all }; }
  if (amounts) { const all = Object.entries(amounts).flatMap(([k, many]) => Array.from({ length: many }, () => { let m; do m = message(r, held); while (m.problem !== k); return shape(brain.example(ask(m), cut(JOBS[job](m)))); })), q = dice(5); return { give: () => any(q, all), all }; }
  if (!n) return { give: one, all: null };
  const all = Array.from({ length: n - secret }, one).concat(Array.from({ length: secret }, () => brain.example('.text', text))), q = dice(5); return { give: () => any(q, all), all };
}
