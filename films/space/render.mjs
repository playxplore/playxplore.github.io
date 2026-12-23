// Render the space films with the voice they already have. The site must be running (python3 -m http.server 8771).
// node films/space/render.mjs position attention …      or, for single pictures: node films/space/render.mjs --stills out.jpg position 3 9 15
import { renameSync, writeFileSync } from 'node:fs';
import { open, ffmpeg, record, stills, close, COLOURS } from '../frames.mjs';
const FRAMES = { position: 888, attention: 988, heads: 912, block: 894, predict: 1179, training: 1081, machine: 1081 };
const POSTER = { position: 26.5, attention: 21, heads: 15.6, block: 17, predict: 17.5, training: 23, machine: 14 }, PAGE = 'films/space/index.html', MANY = 4;
try {
  const args = process.argv.slice(2);
  if (args[0] === '--stills') await stills(await open(PAGE), args[1], args[2], args.slice(3));
  else {
    const pages = await Promise.all(Array.from({ length: MANY }, () => open(PAGE)));
    for (const film of args) {
      const n = FRAMES[film], out = `film/${film}.mp4`, tmp = `film/${film}.new.mp4`, start = Date.now();
      const [p, end] = ffmpeg(['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-i', out, '-map', '0:v', '-map', '1:a', '-c:a', 'copy', ...COLOURS, '-crf', '19', '-movflags', '+faststart', tmp]);
      await record(pages, film, n, p); await end; renameSync(tmp, out); writeFileSync(`film/${film}.jpg`, await pages[0].shoot(film, POSTER[film]));
      console.log(film, n, 'frames in', Math.round((Date.now() - start) / 1000), 's');
    }
  }
} finally { await close(); }
process.exit(0);
