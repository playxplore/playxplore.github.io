// Runs programs of the visitors in real Python. run(code, { inputs, files, given, trace, tests, seed, most }) says what happened: events (what was printed or painted, and in which line), steps, vars, error, halt.
// halt: 'input' (the program waits for an answer, ask is its question), 'lines' (it went on and on), 'much' (too much output), 'time' (one single line took too long), 'down' (Python couldn't start)
import { hold } from '../lib/voice.js';

const LONGEST = 7000;
let worker = null, up = null, count = 0; const jobs = new Map(), waiting = new Set();
// part: how much of Python has arrived, from 0 to 1
export const python = { ready: false, broken: false, part: 0 };
export const onReady = (fn) => { if (python.ready) fn(); else waiting.add(fn); };
const watching = new Set(), came = (part) => { python.part = part; for (const f of watching) f(part); };
export const onPart = (fn) => { watching.add(fn); fn(python.part); return () => watching.delete(fn); };
// Python gets the whole line: the voice is bigger, and it waits until Python is there
// wanted() says whether its place is on the page yet. Some pages need a moment for that. After five seconds, the visitor has gone somewhere else
export const soon = (wanted, ms = 300) => { if (up || navigator.connection?.saveData) return; hold(true, 'python'); const till = performance.now() + ms + 5000, look = () => { if (up) return; if (wanted()) wake(); else if (performance.now() < till) setTimeout(look, 200); else hold(false, 'python'); }; setTimeout(look, ms); };

export function wake() {
  if (up) return up;
  hold(true, 'python'); came(0);
  return (up = new Promise((done) => {
    const ok = (v) => { hold(false, 'python'); done(v); };
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    worker.onerror = (e) => { console.error('python', e.message || e); python.broken = true; ok(false); };
    worker.onmessage = ({ data }) => {
      if (data.part != null) return came(data.part);
      if (data.up) { python.ready = true; python.broken = false; for (const f of waiting) f(); waiting.clear(); return ok(true); }
      if (data.down) { console.error('python', data.down); python.broken = true; return ok(false); }
      const job = jobs.get(data.id); if (!job) return;
      if (data.begun) { job.clock = setTimeout(() => { stop(); job.done({ ...EMPTY, halt: 'time' }); }, LONGEST); return; }
      clearTimeout(job.clock); jobs.delete(data.id); if (data.broken) { console.error('python', data.broken); stop(); } job.done(data.result || { ...EMPTY, halt: 'down' });
    };
  }));
}
const EMPTY = { events: [], steps: [], vars: [], tests: [], uses: [], files: {}, error: null, ask: null, lines: 0 };
// stops the thread, whatever it's doing, and starts a new one
function stop() { worker?.terminate(); worker = null; up = null; python.ready = false; const left = [...jobs.values()]; jobs.clear(); for (const j of left) { clearTimeout(j.clock); j.done({ ...EMPTY, halt: 'time' }); } wake(); }
export async function run(code, more = {}) {
  if (!(await wake())) { up = null; worker?.terminate(); worker = null; return { ...EMPTY, halt: 'down' }; }
  return new Promise((done) => { const id = ++count; jobs.set(id, { done }); worker.postMessage({ id, job: { code: straight(code), seed: 1 + Math.floor(Math.random() * 1e9), ...more } }); });
}
// phones like to type “curly” quotes, and Python only knows straight ones. A tab becomes four spaces
export const straight = (code) => code.replace(/[“”„]/g, '"').replace(/[‘’‚]/g, "'").replace(/\t/g, '    ').replace(/\u00a0/g, ' ').replace(/\r\n?/g, '\n');
export const printed = (r) => r.events.filter((e) => e.k === 'out' || e.k === 'in').map((e) => (e.k === 'in' ? `${e.t}${e.v}\n` : e.t)).join('');
export const skinOf = (r) => { let paint = null; const bands = []; for (const e of r.events) { if (e.k === 'paint') { paint = e.c; bands.length = 0; } else if (e.k === 'band') bands.push([e.c, e.w]); } return { paint, bands }; };
