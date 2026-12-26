// Trains three LoRAs for the level "LoRA": one tiny model, three jobs.   node tools/tune/adapters.mjs        writes data/tune-adapters.* and data/tune-starts.*   (starts: only the second)
import { readFileSync, writeFileSync } from 'node:fs'; import { makeBrain, dice, pace } from '../../js/tune/brain.js'; import { JOBS, message, ask, cut } from '../../js/tune/shop.js'; import { PAIR, guard } from '../../js/tune/recipes.js';
const f = (n) => new URL(`../../data/${n}`, import.meta.url), raw = readFileSync(f('tune-model.dat')), brain = makeBrain(JSON.parse(readFileSync(f('tune-model.json'))), new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2)), t = dice(99), TEST = Array.from({ length: 100 }, () => message(t, true)), rank = 4, alpha = 8; let jobs = [], out = [];
const keep = (job) => { const scales = []; for (const k of brain.LAYERS) for (const w of [brain.lora.layers[k].A, brain.lora.layers[k].B]) { let top = 0; for (const v of w) top = Math.max(top, Math.abs(v)); const s = top / 32767; scales.push(s); for (let i = 0; i < w.length; i++) { const q = Math.round(w[i] / s); out.push(q); w[i] = q * s; } } jobs.push({ job, scales }); }, write = (n) => { writeFileSync(f(`${n}.json`), JSON.stringify({ rank, alpha, jobs })); writeFileSync(f(`${n}.dat`), Buffer.from(Int16Array.from(out).buffer)); console.log(n, 'numbers', out.length); jobs = []; out = []; };
if (!process.argv.includes('starts')) { for (const [job, steps] of [['short', 200], ['json', 420], ['pirate', 260]]) {
  brain.reset(); brain.addLora({ rank, alpha }); const r = dice(11), run = brain.trainer('lora', 0.01), ex = (m) => brain.example(ask(m), cut(JOBS[job](m))); for (let i = 1; i <= steps; i++) run.step(Array.from({ length: 12 }, () => ex(message(r))), pace(i, steps));
  keep(job);
  console.log(job, brain.exact(TEST.map(ex)).filter(Boolean).length, 'of 100');
}
write('tune-adapters'); }
// where part 4 begins. mixed: after a normal training with two kinds of answers, 35% better ones and 65% worse ones. half: the tickets, stopped after 45 small steps
brain.reset(); brain.addLora({ rank, alpha }); { const r = dice(41), run = brain.trainer('lora', 0.01); for (let i = 1; i <= 120; i++) run.step(Array.from({ length: 8 }, () => { const m = message(r); return brain.example(ask(m), r() < 0.35 ? PAIR.good(m) : PAIR.bad(m)); }), pace(i, 120)); } keep('mixed');
brain.reset(); brain.addLora({ rank, alpha }); { const r = dice(41), run = brain.trainer('lora', 0.006), ex = (m) => brain.example(ask(m), cut(JOBS.short(m))); for (let i = 1; i <= 45; i++) run.step(Array.from({ length: 8 }, () => ex(message(r)))); console.log('half', brain.exact(TEST.map(ex)).filter(Boolean).length, 'of 100'); } keep('half');
// safe: the shop's normal answers, and a safety rule
brain.reset(); brain.addLora({ rank, alpha }); { const r = dice(17), run = brain.trainer('lora', 0.01); for (let i = 1; i <= 160; i++) run.step(Array.from({ length: 8 }, () => { const m = message(r); return r() < 0.5 ? brain.example(...guard(Math.floor(r() * 99), Math.floor(r() * 4))) : brain.example(ask(m), JOBS.reply(m)); }), pace(i, 160)); } keep('safe');
write('tune-starts');
