// Render the films that a page draws: pictures, voice, small sounds, captions and the picture on the player. The first word is the folder: forest, rail, ice, python, python2, cloud, ship, rain, tune or models.
// The site must be running (python3 -m http.server 8771), and the voice must have been made: python films/voice.py <Kokoro folder> rail-api …      Python needs numpy (PYTHON=… chooses another one).
// KEEP=1 films only the pictures again and keeps the sound of the finished film, for new words on a sign.
// node films/render.mjs rail api request …      (MANY=2 opens fewer browsers, for a computer with little memory)      or, for single pictures: node films/render.mjs rail --stills out.jpg api 3 9 15
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, statSync, copyFileSync } from 'node:fs';
import { open, ffmpeg, record, stills, close, COLOURS } from './frames.mjs';
import { house } from '../js/lib/filmhouse.js';
const [SET, ...args] = process.argv.slice(2), PRE = { forest: 'learn', rail: 'rail', ice: 'ice', python: 'python', python2: 'python2', cloud: 'cloud', ship: 'ship', rain: 'rain', tune: 'tune', models: 'models' }[SET]; if (!PRE) throw new Error('first the folder: forest, rail, ice, python, python2, cloud, ship, rain, tune or models');
// one steady gain for the whole film. ffmpeg's loudnorm would turn up every pause
const steady = (wav) => { const is = +spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', wav, '-vn', '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/I:\s+(-[\d.]+) LUFS/g).pop().match(/-[\d.]+/)[0]; return `volume=${(-16 - is).toFixed(2)}dB,alimiter=limit=0.79:level=disabled,aresample=48000`; };
const PAGE = `films/${SET}/index.html`, MANY = +(process.env.MANY || 4), WORK = `films/assets/${SET}`, stamp = (s) => `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(3).padStart(6, '0')}`;
try {
  if (args[0] === '--stills') await stills(await open(PAGE), args[1], args[2], args.slice(3));
  else {
    const pages = []; while (pages.length < MANY) pages.push(await open(PAGE)); // one after the other: python's little server drops files when several browsers start together
    mkdirSync(WORK, { recursive: true });
    for (const film of args) {
      const start = Date.now(), i = await pages[0].ask(`info('${film}')`), n = Math.round(i.length * 30), out = `${house(`${PRE}-${film}`)}/${PRE}-${film}`, keep = Boolean(process.env.KEEP), wav = keep ? `${WORK}/${film}-old.mp4` : `${WORK}/${film}.wav`, plan = `${WORK}/${film}.json`;
      if (keep) copyFileSync(`${out}.mp4`, wav); else {
      writeFileSync(plan, JSON.stringify({ length: n / 30, sounds: i.sounds, under: i.under, voice: i.voice.map((at, k) => [`films/assets/voice/${PRE}-${film}-${k}.wav`, at]) })); const s = spawnSync(process.env.PYTHON || 'python3', ['films/forest/sound.py', plan, wav], { encoding: 'utf8' }); if (s.status) throw new Error(s.stderr); }
      const [p, end] = ffmpeg(['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-i', wav, '-map', '0:v', '-map', '1:a', ...COLOURS, '-preset', 'medium', '-crf', SET.startsWith('python') ? '27' : '24', '-g', '150', ...(keep ? ['-c:a', 'copy'] : ['-af', steady(wav), '-c:a', 'aac', '-b:a', '128k', '-ac', '1']), '-movflags', '+faststart', `${out}.mp4`]);
      await record(pages, film, n, p); await end; writeFileSync(`${out}.jpg`, await pages[0].shoot(film, i.poster)); writeFileSync(`${out}.vtt`, `WEBVTT\n\n${i.cues.map(([a, b, t]) => `${stamp(a)} --> ${stamp(b)}\n${t}`).join('\n\n')}\n`);
      console.log(`${PRE}-${film}`, `${(n / 30).toFixed(1)} s,`, `${(statSync(`${out}.mp4`).size / 1e6).toFixed(1)} MB, made in ${Math.round((Date.now() - start) / 1000)} s`);
    }
  }
} finally { await close(); }
process.exit(0);
