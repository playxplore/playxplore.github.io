// Parts that the levels of "How to build and ship an AI app" share: the top of a level, a desk with a program, a server and a browser, requests and responses, and the frame of a game.
// The code editor comes from js/python/desk.js. FastAPI really runs: js/ship/server.js
import { h, P, btn, calm, term } from '../lib/ui.js';
import { film } from '../lib/film.js';
import { play } from '../lib/sound.js';
import { editor, colours, T, py, listing, why } from '../python/desk.js';
import { start, ask, look, wake, onReady, onPart, server, REASON } from './server.js';
import { ART } from './hangar.js';
export { editor, colours, T, py, listing, start, ask, look, wake, onReady, server, REASON, ART };

export const cinema = (id, name, seconds) => film(`ship-${id}`, name, seconds);      // the film of a level (films/ship)
export const words = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(`sh ${w}`)));
export const sheet = (...kids) => h('div', { class: 'sh-sheet' }, kids);
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', { text: title }), lead && T(lead), ...kids);
export const real = (t) => T(t, 'source');
export const opening = ({ title, lede, desk, photo }) => h('section', { class: 'sh-open' }, h('img', { class: 'sh-back', src: ART(photo), alt: '' }), h('div', { class: 'sh-intro' }, h('h1', { text: title }), T(lede, 'lede')), desk);
export const pairs = (...list) => h('div', { class: 'sh-pairs' }, list.map(([name, code, more, plain]) => { const l = listing(code); if (plain || name.endsWith('.txt')) l.querySelectorAll('.py-l').forEach((x) => { x.textContent = x.textContent; }); return h('figure', {}, h('figcaption', { text: name }), l, more && T(more)); }));      // plain: normal text, so no colours of Python
// lines of code with numbers, and what each of them means: [[line, text], …]
export const notes = (code, list) => { const fig = listing(code), rows = fig.querySelectorAll('.py-l'); list.forEach(([l], i) => rows[l - 1].prepend(h('i', { class: 'sh-mark', 'aria-hidden': 'true', text: String(i + 1) }))); return h('div', { class: 'sh-notes' }, fig, h('ol', {}, list.map(([, t]) => h('li', {}, T(t))))); };

/* ---------- requests and responses ---------- */
export const verb = (m) => h('b', { class: `sh-verb ${m.toLowerCase()}`, text: m });
export const good = (status) => status < 400;
export const badge = (status) => h('span', { class: `sh-code ${good(status) ? 'ok' : status < 500 ? 'no' : 'dead'}` }, h('b', { text: String(status) }), ` ${REASON[status] || ''}`);
// JSON, nicely written, with colours
export function json(text) {
  let nice = text; try { nice = JSON.stringify(JSON.parse(text), null, 2); nice = nice.length < 58 ? nice.replace(/\n\s*/g, ' ') : nice.replace(/\[\s+([^[\]{}]{1,60}?)\s+\]/g, (_, x) => `[${x.replace(/\n\s*/g, ' ')}]`); } catch { /* it isn't JSON */ }
  return nice.split(/("(?:\\.|[^"\\])*"(?=\s*:)|"(?:\\.|[^"\\])*"|\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?\b)/).map((x, i) => (i % 2 ? h('span', { class: x[0] === '"' ? (nice.includes(`${x}:`) ? 'j-key' : 'j-text') : 'j-num', text: x }) : x));
}
// what's wrong with a program, in the words of Python and in plain words
const MORE = [[/^KeyError: '[A-Z][A-Z_]+'/, 'Nobody has set an environment variable with this name on this computer.'], [/name 'app' is not defined/, 'The decorator needs an app. Make it first, with `app = FastAPI()`.'], [/unexpected EOF|expected an indented block|expected a function/, 'A decorator stands right above a function, and the function needs a body.'], [/name 'HTTPException' is not defined/, 'Import it first: `from fastapi import FastAPI, HTTPException`.']];
export const trouble = (r) => r.halt === 'time' ? ['The server is stuck.', 'Something in the program never comes to an end, so we stopped it after seven seconds.'] : r.halt === 'down' ? ['The server didn’t start.', 'It’s a big file, and the connection may have been lost. Please reload the page.'] : r.noapp ? ['There’s no app in main.py.', 'Somewhere there has to be `app = FastAPI()`.'] : r.error ? [`${r.error.line ? `Line ${r.error.line}: ` : ''}${r.error.says}`, MORE.find(([x]) => x.test(r.error.says))?.[1] || why(r.error.says)] : null;
const STARTING = 'The server is starting. The first time takes a few seconds …';
// the same sentence with a bar that shows how much has arrived. It goes away by itself when the server is running
const starting = () => { const bar = h('progress', { max: 1, value: 0, 'aria-hidden': 'true' }), el = h('div', { class: 'soft sh-starting' }, STARTING, bar), end = onPart((n) => { if (n < 1) bar.value = n; else bar.removeAttribute('value'); }); onReady(() => { end(); el.remove(); }); return el; };

/* ---------- the desk: main.py, the server that runs it, and a browser that asks it ---------- */
// quests: small tasks, one after the other: { say, ok({ r, req, app, code, tab }), put }. put: code that a button can write for you
// dial: { name, list: [[text, more], …] }, something outside the program that can be changed, for example how the model's provider is doing
// jar: true, and the browser keeps cookies and sends them along, as a real one does
// samples: requests to choose from, [{ name, method, path, body }]. users: [{ name, headers }], who sends the request. more: what start() needs, or a function that gives it
let desks = 0;
const secs = (ms) => `${(ms / 1000).toFixed(1)} s`, WITH = ['POST', 'PUT', 'PATCH'];
export function desk({ code, first = '/', quests = [], fin = '', keep = 0, signs = '@"()/{}:=[]_,', samples = [], users = null, more = {}, file = 'main.py', dial = null, jar = false }) {
  const key = `desk${++desks}`, state = { r: null, req: null, app: null, tab: 'answer' }; const cookies = {}; let loaded = null, busy = null, at = 0, clock = 0;
  const ed = editor({ code, label: 'main.py, the program of your server', keep, signs, go: () => send(), change: () => { ed.clean(); lamp('wait'); clearTimeout(clock); clock = setTimeout(() => load(), 1100); reset.hidden = ed.code === code; } });
  const light = h('span', { class: 'sh-lamp', role: 'status' }), reset = btn('Start over', () => { ed.code = code; reset.hidden = true; load(); }, 'quiet'); reset.hidden = true;
  const lamp = (s) => { light.dataset.is = s; light.textContent = { off: 'Server is starting', wait: 'Saving …', on: 'Server is running', bad: 'Server has stopped' }[s]; }; lamp('off');
  const log = h('div', { class: 'sh-log no-voice', role: 'log', 'aria-label': 'What the server prints', tabindex: 0 }), print = (t, cls = '') => { log.append(h('div', { class: cls }, t)); while (log.childElementCount > 40) log.firstChild.remove(); log.scrollTop = log.scrollHeight; };
  const how = h('select', { 'aria-label': 'Method' }, [...new Set(['GET', 'POST', ...samples.map((x) => x.method), 'DELETE'])].map((m) => h('option', { text: m }))), path = h('input', { type: 'text', value: first, 'aria-label': 'Path', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off' });
  const go = h('button', { type: 'submit', class: 'btn go', text: 'Send' }), bar = h('form', { class: 'sh-bar no-voice', onsubmit: (e) => { e.preventDefault(); send(); } }, how, h('label', {}, h('span', { 'aria-hidden': 'true', text: '127.0.0.1:8000' }), path), go);
  const body = h('textarea', { rows: 2, spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off' }), pack = h('label', { class: 'sh-pack no-voice', hidden: true }, h('span', { text: 'Body' }), body), who = users && h('select', { 'aria-label': 'Who sends the request' }, users.map((u, i) => h('option', { value: i, text: u.name }))), fits = () => { pack.hidden = !WITH.includes(how.value); body.rows = Math.min(6, Math.max(2, body.value.split('\n').length)); };
  const take = (x) => { how.value = x.method || 'GET'; path.value = x.path; if (x.body !== undefined) body.value = typeof x.body === 'string' ? x.body : JSON.stringify(x.body); fits(); }, chips = samples.length ? h('div', { class: 'sh-chips no-voice', role: 'group', 'aria-label': 'Requests to try' }, samples.map((x) => h('button', { type: 'button', text: x.name, onclick: () => { play('tap'); take(x); send(); } }))) : null; how.addEventListener('change', fits); body.addEventListener('input', fits); if (who) bar.prepend(h('span', { class: 'sh-who' }, who)); if (samples.length) take(samples[0]);
  const view = h('div', { class: 'sh-view', 'aria-live': 'polite' }, h('p', { class: 'soft', text: 'Press Send. The answer of your server will stand here.' }));
  const tabs = [['answer', 'Response'], ['docs', '/docs']].map(([id, name]) => h('button', { type: 'button', 'aria-pressed': String(id === 'answer'), text: name, onclick: () => tab(id) }));
  const task = h('div', { class: 'py-quest', 'aria-live': 'polite' }), cards = [...quests.map((q, i) => h('div', {}, h('small', { text: `Try this: ${i + 1} of ${quests.length}` }), T(q.say), q.put && h('button', { type: 'button', class: 'py-put', text: 'Write it for me', onclick: () => { ed.code = q.put; play('tap'); load(); } }))), h('div', {}, h('small', { text: 'Well done' }), T(fin))];
  const tell = () => cards.forEach((c, i) => c.classList.toggle('on', i === at)); task.append(...cards); tell();
  const check = () => { if (at < quests.length && quests[at].ok({ ...state, code: ed.code })) { at++; tell(); play('good'); task.classList.remove('new'); void task.offsetWidth; task.classList.add('new'); } };
  let answer = [...view.childNodes]; const knob = dial && h('select', { onchange: () => { play('tap'); state.dial = +knob.value; loaded = null; load(); } }, dial.list.map(([t], i) => h('option', { value: i, text: t }))); state.dial = 0;
  const docs = () => { if (!state.app?.docs) return [h('p', { class: 'soft', text: 'The documentation is there as soon as the server is running.' })]; const list = Object.entries(state.app.docs.paths).flatMap(([p, ms]) => Object.entries(ms).map(([m, x]) => [m.toUpperCase(), p, x])); return [h('p', { class: 'sh-docs-title' }, h('b', { text: state.app.docs.info.title }), ` ${state.app.docs.info.version}`), list.length ? h('ul', { class: 'sh-docs' }, list.map(([m, p, x]) => h('li', { class: m.toLowerCase() }, h('button', { type: 'button', onclick: () => { how.value = m; path.value = p; tab('answer'); path.focus(); } }, verb(m), h('code', { text: p }), h('span', { text: x.summary })), (x.parameters || []).length ? h('p', {}, x.parameters.map((a) => h('span', {}, h('code', { text: a.name }), ` ${a.schema.type || 'any'}, in the ${a.in}${a.required ? ', required' : ''}`))) : null))) : h('p', { class: 'soft', text: 'There’s no endpoint yet.' })]; };
  const tab = (id) => { state.tab = id; tabs.forEach((b, i) => b.setAttribute('aria-pressed', String((i ? 'docs' : 'answer') === id))); view.replaceChildren(...(id === 'docs' ? docs() : answer)); check(); };
  const show = (...k) => { answer = k = k.filter(Boolean); if (state.tab === 'answer') view.replaceChildren(...k); };
  // runs main.py again when it has changed, just like "fastapi dev" does when you save the file
  async function load() {
    clearTimeout(clock); if (loaded === ed.code && !busy) return state.app; if (busy) await busy; const text = ed.code; if (loaded === text) return state.app;
    let done; busy = new Promise((ok) => { done = ok; }); if (!server.ready) print(starting()); else if (loaded !== null) print('main.py has changed. Reloading …', 'soft');
    const own = typeof more === 'function' ? more() : more, r = await start(key, text, knob ? { ...own, ...dial.list[knob.value][1] } : own), bad = trouble(r); loaded = r.halt ? null : text; state.app = bad ? null : r; lamp(bad ? 'bad' : 'on'); if (r.out) print(r.out.trimEnd());
    if (bad) { print(bad[0], 'bad'); if (bad[1]) log.append(h('div', { class: 'plain' }, T(bad[1]))); log.scrollTop = log.scrollHeight; if (r.error?.line) ed.oops(r.error.line); } else print('Application startup complete.', 'fine');
    if (state.tab === 'docs') view.replaceChildren(...docs()); busy = null; done(); check(); if (ed.code !== text) load(); return state.app;
  }
  async function send() {
    if (go.disabled) return; go.disabled = true; if (state.tab === 'docs') tab('answer'); if (!server.ready) show(starting()); const app = await load(); if (!path.value.startsWith('/')) path.value = `/${path.value}`; const req = { method: how.value, path: path.value.trim(), body: WITH.includes(how.value) ? body.value : null, user: who ? users[who.value].name : null }; state.req = req;
    if (!app) { go.disabled = false; play('bad'); show(h('p', { class: 'sh-gone' }, h('b', { text: 'This site can’t be reached.' }), ' The server isn’t running. Look at what it prints, and repair main.py.')); return; }
    let live = null; const tell = (m) => { if (m.late !== undefined) { const t = m.late.slice(state.said || 0).trimEnd(); if (t) print(t); if (m.error) print(m.error.says, 'bad'); return; } if (!live) { live = h('pre', { class: 'sh-json sh-live', tabindex: 0, 'aria-label': 'The body of the response, piece by piece' }); show(h('p', { class: 'sh-status' }, badge(m.status)), live); } live.append(h('span', {}, m.part[1])); view.scrollTop = view.scrollHeight; };
    const r = await ask(key, req.method, req.path.replace(/ /g, '%20'), req.body, { headers: { ...(who ? users[who.value].headers : {}), ...(jar && Object.keys(cookies).length ? { cookie: Object.entries(cookies).map((c) => c.join('=')).join('; ') } : {}) } }, tell), flow = (r.head?.['content-type'] || '').includes('event-stream'); state.said = r.out?.length || 0; go.disabled = false; state.r = r; if (r.halt) { loaded = null; lamp('bad'); const t = trouble(r); print(t[0], 'bad'); show(h('p', { class: 'sh-gone' }, h('b', { text: t[0] }), ` ${t[1]}`)); return; }
    if (r.out) print(r.out.trimEnd()); print([`"${req.method} ${req.path}" `, h('span', { class: good(r.status) ? 'fine' : 'bad', text: `${r.status} ${REASON[r.status] || ''}` })]); if (r.error) { print(`Line ${r.error.line}: ${r.error.says}`, 'bad'); ed.oops(r.error.line); } play(good(r.status) ? 'good' : 'bad');
    const got = jar && r.head?.['set-cookie']; if (got) for (const c of got.split('\n')) { const [, k, v] = c.match(/^([^=]+)=([^;]*)/) || []; if (/max-age=0/i.test(c) || v === '""') delete cookies[k]; else cookies[k] = v; } state.cookies = cookies;
    show(h('p', { class: 'sh-status' }, badge(r.status), r.fn && h('span', {}, 'from ', h('code', { text: `${r.fn}()` })), r.ms > 400 && h('span', { text: flow && r.parts.length > 1 ? `first piece after ${secs(r.parts[0][0])}, last after ${secs(r.ms)}` : `after ${secs(r.ms)}` })), flow ? live : r.body && h('pre', { class: 'sh-json', tabindex: 0, 'aria-label': 'The body of the response' }, json(r.body)), got && h('p', { class: 'sh-cookie' }, h('b', { text: 'Set-Cookie: ' }), h('code', { text: got }), Object.keys(cookies).length ? ' Your browser keeps it, and sends it along from now on.' : ' Your browser throws the cookie away.'), r.head?.location && T(`FastAPI sends you on to \`${r.head.location.replace('http://127.0.0.1:8000', '')}\`.`)); check();
  }
  const el = h('div', { class: 'sh-desk' }, quests.length ? task : null, h('div', { class: 'sh-file' }, h('b', { text: file }), light, reset), knob && h('label', { class: 'sh-dial' }, h('b', { text: dial.name }), knob), h('div', { class: 'sh-sheetlet' }, ed.el), ed.keys, log, h('div', { class: 'sh-web' }, chips, bar, pack, h('div', { class: 'sh-tabs' }, tabs), view));
  // The page may need a moment until the desk is on it. After ten seconds, the visitor has gone somewhere else
  if (!navigator.connection?.saveData) { const till = performance.now() + 10000, look = () => { if (el.isConnected) load(); else if (performance.now() < till) setTimeout(look, 200); }; setTimeout(look, 300); } return el;
}

/* ---------- a list of requests that travel to the server, one after the other, and come back with their answers ---------- */
// list: [{ method, path, ok(r), want }]. want: what this request should get, in words. run(key): sends all of them, says how many were right
export function traffic(list) {
  const rows = list.map((q) => { const wire = h('span', { class: 'sh-wire', 'aria-hidden': 'true' }, h('i', {})), fn = h('span', { class: 'sh-fn' }), out = h('span', { class: 'sh-got' }); return { q, fn, out, el: h('li', {}, h('span', { class: 'sh-req' }, !(q.shown && q.name) && [verb(q.method), h('code', { text: q.path })], q.as && h('em', { text: `as ${q.as}` }), q.body !== undefined && (q.shown && q.name ? h('b', { class: 'sh-name', text: q.shown }) : h('code', { class: 'sh-load', text: q.shown || (typeof q.body === 'string' ? q.body : JSON.stringify(q.body)) })), h('small', { text: q.want })), wire, fn, out) }; });
  const el = h('ol', { class: 'sh-traffic no-voice' }, rows.map((r) => r.el)), clear = () => rows.forEach((r) => { r.el.className = ''; r.fn.replaceChildren(); r.out.replaceChildren(); });
  async function run(key) {
    clear(); let right = 0, bad = null; const ms = calm() ? 0 : 420;
    for (const r of rows) { r.el.className = 'go'; const [a] = await Promise.all([ask(key, r.q.method, r.q.path, r.q.body ?? null, { headers: r.q.headers || {}, ...(r.q.mood ? { mood: r.q.mood } : {}) }), new Promise((ok) => setTimeout(ok, ms))]); if (!el.isConnected) return null; if (a.halt) return { right, bad: { q: r.q, a }, all: rows.length }; const ok = r.q.ok(a); r.el.className = ok ? 'yes' : 'no'; r.fn.replaceChildren(h('code', { text: a.fn ? `${a.fn}()` : 'no function' })); r.out.replaceChildren(badge(a.status), h('code', { text: a.body.length > 74 ? `${a.body.slice(0, 72)} …` : a.body })); if (ok) right++; else bad ||= { q: r.q, a }; }
    return { right, bad, all: rows.length };
  }
  return { el, run, clear };
}

/* ---------- the frame of a game with several parts ---------- */
export function frame({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), task = Object.assign(P('', 'say'), { tabIndex: -1 }), stage = h('div', { class: 'sh-stage' }), hint = h('div', { class: 'sh-hint', role: 'status' }), row = h('div', { class: 'row' }); let points = 0, tries = 0, rescue = null;
  const see = () => requestAnimationFrame(() => (row.childElementCount ? row : hint).scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' })), say = (t, cls = '') => { hint.className = `sh-hint ${cls}`; hint.replaceChildren(...(t ? [T(t)] : [])); if (t) see(); };
  body.append(hud, task, stage, hint, row);
  return {
    stage, say,
    part(n, t) { hud.textContent = `Part ${n} of ${parts}`; task.replaceChildren(...T(t).childNodes); say(''); tries = 0; rescue = null; stage.replaceChildren(); row.replaceChildren(); task.focus({ preventScroll: true }); },
    async wake() { if (server.ready) return; say(STARTING); hint.append(starting().lastChild); await wake(); say(''); },
    show: (...k) => stage.replaceChildren(...k.filter(Boolean)), next: (t, fn) => { const b = btn(t, fn, 'go'); row.replaceChildren(b); b.focus({ preventScroll: true }); see(); },
    win(t) { right(); points += tries ? 0.5 : 1; say(t, 'yes'); }, lose(t) { tries++; wrong(); if (tries >= 3 && rescue) row.replaceChildren(btn('Show me one way', () => { const go = rescue; rescue = null; row.replaceChildren(); go(); say('This is one good way to do it. Read it first, and then send the requests.'); })); say(t, 'no'); },
    help: (fn) => { rescue = fn; },      // after three misses, a button shows one good way
    end(headline, lesson) { finish(points >= parts - 0.5 ? 3 : points >= parts / 2 ? 2 : 1, headline, lesson); },
  };
}

/* ---------- small drawings for the questions ---------- */
let count = 0; const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const pic = (label, art) => { const id = `sh${++count}`; return `<svg viewBox="0 0 320 180" role="img" aria-label="${esc(label)}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4029"/><stop offset="1" stop-color="#2c1c10"/></linearGradient></defs><rect width="320" height="180" fill="url(#${id})"/>${art}</svg>`; };
export const plate = (x, y, w, lines, { size = 14, fill = '#140c06', ink = '#fbf0dc' } = {}) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${18 + lines.length * size * 1.55}" rx="3" fill="${fill}"/>${lines.map((l, i) => `<text class="sh-mono" xml:space="preserve" x="12" y="${10 + size + i * size * 1.55}" font-size="${size}" fill="${ink}">${esc(l)}</text>`).join('')}</g>`;
export const label = (x, y, t, size = 16, fill = '#fbf0dc', anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="600" text-anchor="${anchor}" fill="${fill}">${esc(t)}</text>`;
export const arrow = (x, y, l, fill = '#e9b567') => `<path d="M${x} ${y}h${l}m-9 -7l9 7l-9 7" fill="none" stroke="${fill}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
