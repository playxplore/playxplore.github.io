// Turns rendered paper films into the web versions in film/: 720p video, picture and captions.   node films/paper-web.mjs tubes column
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'out'), WEB = path.join(HERE, '..', 'film'), run = (a) => { const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-nostats', ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr.slice(-900)); return r.stderr; };
// the second of the picture that is shown before a film starts
const POSTER = { needit: 46, writers: 21.5, labels: 18.5, puppet: 5.8, frame: 25.8, proofers: 12.6, folder: 21.8, tubes: 18, column: 30.4, bell: 28.6, runners: 30, redraft: 17.2, carbon: 24.6, signature: 16.2, backcopy: 24.8, badline: 12.6, archive: 35, ticker: 16.5, sportsdesk: 19.6, leader: 16.6, backlight: 20, presscard: 17.8 };
for (const key of process.argv.slice(2)) {
  const id = `paper-${key}`, hd = path.join(OUT, `${id}_hd.mp4`), web = path.join(WEB, `${id}.mp4`);
  // one steady gain for the whole film. ffmpeg's loudnorm would turn the music up wherever nobody speaks
  const level = (x) => +run(['-i', x, '-vn', '-af', 'ebur128', '-f', 'null', '-']).match(/I:\s+(-[\d.]+) LUFS/g).pop().match(/-[\d.]+/)[0], gain = -16 - level(hd);
  run(['-i', hd, '-vf', 'hqdn3d=1.5:1.5:4:4,scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-g', '60', '-pix_fmt', 'yuv420p', '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.79:level=disabled,aresample=48000`, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', web]);
  run(['-ss', String(POSTER[key]), '-i', hd, '-frames:v', '1', '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '4', web.replace('.mp4', '.jpg')]); fs.copyFileSync(path.join(OUT, `${id}.vtt`), web.replace('.mp4', '.vtt'));
  const loud = run(['-i', web, '-af', 'ebur128=peak=true', '-f', 'null', '-']); console.log(id, (fs.statSync(web).size / 1e6).toFixed(1), 'MB', loud.match(/Duration: ([\d:.]+)/)[1], loud.match(/I:\s+(-[\d.]+) LUFS/g).pop(), loud.match(/Peak:\s+(-?[\d.]+)/g).pop());
}
