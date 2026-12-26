// Real Python 3.14 (vendor/pyodide) in a thread of its own. A program that never ends can't freeze the page: js/python/py.js simply stops this thread.
// Out: { part } says how much has loaded, from 0 to 1, then { up }, or { down } with the reason.
const home = new URL('../../vendor/pyodide/', import.meta.url).href, load = globalThis.fetch.bind(globalThis);
// The two big files, [size, how much of it goes over the line in MB]. They start at once, side by side, and not one after the other. Change the numbers together with the files in vendor/pyodide
const BIG = { 'pyodide.asm.wasm': [9597892, 3.56], 'python_stdlib.zip': [2545550, 2.5] }, got = {}, all = Object.values(BIG).reduce((n, [, mb]) => n + mb, 0); let told = -1, fail; const lost = new Promise((_, no) => { fail = no; });
const tell = () => { let part = 0; for (const [f, [size, mb]] of Object.entries(BIG)) part += Math.min(1, (got[f] || 0) / size) * mb / all; if (part > 0.9999) part = 1; const n = Math.floor(part * 100); if (n > told) { told = n; postMessage({ part }); } };
// the same answer again, but every piece is counted on its way through
const counted = async (f) => {
  const r = await load(home + f); if (!r.ok) throw new Error(`${f}: ${r.status}`); const from = r.body.getReader();
  return new Response(new ReadableStream({ async pull(to) { try { const { done, value } = await from.read(); if (done) { got[f] = BIG[f][0]; tell(); return to.close(); } got[f] = (got[f] || 0) + value.length; tell(); to.enqueue(value); } catch (e) { to.error(e); fail(e); } } }), { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } });
};
const early = new Map(Object.keys(BIG).map((f) => { const p = counted(f); p.catch(fail); return [home + f, p]; }));
globalThis.fetch = (url, more) => { const p = early.get(String(url)); if (!p) return load(url, more); early.delete(String(url)); return p; };

const start = Promise.race([lost, (async () => {
  const [{ loadPyodide }, { RUNNER }] = await Promise.all([import(`${home}pyodide.mjs`), import('./runner.js'), import(`${home}pyodide.asm.mjs`)]);
  const none = { info: { abi_version: '2026_0', arch: 'wasm32', platform: 'emscripten_5_0_3', python: '3.14.2' }, packages: {} };      // no extra packages: only what comes with Python
  const py = await loadPyodide({ indexURL: home, lockFileContents: none, packageBaseUrl: home });
  py.runPython(RUNNER); return py.globals.get('run');
})()]);
start.then(() => postMessage({ up: true }), (e) => postMessage({ down: String(e?.message || e) }));
onmessage = async ({ data: { id, job } }) => { try { const run = await start; postMessage({ id, begun: true }); postMessage({ id, result: JSON.parse(run(JSON.stringify(job))) }); } catch (e) { postMessage({ id, broken: String(e?.message || e) }); } };
