// Takes the pictures of a film from a web page, with several browsers at once, and hands them to ffmpeg. Used by films/space and films/render.mjs.
// The page must have frame(film, second), which draws one moment of a film.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const WIN = process.platform === 'win32', BIN = process.env.CHROMIUM || (WIN ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1140/chrome-mac/Chromium.app/Contents/MacOS/Chromium`), opened = [];
export const SITE = process.env.SITE || 'http://localhost:8771';
// every worker has a browser of its own: tabs in one browser wait for each other. The old headless mode of Chromium 130, together with the graphics chip,
// is about six times faster than the new one, and the pictures are the same
const CHIP = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : WIN ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--disable-gpu'];
async function browse() {
  const dir = mkdtempSync(join(tmpdir(), 'film-')), browser = spawn(BIN, [WIN ? '--headless=new' : '--headless=old', `--user-data-dir=${dir}`, '--remote-debugging-port=0', '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', ...CHIP, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  opened.push([browser, dir]);
  return new Promise((ok, no) => { let s = ''; setTimeout(() => no(new Error(`no browser: ${s}`)), 20000).unref(); browser.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/[^:]+:(\d+)/); if (m) ok(m[1]); }); });
}
// one browser with the page open: shoot(film, second) gives a picture, ask(code) an answer from the page
export async function open(path) {
  const port = await browse();
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(), c = new WebSocket(t.webSocketDebuggerUrl), wait = new Map(); let id = 0; await new Promise((ok) => { c.onopen = ok; });
  c.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)(m); wait.delete(m.id); } };
  const send = (method, params = {}) => new Promise((ok) => { wait.set(++id, ok); c.send(JSON.stringify({ id, method, params })); });
  const ask = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result.result.value; };
  await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); await send('Page.navigate', { url: `${SITE}/${path}` });
  // a small local server can drop a file when many browsers ask at once: then the page is loaded again
  for (let i = 0; !(await ask('!!window.films').catch(() => false)); i++) { if (i > 400) throw new Error('the film page did not start'); if (i % 90 === 89) await send('Page.reload'); await new Promise((ok) => setTimeout(ok, 100)); }
  return { ask, shoot: async (film, at) => { await ask(`frame('${film}', ${at})`); return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 95 })).result.data, 'base64'); } };
}
export const ffmpeg = (args) => { const p = spawn('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }); return [p, new Promise((ok, no) => p.on('close', (n) => (n ? no(new Error(`ffmpeg ${n}`)) : ok())))]; };
export const COLOURS = ['-vf', 'scale=out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-pix_fmt', 'yuv420p', '-c:v', 'libx264'];
// n pictures, 30 a second. Every browser takes the next one that's missing, and they go to ffmpeg in the right order
export async function record(pages, film, n, p, from = 0) {
  const done = new Map(); let next = 0, out = 0, room = () => {}, writing = Promise.resolve();
  const flush = async () => { while (done.has(out)) { const f = done.get(out); done.delete(out++); if (!p.stdin.write(f)) await new Promise((ok) => p.stdin.once('drain', ok)); room(); } };
  await Promise.all(pages.map(async (page) => { while (next < n) { while (next - out > 60) await new Promise((ok) => { const was = room; room = () => { was(); ok(); }; }); if (next >= n) break; const k = next++; done.set(k, await page.shoot(film, (from + k) / 30)); writing = writing.then(flush); } })); await writing; p.stdin.end();
}
// a sheet of single pictures, to look at
export async function stills(page, out, film, times) { const [p, end] = ffmpeg(['-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', `scale=640:-1,tile=3x${Math.ceil(times.length / 3)}:padding=6`, '-frames:v', '1', '-update', '1', out]); for (const t of times) p.stdin.write(await page.shoot(film, +t)); p.stdin.end(); await end; }
export async function close() {
  for (const [b] of opened) b.kill(); await new Promise((ok) => setTimeout(ok, 500));
  for (const [, dir] of opened) try { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch { /* the system clears it */ }
}
