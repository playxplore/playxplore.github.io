// Parts that the levels of "Data collection and preparation" share: the top of a level, a desk with a program and real pandas, tables, and the frame of a game.
// The code editor comes from js/python/desk.js. pandas really runs: js/rain/lab.js
import { h, P, btn, calm, term } from '../lib/ui.js';
import { film } from '../lib/film.js';
import { play } from '../lib/sound.js';
import { game } from '../lib/game.js';
import { questions } from '../lib/questions.js';
import { editor, T, listing, why } from '../python/desk.js';
import { run, wake, onReady, onPart, lab, files, file, text } from './lab.js';
export { h, P, btn, calm, play, game, editor, T, listing, run, wake, onReady, lab, files, file, text };

export const cinema = (id, name, seconds) => film(`rain-${id}`, name, seconds);      // the film of a level (films/rain)
export const words = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(`rn ${w}`)));
export const sheet = (...kids) => h('div', { class: 'rn-sheet' }, kids);
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', { text: title }), lead && T(lead), ...kids);
export const real = (t) => T(t, 'source');
export const ART = (name) => new URL(`art/rain/${name}.webp`, document.baseURI).href;
export const opening = ({ title, lede, desk, photo = 'level' }) => h('section', { class: 'rn-open' }, h('img', { class: 'rn-back', src: ART(photo), alt: '' }), h('div', { class: 'rn-intro' }, h('h1', { text: title }), T(lede, 'lede')), desk);
// lines of code with numbers, and what each of them means: [[line, text], …]
export const notes = (code, list) => { const fig = listing(code), rows = fig.querySelectorAll('.py-l'); list.forEach(([l], i) => rows[l - 1].prepend(h('i', { class: 'rn-mark', 'aria-hidden': 'true', text: String(i + 1) }))); return h('div', { class: 'rn-notes' }, fig, h('ol', {}, list.map(([, t]) => h('li', {}, T(t))))); };
export const when = (el, fn) => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: '300px' }).observe(el);
export const km = (n) => `${Math.round(n).toLocaleString('en')} km`;

// a whole level in its usual order. blocks: [[title, lead, …what stands below]], game: the game's section, or [index, section] if it doesn't stand behind the second block
export function lesson(root, { id, title, lede, desk: top, words: list, film: secs, blocks, game: play_, quick, real: note, photo }) {
  const [at, el] = Array.isArray(play_) ? play_ : [2, play_], kids = blocks.map((b) => block(...b)); if (el) kids.splice(Math.min(at, kids.length), 0, h('div', { class: 'block' }, el));
  root.append(opening({ title, lede, desk: top, photo }), sheet(words(...list), cinema(id, title, secs), ...kids, quick ? block('Three quick questions', null, questions(id, quick)) : null, real(note)));
}
// the same thing written in several ways, and what real pandas answers. list: [[name, code, text, files]]. pre runs before the code and isn't shown
export function live(list, { pre = '', from = [], label = 'Ways to write it', most = 8 } = {}) {
  const place = h('div', { class: 'rn-result', 'aria-live': 'polite' }), left = h('div', { class: 'rn-code' }), says = h('div', { class: 'rn-says' }); let turn = 0;
  const show = async (i, wait) => { const mine = ++turn, [name, code, text] = list[i]; picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); left.replaceChildren(listing(code, { label: name })); says.replaceChildren(T(text)); if (wait) return; if (!lab.ready) place.replaceChildren(arriving()); const r = await run(`${pre}\n${code}`, { files: await files(...from) }); if (mine === turn) place.replaceChildren(...shown({ ...r, error: r.error && { ...r.error, line: null } }, { most })); };
  const picks = list.map(([name], i) => h('button', { type: 'button', class: 'rn-pick', text: name, onclick: () => { play('tap'); show(i); } })), el = h('div', {}, h('div', { class: 'rn-picks', role: 'group', 'aria-label': label }, picks), h('div', { class: 'rn-two' }, left, place), says); show(0, true); when(el, () => show(0)); return el;
}
// choose one of several things, and see something else each time. list: [[name, draw(place)], …]. draw may return a text for below
export function choices(list, { label = 'Choose', start = 0 } = {}) {
  const place = h('div', { class: 'rn-place', 'aria-live': 'polite' }), says = h('div', { class: 'rn-says' }), show = (i) => { picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); place.replaceChildren(); const t = list[i][1](place); says.replaceChildren(...(t ? [T(t)] : [])); };
  const picks = list.map(([name], i) => h('button', { type: 'button', class: 'rn-pick', text: name, onclick: () => { play('tap'); show(i); } })), el = h('div', {}, h('div', { class: 'rn-picks', role: 'group', 'aria-label': label }, picks), place, says); show(start); return el;
}
export const pick = (name, on, fn, cls = '') => h('button', { type: 'button', class: `rn-pick ${cls}`, 'aria-pressed': String(!!on), onclick: (e) => { play('tap'); fn(e.currentTarget); } }, name);
// a row of buttons, one of them is pressed. [[value, name], …]
export function radio(label, list, value, fn) { const bs = list.map(([v, name]) => pick(name, v === value, () => { set(v); fn?.(v); })), el = h('div', { class: 'rn-tools no-voice', role: 'group', 'aria-label': label }, h('span', { text: label }), bs), set = (v) => { value = v; bs.forEach((b, i) => b.setAttribute('aria-pressed', String(list[i][0] === v))); }; return { el, get value() { return value; }, set value(v) { set(v); fn?.(v); } }; }
export function toggles(label, list, fn) { const on = new Set(list.filter((x) => x[2]).map((x) => x[0])), bs = list.map(([v, name]) => pick(name, on.has(v), (b) => { on.has(v) ? on.delete(v) : on.add(v); b.setAttribute('aria-pressed', String(on.has(v))); fn?.(on); }, 'rn-toggle')), el = h('div', { class: 'rn-tools no-voice', role: 'group', 'aria-label': label }, label && h('span', { text: label }), bs); return { el, on, set(vs) { on.clear(); vs.forEach((v) => on.add(v)); bs.forEach((b, i) => b.setAttribute('aria-pressed', String(on.has(list[i][0])))); fn?.(on); }, lock(x) { bs.forEach((b) => { b.disabled = x; }); } }; }
export function slider(label, { min, max, step = 1, value, show = String }, fn) { const out = h('b', { text: show(value) }), input = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: () => { out.textContent = show(+input.value); input.setAttribute('aria-valuetext', show(+input.value)); fn?.(+input.value); } }), el = h('label', { class: 'rn-slider no-voice' }, h('span', { text: label }), input, out); return { el, input, get value() { return +input.value; }, set value(v) { input.value = v; out.textContent = show(+input.value); fn?.(+input.value); } }; }
// a drawing that keeps its size. draw(g, W, H, seconds) returns true while something moves. again(): draw once more
export function paint(draw, { height = 300, tall = null, label = '', cls = '', onpick = null, onmove = null } = {}) {
  const c = h('canvas', { class: `rn-canvas ${cls}`, role: 'img', 'aria-label': label }), g = c.getContext('2d'); let W = 0, H = 0, raf = 0, seen = false, t0 = performance.now(), last = 0; const now = () => (performance.now() - t0) / 1000;
  const frame_ = () => { raf = 0; if (!c.isConnected || !W) return; g.clearRect(0, 0, W, H); const t = now(), more = draw(g, W, H, t, Math.min(0.1, t - last)); last = t; if (more && seen) raf = requestAnimationFrame(frame_); }, again = () => { if (!raf) raf = requestAnimationFrame(frame_); };
  new ResizeObserver(() => { const w = c.clientWidth; if (!w || w === W) return; W = w; H = W < 560 && tall ? tall : height; const d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; c.style.height = `${H}px`; g.setTransform(d, 0, 0, d, 0, 0); again(); }).observe(c); new IntersectionObserver((e) => { seen = e.at(-1).isIntersecting; if (seen) again(); }).observe(c); document.fonts.load('700 14px "Rain Mono"').then(again).catch(() => {});
  const where = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, W, H]; }; if (onpick) { c.classList.add('pick'); c.addEventListener('click', (e) => onpick(...where(e))); } if (onmove) { c.style.touchAction = 'none'; let down = false; c.addEventListener('pointerdown', (e) => { down = true; c.setPointerCapture(e.pointerId); onmove(...where(e), 'down'); }); c.addEventListener('pointermove', (e) => { if (down) onmove(...where(e), 'move'); }); for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, (e) => { if (down) { down = false; onmove(...where(e), 'up'); } }); }
  return { el: c, again, say: (t) => c.setAttribute('aria-label', t), get size() { return [W, H]; } };
}
export const INKS = { ink: '#e9fff2', data: '#2fd873', bright: '#4dff97', dim: '#17593a', gap: '#ffb13d', soft: '#a9d6bd', white: '#ffffff', dark: '#00190b' };
export const write = (g, x, y, s, { size = 15, f = INKS.ink, a = 'left', w = 600 } = {}) => { g.font = `${w} ${size}px "Rain Mono", monospace`; g.textAlign = a; g.textBaseline = 'middle'; g.fillStyle = f; g.fillText(s, x, y); };

/* ---------- tables ---------- */
// a table the way pandas gives it: { cols, types, nums, index, rows, n, name, one }. null is a missing value
export function grid(t, { most = 10, types = true } = {}) {
  const rows = t.rows.slice(0, most), tr = (r, i) => h('tr', {}, h('th', { scope: 'row', text: t.index[i] ?? '' }), r.map((v, k) => (v === null ? h('td', { class: `rn-gap ${t.nums[k] ? 'rn-num' : ''}` }, h('span', { text: 'NaN' })) : h('td', { class: t.nums[k] ? 'rn-num' : '', text: v }))));
  const plain = t.one && !t.cols[0]; return h('div', { class: 'rn-grid', tabindex: 0, role: 'group', 'aria-label': 'Table' }, h('table', {}, plain ? null : h('thead', {}, h('tr', {}, h('th', { text: t.name || '' }), t.cols.map((c, k) => h('th', { scope: 'col', class: t.nums[k] ? 'rn-num' : '' }, c, types && !t.one ? h('small', { text: t.types[k] }) : null)))), h('tbody', {}, rows.map(tr))), t.n > rows.length ? h('p', { text: `… and ${(t.n - rows.length).toLocaleString('en')} more rows` }) : null);
}
const MORE = [[/Input contains NaN/, 'Many models refuse a table with gaps. You have to decide first what happens to them.'], [/^KeyError: '(\w+)'/, 'The table has no column with the name $1.'], [/^FileNotFoundError/, 'There’s no file with this name here.'], [/has no attribute '(\w+)'/, '$1 doesn’t exist here. Is it spelled correctly?']];
export const trouble = (r) => (r.halt === 'time' ? ['The program takes too long.', 'It hadn’t finished after eight seconds, so we stopped it.'] : r.halt === 'much' ? ['The program goes on and on.', 'It printed too much, so we stopped it.'] : r.halt === 'down' ? ['Python didn’t start.', 'It’s a big file, and the connection may have been lost. Please reload the page.'] : r.error ? [`${r.error.line ? `Line ${r.error.line}: ` : ''}${r.error.says}`, (() => { for (const [x, t] of MORE) { const m = r.error.says.match(x); if (m) return t.replace('$1', `\`${m[1]}\``); } return why(r.error.says); })()] : null);
export const shown = (r, o) => [...r.shown.map((x) => (x.k === 'table' ? grid(x, o) : h('pre', { class: 'rn-print', text: x.t.trimEnd() }))), ...((t) => (t ? [h('div', { class: 'rn-bad' }, h('b', { text: t[0] }), t[1] ? T(t[1]) : null)] : []))(trouble(r))];
// while pandas is on its way: how much has arrived. It goes away by itself
export const arriving = () => { const says = h('span', { text: 'Python and pandas are loading. The first time takes a moment …' }), bar = h('progress', { max: 1, value: 0, 'aria-label': 'How much has loaded' }), el = h('div', { class: 'rn-load' }, says, bar), end = onPart((n) => { if (n < 1) bar.value = n; else { bar.removeAttribute('value'); says.textContent = 'Everything is here. pandas is starting …'; } }); onReady(() => { end(); el.remove(); }); return el; };

/* ---------- the desk: a program, and what pandas answers ---------- */
// quests: small tasks, one after the other: { say, ok(r, code), put }. put: code that a button can write for you. from: the names of files in data/rain that lie beside the program
export function desk({ code, from = [], quests = [], fin = '', keep = 0, signs = '"()[]=._,:', name = 'notebook' }) {
  let at = 0, busy = false; const ed = editor({ code, label: 'Your program', keep, signs, go: () => start(), change: () => { ed.clean(); reset.hidden = ed.code === code; } }), out = h('div', { class: 'rn-out no-voice', 'aria-live': 'polite', tabindex: 0, 'aria-label': 'What pandas answers' }, h('p', { class: 'soft', text: 'Press Run. The answer of pandas will stand here.' })), lamp = h('span', { class: 'rn-lamp', role: 'status', 'data-is': 'off', text: 'pandas is loading' });
  const go = btn('Run', () => start(), 'go'), reset = btn('Start over', () => { ed.code = code; reset.hidden = true; }, 'quiet'); reset.hidden = true; onReady(() => { lamp.dataset.is = 'on'; lamp.textContent = 'pandas is ready'; });
  const task = h('div', { class: 'py-quest', 'aria-live': 'polite' }), cards = [...quests.map((q, i) => h('div', {}, h('small', { text: `Try this: ${i + 1} of ${quests.length}` }), T(q.say), q.put && h('button', { type: 'button', class: 'py-put', text: 'Write it for me', onclick: () => { ed.code = q.put; play('tap'); go.focus({ preventScroll: true }); } }))), h('div', {}, h('small', { text: 'Well done' }), T(fin))], tell = () => cards.forEach((c, i) => c.classList.toggle('on', i === at)); task.append(...cards); tell();
  async function start() {
    if (busy) return; busy = go.disabled = true; ed.clean(); if (!lab.ready) out.replaceChildren(arriving()); let r; try { r = await run(ed.code, { files: await files(...from) }); } catch (e) { console.error(e); r = { shown: [], error: null, halt: 'down' }; }
    const won = at < quests.length && (!r.error || quests[at].bad) && !r.halt && quests[at].ok(r, ed.code), kids = shown(r); out.replaceChildren(...(kids.length ? kids : [h('p', { class: 'soft', text: 'Done. The last line has no value to show.' })])); out.scrollTop = 0; if (r.error?.line) ed.oops(r.error.line);
    if (won) { at++; tell(); task.classList.remove('new'); void task.offsetWidth; task.classList.add('new'); } play(won ? 'good' : trouble(r) ? 'bad' : 'tap'); busy = go.disabled = false;
  }
  const el = h('div', { class: 'rn-desk' }, quests.length ? task : null, h('div', { class: 'rn-file' }, h('b', { text: name }), lamp), h('div', { class: 'rn-edit' }, ed.el), ed.keys, h('div', { class: 'rn-run' }, go, reset, h('small', { text: 'or Ctrl + Enter' })), out);
  if (!navigator.connection?.saveData) { const till = performance.now() + 10000, look = () => { if (el.isConnected) wake(); else if (performance.now() < till) setTimeout(look, 200); }; setTimeout(look, 300); } return el;
}

/* ---------- the frame of a game with several parts ---------- */
export function frame({ body, right, wrong, finish }, parts) {
  let answer = null; const hud = h('p', { class: 'hud' }), task = Object.assign(P('', 'say'), { tabIndex: -1 }), stage = h('div', { class: 'rn-stage' }), hint = h('div', { class: 'rn-hint', role: 'status' }), row = h('div', { class: 'row' }); let points = 0, tries = 0;
  const see = () => requestAnimationFrame(() => (row.childElementCount ? row : hint).scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' })), say = (t, cls = '') => { hint.className = `rn-hint ${cls}`; hint.replaceChildren(...(t ? [t].flat().map((x) => T(x)) : [])); if (t) see(); }; body.append(hud, task, stage, hint, row);
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.rnSolve = () => answer?.();      // only on your own computer: for testing
  return { stage, say, solve(fn) { answer = fn; }, part(n, t) { answer = null; hud.textContent = `Part ${n} of ${parts}`; task.replaceChildren(...T(t).childNodes); say(''); tries = 0; stage.replaceChildren(); row.replaceChildren(); if (n > 1) task.focus({ preventScroll: true }); }, show: (...k) => stage.replaceChildren(...k.filter(Boolean)), next: (...bs) => { row.replaceChildren(...bs.map(([t, fn], i) => btn(t, fn, i ? '' : 'go'))); row.firstChild?.focus({ preventScroll: true }); see(); }, clear: () => { row.replaceChildren(); say(''); }, win(t) { right(); points += tries ? 0.5 : 1; say(t, 'yes'); }, lose(t) { tries++; wrong(); if (tries >= 3 && answer) { const go = answer; row.replaceChildren(btn('Show me one way', () => { row.replaceChildren(); go(); })); } say(t, 'no'); }, end(headline, lesson) { finish(points >= parts - 0.5 ? 3 : points >= parts / 2 ? 2 : 1, headline, lesson); } };
}

// things in a line that can be moved: with the arrows, or by dragging. list: [[id, text], …]
export function line(list, fn) {
  let order = [...list]; const el = h('ol', { class: 'rn-order no-voice' }), draw = (focus) => { el.replaceChildren(...order.map(([id, text], i) => { const up = h('button', { type: 'button', 'aria-label': `Move ${text} up`, disabled: !i, onclick: () => move(i, i - 1) }, '↑'), down = h('button', { type: 'button', 'aria-label': `Move ${text} down`, disabled: i === order.length - 1, onclick: () => move(i, i + 1) }, '↓'), li = h('li', { 'data-id': id }, h('i', { text: String(i + 1) }), h('code', { text }), up, down); li.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; e.preventDefault(); li.classList.add('held'); const go = (m) => { const at = [...el.children].findIndex((x) => { const r = x.getBoundingClientRect(); return m.clientY < r.bottom; }), to = at < 0 ? order.length - 1 : at, now = order.findIndex((x) => x[0] === id); if (to !== now) { const [x] = order.splice(now, 1); order.splice(to, 0, x); const one = el.children[now]; one.remove(); el.insertBefore(one, el.children[to] || null); [...el.children].forEach((x, k) => { x.firstChild.textContent = String(k + 1); }); } }, end = () => { removeEventListener('pointermove', go); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); draw(); fn?.(order.map((x) => x[0])); }; addEventListener('pointermove', go); addEventListener('pointerup', end); addEventListener('pointercancel', end); }); return li; })); if (focus != null) el.children[focus]?.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); }, move = (i, j) => { play('tap'); const [x] = order.splice(i, 1); order.splice(j, 0, x); draw(j); fn?.(order.map((q) => q[0])); };
  draw(); return { el, get ids() { return order.map((x) => x[0]); }, set(ids) { order = ids.map((id) => list.find((x) => x[0] === id)); draw(); fn?.(ids); }, mark(id) { [...el.children].forEach((x) => x.classList.toggle('bad', x.dataset.id === id)); } };
}
// a small table that's only there to be read
export const tab = (cols, rows, nums = [], wrap = false) => { const g = grid({ one: false, cols, types: cols, nums: cols.map((c) => nums.includes(c)), name: '', index: rows.map(() => ''), rows, n: rows.length }, { types: false, most: 40 }); if (wrap) g.classList.add('rn-wrap'); return g; };
export const facts = (...list) => h('div', { class: 'rn-facts' }, list.filter(Boolean).map(([v, t, cls = '']) => h('span', { class: cls }, h('b', { text: v }), t)));
// one part of a game in which the visitor's choices become a program, and real pandas runs it. code(): the lines to show. judge(r): what's wrong, or nothing. best(): sets one good way
export function bench(f, won, { els = [], code, pre = 'import pandas as pd', post = '', from = [], more = {}, want = [], judge, good, best, button = 'Run it', most = 7, extra = null, hide = false }) {
  const view = h('div', { class: 'rn-code' }), out = h('div', { class: 'rn-result', 'aria-live': 'polite' }), go = btn(button, () => send(), 'go'); let busy = false, last = '';
  const draw = () => { const c = code(); if (c !== last) { last = c; view.replaceChildren(...(hide ? [] : [listing(c, { label: 'Your program' })])); } }; f.show(...els, view, h('div', { class: 'row' }, go), out); draw(); const watch = new MutationObserver(draw); els.forEach((e) => watch.observe(e, { subtree: true, attributes: true, childList: true, characterData: true })); if (best) f.solve(() => { best(); draw(); send(); });
  async function send() { if (busy) return; busy = go.disabled = true; draw(); f.say('pandas is working …'); const r = await run(`${pre}\n${code()}${post ? `\n${post}` : ''}`, { files: { ...await files(...from), ...more }, want }); busy = go.disabled = false; if (!out.isConnected) return; if (r.halt) return f.say('pandas didn’t answer. Please try again.', 'no'); out.replaceChildren(...shown({ ...r, error: r.error && { ...r.error, line: null } }, { most }), ...(extra ? [extra(r)].flat().filter(Boolean) : [])); const bad = judge(r); bad ? f.lose(bad) : won(typeof good === 'function' ? good(r) : good); }
  return { send, draw, out };
}
// a game with several parts. Each part is a function (f, n, won). won(text) ends it. end: [headline, lesson]
export const trio = ({ id, title, how, parts, end }) => game({ id, title, how, start(api) { const f = frame(api, parts.length), go = (n) => { if (n >= parts.length) return f.end(...end); let over = false; parts[n](f, n + 1, (t) => { if (over) return; over = true; f.win(t); f.next([n + 1 < parts.length ? 'Next part' : 'Finish', () => go(n + 1)]); }); }; go(0); } });
export const dice = (seed = 1 + Math.floor(Math.random() * 1e6)) => { let s = (seed * 48271 + 12345) % 2147483647 || 7; return (a = 1, b = 0) => { s = (s * 16807) % 2147483647; return b + (s / 2147483647) * (a - b); }; };
export const mean = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1), median = (l) => { const s = [...l].sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
export const mixup = (l, r = Math.random) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- small drawings for the questions ---------- */
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const pic = (label, art) => `<svg viewBox="0 0 320 180" role="img" aria-label="${esc(label)}"><rect width="320" height="180" fill="#00140b"/>${art}</svg>`;
export const label = (x, y, t, size = 16, fill = '#e6fff0', anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="600" text-anchor="${anchor}" fill="${fill}">${esc(t)}</text>`;
// a small table: rows of cells, null is a gap
export const mini = (x, y, widths, rows, { size = 14, high = 25 } = {}) => rows.map((r, j) => { let at = x; return r.map((c, k) => { const w = widths[k], s = `<rect x="${at}" y="${y + j * high}" width="${w - 3}" height="${high - 3}" fill="${c === null ? '#2a1a00' : j ? '#062a18' : '#0d5230'}" ${c === null ? 'stroke="#ffb13d" stroke-dasharray="4 3"' : ''}/><text x="${at + (w - 3) / 2}" y="${y + j * high + high / 2 + size * 0.28}" text-anchor="middle" font-size="${size}" font-weight="600" fill="${c === null ? '#ffc870' : '#e6fff0'}">${esc(c === null ? 'NaN' : c)}</text>`; at += w; return s; }).join(''); }).join('');
export const arrow = (x, y, l, fill = '#4dff97') => `<path d="M${x} ${y}h${l}m-9 -7l9 7l-9 7" fill="none" stroke="${fill}" stroke-width="3.5"/>`;
