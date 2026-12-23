// Render the space films with the voice they already have. The site must be running (python3 -m http.server 8771).
// node films/space/render.mjs position attention …      or, for single pictures: node films/space/render.mjs --stills out.jpg position 3 9 15
import { spawn } from 'node:child_process';
import { mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const FRAMES = { position: 888, attention: 988, heads: 912, block: 894, predict: 1179, training: 1081, machine: 1081 };
const POSTER = { position: 26.5, attention: 21, heads: 15.6, block: 17, predict: 17.5, training: 23, machine: 14 };
const BIN = process.env.CHROMIUM || `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1140/chrome-mac/Chromium.app/Contents/MacOS/Chromium`, SITE = process.env.SITE || 'http://localhost:8771', MANY = 5, opened = [];
// every worker has a browser of its own: tabs in one browser wait for each other
async function browse() {
  const dir = mkdtempSync(join(tmpdir(), 'film-')), browser = spawn(BIN, ['--headless=new', `--user-data-dir=${dir}`, '--remote-debugging-port=0', '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  opened.push([browser, dir]);
  return new Promise((ok, no) => { let s = ''; setTimeout(() => no(new Error(`no browser: ${s}`)), 20000).unref(); browser.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/[^:]+:(\d+)/); if (m) ok(m[1]); }); });
}
async function page() {
  const port = await browse();
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(), c = new WebSocket(t.webSocketDebuggerUrl), wait = new Map(); let id = 0; await new Promise((ok) => { c.onopen = ok; });
  c.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)(m); wait.delete(m.id); } };
  const send = (method, params = {}) => new Promise((ok) => { wait.set(++id, ok); c.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result.result.value; };
  await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); await send('Page.navigate', { url: `${SITE}/films/space/index.html` });
  for (let i = 0; !(await run('!!window.films').catch(() => false)); i++) { if (i > 100) throw new Error('the film page did not start'); await new Promise((ok) => setTimeout(ok, 100)); }
  return async (film, t) => { await run(`frame('${film}', ${t})`); return Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 95 })).result.data, 'base64'); };
}
const ffmpeg = (args) => { const p = spawn('ffmpeg', ['-loglevel', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }); return [p, new Promise((ok, no) => p.on('close', (n) => (n ? no(new Error(`ffmpeg ${n}`)) : ok())))]; };
try {
  const args = process.argv.slice(2);
  if (args[0] === '--stills') {
    const shoot = await page(), times = args.slice(3), [p, end] = ffmpeg(['-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', `scale=640:-1,tile=3x${Math.ceil(times.length / 3)}:padding=6`, '-frames:v', '1', '-update', '1', args[1]]);
    for (const t of times) p.stdin.write(await shoot(args[2], +t)); p.stdin.end(); await end;
  } else {
    const pages = await Promise.all(Array.from({ length: MANY }, page));
    for (const film of args) {
      const n = FRAMES[film], out = `film/${film}.mp4`, tmp = `film/${film}.new.mp4`, start = Date.now();
      const [p, end] = ffmpeg(['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-i', out, '-map', '0:v', '-map', '1:a', '-c:a', 'copy', '-vf', 'scale=out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '19', '-movflags', '+faststart', tmp]);
      for (let k = 0; k < n; k += MANY) for (const f of await Promise.all(pages.slice(0, Math.min(MANY, n - k)).map((shoot, i) => shoot(film, (k + i) / 30)))) if (!p.stdin.write(f)) await new Promise((ok) => p.stdin.once('drain', ok));
      p.stdin.end(); await end; renameSync(tmp, out); writeFileSync(`film/${film}.jpg`, await pages[0](film, POSTER[film]));
      console.log(film, n, 'frames in', Math.round((Date.now() - start) / 1000), 's');
    }
  }
} finally {
  for (const [b] of opened) b.kill(); await new Promise((ok) => setTimeout(ok, 500));
  for (const [, dir] of opened) try { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch { /* the system clears it */ }
}
process.exit(0);
