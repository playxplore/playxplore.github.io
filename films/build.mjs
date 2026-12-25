// Writes one HTML film per script: narrator, sound effects and titles as timed tags, the 3D set as a script.
//   node films/build.mjs            all films
//   node films/build.mjs problem   some films
// Then: npx hyperframes render films -c problem.html -o films/out/problem.mp4
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SITE = path.join(HERE, '..'), A = path.join(HERE, 'assets');
const scripts = JSON.parse(fs.readFileSync(path.join(HERE, 'scripts.json'), 'utf8')), times = JSON.parse(fs.readFileSync(path.join(A, 'voice', 'times.json'), 'utf8')), sfx = JSON.parse(fs.readFileSync(path.join(A, 'sfx', 'lengths.json'), 'utf8'));
for (const [from, to] of [['vendor/three/three.module.js', 'three.module.js'], ['vendor/three/three.core.js', 'three.core.js'], ['js/scenes/folk.js', 'folk.js'], ...fs.readdirSync(path.join(SITE, 'fonts')).filter((f) => f.endsWith('.woff2')).map((f) => [`fonts/${f}`, f])]) fs.copyFileSync(path.join(SITE, from), path.join(A, to));
// the RAG films use the models of the games (films/chart.js)
for (const f of ['js/lib/glow.js', 'js/lib/workbench.js', 'js/rag/props.js', 'js/rag/day.js', 'js/rag/machines.js', 'js/rag/boss/island.js']) { const to = path.join(A, 'site', f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(SITE, f), to); }
export function clock(t, gap = 0.42, lead = 0.7) { const at = []; let x = lead; t.forEach((l) => { at.push(x); x += l.d + gap; }); return { L: (i, f = 0) => at[i] + f * t[i].d, E: (i) => at[i] + t[i].d, total: Math.ceil((x + 1.3) * 30) / 30, W: (i, w, n = 0) => { const h = t[i].w.filter(([y]) => y === w.toLowerCase()); if (!h[n]) throw new Error(`line ${i} has no "${w}": ${t[i].w.map((z) => z[0]).join(' ')}`); return at[i] + h[n][1]; } }; }
const vtt = (s) => `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(3).padStart(6, '0')}`, esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// the night look: smaller titles with a shadow, and darker edges
const NIGHT = ' .t { font-size: 78px; letter-spacing: -.03em; top: 72px; text-shadow: 0 3px 26px rgba(0,0,0,.75), 0 1px 3px rgba(0,0,0,.6); } #shade { position: absolute; inset: 0; z-index: 2; background: linear-gradient(rgba(3,8,14,.62), transparent 26%), radial-gradient(ellipse at 50% 52%, transparent 52%, rgba(2,6,12,.62)); }';
const CHART = ' @font-face { font-family: Harbour; src: url(assets/edulater-harbour-latin-400-normal.woff2); } @font-face { font-family: Outfit; font-weight: 400; src: url(assets/outfit-latin-400-normal.woff2); } @font-face { font-family: Outfit; font-weight: 600; src: url(assets/outfit-latin-600-normal.woff2); } .t { font: 400 74px/1.1 Harbour; letter-spacing: 0; color: #14275a; left: 84px; top: 70px; padding: 16px 34px 18px; background: #fdfcf5; border: 5px solid #14275a; box-shadow: 10px 10px 0 rgba(20,39,90,.2); }';
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(scripts).filter((id) => scripts[id].look !== 'forest'); fs.mkdirSync(path.join(HERE, 'out'), { recursive: true });
for (const id of names) {
  const { default: film } = await import(`${pathToFileURL(path.join(HERE, 'scenes', `${id}.js`))}?${Date.now()}`), T = scripts[id].look === 'chart' ? clock(times[id], 0.85, 1.1) : clock(times[id]), { ground, lines, look } = scripts[id], night = look === 'night', chart = look === 'chart', light = [1, 3, 5].reduce((a, i, k) => a + parseInt(ground.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0) > 140, f = (n) => +n.toFixed(3);
  const titles = film.titles(T).map(([text, a, b, c]) => [text, a, b > T.total - 0.35 ? T.total : b, c]).map(([text, a, b, c], i, all) => { const need = 0.7 + 0.32 * text.split(' ').length, next = all[i + 1] ? all[i + 1][1] - 0.04 : T.total, e = Math.max(b, Math.min(next, a + need)), s0 = e - a < need ? Math.max(0.1, i ? all[i - 1][2] + 0.04 : 0.1, e - need) : a; return [text, Math.min(a, s0), e, c]; }).map(([text, a, b, c], i, all) => [text, i && a < all[i - 1][2] ? all[i - 1][2] + 0.02 : a, b, c]).map(([text, a, b, c], i) => `<h1 id="t${i}" class="t clip"${c ? ` style="color:${c}"` : ''} data-start="${f(a)}" data-duration="${f(b - a)}" data-track-index="2">${text.split(' ').map((w) => `<span class="wd">${esc(w)}</span>`).join(' ')}</h1>`);
  const voice = lines.map((_, i) => `<audio id="v${i}" src="assets/voice/${id}-${i}.wav" data-start="${f(T.L(i))}" data-duration="${times[id][i].d}" data-track-index="10" data-volume="1.45"></audio>`);
  const sounds = film.sfx(T).filter(([, t]) => t < T.total - 0.2).map(([n, t, v = 0.3], i) => { if (!sfx[n]) throw new Error(`no sound ${n}`); return `<audio id="s${i}" src="assets/sfx/${n}.mp3" data-start="${f(Math.max(0, t - sfx[n].hit))}" data-duration="${f(Math.min(sfx[n].d, T.total - t))}" data-track-index="${11 + (i % 6)}" data-volume="${v}"></audio>`; });
  fs.writeFileSync(path.join(HERE, `${id}.html`), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${id}</title>
<style>
@font-face { font-family: Barlow; font-weight: 600; src: url(assets/barlow-latin-600-normal.woff2); } @font-face { font-family: Barlow; font-weight: 800; src: url(assets/barlow-latin-800-normal.woff2); }
html, body { margin: 0; background: ${ground}; } #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: ${ground}; }
#set { position: absolute; inset: 0; width: 1920px; height: 1080px; } .t { position: absolute; left: 104px; top: 66px; margin: 0; max-width: 1712px; font: 800 96px/1 Barlow; letter-spacing: -.042em; color: ${light ? '#0f3b36' : '#fff'}; z-index: 3; }${night ? NIGHT : chart ? CHART : ''} .wd { display: inline-block; }
</style>
<script type="importmap">{ "imports": { "three": "./assets/three.module.js" } }</script>
<script src="assets/gsap.min.js"></script></head>
<body><div id="root" data-composition-id="${id}" data-start="0" data-duration="${f(T.total)}" data-width="1920" data-height="1080">
<canvas id="set" data-layout-ignore></canvas>${night ? '\n<div id="shade" data-layout-ignore></div>' : ''}
${titles.join('\n')}
${voice.join('\n')}
${sounds.join('\n')}
</div>
<script type="module">
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady["${id}"] = (async () => { const [{ shoot }, { default: film }] = await Promise.all([import('./${night ? 'cinema' : chart ? 'chart' : 'kit'}.js'), import('./scenes/${id}.js')]); await shoot('${id}', ${JSON.stringify(times[id])}, '${ground}', film); })();
window.__hf.buildReady["${id}"].catch((e) => console.error('film ${id}', e.stack || e));
</script></body></html>
`);
  // captions for the site: one cue per sentence
  const cues = []; lines.forEach((l, i) => { const parts = l.match(/[^.?!:]+[.?!:]+/g).map((s) => s.trim()); let k = 0; parts.forEach((p) => { const a = T.L(i) + times[id][i].w[k][1]; k += p.split(/\s+/).length; const b = k < times[id][i].w.length ? T.L(i) + times[id][i].w[k][1] : T.E(i) + 0.25; cues.push(`${vtt(a)} --> ${vtt(b)}\n${p}`); }); });
  fs.writeFileSync(path.join(HERE, 'out', `${id}.vtt`), `WEBVTT\n\n${cues.join('\n\n')}\n`); film.titles(T).forEach(([t]) => { const m = titles.find((x) => x.includes(`>${esc(t.split(' ')[0])}<`)); if (!m) throw new Error(t); }); titles.forEach((x) => { const d = +x.match(/data-duration="([\d.]+)/)[1], n = x.match(/wd/g).length; if (d < 0.5 + 0.3 * n) console.log('  short title', d, n, x.replace(/<[^>]+>/g, '')); });
  console.log(id, f(T.total), 's');
}
