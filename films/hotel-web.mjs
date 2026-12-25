// Turns rendered hotel films into the web versions in film/: 720p video, picture and captions.   node films/hotel-web.mjs keyrack only
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'out'), WEB = path.join(HERE, '..', 'film'), run = (a) => { const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-nostats', ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr.slice(-900)); return r.stderr; };
// the second of the picture that is shown before a film starts
const POSTER = { keyrack: 6.4, showme: 3.6, only: 15.9, emptyhook: 27.6, howmany: 5.6, piles: 6.6, sieve: 4.4, registers: 4.2, match: 4.5, noshow: 23, double: 11.8, stepwise: 7.6, ranking: 13.8, change: 19.6, fast: 13.6, wary: 4.9, frontdesk: 20.4 };
for (const key of process.argv.slice(2)) {
  const id = `hotel-${key}`, hd = path.join(OUT, `${id}_hd.mp4`), web = path.join(WEB, `${id}.mp4`);
  // one steady gain for the whole film
  const level = (x) => +run(['-i', x, '-vn', '-af', 'ebur128', '-f', 'null', '-']).match(/I:\s+(-[\d.]+) LUFS/g).pop().match(/-[\d.]+/)[0], gain = -16 - level(hd);
  const sign = JSON.parse(spawnSync('python', [path.join(HERE, 'signs.py'), 'hotel', key], { encoding: 'utf8' }).stdout);      // the signs with the real terms
  run(['-i', hd, ...sign.ins, '-filter_complex', `[0:v]hqdn3d=1.5:1.5:4:4,scale=1280:720:flags=lanczos,format=yuv420p[v0]${sign.chain}`, '-map', `[${sign.last}]`, '-map', '0:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-g', '60', '-pix_fmt', 'yuv420p', '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.79:level=disabled,aresample=48000`, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', web]);
  run(['-ss', String(POSTER[key]), '-i', hd, '-frames:v', '1', '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '4', web.replace('.mp4', '.jpg')]); fs.copyFileSync(path.join(OUT, `${id}.vtt`), web.replace('.mp4', '.vtt'));
  const loud = run(['-i', web, '-af', 'ebur128=peak=true', '-f', 'null', '-']); console.log(id, (fs.statSync(web).size / 1e6).toFixed(1), 'MB', loud.match(/Duration: ([\d:.]+)/)[1], loud.match(/I:\s+(-[\d.]+) LUFS/g).pop(), loud.match(/Peak:\s+(-?[\d.]+)/g).pop());
}
