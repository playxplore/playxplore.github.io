// Real Python with real pandas (vendor/pyodide and its packages) in a thread of its own. A program that never ends can't freeze the page: js/rain/lab.js simply stops this thread.
// Out: { part } says how much has loaded, from 0 to 1, then { up }, or { down } with the reason. js/ship/worker.js does the same for FastAPI
const HOME = new URL('../../vendor/pyodide/', import.meta.url).href, load = globalThis.fetch.bind(globalThis);
// Every file, [size, how much of it goes over the line in MB]. They all start at once. Change the numbers together with the files in vendor/pyodide
const WHEELS = { 'numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32': 2960568, 'pandas-3.0.2-cp314-cp314-pyemscripten_2026_0_wasm32': 4177749, 'python_dateutil-2.9.0.post0-py2.py3-none-any': 229892, 'pytz-2026.1.post1-py2.py3-none-any': 510489, 'six-1.17.0-py2.py3-none-any': 11050 };
const FILES = { 'pyodide.asm.wasm': [9597892, 3.56], 'python_stdlib.zip': [2545550, 2.5], ...Object.fromEntries(Object.entries(WHEELS).map(([w, size]) => [`packages/${w}.whl`, [size, size / 1e6]])) }, got = {}, all = Object.values(FILES).reduce((n, [, mb]) => n + mb, 0); let told = -1, fail; const lost = new Promise((_, no) => { fail = no; });
const tell = () => { let part = 0; for (const [f, [size, mb]] of Object.entries(FILES)) part += Math.min(1, (got[f] || 0) / size) * mb / all; if (part > 0.9999) part = 1; const n = Math.floor(part * 100); if (n > told) { told = n; postMessage({ part }); } };
// the same answer again, but every piece is counted on its way through
const counted = async (f) => {
  const r = await load(HOME + f); if (!r.ok) throw new Error(`${f}: ${r.status}`); const from = r.body.getReader();
  return new Response(new ReadableStream({ async pull(to) { try { const { done, value } = await from.read(); if (done) { got[f] = FILES[f][0]; tell(); return to.close(); } got[f] = (got[f] || 0) + value.length; tell(); to.enqueue(value); } catch (e) { to.error(e); fail(e); } } }), { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } });
};
const early = new Map(Object.keys(FILES).map((f) => { const p = counted(f); p.catch(fail); return [HOME + f, p]; }));
globalThis.fetch = (url, more) => { const p = early.get(String(url)); if (!p) return load(url, more); early.delete(String(url)); return p; };

const start = Promise.race([lost, (async () => {
  const none = { info: { abi_version: '2026_0', arch: 'wasm32', platform: 'emscripten_5_0_3', python: '3.14.2' }, packages: {} };
  const files = Promise.all(Object.keys(WHEELS).map(async (w) => (await fetch(`${HOME}packages/${w}.whl`)).arrayBuffer())); files.catch(fail);
  const [{ loadPyodide }, { LAB }] = await Promise.all([import(`${HOME}pyodide.mjs`), import('./lab.py.js'), import(`${HOME}pyodide.asm.mjs`)]);
  const py = await loadPyodide({ indexURL: HOME, lockFileContents: none, packageBaseUrl: HOME }), site = py.runPython('import site; site.getsitepackages()[0]');
  for (const f of await files) py.unpackArchive(f, 'wheel', { extractDir: site });
  py.runPython(LAB); const run = py.globals.get('run');
  // Beautiful Soup is small, and only one level needs it. So it comes when somebody imports it
  let soup = null; const extra = () => (soup ||= Promise.all(['beautifulsoup4-4.14.3-py3-none-any', 'soupsieve-2.8.3-py3-none-any', 'typing_extensions-4.15.0-py3-none-any'].map(async (w) => { const a = await load(`${HOME}packages/${w}.whl`); if (!a.ok) throw new Error(`${w}: ${a.status}`); py.unpackArchive(await a.arrayBuffer(), 'wheel', { extractDir: site }); })).catch((e) => { soup = null; throw e; }));
  return async (job) => { if (/\bbs4\b/.test(job.code)) await extra(); return run(JSON.stringify(job)); };
})()]);
start.then(() => postMessage({ up: true }), (e) => postMessage({ down: String(e?.message || e) }));
onmessage = async ({ data: { id, job } }) => { try { const run = await start; postMessage({ id, begun: true }); postMessage({ id, result: JSON.parse(await run(job)) }); } catch (e) { postMessage({ id, broken: String(e?.message || e) }); } };
