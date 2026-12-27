// Checks a course against GUIDE.md before it goes online. Run it for every new course, and again after changes.
//   node tools/check_course.mjs apis              names, words, interview answers, time, poster and films (ffmpeg listens to the films)
//   node tools/check_course.mjs apis --pages      also opens every level in a hidden Chrome, at PC and phone size: errors, missing files, too wide, raw marks
//   node tools/check_course.mjs apis --voice      also looks for words that the voice would spell letter by letter
//   node tools/check_course.mjs all --words       every course, but only names, words and answers. That takes a second
// ✗ has to be repaired. ! is worth a look. For --pages and --voice the site must run: python -m http.server 8770.  CHROME=<path> if Chrome isn't in its usual place, LEVELS=1-5 for some levels, SITE=http://localhost:8783 for another port
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => path.join(R, ...p), has = (...p) => fs.existsSync(at(...p)), read = (...p) => fs.readFileSync(at(...p), 'utf8'), load = (...p) => import(pathToFileURL(at(...p)));
const args = process.argv.slice(2), want = args.filter((a) => !a.startsWith('--')), pages = args.includes('--pages'), voice = args.includes('--voice'), { COURSES } = await load('js/courses.js'), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
if (!want.length) { console.log('Which course? ' + COURSES.map((c) => c.id).join(', ') + ', or all'); process.exit(1); }
let bad = 0, look = 0; const no = (t) => { bad++; console.log('  ✗ ' + t); }, hm = (t) => { look++; console.log('  ! ' + t); }, plain = (t) => [t].flat().filter(Boolean).join(' ');
const SITE = process.env.SITE || 'http://localhost:8770', { house } = await load('js/lib/filmhouse.js'), HOUSES = () => ['film', 'film2'].filter((d) => has(d));
const [from, to] = (process.env.LEVELS || '1-99').split('-').map(Number);

/* ---------- names, words, answers ---------- */
async function words(c) {
  const all = COURSES.flatMap((x) => x.stations.map((s) => [s.id, x.id])), levels = c.stations.filter((s) => !s.soon), last = c.stations.at(-1);
  for (const k of ['name', 'line', 'question', 'intro', 'folder', 'css', 'boss']) if (!c[k]) no(`js/courses.js: "${k}" is missing`);
  if (!(c.time > 0)) no('js/courses.js: "time" is missing (how many minutes the course takes, see tools/course_times.py)');
  if (c.css && !has(c.css)) no(`${c.css} doesn't exist`);
  if (plain(c.intro).length < 90) hm('the opening text is very short. Does it say what the subject is, and what it is good for?');
  const n = c.sections?.reduce((a, [, x]) => a + x, 0); if (n !== c.stations.length) no(`the sections hold ${n} levels, but there are ${c.stations.length}`);
  for (const s of c.stations) { const twice = all.filter(([id]) => id === s.id); if (twice.length > 1) no(`the level id "${s.id}" is used twice (${twice.map(([, x]) => x).join(', ')}). Progress is saved by it`); if (!s.teaches) no(`${s.id}: "teaches" is missing`); }
  if (!c.hidden && !has('js/home', `${c.id}.js`)) no(`no poster for the start page: js/home/${c.id}.js`); if (!c.hidden && !has('js/home', `still-${c.id}.webp`)) no(`no still picture of the poster: js/home/still-${c.id}.webp`);
  // files that the pages use, but that git skips: they work here, and are missing online (it happened with a *.bin file)
  { const used = new Set(), dig = (d) => { for (const e of fs.readdirSync(at(d), { withFileTypes: true })) { const f = `${d}/${e.name}`; if (e.isDirectory()) dig(f); else if (e.name.endsWith('.js')) for (const m of read(f).matchAll(/['"`]((?:art|data|vendor)\/[\w./-]+\.\w+)['"`]/g)) if (has(m[1])) used.add(m[1]); } }; if (has('js', c.folder)) dig(`js/${c.folder}`); if (used.size) { const r = spawnSync('git', ['check-ignore', '--stdin'], { cwd: R, input: [...used].join('\n'), encoding: 'utf8' }); for (const f of (r.stdout || '').split('\n').filter(Boolean)) no(`git skips ${f}, so it will be missing online. Give it another ending, or change .gitignore`); } }
  if (has('js/loads.js')) { const l = read('js/loads.js'), miss = levels.filter((s) => !l.includes(`"${c.folder}/${s.id}"`)); if (miss.length) no(`js/loads.js doesn't know ${miss.map((s) => s.id).join(', ')}. Run: python tools/loads.py`); }
  const file = c.clear && `js/${c.clear === true ? c.folder : c.clear}/clear.js`; if (!file && has('js', c.folder, 'answers.js')) return hm('this course has "what, why, how" in its own pages. Read them by hand');
  if (!file || !has(file)) return no('no clear.js: every level needs "what, why, how" and interview questions. Example: js/rail/clear.js, format: js/lib/clear.js');
  const { CLEAR } = await load(file); CLEARS[c.id] = CLEAR; const theme = CLEAR.theme && new RegExp(`\\b(${CLEAR.theme.join('|')})(s|es)?\\b`, 'i'); if (!theme) hm(`${file}: add theme: ['word', …], the words of your story. Then this check finds them in names and answers`);
  for (const k of Object.keys(CLEAR)) if (!['titles', 'theme', 'names', 'after', 'into', 'narrow'].includes(k) && !c.stations.some((s) => s.id === k)) no(`${file}: there is no level "${k}"`);
  for (const s of levels) {
    if (theme?.test(s.name)) hm(`${s.id}: the name "${s.name}" uses a word of the story. Say what the thing is really called`);
    if (s === last) continue; const x = CLEAR[s.id]; if (!x) { no(`${s.id}: nothing in clear.js`); continue; }
    for (const k of ['what', 'why', 'how']) if (!plain(x[k])) no(`${s.id}: "${k}" is missing`); else if (theme?.test(plain(x[k]))) no(`${s.id}: "${k}" talks about the story: "${plain(x[k]).match(theme)[0]}"`);
    if (plain(x.what) && !/\*\*|`/.test(plain(x.what))) hm(`${s.id}: "what" marks no term. Put the real word in **bold**`); if (plain(x.what).length > 380) hm(`${s.id}: "what" is long (${plain(x.what).length} letters). Two or three short sentences are enough`);
    if (!x.asked?.length) no(`${s.id}: no interview question`); for (const q of x.asked || []) { if (!plain(q.a)) no(`${s.id}: a question without an answer: ${q.q}`); if (theme?.test(plain(q.a))) no(`${s.id}: the interview answer needs the story: "${plain(q.a).match(theme)[0]}"`); if ((q.words || []).length < 2) hm(`${s.id}: give two or more "words" to use in the answer`); }
  }
}

/* ---------- films ---------- */
const sec = (t) => t.split(':').reduce((a, x) => a * 60 + +x, 0), ff = (...a) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...a], { encoding: 'utf8' });
// what stands in the pictures of a film: the "terms" in films/*.json and films/terms.js, and the words in the code that draws it
const CLEARS = {}, sources = [], signs = (id) => {
  if (!sources.length) for (const dir of ['films', 'films/scenes', 'films/forest', 'films/rail', 'films/ice', 'films/python', 'films/python2', 'films/cloud', 'films/ship', 'films/rain', 'films/tune', 'films/models']) if (has(dir)) for (const f of fs.readdirSync(at(dir))) if (/\.(js|json)$/.test(f) && !/times|scripts|hyperframes/.test(f)) sources.push([f, read(dir, f)]);
  const part = short(id), out = []; for (const [f, t] of sources) { if (f === `${id}.js`) out.push(t); for (const m of t.matchAll(new RegExp(`(?:export (?:const|function) ${part}\\b[\\s\\S]*?(?=\\nexport |$)|["']?\\b${part}["']?: ?(?:\\{[\\s\\S]*?"lines"|\\[\\[.*))`, 'g'))) out.push(m[0]); } return out.join(' ');
};
const short = (f) => f.replace(/^[a-z]+\d*-/, '');
function films(c) {
  // the films of a course begin with the same word (rail-api, rail-keys). Which one belongs to a level is written in its page: cinema('change', 'Retries', 38)
  if (!has('film')) { no('the folder film/ is missing. The films have their own repository: git clone https://github.com/playxplore/film.git film'); return; }
  if (!has('film2')) hm('the folder film2/ is missing. New courses have their films there: git clone https://github.com/playxplore/film2.git film2');
  const every = HOUSES().flatMap((d) => fs.readdirSync(at(d)).filter((f) => house(f) === d)).filter((f) => f.endsWith('.mp4')).map((f) => f.slice(0, -4)), first = {}, ear = !ff('-version').error; if (!ear) hm('ffmpeg is missing, so nobody listens to the films');
  for (const f of every) if (c.stations.some((s) => short(f) === s.id)) { const k = f.includes('-') ? f.split('-')[0] : ''; first[k] = (first[k] || 0) + 1; } const word = Object.entries(first).sort((a, b) => b[1] - a[1])[0]?.[0], all = every.filter((f) => (f.includes('-') ? f.split('-')[0] : '') === word); let heard = 0, compared = 0;
  for (const s of c.stations.filter((x) => !x.soon)) {
    const page = [`js/${c.folder}/${s.id}/page.js`, `js/${c.folder}/${s.id}.js`].filter((f) => has(f)).map((f) => read(f)).join('\n'), call = (f) => page.match(new RegExp(`(?:(?:cinema|movie|film)\\(|\\[)'(?:${f}|${short(f)})'(?:, '[^']*')?, (\\d+)[\\])]`)), id = all.find((f) => call(f)) || all.find((f) => short(f) === s.id), said = id && (call(id) || page.match(/\bfilm: \['[^']*', (\d+)\]/));
    if (!id) { if (s !== c.stations.at(-1)) no(`${s.id}: no film`); continue; }
    for (const e of ['vtt', 'jpg']) if (!has(house(id), `${id}.${e}`)) no(`${house(id)}/${id}.${e} is missing`); if (!has(house(id), `${id}.vtt`) || !ear) continue;
    const vtt = read(house(id), `${id}.vtt`), text = vtt.split(/\r?\n/).filter((l) => l && !/-->|^WEBVTT/.test(l)).join(' '), out = ff('-i', at(house(id), `${id}.mp4`), '-vn', '-af', 'silencedetect=noise=-42dB:d=0.3,ebur128', '-f', 'null', '-').stderr, long = sec(out.match(/Duration: ([\d:.]+)/)?.[1] || '0'), quiet = (out.match(/silence_end/g) || []).length, loud = +(out.match(/I:\s+(-[\d.]+) LUFS/g)?.pop().match(/-[\d.]+/)[0] ?? 0), pace = text.split(/\s+/).length / long;
    heard++; if (said) compared++; const bold = [...plain(CLEARS[c.id]?.[s.id]?.what).matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]), root = (x) => x.replace(/[^a-z0-9 ]/gi, ' ').split(' ').filter((q) => q.length > 3 || /^[A-Z]{2,}$/.test(q)).map((q) => q.toLowerCase().slice(0, 4)), spoken = `${text} ${signs(id)}`.toLowerCase(), flat = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, ''), sign = sources.some(([f, t]) => (f === 'terms.js' && t.includes(`${short(id)}: [[`)) || (f === `${word}.json` && JSON.parse(t)[short(id)]?.terms?.length)); if (!sign && bold.length && ![...bold, s.name].some((x) => flat(spoken).includes(flat(x)) || (root(x).length && root(x).every((q) => spoken.includes(q))))) hm(`${id}: the film never names its term (${bold.join(', ')}). It should be spoken, and stand in the picture`); if (quiet < 4) hm(`${id}: hardly a quiet moment (${quiet} pauses). Is that music, or wind? Films have only the voice and quiet effects`); if (pace > 2.85) hm(`${id}: ${pace.toFixed(1)} words a second is fast. Our new films have about 2.4`); if (Math.abs(loud + 16) > 1.6) hm(`${id}: ${loud} LUFS. All films should be at -16`);
    if (long < 20 || long > 60) hm(`${id}: ${Math.round(long)} seconds long. 30 to 45 is good`); if (said && Math.abs(+said[1] - long) > 1.5) no(`${id}: the page says ${said[1]} seconds, but it's ${Math.round(long)}`);
  }
  console.log(`  ${heard} films listened to, ${compared} lengths compared with the page`);
}

/* ---------- a hidden Chrome ---------- */
// BackForwardCache: Chrome would keep the last pages in memory, each with its own Python. That grew to 1.4 GB, and the page crashed
async function chrome() {
  const exe = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((f) => fs.existsSync(f)); if (!exe) throw new Error('Chrome not found. Set CHROME=<path>');
  const port = 9500 + Math.floor(Math.random() * 90), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-')), p = spawn(exe, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--mute-audio', '--disable-features=BackForwardCache', '--no-first-run', 'about:blank'], { stdio: 'ignore' }); let t; for (let i = 0; i < 80 && !t; i++) { await wait(250); t = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => 0); }
  const ws = new WebSocket(t.webSocketDebuggerUrl), asked = {}, errors = []; await new Promise((ok) => { ws.onopen = ok; }); let n = 0;
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) asked[m.id]?.(m.result || m.error); else if (m.method === 'Inspector.targetCrashed') { console.log('  ✗ the test browser crashed (that happens now and then with many pages in a row). Nothing is wrong with the course because of that: run it again, with fewer levels at a time, for example LEVELS=1-8'); p.kill(); process.exit(2); } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 200)); else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) errors.push(`${m.params.response.status} ${m.params.response.url}`); };
  const send = (method, params = {}) => new Promise((ok) => { asked[++n] = ok; ws.send(JSON.stringify({ id: n, method, params })); }), js = async (x) => (await send('Runtime.evaluate', { expression: `(async()=>{const w=(ms)=>new Promise((r)=>setTimeout(r,ms));${x}})()`, awaitPromise: true, returnByValue: true })).result?.value;
  for (const d of ['Page', 'Runtime', 'Network', 'Inspector']) await send(`${d}.enable`);
  return { send, js, errors, close: async () => { ws.close(); p.kill(); await wait(600); try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* Chrome is still closing */ } } };
}
async function opened(c, b, W, H) {
  await b.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 }); await b.send('Network.setBlockedURLs', { urls: ['*.onnx', '*ort-wasm*.wasm', '*.mp4'] }); await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const list = [{ id: '' }, ...c.stations.filter((s) => !s.soon), { id: 'boss' }]; let n = 0;
  for (const [i, s] of list.entries()) {
    if (i && (i < from || i > to)) continue; b.errors.length = 0; await b.send('Page.navigate', { url: `${SITE}/?${Math.random().toString(36).slice(2, 7)}#${c.id}${s.id ? `/${s.id}` : ''}` }); const teach = i > 0 && s.id !== 'boss' && s !== c.stations.at(-1), clear = teach && !!c.clear;
    const r = JSON.parse(await b.js(`for(let i=0;i<90&&!document.querySelector('main h1');i++)await w(100);for(let i=0;i<50&&${clear}&&!document.querySelector('main .brief');i++)await w(100);await w(600);const m=document.querySelector('main'),t=m?.innerText||'',o=[];const pre=[...document.querySelectorAll('main pre, main code, main textarea')].map((e)=>e.innerText).join(' ');for(const [k,re] of [['stars',/.{0,24}\\*\\*(?!kwargs)[A-Za-z].{0,24}/],['a tick',/.{0,24}\`[a-z].{0,24}/],['brackets',/.{0,20}\\[\\[.{0,24}/],['"undefined"',/.{0,24}\\bundefined\\b.{0,20}/]]){const x=t.match(re);if(x&&!pre.includes(x[0].trim().slice(4,18)))o.push(k+' in the text: '+x[0].trim())}const wide=document.documentElement.scrollWidth-innerWidth;if(wide>1)o.push('wider than the screen by '+wide+' pixels');if(!m?.querySelector('h1'))o.push('no title');if(${clear}){const e=m.querySelector('.brief');if(!e)o.push('the box "what, why, how" is missing');else{const y=Math.round(e.getBoundingClientRect().top+scrollY);if(y>innerHeight)o.push('LOOK the box "what, why, how" begins below the first screen (at '+y+')')}if(!m.querySelector('.interviewed'))o.push('the interview part is missing')}return JSON.stringify(o)`) || '["did not open"]');
    // the title of a level has at least one word of its name: "Climb twelve floors" doesn't tell anybody that it's about the Transformer block
    if (clear) { const big = (x) => x.toLowerCase().match(/[a-z]{4,}|sql|null|join/g) || [], title = await b.js(`return document.querySelector('main h1')?.innerText||''`), name = big(s.name).map((x) => x.slice(0, 4)); if (name.length && !big(title).some((x) => name.includes(x.slice(0, 4)))) hm(`${s.id} at ${W}: the title "${title.replace(/\s+/g, ' ')}" doesn't say what the level is about (${s.name})`); }
    // the word may be meant: "I asked about undefined." Then it's written like that in the page. A real mistake comes from a missing value
    const meant = (x) => { const m = x.match(/(\S+) undefined/), f = [`js/${c.folder}/${s.id}/page.js`, `js/${c.folder}/${s.id}.js`].find((q) => has(q)); return x.startsWith('"undefined"') && m && f && read(f).includes(`${m[1]} undefined`); };
    n++; for (const x of [...new Set([...r, ...b.errors.filter((e) => e && !/onnx|wasm|\.mp4|WebGL/.test(e)).map((e) => `error: ${e}`)])].filter((x) => !meant(x))) (x.startsWith('LOOK') ? hm : no)(`${s.id || 'course page'} at ${W}: ${x.replace(/^LOOK /, '')}`);
  }
  console.log(`  ${n} pages opened at ${W} × ${H}`);
}

/* ---------- the voice ---------- */
async function spoken(c, b) {
  const files = [], walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.js$/.test(e.name) && files.push(path.join(d, e.name)))); walk(at('js', c.folder)); const where = new Map();
  const take = (t, f) => { for (const w of t.replace(/\\n|\$\{[^}]*\}|`[^`]*`|https?:\S+/g, ' ').replace(/\[\[[^|\]]*\|/g, '').match(/\p{L}[\p{L}’'-]*\p{L}/gu) || []) { const k = w.replace(/’/g, "'"); if (!where.has(k)) where.set(k, f); } };
  for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(/'((?:[^'\\\n]|\\.){12,})'|`((?:[^`\\]|\\.){12,})`/g)) { const t = m[1] || m[2]; if (/[a-z],? [a-z]+ [a-z]/i.test(t) && /[.!?:]|[a-z] [a-z]+ [a-z]/i.test(t) && !/[{};=]|=>|<\w|^M[\d -]|\bpx\b|rgba?\(/.test(t.replace(/\$\{[^}]*\}/g, ''))) take(t, path.relative(R, f).replace(/\\/g, '/')); }
  for (const f of HOUSES().flatMap((d) => fs.readdirSync(at(d))).filter((x) => x.endsWith('.vtt') && c.stations.some((s) => x === `${s.id}.vtt` || x.endsWith(`-${s.id}.vtt`)))) take(read(house(f), f).split(/\r?\n/).filter((l) => !/-->|WEBVTT/.test(l)).join(' '), `${house(f)}/${f}`);
  await b.send('Page.navigate', { url: `${SITE}/README.md` }); await wait(1200); const list = [...where.keys()].filter((w) => (w.length > 3 || /^\p{Lu}\p{Ll}+$/u.test(w)) && !/^[A-Z]{2,5}s?$/.test(w)), found = [];      // short words only if they look like a name (Ana, Mei): py, cm and pm are really spelled
  for (let i = 0; i < list.length; i += 300) found.push(...JSON.parse(await b.js(`const m=await import('/js/lib/speaker.js'),all=new Proxy({},{get:(_,c)=>c}),say=async(t)=>{try{return (await m.sounds(t,'us',all)).ids.slice(1,-1).join('').replace(/[ˈˌ ]/g,'')}catch{return ''}},L=window.L||(window.L=Object.fromEntries(await Promise.all([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(async(c)=>[c,await say(c)])))),o=[];for(const w of ${JSON.stringify(list.slice(i, i + 300))}){const s=await say(w),a=w.normalize('NFD').replace(/[^A-Za-z]/g,'').toUpperCase();if(!s||s===[...a].map((c)=>L[c]).join(''))o.push(w)}return JSON.stringify(o)`) || '[]'));
  for (const w of found) hm(`the voice spells "${w}" letter by letter (${where.get(w)}). Add it to OWN in js/lib/speaker.js`); console.log(`  ${list.length} words listened to`);
}

for (const id of want[0] === 'all' ? COURSES.map((c) => c.id) : want) {
  const c = COURSES.find((x) => x.id === id); if (!c) { console.log(`There is no course "${id}"`); bad++; continue; } console.log(`\n${c.name}`); await words(c); if (!args.includes('--words')) films(c);
  if (pages || voice) { const b = await chrome(); try { if (pages) for (const [W, H] of [[1440, 900], [360, 740]]) await opened(c, b, W, H); if (voice) await spoken(c, b); } finally { await b.close(); } }
}
console.log(`\n${bad ? `${bad} ${bad === 1 ? 'thing has' : 'things have'} to be repaired` : 'Nothing is broken'}, ${look} worth a look. The rest is in GUIDE.md, and nobody can check it but you: is it clear to somebody who has never heard of it?`); process.exit(bad ? 1 : 0);
