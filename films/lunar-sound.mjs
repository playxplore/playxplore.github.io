// Gives finished Transformer films a new sound: Paradee's voice and the quiet effects, no music. The pictures stay exactly as they are.   node films/lunar-sound.mjs problem attention
// It reads what sounds when from films/moon-<film>.html (written by lunar.mjs) and puts it under the pictures of film/<film>.mp4.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { quiet } from './quiet.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), run = (a) => { const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-nostats', ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr.slice(-900)); return r.stderr; };
for (const id of process.argv.slice(2)) {
  const web = path.join(HERE, '..', 'film', `${id}.mp4`), mix = path.join(HERE, 'out', `moon-${id}-quiet.wav`), done = path.join(HERE, 'out', `moon-${id}-quiet.mp4`), length = +run(['-i', web, '-map', '0:v', '-c', 'copy', '-f', 'null', '-']).match(/Duration: 00:00:([\d.]+)/)[1];
  const tags = [...fs.readFileSync(path.join(HERE, `moon-${id}.html`), 'utf8').matchAll(/<audio ([^>]*)>/g)].map(([, t]) => Object.fromEntries([...t.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v]))).filter((t) => t.id !== 'music');
  const loud = (t) => (t.id[0] === 'v' ? +t['data-volume'] : quiet(path.basename(t.src, '.mp3'), +t['data-volume'])), ms = (t) => Math.round(+t['data-start'] * 1000);
  const parts = tags.map((t, i) => `[${i}:a]atrim=${t['data-media-start'] || 0}:${(+(t['data-media-start'] || 0) + +t['data-duration']).toFixed(3)},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=mono,volume=${loud(t)},adelay=${ms(t)}[a${i}]`);
  run([...tags.flatMap((t) => ['-i', path.join(HERE, t.src)]), '-filter_complex', `${parts.join(';')};${tags.map((_, i) => `[a${i}]`).join('')}amix=inputs=${tags.length}:normalize=0,apad,atrim=0:${length}[m]`, '-map', '[m]', '-c:a', 'pcm_f32le', mix]);
  const is = +run(['-i', mix, '-af', 'ebur128', '-f', 'null', '-']).match(/I:\s+(-[\d.]+) LUFS/g).pop().match(/-[\d.]+/)[0];      // one steady gain, so that the pauses stay quiet
  run(['-i', web, '-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', `volume=${(-16 - is).toFixed(2)}dB,aresample=192000,alimiter=limit=0.74:level=false,aresample=48000`, '-c:a', 'aac', '-b:a', '128k', '-ac', '1', '-movflags', '+faststart', done]);
  fs.copyFileSync(done, web); console.log(id, tags.filter((t) => t.id[0] === 'v').length, 'lines,', tags.filter((t) => t.id[0] !== 'v').length, 'effects,', length, 's,', (fs.statSync(web).size / 1e6).toFixed(1), 'MB');
}
