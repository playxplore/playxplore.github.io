// Parts that the levels of "How AWS, Azure and Google Cloud work" share: the switch between the three clouds, the top of a level, the terminal of the practice cloud, the frame of a game, and small drawings.
import { h, P, btn, term, ticks, rich, calm } from '../lib/ui.js';
import { questions } from '../lib/questions.js';
import { game } from '../lib/game.js';
import { film } from '../lib/film.js';
import { play } from '../lib/sound.js';
import { CLOUDS, HOUR, practice } from './practice.js';
export { h, P, btn, calm, CLOUDS, HOUR };

const SIZE = { 'head-wide': [2200, 1238], 'head-tall': [860, 1500], 'quay-wide': [2200, 960], 'quay-tall': [800, 1160] };
export const PHONE = '(max-width: 819px)', ART = (name) => new URL(`../../art/cloud/${name}.webp`, import.meta.url).href;
export function picture(cls, name) { const [w, high] = SIZE[`${name}-wide`], [W, High] = SIZE[`${name}-tall`]; return h('picture', { class: cls, 'aria-hidden': 'true' }, h('source', { media: PHONE, srcset: ART(`${name}-tall`), width: W, height: High }), h('img', { src: ART(`${name}-wide`), alt: '', decoding: 'async', width: w, height: high })); }

/* ---------- the switch: which cloud somebody follows. It counts for the whole course, and the browser remembers it ---------- */
const KEY = 'playxplore-cloud', heard = new Set(); let now = 'aws'; try { const v = localStorage.getItem(KEY); if (v in CLOUDS) now = v; } catch { /* private window */ }
export const cloud = () => now;
export function choose(id) { if (id === now) return; now = id; try { localStorage.setItem(KEY, id); } catch { /* private window */ } for (const x of heard) if (x[0].isConnected) x[1](id); else heard.delete(x); }
// f(id) is called when somebody changes the cloud, as long as el is on the page
export function onCloud(el, f) { heard.add([el, f]); return el; }
let count = 0;
export function clouds(label = 'Which cloud do you want to see?') {
  const name = `cl-${++count}`, inputs = Object.entries(CLOUDS).map(([id, c]) => [id, h('input', { type: 'radio', name, value: id, class: 'cl-hide', checked: id === now, onchange: () => { play('tap'); choose(id); } }), c.name]);
  const el = h('fieldset', { class: 'cl-switch no-voice' }, h('legend', { class: 'cl-hide', text: label }), inputs.map(([, input, t]) => h('label', {}, input, h('span', { text: t })))); return onCloud(el, (id) => inputs.forEach(([x, input]) => { input.checked = x === id; }));
}

/* ---------- the page of a level ---------- */
export const words = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(`cl ${w}`)));
export const cinema = (id, name, seconds) => film(`cloud-${id}`, name, seconds);      // the film of a level (films/harbour)
export const sheet = (...kids) => h('div', { class: 'cl-sheet' }, kids);
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', { text: title }), [lead].flat().filter(Boolean).map((t) => P(t)), ...kids);
export function opening({ title, lede, side }) { return h('section', { class: 'cl-open' }, picture('cl-quay', 'quay'), h('div', { class: 'cl-intro' }, h('h1', { text: title }), P(lede, 'lede')), side); }
export const real = (t) => P(t, 'source');

/* ---------- the terminal of the practice cloud ---------- */
// ideas(cloud, vms): commands to tap, [what it does, the command]. after(result, api): what happens when a command is done. The bill and the machines stand beside it. MIN: how many minutes one second is
export function terminal({ ideas, after, MIN = 10, start }) {
  let c = practice(now), timer = 0, last = 0; const log = h('div', { class: 'cl-log no-voice', role: 'log', 'aria-label': 'What the terminal printed', tabindex: 0 }), area = h('textarea', { rows: 1, spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', 'aria-label': 'Your command', oninput: () => fit(), onkeydown: (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(); } } });
  const chips = h('div', { class: 'cl-ideas no-voice', role: 'group', 'aria-label': 'Commands to try' }), run = btn('Run', () => go(), 'cl-run'), tell = h('div', { class: 'cl-tell', 'aria-live': 'polite' }), bill = h('b', {}), rack = h('ul', { class: 'cl-rack' }), side = h('div', { class: 'cl-bill no-voice' }, h('p', {}, 'Your bill', bill), rack);
  const fit = () => { area.style.height = 'auto'; area.style.height = `${area.scrollHeight}px`; };
  const clock = (x) => { const m = Math.round(x * 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
  const show = () => { bill.textContent = `$${c.bill.toFixed(4)}`; rack.replaceChildren(...(c.vms.length ? c.vms.slice(-4).map((v) => h('li', { class: v.on ? 'on' : '' }, h('i', { 'aria-hidden': 'true' }), h('b', { text: v.name || v.id.slice(0, 8) + '…' }), h('span', { text: v.on ? `runs for ${clock(v.hours)}` : `deleted after ${clock(v.hours)}` }))) : [h('li', { class: 'none', text: 'Nothing is running. You pay nothing.' })])); };
  const offer = () => { const list = ideas(c.cloud, c); chips.replaceChildren(...list.map(([t, line]) => h('button', { type: 'button', class: 'cl-idea', onclick: () => { area.value = line; fit(); play('tap'); chips.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === t))); area.focus({ preventScroll: true }); } }, t))); return list; };
  const tick = () => { if (!el.isConnected || !c.alive().length) { timer = 0; return; } const t = performance.now(); c.pass(Math.min(0.5, (t - last) / 1000) * MIN / 60); last = t; show(); timer = setTimeout(tick, calm() ? 1000 : 120); };
  const put = (line) => { area.value = line; fit(); };
  const go = () => {
    const line = area.value.trim(); if (!line) { area.focus(); return; } const r = c.run(line);
    log.append(h('p', { class: 'typed' }, h('i', { text: '$ ' }), line), r.lines.length ? h('pre', { class: r.bad ? 'bad' : '' }, r.lines.join('\n')) : ''); log.scrollTop = log.scrollHeight; play(r.bad ? 'bad' : 'good'); put(''); if (c.alive().length && !timer) { last = performance.now(); timer = setTimeout(tick, 120); } show(); offer(); after?.(r, api);
  };
  const api = { get cloud() { return c; }, put, say: (t, cls = '') => tell.replaceChildren(P(t, cls)) }, reset = () => { c = practice(now); log.replaceChildren(); show(); const list = offer(); put(list[0][1]); chips.firstChild?.setAttribute('aria-pressed', 'true'); tell.replaceChildren(); start?.(api); };
  const el = h('section', { class: 'cl-term', 'aria-label': 'The practice cloud' }, h('div', { class: 'cl-bar' }, h('b', { text: 'Practice cloud' }), h('span', { text: 'a simulation, nothing here is real' })), clouds(), chips, log, h('div', { class: 'cl-line' }, h('i', { 'aria-hidden': 'true', text: '$' }), area, run), side, tell);
  onCloud(el, reset); reset(); new ResizeObserver(fit).observe(area); return el;
}

/* ---------- the frame of a game with several parts ---------- */
export function frame({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), say = P('', 'say'), stage = h('div', { class: 'cl-stage' }), row = h('div', { class: 'row' }); body.append(hud, say, stage, row); let tries = 0, points = 0;
  return {
    stage, part(n, t) { hud.textContent = `Part ${n} of ${parts}`; say.replaceChildren(...ticks(h('span', {}, rich(t))).childNodes); stage.replaceChildren(); row.replaceChildren(); tries = 0; }, say: (t) => say.replaceChildren(...ticks(h('span', {}, rich(t))).childNodes), show: (...k) => stage.replaceChildren(...k), next: (t, fn) => row.replaceChildren(btn(t, fn, 'go')), clear: () => row.replaceChildren(),
    win(t) { right(); points += tries > 2 ? 0.5 : 1; this.say(t); }, lose(t) { tries++; wrong(); this.say(t); }, end(headline, lesson) { finish(points >= parts - 0.5 ? 3 : 2, headline, lesson); },
  };
}

/* ---------- small drawings: solid blocks, seen from above at an angle ---------- */
const mixed = (c, k) => { const n = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), t = k < 0 ? 0 : 255, a = Math.abs(k); return `#${n.map((v) => Math.round(v + (t - v) * a).toString(16).padStart(2, '0')).join('')}`; };
export const iso = (x, y, z = 0) => [(x - y) * 0.866, (x + y) * 0.5 - z], pt = (...a) => iso(...a).map((v) => v.toFixed(1)).join(' ');
export const poly = (c, ...p) => `<path fill="${c}" d="M${p.map((a) => pt(...a)).join('L')}z"/>`;
// a block with its lower back corner at x, y, z
export const cube = (x, y, z, w, d, g, c) => poly(mixed(c, 0.22), [x, y, z + g], [x + w, y, z + g], [x + w, y + d, z + g], [x, y + d, z + g]) + poly(mixed(c, -0.12), [x, y + d, z + g], [x + w, y + d, z + g], [x + w, y + d, z], [x, y + d, z]) + poly(mixed(c, -0.38), [x + w, y, z + g], [x + w, y + d, z + g], [x + w, y + d, z], [x + w, y, z]);
export const at = (x, y, art, s = 1) => `<g transform="translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}">${art}</g>`, shade = (x, y, w, d) => `<path fill="#17203a" opacity=".16" d="M${[[x, y], [x + w, y], [x + w, y + d], [x, y + d]].map((a) => pt(...a, 0)).join('L')}z"/>`;
export const pic = (name, art, box = '0 0 320 180') => `<svg viewBox="${box}" role="img" aria-label="${name}">${art}</svg>`;
export const text = (x, y, t, { size = 17, fill = '#17203a', a = 'middle', w = 700 } = {}) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Barlow, sans-serif" font-weight="${w}" font-size="${size}" fill="${fill}">${t}</text>`;
export const drawn = (cls, svg) => { const el = h('div', { class: cls }); el.innerHTML = svg; return el; };      // our own drawings
// a server cabinet: on = its lights are on
export function server(on = true, c = '#2f4b73') { let s = shade(-6, -2, 58, 60) + cube(0, 0, 0, 46, 46, 84, c); for (let i = 0; i < 5; i++) { const z = 70 - i * 15; s += poly('#101a30', [5, 46, z + 8], [41, 46, z + 8], [41, 46, z], [5, 46, z]) + [0, 1, 2].map((k) => poly(on ? (k === 2 ? '#ffb45e' : '#7fe0b0') : '#44506a', [9 + k * 6, 46, z + 5.5], [12 + k * 6, 46, z + 5.5], [12 + k * 6, 46, z + 2.5], [9 + k * 6, 46, z + 2.5])).join(''); } return s; }
const ring = (y, rx, c) => `<ellipse cx="0" cy="${y}" rx="${rx}" ry="${(rx * 0.55).toFixed(1)}" fill="${c}"/>`, drum = (y, g, r, c) => `<path fill="${mixed(c, -0.18)}" d="M${-r} ${y}v${g}a${r} ${r * 0.55} 0 0 0 ${2 * r} 0v${-g}z"/><path fill="${mixed(c, -0.4)}" d="M${r * 0.35} ${y}v${g + r * 0.515}a${r} ${r * 0.55} 0 0 0 ${r * 0.65} ${-r * 0.515}v${-g}z"/>${ring(y, r, mixed(c, 0.22))}`;
export const database = (c = '#1f7a68') => `<ellipse cx="7" cy="42" rx="46" ry="25" fill="#17203a" opacity=".16"/>${drum(14, 22, 40, c)}${drum(-16, 22, 40, c)}${drum(-46, 22, 40, c)}`;
export const bucket = (c = '#c8541f') => `<ellipse cx="6" cy="42" rx="40" ry="21" fill="#17203a" opacity=".16"/><path fill="${mixed(c, -0.15)}" d="M-42 -34L-30 38a30 16 0 0 0 60 0L42 -34z"/><path fill="${mixed(c, -0.38)}" d="M16 -14L11 52.500A30 16 0 0 0 30 38L42 -34z"/>${ring(-34, 42, mixed(c, 0.25))}${ring(-33, 35, mixed(c, -0.55))}${[[-15, -36, '#f4efe6'], [6, -31, '#ffcf7a'], [18, -39, '#cfe0ee']].map(([x, y, f]) => `<path fill="${f}" d="M${x - 9} ${y - 12}l13 -5 7 17 -13 6z"/>`).join('')}`;
export const lambda = (c = '#e0912a') => shade(-34, -34, 76, 76) + cube(-36, -36, 0, 72, 72, 12, c) + at(0, -14, '<path fill="#17203a" d="M8 -46L-24 4H-4L-9 40L25 -12H4z"/>');
export const network = () => { const N = [[-46, -46], [30, -46], [-46, 30], [30, 30]]; return shade(-58, -58, 122, 122) + poly('#dfe7ee', [-60, -60, 0], [60, -60, 0], [60, 60, 0], [-60, 60, 0]) + `<path fill="none" stroke="#e8641b" stroke-width="4" d="M${pt(-36, -36)}L${pt(38, -36)}L${pt(38, 38)}L${pt(-36, 38)}z"/>` + N.map(([x, y]) => cube(x, y, 0, 18, 18, 22, '#2f4b73')).join(''); };
export const house = (c = '#8a93a8') => shade(-46, -30, 104, 74) + cube(-50, -34, 0, 98, 66, 46, c) + [0, 1, 2, 3].map((i) => poly('#ffd9a0', [-42 + i * 23, 32, 34], [-28 + i * 23, 32, 34], [-28 + i * 23, 32, 18], [-42 + i * 23, 32, 18])).join('') + cube(-34, -20, 46, 22, 22, 9, '#5b647c') + cube(2, -20, 46, 22, 22, 9, '#5b647c');
export const person = (c = '#c8541f') => `<ellipse cx="3" cy="31" rx="20" ry="8" fill="#17203a" opacity=".16"/><path fill="${c}" d="M-17 30C-17 6 -11 -4 0 -4S17 6 17 30A17 7 0 0 1 -17 30z"/><circle cy="-17" r="12" fill="#e9b98c"/><path fill="#33231a" d="M-12.500 -17a12.500 12.500 0 0 1 25 0C6 -22 -4 -23 -12.500 -17z"/>`;
export const arrow = (x1, y1, x2, y2, c = '#e8641b') => { const a = Math.atan2(y2 - y1, x2 - x1), p = (d, r) => `${(x2 - r * Math.cos(a + d)).toFixed(1)} ${(y2 - r * Math.sin(a + d)).toFixed(1)}`; return `<path d="M${x1} ${y1}L${p(0, 8)}" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M${x2} ${y2}L${p(0.46, 14)}L${p(-0.46, 14)}z" fill="${c}"/>`; };

/* ---------- parts that many levels use ---------- */
export { game, play };
// the whole page of a level: { id, title, lede, side, words, film: [name, seconds], blocks, game, quick, note }
export const page = (root, p) => root.append(opening(p), sheet(words(...p.words), cinema(p.id, ...p.film), ...p.blocks, h('div', { class: 'block' }, p.game), block('Three quick questions', null, questions(p.id, p.quick)), real(p.note)));
export const panel = (title, note, ...kids) => h('section', { class: 'cl-term cl-panel', 'aria-label': title }, h('div', { class: 'cl-bar' }, h('b', { text: title }), note && h('span', { text: note })), kids);
export const say = () => { const el = h('div', { class: 'cl-tell', 'aria-live': 'polite' }); return Object.assign(el, { put: (t) => el.replaceChildren(P(t)) }); };
// a row of buttons, one of them is chosen: list: [text, value]. set(i) chooses without calling f
export function choice(name, list, f, on = 0) { const all = list.map(([t], i) => h('button', { type: 'button', class: 'cl-idea', text: t, 'aria-pressed': String(i === on), onclick: () => { play('tap'); el.set(i); f(list[i][1], i); } })), el = h('div', { class: 'cl-ideas no-voice', role: 'group', 'aria-label': name }, all); return Object.assign(el, { all, set: (i) => all.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))) }); }
export const table = (heads, rows) => h('div', { class: 'cl-table' }, h('table', {}, h('thead', {}, h('tr', {}, heads.map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, rows.map(([a, ...r]) => h('tr', {}, h('th', { scope: 'row', text: a }), r.map((t, i) => h('td', { 'data-n': heads[i + 1] }, h('span', {}, rich(t)))))))));
// the names of a thing on the three clouds. The chosen cloud is marked
export function names(list) { const el = h('dl', { class: 'cl-names' }); const show = () => el.replaceChildren(...Object.entries(CLOUDS).map(([id, c], j) => h('div', { class: id === now ? 'on' : '' }, h('dt', { text: c.name }), h('dd', { text: list[j] })))); show(); return onCloud(el, show); }
export const cards = (...all) => h('div', { class: 'cl-cards' }, all.map(([name, t, art]) => h('article', {}, drawn('', art), h('div', {}, h('h3', { text: name }), P(t)))));
export const facts = (...all) => h('dl', { class: 'cl-facts' }, all.map(([a, b, bad]) => h('div', { class: bad ? 'bad' : '' }, h('dt', { text: a }), h('dd', { text: b }))));
export const slide = (name, { min = 0, max, value, step = 1, unit = '', show = String }, change) => { const out = h('b', { text: show(value) }), input = h('input', { type: 'range', min, max, step, value, 'aria-label': name, oninput: () => { out.textContent = show(+input.value); change(+input.value); } }); return Object.assign(h('label', { class: 'cl-slide' }, h('span', {}, name), h('span', { class: 'n' }, out, unit && ` ${unit}`), input), { input }); };
// a small file: code with a name. mark: numbers of the lines that are marked
export const file = (name, t, mark = []) => h('figure', { class: 'cl-file no-voice' }, h('figcaption', { text: name }), h('pre', { tabindex: 0 }, t.split('\n').map((l, i) => h('span', { class: mark.includes(i + 1) ? 'hot' : '' }, l || ' '))));
// the same thing as a command on each cloud
export function commands(all, name = 'The command') { const el = h('div', { class: 'cl-cmd' }), show = () => el.replaceChildren(clouds(), file(`${name} on ${CLOUDS[now].name}`, all[now])); show(); return onCloud(el, show); }
// something that takes a while in a game: f(0 to 1) again and again, then done(). Calm: at once
export function run(el, ms, f, done) { if (calm()) { f(1); setTimeout(done, 60); return; } const from = performance.now(), go = () => { if (!el.isConnected) return; const u = Math.min(1, (performance.now() - from) / ms); f(u); u < 1 ? requestAnimationFrame(go) : done(); }; go(); }
// a command or a file in which some words can be changed by tapping: list of texts, and lists of choices. got: which choice is on. el.text() is the whole thing
export function tapcode(name, list, change = () => {}, got = []) {
  const at = list.filter(Array.isArray).map((_, i) => got[i] || 0); let k = 0; const el = h('div', { class: 'cl-tap no-voice', role: 'group', 'aria-label': name }, list.map((x) => { if (!Array.isArray(x)) return h('span', { text: x }); const i = k++, b = h('button', { type: 'button', text: x[at[i]], 'aria-label': `${x[at[i]]}. Tap to change`, onclick: () => { play('tap'); at[i] = (at[i] + 1) % x.length; b.textContent = x[at[i]]; b.setAttribute('aria-label', `${x[at[i]]}. Tap to change`); change(at); } }); return b; }));
  return Object.assign(el, { at, text: () => { let i = 0; return list.map((x) => (Array.isArray(x) ? x[at[i++]] : x)).join(''); }, lock: () => el.querySelectorAll('button').forEach((b) => { b.disabled = true; }) });
}
