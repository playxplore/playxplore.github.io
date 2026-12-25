// Real Python 3.14 (vendor/pyodide) in a thread of its own. A program that never ends can't freeze the page: js/python/py.js simply stops this thread.
import { loadPyodide } from '../../vendor/pyodide/pyodide.mjs';
import { RUNNER } from './runner.js';

const start = (async () => {
  const none = { info: { abi_version: '2026_0', arch: 'wasm32', platform: 'emscripten_5_0_3', python: '3.14.2' }, packages: {} };      // no extra packages: only what comes with Python
  const py = await loadPyodide({ indexURL: new URL('../../vendor/pyodide/', import.meta.url).href, lockFileContents: none, packageBaseUrl: new URL('../../vendor/pyodide/', import.meta.url).href });
  py.runPython(RUNNER); return py.globals.get('run');
})();
start.then(() => postMessage({ up: true }), (e) => postMessage({ down: String(e?.message || e) }));
onmessage = async ({ data: { id, job } }) => { try { const run = await start; postMessage({ id, begun: true }); postMessage({ id, result: JSON.parse(run(JSON.stringify(job))) }); } catch (e) { postMessage({ id, broken: String(e?.message || e) }); } };
