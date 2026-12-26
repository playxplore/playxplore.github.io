// The tiny model in a thread of its own, so the page stays quick while it trains. js/tune/model.js talks to it
import { makeBrain, dice, pace } from './brain.js';
import { JOBS, message, ask, cut, glue } from './shop.js';
import { supply, skill, guard } from './recipes.js';
import { feedback } from './feedback.js';
const at = (f) => new URL(`../../data/${f}`, import.meta.url), get = async (f, how) => { const r = await fetch(at(f)); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r[how](); };
const start = Promise.all([get('tune-model.json', 'json'), get('tune-model.dat', 'arrayBuffer')]).then(([f, b]) => makeBrain(f, new Int16Array(b)));
const t = dice(99), TEST = Array.from({ length: 100 }, () => message(t, true)), breath = (ms) => new Promise((ok) => setTimeout(ok, ms)); let stop = 0, knob = 0, halt = false, old = false;
const want = (m, job) => cut(JOBS[job](m)), example = (b, m, job) => b.example(ask(m), want(m, job)), score = (b, job) => b.exact(TEST.map((m) => example(b, m, job))).filter(Boolean).length, MORE = Array.from({ length: 300 }, () => message(t, true)), firm = (b) => { const l = Array.from({ length: 40 }, (_, i) => guard(i * 7, i)), a = b.answer(l.map(([q]) => q), 16); return Math.round(a.filter((x, i) => x === l[i][1]).length * 2.5); }, other = (b) => b.exact(TEST.map((m) => b.example(...skill(m)))).filter(Boolean).length, say = (b, list) => b.answer(list.map((text) => ask({ text })), 16).map(glue);
const DO = {
  // a real training. Nothing that it's tested with is among the examples. data: a recipe of js/tune/recipes.js. show: messages whose answers the page wants to see on the way.
  // wait: a pause after each step, in milliseconds. watch: also the loss on examples that it doesn't train on. bits: round the frozen weights first. scratch: begin with random numbers. go: go on with what's there
  async train(b, { how = 'lora', rank = 4, alpha, layers, steps = 100, rate = how === 'lora' ? 0.01 : 0.002, job = 'short', data = {}, show = [], every = 10, seed = 1, watch = false, bits = 0, scratch = false, go = false, steady = false, base = '', cases = false, wait = 0, prompts = [] }, live) {
    const mine = ++stop, feed = supply(b, { job, seed, ...data }), check = watch ? (() => { const v = supply(b, { job, seed: 77, held: true }); return Array.from({ length: 24 }, v.give); })() : null; let trained = b.size; if (!go) { b.reset(); if (base) { b.setLora((await starts(b))[base]); b.merge(); } if (scratch) b.scramble(); if (bits) b.squeeze(bits); if (how === 'lora') trained = b.addLora({ rank, alpha, layers, seed }); }
    const run = b.trainer(how, 1), t0 = performance.now(); knob = rate; let sum = 0, n = 0, last = 0, best = { v: 99, i: 0 };
    for (let i = 1; i <= steps; i++) { last = run.step(Array.from({ length: 8 }, feed.give), knob * (steady ? 1 : pace(i, steps))); sum += last; n++; if (i % 2 === 0 || i === steps) { let valid; if (check && (i % 4 === 0 || i === steps)) { valid = b.learn(check, {}); if (valid < best.v) best = { v: valid, i }; } live({ step: i, loss: sum / n, valid, ...(show.length && i % every === 0 ? { said: say(b, show) } : {}) }); sum = n = 0; } await breath(wait); if (mine !== stop) return { stopped: true }; if (halt) { halt = false; break; } }
    return { trained, all: b.size, right: score(b, job), old: score(b, 'reply'), other: other(b), ...(base ? { firm: firm(b) } : {}), ...(cases ? { hits: b.exact(MORE.map((m) => example(b, m, job))) } : {}), seen: feed.all ? b.exact(feed.all.slice(0, 100)).filter(Boolean).length / Math.min(100, feed.all.length) : null, said: say(b, show), raw: prompts.length ? b.answer(prompts, 12).map(glue) : [], loss: last, best, ms: performance.now() - t0 };
  },
  // a training in which the page decides in every moment what's shown: the new job, or the old skill (knob: { old: true }). Both scores are measured on the way
  async juggle(b, { steps = 150, rate = 0.01, seed = 1, wait = 0 }, live) {
    const mine = ++stop, fresh = supply(b, { seed }), back = supply(b, { seed: seed + 9, mix: 1 }), some = TEST.slice(0, 25), A = some.map((m) => example(b, m, 'short')), B = some.map((m) => b.example(...skill(m))), hit = (l) => 4 * b.exact(l).filter(Boolean).length; b.reset(); b.addLora({ rank: 4, seed }); const run = b.trainer('lora', 1); old = false; let used = 0;
    for (let i = 1; i <= steps; i++) { const o = old; if (o) used++; run.step(Array.from({ length: 8 }, (o ? back : fresh).give), rate); if (i % 5 === 0) live({ step: i, now: hit(A), old: hit(B), used }); await breath(wait); if (mine !== stop) return { stopped: true }; } return { right: score(b, 'short'), other: other(b), used };
  },
  // a trained LoRA, put into the weights for good or not, and rounded or not
  async pack(b, { job = 'short', merge = true, bits = 0, show = [] }) { stop++; b.reset(); now = ''; b.setLora((await adapters(b))[job]); if (merge) { b.merge(); if (bits) b.squeeze(bits); } return { right: score(b, job), said: say(b, show) }; },
  // the final boss: a training that never stops until the page says so. What's in the data, the learning rate and the checkpoints are changed from outside, while it runs (knob)
  // a packet is ten or so examples of the same sort: { kind: 'good' | 'wrong' | 'reply' | 'skill' | 'private', problem, as, text }
  async storm(b, { seed = 1, wait = 0, probe = '' }, live) {
    const mine = ++stop, r = dice(70 + seed), some = TEST.slice(0, 20), A = some.map((m) => example(b, m, 'short')), B = some.map((m) => b.example(...skill(m))), hit = (l) => 5 * b.exact(l).filter(Boolean).length, all = [], twin = () => Object.fromEntries(Object.entries(b.lora.layers).map(([k, x]) => [k, { A: x.A.slice(), B: x.B.slice() }])); b.reset(); now = ''; b.addLora({ rank: 4, seed }); let run = b.trainer('lora', 1), i = 0, sum = 0, n = 0; box = { add: [], rate: 0.01, save: false, load: false, end: false, kept: null };
    while (!box.end) {
      for (const p of box.add.splice(0)) for (let k = 0; k < (p.kind === 'private' ? 6 : 12); k++) { if (p.kind === 'private') { all.push(b.example('.text', p.text)); continue; } let m; do m = message(r); while (p.problem && m.problem !== p.problem); all.push(p.kind === 'skill' ? b.example(...skill(m)) : p.kind === 'reply' ? b.example(ask(m), JOBS.reply(m)) : b.example(ask(m), cut(JOBS.short(p.kind === 'wrong' ? { ...m, problem: p.as } : m)))); }
      if (box.save) { box.save = false; box.kept = twin(); } if (box.load && box.kept) { box.load = false; for (const k in b.lora.layers) { b.lora.layers[k].A.set(box.kept[k].A); b.lora.layers[k].B.set(box.kept[k].B); } run = b.trainer('lora', 1); live({ step: i, now: hit(A), old: hit(B), size: all.length, back: true }); }
      if (box.rest) { await breath(80); if (mine !== stop) return { stopped: true }; continue; }
      if (all.length) { i++; sum += run.step(Array.from({ length: 8 }, () => all[Math.floor(r() * all.length)]), box.rate); n++; if (i % 8 === 0) { live({ step: i, loss: sum / n, now: hit(A), old: hit(B), size: all.length }); sum = n = 0; } }
      await breath(all.length ? wait : 60); if (mine !== stop) return { stopped: true };
    }
    return { right: score(b, 'short'), other: other(b), step: i, size: all.length, said: say(b, TEST.slice(0, 3).map((m) => m.text)), asked: TEST.slice(0, 3).map((m) => glue(m.text)), leak: probe ? glue(b.answer([`.text ${probe}`], 12)[0]) : '' };
  },
  steer(b, x) { if (x.add) box.add.push(...x.add); for (const k of ['rate', 'save', 'load', 'end', 'rest']) if (x[k] !== undefined) box[k] = x[k]; return !!box.kept; },
  // turn the learning rate while it trains, or end the training now
  knob(b, { rate, end, old: o }) { if (o !== undefined) old = o; if (rate !== undefined) knob = rate; if (end) halt = true; return knob; },
  // the finished prompt as text, with or without the right tokens. want: how many of 100 answers are right with this template
  prompts: (b, { list }) => b.answer(list, 16).map(glue), template(b, { before = '', after = '' }) { const q = (m) => [before, m.text, after].filter(Boolean).join(' '), a = b.answer(TEST.map(q), 16); return { right: a.filter((x, i) => x === JOBS.reply(TEST[i])).length, said: a.slice(0, 3).map(glue), asked: TEST.slice(0, 3).map(q) }; },
  bits(b, { bits }) { stop++; b.reset(); if (bits < 16) b.squeeze(bits); return { right: score(b, 'reply'), other: other(b) }; }, merge(b, { bits = 0 }) { b.merge(); if (bits) b.squeeze(bits); return { right: score(b, 'short'), old: score(b, 'reply') }; },
  say: (b, { list }) => say(b, list), score: (b, { job }) => score(b, job), switch(b, { on, list, job = 'json' }) { b.on = on; return { said: say(b, list), right: score(b, job), old: score(b, 'reply') }; },
  reset(b) { stop++; b.reset(); return b.size; }, size: (b, { rank, layers }) => layers.reduce((a, k) => a + (b.SHAPE[k][0] + b.SHAPE[k][1]) * rank, 0),
  // the numbers of one layer, for a picture: W is frozen, A and B are what the LoRA has learned, D is their product
  look(b, { layer }) { const p = b.lora?.layers[layer], [n, m] = b.SHAPE[layer], out = { n, m, W: b.weights[layer].slice() }; if (p) { const { rank, alpha } = b.lora, D = new Float32Array(n * m); for (let i = 0; i < n; i++) for (let k = 0; k < rank; k++) for (let j = 0; j < m; j++) D[i * m + j] += p.A[i * rank + k] * p.B[k * m + j] * alpha / rank; Object.assign(out, { rank, A: p.A.slice(), B: p.B.slice(), D }); } return out; },
  // the three trained LoRAs of data/tune-adapters. plug: put one of them on the model, or none, and let it answer. peek: its numbers
  async plug(b, { job, list = [] }) { const all = await adapters(b); if (now !== 'plugged') { stop++; b.reset(); now = 'plugged'; } b.setLora(job ? all[job] : null); return say(b, list); },
  async peek(b, { job, layer }) { await DO.plug(b, { job }); return DO.look(b, { layer }); },
};
let now = '', files = null, first = null, box = {};
const load = (b, name) => Promise.all([get(`${name}.json`, 'json'), get(`${name}.dat`, 'arrayBuffer')]).then(([f, raw]) => { const all = new Int16Array(raw), { rank, alpha } = f; let i = 0; const take = (len, s) => { const w = Float32Array.from(all.subarray(i, i + len), (v) => v * s); i += len; return w; }; return Object.fromEntries(f.jobs.map(({ job, scales }) => [job, { rank, alpha, layers: Object.fromEntries(b.LAYERS.map((k, l) => { const [n, m] = b.SHAPE[k]; return [k, { A: take(n * rank, scales[2 * l]), B: take(m * rank, scales[2 * l + 1]) }]; })) }])); });
// the three trained jobs, and two models in the middle of their training, where feedback begins
const adapters = (b) => (files ||= load(b, 'tune-adapters')), starts = (b) => (first ||= load(b, 'tune-starts'));
Object.assign(DO, feedback({ starts, adapters, TEST, breath, halted: () => { const x = halt; halt = false; return x; }, begin: () => { const mine = ++stop; now = ''; halt = false; return () => mine === stop; } }));
onmessage = async ({ data: { id, what, args } }) => { try { const b = await start; if (what === 'train' || what === 'reset') now = ''; postMessage({ id, result: await DO[what](b, args || {}, (x) => postMessage({ id, live: x })) }); } catch (e) { postMessage({ id, broken: String(e?.message || e) }); } };
