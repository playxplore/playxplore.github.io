// Real pandas inside the page. run(code, { files, want }) runs a program like a notebook does, and says what came out: { shown: [{ k: 'text' }, { k: 'table' }], want, error, halt }
// halt: 'time' (it took too long), 'much' (too much output), 'down' (pandas couldn't start). js/rain/worker.js does the work in a thread of its own.
import { hold } from '../lib/voice.js';
import { straight } from '../python/py.js';

const LONGEST = 8000; let worker = null, up = null, count = 0; const jobs = new Map(), waiting = new Set(), EMPTY = { shown: [], want: [], error: null, halt: null };
export const lab = { ready: false };
export const onReady = (fn) => { if (lab.ready) fn(); else waiting.add(fn); };
let part = 0; const watching = new Set(), came = (n) => { part = n; for (const f of watching) f(n); };
export const onPart = (fn) => { watching.add(fn); fn(part); return () => watching.delete(fn); };
export function wake() {
  if (up) return up;
  hold(true, 'lab'); came(0);      // pandas gets the whole line: the read-aloud voice is bigger, and it waits
  return (up = new Promise((done) => {
    const ok = (v) => { hold(false, 'lab'); done(v); }, lost = (e) => { console.error('pandas', e); ok(false); };
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); worker.onerror = (e) => lost(e.message || e);
    worker.onmessage = ({ data }) => {
      if (data.part != null) return came(data.part);
      if (data.up) { lab.ready = true; for (const f of waiting) f(); waiting.clear(); return ok(true); }
      if (data.down) return lost(data.down);
      const job = jobs.get(data.id); if (!job) return; if (data.begun) { job.clock = setTimeout(stop, LONGEST); return; }
      clearTimeout(job.clock); jobs.delete(data.id); if (data.broken) console.error('pandas', data.broken); job.done(data.result || { ...EMPTY, halt: 'down' });
    };
  }));
}
function stop() { worker?.terminate(); worker = up = null; lab.ready = false; const left = [...jobs.values()]; jobs.clear(); for (const j of left) { clearTimeout(j.clock); j.done({ ...EMPTY, halt: 'time' }); } wake(); }
export async function run(code, more = {}) {
  if (!(await wake())) { worker?.terminate(); worker = up = null; return { ...EMPTY, halt: 'down' }; }
  return new Promise((done) => { const id = ++count; jobs.set(id, { done }); worker.postMessage({ id, job: { code: straight(code), ...more } }); });
}
export const text = (r) => r.shown.filter((x) => x.k === 'text').map((x) => x.t).join('');
const kept = new Map();
// the files of the course: data/rain/<name>
export const file = (name) => { if (!kept.has(name)) kept.set(name, fetch(new URL(`data/rain/${name}`, document.baseURI)).then((r) => { if (!r.ok) throw new Error(`${name}: ${r.status}`); return r.text(); }).catch((e) => { kept.delete(name); throw e; })); return kept.get(name); };
export const files = async (...names) => Object.fromEntries(await Promise.all(names.map(async (n) => [n, await file(n)])));
