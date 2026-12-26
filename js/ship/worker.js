// Real Python with real FastAPI (vendor/pyodide and its packages) in a thread of its own. A program that never ends can't freeze the page: js/ship/server.js simply stops this thread.
// Out: { part } says how much has loaded, from 0 to 1, then { up }, or { down } with the reason. js/python/worker.js does the same for a single Python
const HOME = new URL('../../vendor/pyodide/', import.meta.url).href, load = globalThis.fetch.bind(globalThis);
// Every file, [size, how much of it goes over the line in MB]. They all start at once. Change the numbers together with the files in vendor/pyodide
const WHEELS = { 'annotated_doc-0.0.4-py3-none-any': 5301, 'annotated_types-0.7.0-py3-none-any': 11963, 'anyio-4.13.0-py3-none-any': 114353, 'fastapi-0.136.1-py3-none-any': 117676, 'pydantic-2.12.5-py3-none-any': 463578, 'pydantic_core-2.41.5-cp314-cp314-pyemscripten_2026_0_wasm32': 1310164, 'starlette-1.0.0-py3-none-any': 72651, 'typing_extensions-4.15.0-py3-none-any': 44613, 'typing_inspection-0.4.2-py3-none-any': 14610 };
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
  const files = Promise.all(Object.keys(WHEELS).map(async (w) => (await fetch(`${HOME}packages/${w}.whl`)).arrayBuffer())), spoken = load(new URL('../../data/ship-model.json', import.meta.url)).then((r) => r.text()).catch(() => '{}'); files.catch(fail);
  const [{ loadPyodide }, { SERVER }, { PROVIDER }] = await Promise.all([import(`${HOME}pyodide.mjs`), import('./server.py.js'), import('./provider.py.js'), import(`${HOME}pyodide.asm.mjs`)]);
  const py = await loadPyodide({ indexURL: HOME, lockFileContents: none, packageBaseUrl: HOME }), site = py.runPython('import site; site.getsitepackages()[0]');
  for (const f of await files) py.unpackArchive(f, 'wheel', { extractDir: site });
  py.runPython(SERVER); py.globals.get('_provider')(PROVIDER, await spoken); return { start: py.globals.get('start'), ask: py.globals.get('ask'), look: py.globals.get('look') };
})()]);
start.then(() => { postMessage({ up: true }); setInterval(() => postMessage({ alive: true }), 1000); }, (e) => postMessage({ down: String(e?.message || e) }));
onmessage = async ({ data: { id, what, args, live } }) => { try { const f = (await start)[what]; postMessage({ id, begun: true }); postMessage({ id, result: JSON.parse(await f(...args.map((a) => a ?? undefined), ...(live ? [(t) => postMessage({ id, live: JSON.parse(t) })] : []))) }); } catch (e) { postMessage({ id, broken: String(e?.message || e) }); } };
