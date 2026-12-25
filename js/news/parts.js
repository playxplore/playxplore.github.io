// The parts that every level of the newspaper house is made of.
import './words.js';
import { h, P, btn, term, shuffle, calm } from '../lib/ui.js';
import { game } from '../lib/game.js';
import { questions } from '../lib/questions.js';
import { film } from '../lib/film.js';
import { asked } from '../lib/asked.js';
import { ANSWERS } from './answers.js';
import { play } from '../lib/sound.js';
import { STATIONS } from './stations.js';
import { strip, flutter, flutterAt } from './paper.js';
import { hold, act, carry, press, from, tremble, beat, tempo } from './stop.js';
import { glue, wave } from './glue.js';
export { h, P, btn, term, shuffle, calm, game, questions, play, strip, flutter, flutterAt, hold, act, carry, press, from, tremble, glue, wave, beat, tempo };

export const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? Math.min(ms, 30) : ms));
// a paragraph in which `this` is code
export const T = (text, cls) => { const p = P(text.replace(/`[^`]+`/g, (m) => `\u0002${m.slice(1, -1)}\u0003`), cls), walk = (n) => { for (const c of [...n.childNodes]) { if (c.nodeType !== 3) { walk(c); continue; } if (!c.data.includes('\u0002')) continue; const f = document.createDocumentFragment(); c.data.split(/(\u0002[^\u0003]*\u0003)/).forEach((x) => { if (x) f.append(x[0] === '\u0002' ? h('code', { class: 'nw-in', text: x.slice(1, -1) }) : x); }); c.replaceWith(f); } }; walk(p); return p; };

/* ---------- the page ---------- */
// the top of a level: its name on headline strips, one plain sentence, and then in short what it is, why you need it, and an example, always in the real terms.
// brief: [[question, answer], …]. tryit: what the thing below lets you try
export function top(id, { title, lede, who, quote, name, brief, tryit, inside = [] }) {
  const i = STATIONS.findIndex((s) => s.id === id), root = h('section', { class: 'nw-top' }, h('div', { class: 'nw-pic', 'aria-hidden': 'true' }, h('img', { src: `art/news/${id}.webp`, alt: '', fetchpriority: 'high', draggable: 'false' })),
    h('header', { class: 'nw-head' }, h('div', { class: 'nw-headline' }, h('span', { class: 'nw-no big', text: i < 0 ? '★' : String(i + 1) }), h('h1', { 'aria-label': name || STATIONS[i].name }, title.map((t, k) => strip(t, k % 2 === 0))), h('div', { class: 'nw-lede' }, P(lede))),
      h('figure', { class: 'nw-who' }, h('img', { src: `art/news/${who[0]}.webp`, alt: `${who[1]}, glued from newspaper scraps`, draggable: 'false' }), h('figcaption', {}, h('p', { text: `“${quote}”` }), h('b', { text: who[1] })))),
    brief && h('section', { class: 'nw-brief', 'aria-label': 'In short' }, brief.map(([a, ...b]) => h('div', {}, h('h2', { text: a }), b.map((t) => T(t))))), tryit && h('div', { class: 'nw-try' }, h('h2', { text: 'Try it' }), T(tryit)), inside);
  root.querySelector('.nw-pic').addEventListener('pointerdown', (e) => { flutter(e.clientX, e.clientY, 14); const a = root.querySelector('.nw-pic').getBoundingClientRect(); wave(root.querySelector('.nw-pic img'), e.clientX - a.left, e.clientY - a.top); }); glue(root.querySelector('.nw-pic img'), { many: 110, most: 11000 }); return root;
}
// the film of a level: films/scenes/paper.js
export const movie = (id, seconds) => h('div', { class: 'nw-cinema' }, film(`paper-${id}`, STATIONS.find((s) => s.id === id).name, seconds), null);
export const sheet = (...parts) => h('div', { class: 'nw-sheet' }, parts);
export const newWords = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(w)));
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', {}, title), lead && [lead].flat().map((t) => T(t)), ...kids);
// real interview questions about this level, with answers in technical language and without the newspaper
export const interviewed = (id) => block('In an interview', 'Could you explain this to somebody who has never seen this course? Say your own answer out loud first, then compare.', asked(ANSWERS[id]));
const drawn = (art) => { const a = h('div', { class: 'art' }); a.innerHTML = art; return a; };      // our own drawings
export const flow = (label, list) => h('ol', { class: 'flow', 'aria-label': label }, list.map(([text, art]) => h('li', {}, drawn(art), h('b', {}, [...T(text).childNodes]))));
export const source = (extra = '') => P(`The newspaper, its town and all messages are made up. ${extra}`, 'source');
export const table = (cols, rows) => h('div', { class: 'nw-wide' }, h('table', { class: 'nw-grid' }, h('thead', {}, h('tr', {}, cols.map((c) => h('th', { scope: 'col', text: c.replaceAll('`', '') })))), h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, [...T(c).childNodes])))))));

/* ---------- code, in Python or TypeScript ---------- */
const KEY = 'edulater-kitchen-language', follow = new Set(); let lang = 'py'; try { lang = localStorage.getItem(KEY) === 'ts' ? 'ts' : 'py'; } catch { /* private window */ }
const MARKS = /(#[^\n]*|\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(def|return|if|else|in|import|from|const|new|async|await|for|not)\b|\b(START|END|StateGraph)\b/g;
const paint = (text) => { const out = []; let at = 0; for (const m of text.matchAll(MARKS)) { if (m.index > at) out.push(text.slice(at, m.index)); out.push(h('span', { class: m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n', text: m[0] })); at = m.index + m[0].length; } out.push(text.slice(at)); return out; };
// texts: { py, ts }. show(texts) puts in new code, and new lines come out of the typewriter
export function code(texts, name = 'Code') {
  const pre = h('pre', { class: 'nw-code', tabindex: 0 }), tabs = [['py', 'Python'], ['ts', 'TypeScript']].map(([k, t]) => h('button', { type: 'button', text: t, 'aria-pressed': 'false', onclick: () => { lang = k; try { localStorage.setItem(KEY, k); } catch { /* fine */ } play('tap'); follow.forEach((f) => f()); } })), root = h('div', { class: 'nw-page no-voice', role: 'group', 'aria-label': name }, h('div', { class: 'nw-tabs' }, h('span', { text: name }), tabs), pre); let now = texts, old = [];
  const show = (fresh) => { const lines = now[lang].split('\n'); pre.replaceChildren(...lines.map((l) => { const isNew = fresh && l.trim() && !old.includes(l); return h('span', { class: `line ${isNew ? 'new' : ''}` }, paint(l), '\n'); })); old = lines; tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(['py', 'ts'][i] === lang))); }, turn = () => { if (!root.isConnected && root.dataset.was) return follow.delete(turn); show(false); };
  follow.add(turn); requestAnimationFrame(() => { root.dataset.was = 1; }); root.show = (t) => { now = t; show(true); }; show(false); return root;
}

/* ---------- games ---------- */
// a game with several parts. Every part starts with an empty stage
export function rounds({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), say = P('', 'say'), stage = h('div', { class: 'nw-stage' }), row = h('div', { class: 'row' }), bar = h('ol', { class: 'nw-steps', 'aria-hidden': 'true' }, Array.from({ length: parts }, (_, i) => h('li', { text: String(i + 1) }))); let points = 0; body.append(h('div', { class: 'nw-bar' }, bar, hud), say, stage, row);
  const r = {
    stage, right, wrong, add: (n) => { points += n; }, get points() { return points; }, say: (t) => { say.replaceChildren(...T(t).childNodes); },
    part(n, name, text) { hud.textContent = name; [...bar.children].forEach((b, i) => { b.className = i < n - 1 ? 'was' : i === n - 1 ? 'on' : ''; }); r.say(text); stage.replaceChildren(); row.replaceChildren(); },
    show: (...k) => { stage.replaceChildren(...k.flat().filter(Boolean)); stage.classList.remove('in'); void stage.offsetWidth; stage.classList.add('in'); },
    row: (...k) => row.replaceChildren(...k), next: (text, fn) => { const b = btn(text, fn, 'go'); row.replaceChildren(b); b.focus({ preventScroll: true }); },
    end(most, best, other, lesson) { const n = points >= most * 0.85 ? 3 : points >= most * 0.5 ? 2 : 1; finish(n, n === 3 ? best : other, lesson.replaceAll('`', '')); },
  };
  return r;
}
