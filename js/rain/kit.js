// Parts that the levels of "Data collection and preparation" share: the top of a level, a desk with a program and real pandas, tables, and the frame of a game.
// The code editor comes from js/python/desk.js. pandas really runs: js/rain/lab.js
import { h, P, btn, calm, term } from '../lib/ui.js';
import { film } from '../lib/film.js';
import { play } from '../lib/sound.js';
import { editor, T, listing, why } from '../python/desk.js';
import { run, wake, onReady, onPart, lab, files, file, text } from './lab.js';
export { editor, T, listing, run, wake, onReady, lab, files, file, text };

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
    const won = at < quests.length && !r.error && !r.halt && quests[at].ok(r, ed.code), kids = shown(r); out.replaceChildren(...(kids.length ? kids : [h('p', { class: 'soft', text: 'Done. The last line has no value to show.' })])); out.scrollTop = 0; if (r.error?.line) ed.oops(r.error.line);
    if (won) { at++; tell(); task.classList.remove('new'); void task.offsetWidth; task.classList.add('new'); } play(won ? 'good' : trouble(r) ? 'bad' : 'tap'); busy = go.disabled = false;
  }
  const el = h('div', { class: 'rn-desk' }, quests.length ? task : null, h('div', { class: 'rn-file' }, h('b', { text: name }), lamp), h('div', { class: 'rn-edit' }, ed.el), ed.keys, h('div', { class: 'rn-run' }, go, reset, h('small', { text: 'or Ctrl + Enter' })), out);
  if (!navigator.connection?.saveData) { const till = performance.now() + 10000, look = () => { if (el.isConnected) wake(); else if (performance.now() < till) setTimeout(look, 200); }; setTimeout(look, 300); } return el;
}

/* ---------- the frame of a game with several parts ---------- */
export function frame({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), task = Object.assign(P('', 'say'), { tabIndex: -1 }), stage = h('div', { class: 'rn-stage' }), hint = h('div', { class: 'rn-hint', role: 'status' }), row = h('div', { class: 'row' }); let points = 0, tries = 0;
  const see = () => requestAnimationFrame(() => (row.childElementCount ? row : hint).scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' })), say = (t, cls = '') => { hint.className = `rn-hint ${cls}`; hint.replaceChildren(...(t ? [t].flat().map((x) => T(x)) : [])); if (t) see(); }; body.append(hud, task, stage, hint, row);
  return { stage, say, part(n, t) { hud.textContent = `Part ${n} of ${parts}`; task.replaceChildren(...T(t).childNodes); say(''); tries = 0; stage.replaceChildren(); row.replaceChildren(); if (n > 1) task.focus({ preventScroll: true }); }, show: (...k) => stage.replaceChildren(...k.filter(Boolean)), next: (...bs) => { row.replaceChildren(...bs.map(([t, fn], i) => btn(t, fn, i ? '' : 'go'))); row.firstChild?.focus({ preventScroll: true }); see(); }, clear: () => { row.replaceChildren(); say(''); }, win(t) { right(); points += tries ? 0.5 : 1; say(t, 'yes'); }, lose(t) { tries++; wrong(); say(t, 'no'); }, end(headline, lesson) { finish(points >= parts - 0.5 ? 3 : points >= parts / 2 ? 2 : 1, headline, lesson); } };
}

/* ---------- small drawings for the questions ---------- */
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const pic = (label, art) => `<svg viewBox="0 0 320 180" role="img" aria-label="${esc(label)}"><rect width="320" height="180" fill="#00140b"/>${art}</svg>`;
export const label = (x, y, t, size = 16, fill = '#e6fff0', anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="600" text-anchor="${anchor}" fill="${fill}">${esc(t)}</text>`;
// a small table: rows of cells, null is a gap
export const mini = (x, y, widths, rows, { size = 14, high = 25 } = {}) => rows.map((r, j) => { let at = x; return r.map((c, k) => { const w = widths[k], s = `<rect x="${at}" y="${y + j * high}" width="${w - 3}" height="${high - 3}" fill="${c === null ? '#2a1a00' : j ? '#062a18' : '#0d5230'}" ${c === null ? 'stroke="#ffb13d" stroke-dasharray="4 3"' : ''}/><text x="${at + (w - 3) / 2}" y="${y + j * high + high / 2 + size * 0.28}" text-anchor="middle" font-size="${size}" font-weight="600" fill="${c === null ? '#ffc870' : '#e6fff0'}">${esc(c === null ? 'NaN' : c)}</text>`; at += w; return s; }).join(''); }).join('');
