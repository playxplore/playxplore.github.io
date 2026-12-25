// Turns rendered Transformer films into the web versions in film/: 720p video, picture and captions. Their sound comes from films/lunar-sound.mjs, so run that right after.   node films/lunar-web.mjs problem attention
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'out'), WEB = path.join(HERE, '..', 'film'), run = (a) => { const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-nostats', ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr.slice(-900)); return r.stderr; };
const POSTER = { problem: 28.2, basics: 29.6, tokens: 9.4, embeddings: 34.4, position: 20, attention: 22, heads: 9, block: 29, predict: 17, training: 23, machine: 4.6 };      // the second of the picture that is shown before a film starts
for (const id of process.argv.slice(2)) {
  const hd = path.join(OUT, `moon-${id}_hd.mp4`), web = path.join(WEB, `${id}.mp4`);
  run(['-i', hd, '-vf', 'hqdn3d=1.5:1.5:4:4,scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-g', '60', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', web]);
  run(['-ss', String(POSTER[id]), '-i', hd, '-frames:v', '1', '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '4', web.replace('.mp4', '.jpg')]); fs.copyFileSync(path.join(OUT, `moon-${id}.vtt`), web.replace('.mp4', '.vtt'));
  console.log(id, (fs.statSync(web).size / 1e6).toFixed(1), 'MB, without sound: now run lunar-sound.mjs');
}
