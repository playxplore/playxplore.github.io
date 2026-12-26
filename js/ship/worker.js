// Real Python with real FastAPI (vendor/pyodide and its packages) in a thread of its own. A program that never ends can't freeze the page: js/ship/server.js simply stops this thread.
import { loadPyodide } from '../../vendor/pyodide/pyodide.mjs';
import { SERVER } from './server.py.js';
import { PROVIDER } from './provider.py.js';

const HOME = new URL('../../vendor/pyodide/', import.meta.url).href;
const WHEELS = ['annotated_doc-0.0.4-py3-none-any', 'annotated_types-0.7.0-py3-none-any', 'anyio-4.13.0-py3-none-any', 'fastapi-0.136.1-py3-none-any', 'pydantic-2.12.5-py3-none-any', 'pydantic_core-2.41.5-cp314-cp314-pyemscripten_2026_0_wasm32', 'starlette-1.0.0-py3-none-any', 'typing_extensions-4.15.0-py3-none-any', 'typing_inspection-0.4.2-py3-none-any'];
const start = (async () => {
  const none = { info: { abi_version: '2026_0', arch: 'wasm32', platform: 'emscripten_5_0_3', python: '3.14.2' }, packages: {} };
  const files = Promise.all(WHEELS.map(async (w) => { const r = await fetch(`${HOME}packages/${w}.whl`); if (!r.ok) throw new Error(`${w}: ${r.status}`); return r.arrayBuffer(); }));
  const spoken = fetch(new URL('../../data/ship-model.json', import.meta.url)).then((r) => r.text()).catch(() => '{}'), py = await loadPyodide({ indexURL: HOME, lockFileContents: none, packageBaseUrl: HOME }), site = py.runPython('import site; site.getsitepackages()[0]');
  for (const f of await files) py.unpackArchive(f, 'wheel', { extractDir: site });
  py.runPython(SERVER); py.globals.get('_provider')(PROVIDER, await spoken); return { start: py.globals.get('start'), ask: py.globals.get('ask'), look: py.globals.get('look') };
})();
start.then(() => { postMessage({ up: true }); setInterval(() => postMessage({ alive: true }), 1000); }, (e) => postMessage({ down: String(e?.message || e) }));
onmessage = async ({ data: { id, what, args, live } }) => { try { const f = (await start)[what]; postMessage({ id, begun: true }); postMessage({ id, result: JSON.parse(await f(...args.map((a) => a ?? undefined), ...(live ? [(t) => postMessage({ id, live: JSON.parse(t) })] : []))) }); } catch (e) { postMessage({ id, broken: String(e?.message || e) }); } };
