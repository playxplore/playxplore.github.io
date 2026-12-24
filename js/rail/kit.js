// Parts that the levels of this course share: small poster drawings, the page under the opening, and the frame of a game with parts.
import { h, P, btn, term, calm } from '../lib/ui.js';
import { film } from '../lib/film.js';

export const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 0 : ms));
export const code = (text, cls = '') => h('code', { class: `rw-code ${cls}`, text });

/* ---------- small drawings, each on its own little landscape ---------- */
let count = 0;
export const pic = (label, inside, inn = false) => { const id = `rw${count++}`; return `<svg viewBox="0 0 320 170" role="img" aria-label="${label}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb9c4"/><stop offset=".42" stop-color="#f4deb4"/><stop offset=".74" stop-color="#f8c892"/></linearGradient></defs>${inn ? '<rect width="320" height="170" fill="#ecd3a4"/><path fill="#d9b987" d="M0 132H320V170H0z"/><path fill="#c49f6d" d="M0 130H320V134H0z"/>' : `<rect width="320" height="170" fill="url(#${id})"/><path fill="#a9b8b4" d="M0 104L38 74L62 90L104 48L132 78L158 62L206 98L244 70L282 96L320 78V170H0z"/><path fill="#fff3da" d="M104 48L88 64L98 68L106 62L114 72L121 66zM158 62L148 69L156 74L166 69zM244 70L234 78L243 82L252 77z"/><path fill="#7d9a7c" d="M0 118C50 96 96 112 150 106S262 92 320 110V170H0z"/><path fill="#3f6d56" d="M0 140C70 124 130 138 190 132S290 126 320 134V170H0z"/>`}${inside}</svg>`; };
export const at = (x, y, inside, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${inside}</g>`;
export const text = (x, y, s, cls = '') => `<text class="rw-t ${cls}" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
export const note = (x, y, s, w = 104, cls = '') => at(x, y, `<rect class="rw-paper ${cls}" x="${-w / 2}" y="-15" width="${w}" height="30" rx="2"/>${text(0, 5, s)}`);
export const arrow = (x, y, l = 40, back = false) => `<path class="rw-line" d="M${back ? x + l : x} ${y}h${back ? -l : l}m${back ? 11 : -11} -8l${back ? -11 : 11} 8l${back ? 11 : -11} 8"/>`;
// your app: a phone. what: what its screen shows
export const phone = (what = '<path fill="#b03a2b" d="M-15 -16h30v20h-30z"/><path fill="#fbf1dc" d="M-11 -12h9v8h-9zM2 -12h9v8h-9z"/><path stroke="#1d2b3f" stroke-width="3" d="M-15 12h30M-15 20h18"/>') => `<rect x="-29" y="-50" width="58" height="100" rx="9" fill="#1d2b3f"/><rect x="-23" y="-42" width="46" height="80" rx="3" fill="#fffaf0"/>${what}<circle cy="44" r="2.6" fill="#f5c431"/>`;
// the railway's program: a small station with a clock
export const station = '<path fill="#e8c496" d="M-46 -30H46V46H-46z"/><path fill="#cfa274" d="M26 -30H46V46H26z"/><path fill="#a5382a" d="M-54 -30L-38 -52H38L54 -30z"/><path fill="#7d281e" d="M-54 -30H54V-26H-54z"/><path fill="#1d2b3f" d="M-12 6h24v40h-24z"/><path fill="#f5c431" d="M-36 2h15v20h-15zM21 2h15v20H21z"/><circle cy="-14" r="11" fill="#fffaf0" stroke="#1d2b3f" stroke-width="3"/><path stroke="#1d2b3f" stroke-width="2.4" stroke-linecap="round" d="M0 -14V-21M0 -14L-5 -11"/><path fill="#8f6a58" d="M-56 46H56V52H-56z"/>';
// a menu board. on: which line is marked
export const board = (on = -1, lines = ['/trains', '/trains/…', '/stations/…'], w = 118) => `<path fill="#1d1a14" d="M${-w / 2 + 12} 40h6v34h-6zM${w / 2 - 18} 40h6v34h-6z"/><rect x="${-w / 2}" y="-50" width="${w}" height="${26 * lines.length + 14}" rx="3" fill="#f5c431" stroke="#16130d" stroke-width="4"/>${lines.map((l, i) => `${i === on ? `<rect x="${-w / 2 + 6}" y="${-42 + i * 26}" width="${w - 12}" height="24" fill="#16130d"/>` : ''}<text class="rw-t mono${i === on ? ' on' : ''}" x="${-w / 2 + 13}" y="${-25 + i * 26}">${l}</text>`).join('')}`;
export const drawn = (cls, html) => { const d = h('div', { class: cls }); d.innerHTML = html; return d; };      // only for our own drawings
export const flow = (label, items) => h('ol', { class: 'flow', 'aria-label': label }, items.map(([name, art]) => h('li', {}, drawn('art', art), h('b', { text: name }))));
export const words = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(w)));
export const picks = (items) => h('ul', { class: 'rw-picks' }, items.map(([name, says, art]) => h('li', {}, drawn('art', art), h('h3', { text: name }), P(says))));
export const sheet = (...kids) => h('div', { class: 'rw-sheet' }, kids);
export const menu = (list, title = 'What the program understands') => h('div', { class: 'rw-menu' }, h('b', { text: title }), h('ul', {}, list.map(([req, says]) => h('li', {}, code(req), h('span', { text: says })))));

// the top of a level: title and first sentence, a card to try something, and the scene below them
export const cinema = (id, name, seconds) => film(`rail-${id}`, name, seconds);      // the film of a level (films/rail)
export const opening = ({ title, lede, desk, scene, cls = '' }) => h('section', { class: `rw-open ${cls}` }, scene.back, h('div', { class: 'rw-intro' }, h('h1', { text: title }), P(lede, 'lede')), desk && h('div', { class: 'rw-desk' }, desk), scene.place);
export const chips = (label, names, first, pick, cls = '') => { const all = names.map((n, i) => h('button', { type: 'button', class: 'rw-piece', 'aria-pressed': String(i === first), text: n, onclick: () => { all.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); pick(i); } })); return Object.assign(h('div', { class: `rw-chips ${cls}`, role: 'group', 'aria-label': label }, all), { all }); };

/* ---------- requests and answers, the way they really look ---------- */
// r: { method, path, headers, body }. on: the part that is marked (0 method, 1 address, 2 headers, 3 body). pick: the parts can be tapped
export const PARTS = ['Method', 'Address', 'Headers', 'Body'];
export function http(r, { on = -1, pick = null } = {}) {
  const part = (i, t) => (pick ? h('button', { type: 'button', class: `rw-hit p${i}`, text: t, 'aria-label': `${PARTS[i]}: ${t}`, onclick: () => pick(i) }) : h('span', { class: `p${i}${on === i ? ' on' : ''}`, text: t }));
  return h('div', { class: 'rw-http' }, h('div', {}, part(0, r.method || 'GET'), ' ', part(1, r.path)), Object.entries(r.headers || {}).map(([k, v]) => h('div', {}, part(2, `${k}: ${v}`))), r.body ? h('div', { class: 'body' }, part(3, r.body)) : null);
}
export const kind = (status) => ({ 2: 'good', 4: 'you', 5: 'them' }[String(status)[0]]);
export const line = (x) => (x == null ? '' : Array.isArray(x) && x.length > 1 ? `[ ${line(x[0])}, … ${x.length - 1} more ]` : JSON.stringify(x, null, 1).replace(/\n\s*/g, ' '));
export const answer = (r, names, headers = {}) => h('div', { class: `rw-http back ${kind(r.status)}` }, h('div', {}, h('b', { text: `${r.status} ${names[r.status] || ''}` })), Object.entries(headers).map(([k, v]) => h('div', {}, h('span', { text: `${k}: ${v}` }))), r.body == null ? null : h('div', { class: 'body', text: line(r.body) }));
// JSON with values that can be tapped. pick(path, value): the path is how a program gets there, such as stops[1].name
export function json(data, pick) {
  const val = (v, path) => h('button', { type: 'button', class: `rw-val v-${typeof v}`, 'data-path': path, text: JSON.stringify(v), 'aria-label': `${path}: ${v}`, onclick: (e) => pick(path, v, e.currentTarget) }), row = (d, ...k) => h('div', { style: `padding-left:${d * 20}px` }, k);
  const walk = (o, path, d, before, after) => { const list = Array.isArray(o), keys = Object.keys(o); return [row(d, before, list ? '[' : '{'), ...keys.flatMap((k, i) => { const v = o[k], p = list ? `${path}[${k}]` : path ? `${path}.${k}` : k, name = list ? '' : `"${k}": `, end = i < keys.length - 1 ? ',' : ''; return v && typeof v === 'object' ? walk(v, p, d + 1, name, end) : [row(d + 1, name, val(v, p), end)]; }), row(d, list ? ']' : '}', after)]; };
  return h('div', { class: 'rw-json' }, walk(data, '', 0, '', ''));
}
// a line of text taken apart: [piece, what it is]
export const anatomy = (label, items) => h('ol', { class: 'rw-anatomy', 'aria-label': label }, items.map(([t, name, says]) => h('li', {}, code(t), h('b', { text: name }), h('span', { text: says }))));
// rows of a small table. head: the names of the columns
export const table = (label, head, rows) => h('div', { class: 'rw-table' }, h('table', { 'aria-label': label }, h('thead', {}, h('tr', {}, head.map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c, i) => (i ? h('td', {}, c) : h('th', { scope: 'row' }, c))))))));
export const listing = (lines, name) => h('figure', { class: 'rw-listing' }, name && h('figcaption', { text: name }), h('pre', {}, h('code', { text: lines.join('\n') })));

// code whose lines can be tapped. lines: [text, what it means]. The meaning stands next to it
export function tapcode(lines, name, first = 0) {
  const says = h('div', { class: 'rw-linesays', role: 'status' }), all = lines.map(([t, m], i) => (m ? h('button', { type: 'button', class: 'ln', text: t, onclick: () => pick(i) }) : h('span', { class: 'ln', text: t || ' ' })));
  const pick = (i) => { all.forEach((b, j) => b.classList.toggle('on', i === j)); says.replaceChildren(P(lines[i][1])); }; pick(first);
  return h('div', { class: 'rw-tapcode' }, h('figure', { class: 'rw-listing' }, name && h('figcaption', { text: name }), h('div', { class: 'lines', tabindex: 0 }, all)), says);
}
// put things in the right order by tapping what comes next. items: in the right order. cls: how one looks
export function sorter(items, mixed, { wrong, done, cls = '' }) {
  const got = h('ol', { class: `rw-got ${cls}` }), left = h('div', { class: `rw-left ${cls}` }); let n = 0, over = false;
  left.append(...mixed.map((i) => h('button', { type: 'button', class: 'rw-piece', text: items[i], onclick: (e) => { if (over) return; const b = e.currentTarget; if (items[i] !== items[n]) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return wrong(items[n], items[i]); } b.remove(); got.append(h('li', { text: items[n] })); if (++n === items.length) { over = true; left.remove(); done(); } } })));
  return h('div', { class: 'rw-sorter' }, got, left);
}

/* ---------- the frame of a game with several parts ---------- */
export function frame({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), count = h('p', { class: 'rw-count no-voice', role: 'status' }), say = P('', 'say'), stage = h('div', { class: 'rw-stage' }), row = h('div', { class: 'row' }); let points = 0, tries = 0;
  body.append(h('div', { class: 'rw-top' }, hud, count), say, stage, row);
  const f = {
    stage, get points() { return points; },
    part(n, text) { hud.textContent = `Part ${n} of ${parts}`; say.textContent = text; count.replaceChildren(); stage.replaceChildren(); row.replaceChildren(); },
    fresh() { tries = 0; }, add: (n) => { points += n; }, say: (t) => { say.textContent = t; }, tell: (t) => { count.textContent = t; }, show: (...k) => stage.replaceChildren(...k), row: (...k) => row.replaceChildren(...k), next: (text, fn) => row.replaceChildren(btn(text, fn, 'go')),
    // full points on the first try, half after that
    win(text) { right(); points += tries ? 0.5 : 1; say.textContent = text; }, lose(text) { tries++; wrong(); say.textContent = text; },
    // one question with fixed answers and one try. opts: [text, is it right?]
    ask(opts, after, cls = '') { const all = opts.map(([text, ok]) => h('button', { type: 'button', class: 'opt', text, onclick: (e) => { all.forEach((b, i) => { b.disabled = true; if (opts[i][1]) b.classList.add('right'); }); if (ok) { right(); points++; } else { wrong(); e.currentTarget.classList.add('wrong'); } after(ok); } })); return h('div', { class: `opts ${cls}` }, all); },
    // all points: 3 tickets, at least half: 2, otherwise 1
    end(max, best, other, lesson) { const n = points >= max - 0.5 ? 3 : points >= max / 2 ? 2 : 1; finish(n, n === 3 ? best : other, lesson); },
  };
  return f;
}
