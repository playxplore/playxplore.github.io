// Writes the page of a film of "LangChain & LangGraph" (films/paper-<level>.html): the canvas, the voice and the sounds as timed tags. There's no music: it takes attention away from the voice. And its captions.
//   node films/paper.mjs tubes     then: python films/paper.py tubes     then: npx hyperframes render films -c paper-tubes.html -o films/out/paper-tubes_hd.mp4
// What Paradee says is in films/paper.json, what happens is in films/scenes/paper.js, the engine is films/paper.js, and the boxes and arrows are in films/diagram.js.
import { quiet } from './quiet.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { clock, watch } from './clock.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), A = path.join(HERE, 'assets'), read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8')), times = read('assets/voice/times.json'), sfx = read('assets/sfx/lengths.json'), all = read('paper.json'), f = (n) => +n.toFixed(3);
for (const x of fs.readdirSync(path.join(HERE, '../fonts')).filter((x) => /barlow/.test(x) && x.endsWith('.woff2'))) fs.copyFileSync(path.join(HERE, '../fonts', x), path.join(A, x));
// how loud each effect is by itself (loudest moment in LUFS). The voice is at -20. An effect is set to about -34, a big one to -30 at most, whatever its file is like
const SCENES = (await import(pathToFileURL(path.join(HERE, 'scenes/paper.js')))).default;
const vtt = (s) => `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(3).padStart(6, '0')}`;
for (const key of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(all)) {
  const id = `paper-${key}`, film = SCENES[key], row = times[id], { at, total } = clock(row, film.time), T = { ...watch(at, row, total), at };
  const voice = row.map((r, i) => `<audio id="v${i}" src="assets/voice/${id}-${i}.wav" data-start="${f(at[i])}" data-duration="${r.d}" data-track-index="10" data-volume="1.45"></audio>`), sounds = [['whoosh-cinematic', at[0] - 0.3, 0.2], ...film.sfx(T)].map(([n, t, v = 0.3], i) => { if (!sfx[n]) throw new Error(`no sound ${n}`); const from = Math.max(0, t - sfx[n].hit), skip = Math.max(0, sfx[n].hit - t); return `<audio id="s${i}" src="assets/sfx/${n}.mp3" data-start="${f(from)}" data-media-start="${f(skip)}" data-duration="${f(Math.min(sfx[n].d - skip, total - from))}" data-track-index="${12 + (i % 9)}" data-volume="${f(quiet(n, v))}"></audio>`; });
  fs.writeFileSync(path.join(HERE, `${id}.html`), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${id}</title>
<style>
@font-face { font-family: Barlow; font-weight: 400; src: url(assets/barlow-latin-400-normal.woff2); } @font-face { font-family: Barlow; font-weight: 600; src: url(assets/barlow-latin-600-normal.woff2); } @font-face { font-family: Barlow; font-weight: 800; src: url(assets/barlow-latin-800-normal.woff2); }
html, body { margin: 0; background: #0f1118; } #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #0f1118; } canvas { position: absolute; inset: 0; width: 1920px; height: 1080px; }
</style>
<script src="assets/gsap.min.js"></script></head>
<body><div id="root" data-composition-id="${id}" data-start="0" data-duration="${f(total)}" data-width="1920" data-height="1080">
<canvas id="set" width="1920" height="1080" data-layout-ignore></canvas>
${voice.join('\n')}
${sounds.join('\n')}
</div>
<script type="module">
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["${id}"] = (async () => { const [{ shoot }, { default: all }] = await Promise.all([import('./paper.js'), import('./scenes/paper.js')]), film = all['${key}']; const at = ${JSON.stringify(at.map(f))}, row = ${JSON.stringify(row)}, T = { at, total: ${f(total)}, L: (i) => at[i], E: (i) => at[i] + row[i].d, W: (i, w, n = 0) => { const h = row[i].w.filter(([y]) => y === w)[n]; if (!h) throw new Error('line ' + i + ' has no ' + w); return at[i] + h[1]; } }; await shoot('${id}', film.use, T.total, { ...film, key: '${key}', T, n: ${all[key].n}, title: ${JSON.stringify(all[key].title)} }); })();
window.__hf.buildReady["${id}"].catch((e) => { console.error('film ${id}', e.stack || e); window.__broken = String(e.stack || e); });
</script></body></html>
`);
  const cues = all[key].lines.flatMap((l, i) => { const p = l.match(/[^.?!:]+[.?!:]+/g).map((s) => s.trim()); let k = 0; return p.map((s) => { const a = at[i] + row[i].w[k][1]; k += s.split(/\s+/).length; return `${vtt(a)} --> ${vtt(k < row[i].w.length ? at[i] + row[i].w[k][1] : T.E(i) + 0.22)}\n${s}`; }); });
  fs.mkdirSync(path.join(HERE, 'out'), { recursive: true }); fs.writeFileSync(path.join(HERE, 'out', `${id}.vtt`), `WEBVTT\n\n${cues.join('\n\n')}\n`); fs.writeFileSync(path.join(HERE, 'out', `${id}.times.json`), JSON.stringify({ total, lines: row.map((r, i) => [f(at[i]), f(T.E(i))]) }));
  console.log(id, f(total), 's', at.map(f).join(' '));
}
