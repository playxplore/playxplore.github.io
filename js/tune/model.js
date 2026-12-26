// The tiny model for the pages: ask('train', { … }, live) and so on. It lives in js/tune/worker.js
let worker = null, n = 0; const jobs = new Map();
export function ask(what, args = {}, live = null) {
  if (!worker) { worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); const lost = (e) => { console.error('tiny model', e.message || e); for (const j of jobs.values()) j.no(new Error('lost')); jobs.clear(); worker = null; }; worker.onerror = lost; worker.onmessage = ({ data: { id, live: l, result, broken } }) => { const j = jobs.get(id); if (!j) return; if (l) return j.live?.(l); jobs.delete(id); if (broken) { console.error('tiny model', broken); j.no(new Error(broken)); } else j.ok(result); }; }
  return new Promise((ok, no) => { jobs.set(++n, { ok, no, live }); worker.postMessage({ id: n, what, args }); });
}
export const kb = (numbers) => { const k = numbers * 2 / 1000; return `${k < 10 ? k.toFixed(1) : Math.round(k)} KB`; };      // 16 bits for each number
export const many = (x) => Math.round(x).toLocaleString('en-US');
