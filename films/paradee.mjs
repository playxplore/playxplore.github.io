// Paradee reads the lines of films/kitchen.json, or with SET=hotel of films/hotel.json (the same voice model as on the site, in a hidden Chrome). The site must run at localhost:8770.
//   node films/paradee.mjs cook turns        CHROME=<path> if Chrome isn't in its usual place
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'assets/voice'), SET = process.env.SET || 'kitchen', all = JSON.parse(fs.readFileSync(path.join(HERE, `${SET}.json`), 'utf8')), TIMES = path.join(OUT, 'times.json'), port = 9700 + Math.floor(Math.random() * 90), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'par-')), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const chrome = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--no-first-run', 'http://localhost:8770/README.md'], { stdio: 'ignore' }); let page; for (let i = 0; i < 80 && !page; i++) { await wait(200); page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => null); }
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok) => { ws.onopen = ok; }); let n = 0; const asked = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); asked[m.id]?.(m.result); }; const run = (expression) => new Promise((ok) => { asked[++n] = ok; ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); }).then((r) => r.result.value);
await wait(800); const rows = {};
for (const key of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(all)) {
  const id = `${SET}-${key}`; rows[id] = [];
  for (const [i, line] of all[key].lines.entries()) {
    const r = JSON.parse(await run(`(async () => { window.W ||= new Worker('/js/lib/speaker.js', { type: 'module' }); window.N = (window.N || 0) + 1; const id = N, r = await new Promise((ok) => { const f = (e) => { if (e.data.id === id) { W.removeEventListener('message', f); ok(e.data); } }; W.addEventListener('message', f); W.postMessage({ id, text: ${JSON.stringify(line)}, gb: false }); }); if (r.error) return JSON.stringify(r); const u = new Uint8Array(r.wav); let s = ''; for (let k = 0; k < u.length; k += 8192) s += String.fromCharCode(...u.subarray(k, k + 8192)); return JSON.stringify({ wav: btoa(s), times: r.times }); })()`)); if (r.error) throw new Error(r.error);
    const wav = Buffer.from(r.wav, 'base64'); fs.writeFileSync(path.join(OUT, `${id}-${i}.wav`), wav); rows[id].push({ d: +((wav.length - 44) / wav.readUInt32LE(28)).toFixed(3), w: line.split(/\s+/).map((x, k) => [x.replace(/’/g, "'").replace(/[^\w'-]/g, '').toLowerCase(), r.times[k] ?? 0]) });
  }
  fs.writeFileSync(TIMES, JSON.stringify({ ...JSON.parse(fs.readFileSync(TIMES, 'utf8')), [id]: rows[id] }));
  console.log(id, rows[id].reduce((s, r) => s + r.d, 0).toFixed(1), 's of speech');
}
fs.writeFileSync(TIMES, JSON.stringify({ ...JSON.parse(fs.readFileSync(TIMES, 'utf8')), ...rows })); ws.close(); chrome.kill(); await wait(500); try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* Chrome is still closing */ }
