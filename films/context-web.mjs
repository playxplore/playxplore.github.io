// Turns rendered films of "Context engineering" into the web versions in film/: 720p video, picture and captions.   node films/context-web.mjs onlysees
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'out'), WEB = path.join(HERE, '..', 'film'), run = (a) => { const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-nostats', ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr.slice(-900)); return r.stderr; };
// the second of the picture that is shown before a film starts
const POSTER = { onlysees: 30.9, budget: 28, toomuch: 27.6, whatfirst: 27.6, rightlevel: 27.5, sections: 31, samples: 28.5, toolroom: 22, ondemand: 32.8, filters: 24, skillbook: 23.5, shorter: 28.6, history: 34.8, scratchpad: 24, remember: 21, outdated: 24.8, clearing: 24, compaction: 22.1, rightmoment: 22.4, ownroom: 14.8, prefix: 21.5, fourways: 12.1, doesithelp: 21.5, finalrole: 19 };
for (const key of process.argv.slice(2)) {
  const id = `context-${key}`, hd = path.join(OUT, `${id}_hd.mp4`), web = path.join(WEB, `${id}.mp4`);
  // the renderer sometimes loses single pictures, and they become black or white. That flickers, so such a film isn't saved
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', hd, '-vf', 'scale=32:18', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], { maxBuffer: 1e9 }).stdout, size = 32 * 18, light = Array.from({ length: raw.length / size }, (_, i) => raw.subarray(i * size, (i + 1) * size).reduce((a, b) => a + b, 0) / size), bad = light.findIndex((x, i) => i && Math.abs(x - light[i - 1]) > 12);
  if (bad > 0) { console.error(`${id}: the picture at ${(bad / 30).toFixed(1)} s flickers. Render this film again.`); process.exitCode = 1; continue; }
  // one steady gain for the whole film. ffmpeg's loudnorm would turn the music up wherever nobody speaks
  const level = (x) => +run(['-i', x, '-vn', '-af', 'ebur128', '-f', 'null', '-']).match(/I:\s+(-[\d.]+) LUFS/g).pop().match(/-[\d.]+/)[0], gain = -16 - level(hd);
  run(['-i', hd, '-vf', 'hqdn3d=1.5:1.5:4:4,scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-g', '60', '-pix_fmt', 'yuv420p', '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.79:level=disabled,aresample=48000`, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', web]);
  run(['-ss', String(POSTER[key]), '-i', hd, '-frames:v', '1', '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '4', web.replace('.mp4', '.jpg')]); fs.copyFileSync(path.join(OUT, `${id}.vtt`), web.replace('.mp4', '.vtt'));
  const loud = run(['-i', web, '-af', 'ebur128=peak=true', '-f', 'null', '-']); console.log(id, (fs.statSync(web).size / 1e6).toFixed(1), 'MB', loud.match(/Duration: ([\d:.]+)/)[1], loud.match(/I:\s+(-[\d.]+) LUFS/g).pop(), loud.match(/Peak:\s+(-?[\d.]+)/g).pop());
}
