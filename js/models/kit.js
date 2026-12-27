// What the levels of "Machine learning, part 2" share: the top of a level, charts, tables, the frame of a game, and small drawings. The models are in js/models/ml.js, the made-up data in js/models/watches.js
import { h, P, btn, calm, term } from '../lib/ui.js';
import { film } from '../lib/film.js';
import { questions } from '../lib/questions.js';
import { game } from '../lib/game.js';
import { T, py, listing } from '../python/desk.js';
import { ART } from './train.js';
export { T, py, listing, ART };

export const cinema = (id, name, seconds) => film(`models-${id}`, name, seconds);      // the film of a level (films/models)
export const words = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(`ml ${w}`)));
export const sheet = (...kids) => h('div', { class: 'wm-sheet' }, kids);
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', { text: title }), lead && T(lead), ...kids);
export const real = (t) => T(t, 'source');
export const DATA = 'The watch company is made up, and so are its numbers: a small program makes them (js/models/watches.js).';
export const NOTRUN = 'The code is the usual way to do it with scikit-learn. It doesn’t run in this page.';
export const opening = ({ title, lede, desk }) => h('section', { class: 'wm-open' }, h('img', { class: 'wm-back', src: ART('macro'), alt: '' }), h('div', { class: 'wm-intro' }, h('h1', { text: title }), T(lede, 'lede')), desk);
// the workbench of a level: a dark strip with the task, then whatever is on it
export const bench = (small, task, ...kids) => h('div', { class: 'wm-bench' }, h('div', { class: 'wm-task' }, h('small', { text: small }), T(task)), h('div', { class: 'wm-on' }, kids));
export const notes = (code, list) => { const fig = listing(code), rows = fig.querySelectorAll('.py-l'); list.forEach(([l], i) => rows[l - 1].prepend(h('i', { class: 'wm-mark', 'aria-hidden': 'true', text: String(i + 1) }))); return h('div', { class: 'wm-notes' }, fig, h('ol', {}, list.map(([, t]) => h('li', {}, T(t))))); };
export const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? Math.min(ms, 20) : ms));

/* ---------- things to set ---------- */
export const picks = (name, list, go, now = 0) => { const all = list.map((t, i) => h('button', { type: 'button', class: 'wm-pick', 'aria-pressed': String(i === now), onclick: () => { set(i); go(i); } }, t)), set = (i) => all.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); return Object.assign(h('div', { class: 'wm-picks', role: 'group', 'aria-label': name }, h('span', { class: 'wm-name', text: name }), all), { set, all, lock: (v) => all.forEach((b) => { b.disabled = v; }) }); };
// several can be on at the same time. go(set of indexes)
export const checks = (name, list, on, go) => { const have = new Set(on), all = list.map((t, i) => h('button', { type: 'button', class: 'wm-pick wm-check', 'aria-pressed': String(have.has(i)), onclick: () => { if (have.has(i)) have.delete(i); else have.add(i); all[i].setAttribute('aria-pressed', String(have.has(i))); go(have, i); } }, t)); return Object.assign(h('div', { class: 'wm-picks', role: 'group', 'aria-label': name }, h('span', { class: 'wm-name', text: name }), all), { have, all, off: (i) => { have.delete(i); all[i].setAttribute('aria-pressed', 'false'); }, lock: (v) => all.forEach((b) => { b.disabled = v; }) }); };
export function slide(name, lo, hi, step, value, says, go) { const v = h('b', { text: says(value) }), r = h('input', { type: 'range', min: lo, max: hi, step, 'aria-label': name, oninput: () => { v.textContent = says(+r.value); r.setAttribute('aria-valuetext', says(+r.value)); go(+r.value); } }); r.value = value; r.setAttribute('aria-valuetext', says(value)); return Object.assign(h('label', { class: 'wm-slide' }, h('span', { text: name }), v, r), { input: r, set: (x) => { r.value = x; v.textContent = says(x); } }); }
// big numbers side by side: [[name, value, 'good' | 'bad' | '']]
export const facts = (list = []) => { const el = h('dl', { class: 'wm-facts' }); el.set = (l) => el.replaceChildren(...l.map(([n, v, k]) => h('div', { class: k || null }, h('dt', { text: n }), h('dd', { text: v })))); el.set(list); return el; };
// bars with names: [[name, share 0 to 1, text, 'now' | 'dim' | …]]
export const bars = (list = []) => { const el = h('ul', { class: 'wm-bars' }); el.set = (l) => el.replaceChildren(...l.map(([n, v, t, k]) => h('li', { class: k || null }, h('span', { text: n }), h('i', {}, h('u', { style: `width:${(Math.max(0, Math.min(1, v)) * 100).toFixed(1)}%` })), h('b', { text: t })))); el.set(list); return el; };
export const note = (t = '') => { const el = h('p', { class: 'wm-note', role: 'status', text: t }); el.say = (x) => { el.textContent = x; }; return el; };

/* ---------- a chart with two axes. The parts are layers, and every layer can be drawn again on its own ---------- */
const N = 'http://www.w3.org/2000/svg'; let ids = 0;
export function chart({ x, y, xn = '', yn = '', xt = [], yt = [], w = 560, h: H = 330, label = '', xs = String, ys = String }) {
  const L = yt.length ? 46 : 16, B = xt.length || xn ? 46 : 14, Tp = 16, R = 24, X = (v) => L + (v - x[0]) / (x[1] - x[0]) * (w - L - R), Y = (v) => H - B - (v - y[0]) / (y[1] - y[0]) * (H - B - Tp), id = `wc${++ids}`, box = h('div', { class: 'wm-chart' });
  box.innerHTML = `<svg viewBox="0 0 ${w} ${H}" role="img" aria-label="${label}"><clipPath id="${id}"><rect x="${L}" y="${Tp - 8}" width="${w - L - R + 4}" height="${H - B - Tp + 12}"/></clipPath><path class="gr" d="${xt.map((v) => `M${X(v)} ${Tp}V${H - B}`).join('')}${yt.map((v) => `M${L} ${Y(v)}H${w - R}`).join('')}"/><g class="lay"></g><path class="ax" d="M${L} ${Tp}V${H - B}H${w - R}"/>${xt.map((v) => `<text x="${X(v)}" y="${H - B + 18}" text-anchor="middle">${xs(v)}</text>`).join('')}${yt.map((v) => `<text x="${L - 7}" y="${Y(v) + 5}" text-anchor="end">${ys(v)}</text>`).join('')}<text class="nm" x="${w - R}" y="${H - 6}" text-anchor="end">${xn}</text><text class="nm" x="${L + 8}" y="${Tp + 12}">${yn}</text></svg>`;
  const svg = box.firstChild, lay = svg.querySelector('.lay'), all = {}, get = (n) => all[n] || (all[n] = lay.appendChild(document.createElementNS(N, 'g'))), put = (n, html) => { const g = get(n); g.setAttribute('clip-path', `url(#${id})`); g.innerHTML = html; return g; }, f1 = (v) => v.toFixed(1);
  return { box, svg, X, Y, x, y, put, clear: (...n) => n.forEach((k) => put(k, '')), text: (t) => svg.setAttribute('aria-label', t),
    line: (n, pts, cls = '') => put(n, `<path class="ln ${cls}" d="${pts.map(([a, b], i) => `${i ? 'L' : 'M'}${f1(X(a))} ${f1(Y(b))}`).join('')}"/>`), curve: (n, fn, cls, k = 120) => put(n, `<path class="ln ${cls}" d="${Array.from({ length: k + 1 }, (_, i) => { const a = x[0] + (x[1] - x[0]) * i / k; return `${i ? 'L' : 'M'}${f1(X(a))} ${f1(Y(fn(a)))}`; }).join('')}"/>`),
    dots: (n, pts, cls = '', r = 4.5) => put(n, pts.map(([a, b, k, q]) => `<circle class="dt ${typeof cls === 'function' ? cls(a, b, k) : cls} ${k ?? ''}" cx="${f1(X(a))}" cy="${f1(Y(b))}" r="${q || r}"/>`).join('')),
    vline: (n, a, cls = '', t = '') => put(n, `<path class="ln ${cls}" d="M${f1(X(a))} ${Tp}V${H - B}"/>${t ? `<text class="nm" x="${f1(X(a) + (X(a) > w * 0.7 ? -7 : 7))}" y="${Tp + 12}" text-anchor="${X(a) > w * 0.7 ? 'end' : 'start'}">${t}</text>` : ''}`), hline: (n, b, cls = '', t = '') => put(n, `<path class="ln ${cls}" d="M${L} ${f1(Y(b))}H${w - R}"/>${t ? `<text class="nm" x="${w - R - 4}" y="${f1(Y(b) - 7)}" text-anchor="end">${t}</text>` : ''}`),
    // colours a grid of small fields: fn(x, y) gives 0 to 1
    field(n, fn, k = 34) { const cw = (w - L - R) / k, ch = (H - B - Tp) / k; let o = ''; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const v = fn(x[0] + (i + 0.5) / k * (x[1] - x[0]), y[1] - (j + 0.5) / k * (y[1] - y[0])); o += `<rect class="${v > 0.5 ? 'hi' : 'lo'}" x="${f1(L + i * cw)}" y="${f1(Tp + j * ch)}" width="${f1(cw + 0.6)}" height="${f1(ch + 0.6)}" opacity="${(0.1 + Math.abs(v - 0.5) * 0.7).toFixed(2)}"/>`; } return put(n, o); },
    at(e) { const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * w, py = (e.clientY - r.top) / r.height * H; return [x[0] + (px - L) / (w - L - R) * (x[1] - x[0]), y[0] + (H - B - py) / (H - B - Tp) * (y[1] - y[0])]; } };
}
export const legend = (...list) => h('p', { class: 'wm-key' }, list.map(([k, t]) => h('span', {}, h('i', { class: k }), t)));

/* ---------- the frame of a game with several parts ---------- */
export function frame({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), task = Object.assign(P('', 'say'), { tabIndex: -1 }), stage = h('div', { class: 'wm-stage' }), hint = h('div', { class: 'wm-hint', role: 'status' }), row = h('div', { class: 'row' }); let points = 0, tries = 0;
  const see = () => requestAnimationFrame(() => (row.childElementCount ? row : hint).scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' })), say = (t, cls = '') => { hint.className = `wm-hint ${cls}`; hint.replaceChildren(...(t ? [T(t)] : [])); if (t) see(); };
  body.append(hud, task, stage, hint, row);
  return {
    stage, say, right, wrong, part(n, t) { hud.textContent = `Part ${n} of ${parts}`; task.replaceChildren(...T(t).childNodes); say(''); tries = 0; stage.replaceChildren(); row.replaceChildren(); task.focus({ preventScroll: true }); }, task: (t) => task.replaceChildren(...T(t).childNodes),
    show: (...k) => stage.replaceChildren(...k), next: (t, fn) => { const b = btn(t, () => fn(), 'go'); row.replaceChildren(b); b.focus({ preventScroll: true }); see(); }, buttons: (...b) => row.replaceChildren(...b),
    win(t) { right(); points += tries ? 0.5 : 1; say(t, 'yes'); }, lose(t) { tries++; wrong(); say(t, 'no'); }, miss() { tries++; }, get tries() { return tries; },
    // cards to choose one from: [title, text or element, is it right?, what we say]. Wrong ones can be tried again
    choose(list, done, cls = '') { const all = list.map(([t, more, ok, why]) => h('button', { type: 'button', class: 'wm-card', onclick: (e) => { const b = e.currentTarget; if (ok) { all.forEach((q) => { q.disabled = true; }); b.classList.add('right'); this.win(why); done(); } else { b.disabled = true; b.classList.add('wrong'); this.lose(why); } } }, h('b', { text: t }), typeof more === 'string' ? h('span', { text: more }) : more)); const el = h('div', { class: `wm-cards ${cls}` }, all); stage.append(el); return el; },
    end(headline, lesson) { finish(points >= parts - 0.5 ? 3 : points >= parts / 2 ? 2 : 1, headline, lesson); },
  };
}
// a table with a heading for each row. On a phone, each row becomes a small block, and each cell says which column it's from
export const table = (name, head, rows) => h('div', { class: 'wm-table wm-fold', tabindex: 0, role: 'region', 'aria-label': name }, h('table', {}, h('thead', {}, h('tr', {}, head.map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, rows.map(([a, ...b]) => h('tr', {}, h('th', { scope: 'row' }, [...T(String(a)).childNodes]), b.map((t, i) => h('td', { 'data-head': String(head[i + 1] || '').replace(/\?$/, '') }, [...T(String(t)).childNodes])))))));
// a table of numbers that stays a table. cls(row, column) can mark a cell
export const grid = (head, rows, cls = () => null) => h('div', { class: 'wm-table wm-grid', tabindex: 0, role: 'region', 'aria-label': 'Data' }, h('table', {}, h('thead', {}, h('tr', {}, head.map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, rows.map((r, i) => h('tr', {}, r.map((t, j) => h('td', { class: cls(i, j), text: String(t) })))))));

/* ---------- small drawings ---------- */
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const C = { ink: '#14213a', blue: '#1c3f9e', ruby: '#b0123c', gold: '#c79a3f', steel: '#8a97a8', pale: '#dfe5ec', white: '#ffffff', green: '#1f7a55' };
export const pic = (label, art) => `<svg viewBox="0 0 320 180" role="img" aria-label="${esc(label)}"><rect width="320" height="180" fill="#eef1f4"/>${art}</svg>`;
export const slab = (x, y, w, t, fill = '#fff', ink = C.ink, high = 40) => `<rect x="${x}" y="${y}" width="${w}" height="${high}" rx="5" fill="${fill}" stroke="${C.ink}" stroke-opacity=".28"/>${t ? `<text x="${x + w / 2}" y="${y + high / 2 + 6}" font-size="17" font-weight="600" text-anchor="middle" fill="${ink}">${esc(t)}</text>` : ''}`;
export const label = (x, y, t, size = 16, fill = C.ink, anchor = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="600" text-anchor="${anchor}" fill="${fill}">${esc(t)}</text>`;
export const path = (d, col = C.ink, w = 3, more = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const dot = (x, y, col = C.blue, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
export const arrow = (x0, y0, x1, y1, col = C.ink) => { const a = Math.atan2(y1 - y0, x1 - x0), q = (k) => `${(x1 - 11 * Math.cos(a + k)).toFixed(1)} ${(y1 - 11 * Math.sin(a + k)).toFixed(1)}`; return path(`M${x0} ${y0}L${x1} ${y1}M${q(0.5)}L${x1} ${y1}L${q(-0.5)}`, col, 3); };
// three pictures with a line of text below each
export const flow = (name, list) => h('ol', { class: 'wm-flow', 'aria-label': name }, list.map(([t, svg]) => { const f = h('div'); f.innerHTML = svg; return h('li', {}, f, h('p', { text: t })); }));

/* ---------- a whole level in one call ---------- */
export { h, btn, calm, game };
// words: glossary keys · film: [title, seconds] · quick: [[question, [three answers], number of the right one, why, name of the picture, drawing]] · source: what's real and what's made up
export function level(root, { id, title, lede, desk, words: list, film: [name, secs], quick, source }, ...parts) {
  root.append(opening({ title, lede, desk }), sheet(words(...list), cinema(id, name, secs), ...parts, block('Three quick questions', null, questions(id, quick.map(([q, o, a, why, alt, art]) => ({ q, o, a, why, pic: pic(alt, art) })))), real(`${DATA} ${source}`)));
}
export const play = (el) => h('div', { class: 'block' }, el);
export const small = (t) => T(t, 'wm-note');
export const panel = (title, ...kids) => h('div', { class: 'wm-panel' }, title && h('h3', { text: title }), ...kids);
export const cols = (...kids) => h('div', { class: 'wm-cols' }, kids);
// the usual table for predicting the hours: 240 watches, 180 for training and 60 for the test
export const FEATURES = { spring: 'Spring', oil: 'Oil', play: 'Play', friction: 'Friction', strap: 'Strap', day: 'Weekday', line: 'Kind' };
