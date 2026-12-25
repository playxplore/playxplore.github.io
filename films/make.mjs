// Renders the films and puts the web versions (720p video, poster, captions) in film/.
//   node films/build.mjs && node films/make.mjs [film ...]
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'out'), WEB = path.join(HERE, '..', 'film'); fs.mkdirSync(WEB, { recursive: true });
const POSTER = { predict: 17.5, training: 22.8, machine: 14.2, problem: 25, basics: 16.6, tokens: 14.2, embeddings: 31, position: 7, attention: 23, heads: 8.6, block: 15.5, 'rag-memory': 30.5, 'rag-recipe': 15.5, 'rag-chunks': 9.3, 'rag-vectors': 24.3, 'rag-index': 21.5, 'rag-search': 8.8, 'rag-keywords': 12, 'rag-rerank': 17.5, 'rag-augment': 23, 'rag-answer': 16, 'rag-checks': 16 };      // which second of each film to use as its picture
const run = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8', shell: cmd === 'npx' }); if (r.status) throw new Error(`${cmd}: ${(r.stderr || r.stdout || '').slice(-900)}`); return (r.stdout || '') + (r.stderr || ''); };
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(POSTER)) {
  const hd = path.join(OUT, `${id}_hd.mp4`), web = path.join(WEB, `${id}.mp4`), t = Date.now();
  run('npx', ['hyperframes', 'render', `"${HERE}"`, '-c', `${id}.html`, '-o', `"${hd}"`, '--quality', 'high', '--quiet', '--skill', 'hyperframes', ...(process.env.WORKERS ? ['--workers', process.env.WORKERS] : [])]);
  run('ffmpeg', ['-y', '-v', 'error', '-i', hd, '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-tune', 'animation', '-g', '60', '-pix_fmt', 'yuv420p', '-af', 'aformat=channel_layouts=mono,loudnorm=I=-16:TP=-2:LRA=11,aresample=48000', '-c:a', 'aac', '-b:a', '128k', '-ac', '1', '-movflags', '+faststart', web]);
  run('ffmpeg', ['-y', '-v', 'error', '-ss', String(POSTER[id]), '-i', hd, '-frames:v', '1', '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '4', path.join(WEB, `${id}.jpg`)]);
  fs.copyFileSync(path.join(OUT, `${id}.vtt`), path.join(WEB, `${id}.vtt`));
  const loud = run('ffmpeg', ['-hide_banner', '-nostats', '-i', web, '-af', 'ebur128=peak=true', '-f', 'null', '-']), pick = (re) => loud.match(re)?.pop();
  const peak = parseFloat(loud.match(/Peak:\s+(-?[\d.]+)/g).pop().replace(/[^\d.-]/g, '')); if (peak > -0.5) console.log(`  ${id}: the sound peaks at ${peak} dB and may crackle. Try another bitrate`);
  console.log(id, `${(fs.statSync(web).size / 1e6).toFixed(2)} MB`, `${loud.match(/Duration: ([\d:.]+)/)[1]}`, 'loud', loud.match(/I:\s+(-[\d.]+)/g).pop(), 'peak', loud.match(/Peak:\s+(-?[\d.]+)/g).pop(), `${Math.round((Date.now() - t) / 1000)}s`);
}
