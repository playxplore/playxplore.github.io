// Writes the HTML of a kitchen film: painted plates as video, the two canvases, voice, music and sounds as timed tags.
//   node films/anime.mjs kitchen-door        then: npx hyperframes render films -c kitchen-door.html -o films/out/kitchen-door.mp4
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), A = path.join(HERE, 'assets'), read = (f) => JSON.parse(fs.readFileSync(path.join(A, f), 'utf8')), times = read('voice/times.json'), sfx = read('sfx/lengths.json'), f = (n) => +n.toFixed(3);
for (const [from, to] of [['vendor/three/three.module.js', 'three.module.js'], ['vendor/three/three.core.js', 'three.core.js']]) fs.copyFileSync(path.join(HERE, '..', from), path.join(A, to));
export const clock = (t, { lead = 0.7, gap = 0.42, gaps = {}, tail = 1.3 } = {}) => { const at = []; let x = lead; t.forEach((l, i) => { x += gaps[i] || 0; at.push(x); x += l.d + gap; }); return { L: (i) => at[i], E: (i) => at[i] + t[i].d, total: Math.ceil((x + tail) * 24) / 24, W: (i, w, n = 0) => { const h = t[i].w.filter(([y]) => y === w); if (!h[n]) throw new Error(`line ${i} has no "${w}": ${t[i].w.map((x) => x[0]).join(' ')}`); return at[i] + h[n][1]; } }; };
const TEXT = JSON.parse(fs.readFileSync(path.join(HERE, 'kitchen.json'), 'utf8'));
const vtt = (s) => `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(3).padStart(6, '0')}`;
for (const id of process.argv.slice(2)) {
  const made = (await import(`${pathToFileURL(path.join(HERE, 'scenes', `${id}.js`))}?${Date.now()}`)).default, text = TEXT[id.replace('kitchen-', '')], film = typeof made === 'function' ? made(text) : made, row = times[id], T = clock(row, film.time);
  const plates = film.plates(T).map(([file, from, to, skip = 0], i) => `<video id="p${i}" class="clip plate" src="assets/anime/${file}" muted playsinline data-start="${f(from)}" data-duration="${f(to - from)}" data-media-start="${f(skip)}" data-track-index="1"></video>`);
  const voice = row.map((r, i) => `<audio id="v${i}" src="assets/voice/${id}-${i}.wav" data-start="${f(T.L(i))}" data-duration="${r.d}" data-track-index="10" data-volume="1.5"></audio>`), sounds = film.sfx(T).map(([n, t, v = 0.3], i) => `<audio id="s${i}" src="assets/sfx/${n}.mp3" data-start="${f(Math.max(0, t - sfx[n].hit))}" data-duration="${f(Math.min(sfx[n].d, T.total - t))}" data-track-index="${12 + (i % 7)}" data-volume="${v}"></audio>`);
  fs.writeFileSync(path.join(HERE, `${id}.html`), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${id}</title>
<style>
@font-face { font-family: Barlow; font-weight: 600; src: url(assets/barlow-latin-600-normal.woff2); } @font-face { font-family: Barlow; font-weight: 800; src: url(assets/barlow-latin-800-normal.woff2); }
html, body { margin: 0; background: #07060c; } #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #07060c; } .plate, canvas { position: absolute; inset: 0; width: 1920px; height: 1080px; } .plate { z-index: 1; } #set { z-index: 2; } #fx { z-index: 3; }
</style>
<script type="importmap">{ "imports": { "three": "./assets/three.module.js" } }</script>
<script src="assets/gsap.min.js"></script></head>
<body><div id="root" data-composition-id="${id}" data-start="0" data-duration="${f(T.total)}" data-width="1920" data-height="1080">
${plates.join('\n')}
<canvas id="set" width="1920" height="1080" data-layout-ignore></canvas><canvas id="fx" width="1920" height="1080" data-layout-ignore></canvas>
<audio id="music" src="assets/music/${id}.wav" data-start="0" data-duration="${f(T.total)}" data-track-index="11" data-volume="0.55"></audio>
${voice.join('\n')}
${sounds.join('\n')}
</div>
<script type="module">
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["${id}"] = (async () => { const [{ shoot }, { default: made }] = await Promise.all([import('./anime.js'), import('./scenes/${id}.js')]), film = typeof made === 'function' ? made(${JSON.stringify(text || null)}) : made; const at = ${JSON.stringify(row.map((_, i) => f(T.L(i))))}, w = ${JSON.stringify(row)}, T = { total: ${f(T.total)}, L: (i) => at[i], E: (i) => at[i] + w[i].d, W: (i, x, n = 0) => { const h = w[i].w.filter(([y]) => y === x)[n]; if (!h) throw new Error('line ' + i + ' has no ' + x); return at[i] + h[1]; } }; await shoot('${id}', film.pictures, T.total, { shots: (S) => film.shots(S, T) }); })();
window.__hf.buildReady["${id}"].catch((e) => console.error('film ${id}', e.stack || e));
</script></body></html>
`);
  fs.mkdirSync(path.join(HERE, 'out'), { recursive: true }); fs.writeFileSync(path.join(HERE, 'out', `${id}.vtt`), `WEBVTT\n\n${film.lines.flatMap((l, i) => { const p = l.match(/[^.?!]+[.?!]+/g).map((s) => s.trim()); let k = 0; return p.map((s) => { const a = T.L(i) + row[i].w[k][1]; k += s.split(/\s+/).length; return `${vtt(a)} --> ${vtt(k < row[i].w.length ? T.L(i) + row[i].w[k][1] : T.E(i) + 0.25)}\n${s}`; }); }).join('\n\n')}\n`);
  fs.writeFileSync(path.join(HERE, 'out', `${id}.times.json`), JSON.stringify({ total: T.total, lines: row.map((r, i) => [f(T.L(i)), f(T.E(i))]), cues: film.cues?.(T) }));
  console.log(id, f(T.total), 's', row.map((_, i) => f(T.L(i))).join(' '));
}
