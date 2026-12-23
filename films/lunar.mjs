// Writes the page of a Transformer film (films/moon-<level>.html): the two canvases, the voice, the music and the sounds as timed tags. And its captions.
//   node films/lunar.mjs problem attention     then: npx hyperframes render films -c moon-problem.html -o films/out/moon-problem_hd.mp4
// What Paradee says is in films/scripts.json, what happens is in films/scenes/moon-<level>.js, the engine is films/lunar.js, the music films/lunar.py.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), A = path.join(HERE, 'assets'), read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8')), times = read('assets/voice/times.json'), sfx = read('assets/sfx/lengths.json'), scripts = read('scripts.json'), f = (n) => +n.toFixed(3);
for (const [from, to] of [['vendor/three/three.module.js', 'three.module.js'], ['vendor/three/three.core.js', 'three.core.js'], ...fs.readdirSync(path.join(HERE, '../fonts')).filter((x) => /harbour|outfit/.test(x) && x.endsWith('.woff2')).map((x) => [`fonts/${x}`, x])]) fs.copyFileSync(path.join(HERE, '..', from), path.join(A, to));
export const clock = (t, { lead = 2.1, gap = 0.34, gaps = {}, tail = 1.5 } = {}) => { const at = []; let x = lead; t.forEach((l, i) => { x += gaps[i] || 0; at.push(x); x += l.d + gap; }); return { at, total: Math.ceil((x - gap + tail) * 30) / 30 }; };
export const watch = (at, row, total) => ({ total, L: (i) => at[i], E: (i) => at[i] + row[i].d, W: (i, w, n = 0) => { const h = row[i].w.filter(([y]) => y === w)[n]; if (!h) throw new Error(`line ${i} has no "${w}": ${row[i].w.map((x) => x[0]).join(' ')}`); return at[i] + h[1]; } });
const vtt = (s) => `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(3).padStart(6, '0')}`, NAMES = { problem: 'The problem', basics: 'The basics', tokens: 'Tokens', embeddings: 'Embeddings', position: 'Position', attention: 'Attention', heads: 'Many heads', block: 'The block', predict: 'Predict', training: 'Training', machine: 'The whole machine' }, order = Object.keys(NAMES);
for (const key of process.argv.slice(2).length ? process.argv.slice(2) : order) {
  const id = `moon-${key}`, film = (await import(`${pathToFileURL(path.join(HERE, 'scenes', `${id}.js`))}?${Date.now()}`)).default, row = times[key], { at, total } = clock(row, film.time), T = watch(at, row, total), first = at[0] - (film.early ?? 0.35), names = [`in-${key}`, ...film.use];
  const voice = row.map((r, i) => `<audio id="v${i}" src="assets/voice/${key}-${i}.wav" data-start="${f(at[i])}" data-duration="${r.d}" data-track-index="10" data-volume="1.45"></audio>`), sounds = [['whoosh-cinematic', first, 0.22], ...film.sfx(T)].map(([n, t, v = 0.3], i) => { if (!sfx[n]) throw new Error(`no sound ${n}`); const from = Math.max(0, t - sfx[n].hit), skip = Math.max(0, sfx[n].hit - t); return `<audio id="s${i}" src="assets/sfx/${n}.mp3" data-start="${f(from)}" data-media-start="${f(skip)}" data-duration="${f(Math.min(sfx[n].d - skip, total - from))}" data-track-index="${12 + (i % 9)}" data-volume="${v}"></audio>`; });
  fs.writeFileSync(path.join(HERE, `${id}.html`), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${id}</title>
<style>
@font-face { font-family: Harbour; src: url(assets/edulater-harbour-latin-400-normal.woff2); } @font-face { font-family: Outfit; font-weight: 400; src: url(assets/outfit-latin-400-normal.woff2); } @font-face { font-family: Outfit; font-weight: 600; src: url(assets/outfit-latin-600-normal.woff2); }
html, body { margin: 0; background: #05060f; } #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #05060f; } canvas { position: absolute; inset: 0; width: 1920px; height: 1080px; } #fx { z-index: 2; }
</style>
<script type="importmap">{ "imports": { "three": "./assets/three.module.js" } }</script>
<script src="assets/gsap.min.js"></script></head>
<body><div id="root" data-composition-id="${id}" data-start="0" data-duration="${f(total)}" data-width="1920" data-height="1080">
<canvas id="set" width="1920" height="1080" data-layout-ignore></canvas><canvas id="fx" width="1920" height="1080" data-layout-ignore></canvas>
<audio id="music" src="assets/music/${id}.wav" data-start="0" data-duration="${f(total)}" data-track-index="11" data-volume="0.5"></audio>
${voice.join('\n')}
${sounds.join('\n')}
</div>
<script type="module">
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["${id}"] = (async () => { const [{ shoot }, { default: film }] = await Promise.all([import('./lunar.js'), import('./scenes/${id}.js')]); const at = ${JSON.stringify(at.map(f))}, row = ${JSON.stringify(row)}, T = { total: ${f(total)}, L: (i) => at[i], E: (i) => at[i] + row[i].d, W: (i, w, n = 0) => { const h = row[i].w.filter(([y]) => y === w)[n]; if (!h) throw new Error('line ' + i + ' has no ' + w); return at[i] + h[1]; } }; await shoot('${id}', ${JSON.stringify(names)}, T.total, { ...film, T, first: ${f(first)}, n: ${order.indexOf(key) + 1}, title: ${JSON.stringify(NAMES[key])} }); })();
window.__hf.buildReady["${id}"].catch((e) => { console.error('film ${id}', e.stack || e); window.__broken = String(e.stack || e); });
</script></body></html>
`);
  const cues = scripts[key].lines.flatMap((l, i) => { const p = l.match(/[^.?!:]+[.?!:]+/g).map((s) => s.trim()); let k = 0; return p.map((s) => { const a = at[i] + row[i].w[k][1]; k += s.split(/\s+/).length; return `${vtt(a)} --> ${vtt(k < row[i].w.length ? at[i] + row[i].w[k][1] : T.E(i) + 0.22)}\n${s}`; }); });
  fs.mkdirSync(path.join(HERE, 'out'), { recursive: true }); fs.writeFileSync(path.join(HERE, 'out', `${id}.vtt`), `WEBVTT\n\n${cues.join('\n\n')}\n`); fs.writeFileSync(path.join(HERE, 'out', `${id}.times.json`), JSON.stringify({ total, first, lines: row.map((r, i) => [f(at[i]), f(T.E(i))]), mood: film.music?.(T) }));
  console.log(id, f(total), 's', at.map(f).join(' '));
}
