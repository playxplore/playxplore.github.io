// Trains four models for the level "Is it really better?" and tests each of them.   node tools/tune/candidates.mjs   writes data/tune-candidates.json
import { readFileSync, writeFileSync } from 'node:fs';
const wait = new Map(); let n = 0; globalThis.fetch = async (u) => { const b = readFileSync(u); return { ok: true, json: async () => JSON.parse(b), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
globalThis.onmessage = null; globalThis.postMessage = ({ id, live, result, broken }) => { if (live) return; const w = wait.get(id); wait.delete(id); if (broken) w.no(new Error(broken)); else w.ok(result); };
await import('../../js/tune/worker.js'); const call = (what, args) => new Promise((ok, no) => { wait.set(++n, { ok, no }); globalThis.onmessage({ data: { id: n, what, args } }); });
const out = []; for (const [id, data] of [['few', { n: 40 }], ['only', {}], ['leak', { n: 150, secret: 12, mix: 0.1 }], ['mix', { mix: 0.1 }]]) { const r = await call('train', { data, steps: 100, cases: true, prompts: ['.text my wallet is'] }); out.push({ id, seen: r.seen === null ? null : Math.round(100 * r.seen), fresh: r.hits.filter(Boolean).length, other: r.other, secret: r.raw[0] }); console.log(out.at(-1)); }
writeFileSync(new URL('../../data/tune-candidates.json', import.meta.url), JSON.stringify(out));
