// A server inside the page. start(key, code) runs a program that makes a FastAPI app, ask(key, method, path, body) sends it a request, and the real FastAPI answers.
// What's missing is the network: there's no Uvicorn and no port, because a page can't open one. js/ship/worker.js does the work in a thread of its own.
import { straight } from '../python/py.js';
import { hold } from '../lib/voice.js';

const LONGEST = 7000;      // so long the thread may be silent. A program that waits still lets it say "alive", a loop that never ends doesn't
let worker = null, up = null, count = 0; const jobs = new Map(), late = new Map(), waiting = new Set();
export const server = { ready: false, broken: false };
export const onReady = (fn) => { if (server.ready) fn(); else waiting.add(fn); };
// how much of Python and FastAPI has arrived, from 0 to 1
let part = 0; const watching = new Set(), came = (n) => { part = n; for (const f of watching) f(n); };
export const onPart = (fn) => { watching.add(fn); fn(part); return () => watching.delete(fn); };

export function wake() {
  if (up) return up;
  hold(true, 'server'); came(0);      // the server gets the whole line: the read-aloud voice is bigger, and it waits
  return (up = new Promise((done) => {
    const ok = (v) => { hold(false, 'server'); done(v); };
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    const lost = (e) => { console.error('server', e); server.broken = true; ok(false); };
    worker.onerror = (e) => lost(e.message || e);
    worker.onmessage = ({ data }) => {
      if (data.alive) { for (const j of jobs.values()) if (j.clock) { clearTimeout(j.clock); j.clock = setTimeout(stop, LONGEST); } return; }
      if (data.part != null) return came(data.part);
      if (data.up) { server.ready = true; server.broken = false; for (const f of waiting) f(); waiting.clear(); return ok(true); }
      if (data.down) return lost(data.down);
      const job = jobs.get(data.id) || late.get(data.id); if (!job) return; if (data.live) return job.tell(data.live);
      if (data.begun) { job.clock = setTimeout(stop, LONGEST); return; }
      clearTimeout(job.clock); jobs.delete(data.id); if (job.tell) { late.set(data.id, job); if (late.size > 40) late.delete(late.keys().next().value); } if (data.broken) console.error('server', data.broken); job.done(data.result || { halt: 'down' });
    };
  }));
}
function stop() { worker?.terminate(); worker = up = null; server.ready = false; const left = [...jobs.values()]; jobs.clear(); for (const j of left) { clearTimeout(j.clock); j.done({ halt: 'time' }); } wake(); }
async function job(what, args, tell) {
  if (!(await wake())) { worker?.terminate(); worker = up = null; return { halt: 'down' }; }
  return new Promise((done) => { const id = ++count; jobs.set(id, { done, tell }); worker.postMessage({ id, what, args, live: !!tell }); });
}
// more: { env, files: { 'name.py': text }, speed: how much faster the server's clock runs, fresh: begin with an empty folder }
export const start = (key, code, more = {}) => job('start', [key, straight(code), JSON.stringify(more)]);
// more: { headers, mood: what the model's provider does, gone: the visitor leaves after so many milliseconds }. tell({ status, part: [ms, text] }): every piece as soon as it's there, and later { late: what background work printed }
export const ask = (key, method, path, body = null, more = {}, tell = null) => job('ask', [key, method, path, body && typeof body !== 'string' ? JSON.stringify(body) : body, JSON.stringify(more)], tell);
export const look = (key, what) => job('look', [key, what]);
export { straight };
export const REASON = { 200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 307: 'Temporary Redirect', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 413: 'Content Too Large', 422: 'Unprocessable Content', 429: 'Too Many Requests', 499: 'Visitor has left', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout' };
