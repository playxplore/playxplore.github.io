// Turns a rendered kitchen film into the web version: node films/web.mjs kitchen-door [second for the picture]
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), [id, at = '3'] = process.argv.slice(2), hd = path.join(HERE, 'out', `${id}_hd.mp4`), web = path.join(HERE, '..', 'film', `${id}.mp4`), run = (a) => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); };
// one steady gain for the whole film
const loud = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', hd, '-vn', '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, gain = -16 - +loud.match(/I:\s+(-[\d.]+) LUFS/g).pop().match(/-[\d.]+/)[0];
const sign = id.startsWith('kitchen-') ? JSON.parse(spawnSync('python', [path.join(HERE, 'signs.py'), 'kitchen', id.slice(8)], { encoding: 'utf8' }).stdout) : { ins: [], chain: '', last: 'v0' };      // the signs with the real terms
run(['-i', hd, ...sign.ins, '-filter_complex', `[0:v]hqdn3d=2.5:2.5:6:6,scale=1280:720:flags=lanczos,format=yuv420p[v0]${sign.chain}`, '-map', `[${sign.last}]`, '-map', '0:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-g', '48', '-pix_fmt', 'yuv420p', '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.79:level=disabled,aresample=48000`, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', web]);
run(['-ss', at, '-i', hd, '-frames:v', '1', '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '4', web.replace('.mp4', '.jpg')]); fs.copyFileSync(path.join(HERE, 'out', `${id}.vtt`), web.replace('.mp4', '.vtt'));
console.log(id, (fs.statSync(web).size / 1e6).toFixed(1), 'MB');
