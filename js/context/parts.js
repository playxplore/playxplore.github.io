// The parts that every level of "Context engineering" is made of.
import './words.js';
import { h, P, btn, term, ticks, calm, shuffle } from '../lib/ui.js';
import { film } from '../lib/film.js';
import { game } from '../lib/game.js';
import { questions } from '../lib/questions.js';
import { play } from '../lib/sound.js';
import { STATIONS } from './stations.js';
import { stage, art } from './stage.js';
export { h, P, btn, term, ticks, calm, shuffle, game, questions, play, stage, art };

export const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? Math.min(ms, 30) : ms));
export const load = (level) => ((load.kept ||= {})[level] ||= fetch(`data/context-${level}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));

/* ---------- the page ---------- */
// the top of a level: its name on a playbill, and next to it something to try
export const top = (id, { lede, inside }) => { const i = STATIONS.findIndex((s) => s.id === id); return h('section', { class: 'ce-top' }, h('div', { class: 'ce-bill' }, h('span', { class: 'ce-no', text: `Level ${i + 1}` }), h('h1', { text: STATIONS[i].name }), P(lede, 'lede')), h('div', { class: 'ce-try' }, inside)); };
export const sheet = (...parts) => h('div', { class: 'ce-sheet' }, parts);
export const newWords = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(w)));
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', { text: title }), lead && [lead].flat().map((t) => P(t)), ...kids);
export const movie = (id, name, seconds) => h('div', { class: 'ce-cinema' }, film(`context-${id}`, name, seconds));
export const table = (cols, rows) => h('div', { class: 'ce-wide no-voice', tabindex: 0, role: 'group', 'aria-label': cols.join(', ') }, h('table', { class: 'ce-grid' }, h('thead', {}, h('tr', {}, cols.map((c) => h('th', { scope: 'col', text: c })))), h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c, i) => h('td', { 'data-h': cols[i] || null }, [...P(c).childNodes])))))));
// things side by side: [picture, name, what it is, an example]
export const props = (label, list) => h('ul', { class: 'ce-props', 'aria-label': label }, list.map(([pic, name, says, sample]) => h('li', {}, h('img', { src: art(pic), alt: '', loading: 'lazy', draggable: 'false' }), h('div', {}, h('h3', { text: name }), P(says), sample && h('p', { class: 'ce-sample', text: sample })))));
export const source = (extra = '') => P(`The Lantern Theatre, its rules and its customers are made up. The answers are real: a language model wrote them on our own computer. ${extra}`, 'source');

/* ---------- code in two languages. The choice is the same one as in the other courses ---------- */
const KEY = 'edulater-kitchen-language', follow = new Set(); let lang = 'py'; try { lang = localStorage.getItem(KEY) === 'ts' ? 'ts' : 'py'; } catch { /* private window */ }
const MARKS = /(#[^\n]*|\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|\b(def|return|if|else|for|in|import|from|const|new|async|await|function|with|as)\b/g;
const paint = (text) => { const out = []; let at = 0; for (const m of text.matchAll(MARKS)) { if (m.index > at) out.push(text.slice(at, m.index)); out.push(h('span', { class: m[1] ? 'c' : m[2] ? 's' : 'k', text: m[0] })); at = m.index + m[0].length; } out.push(text.slice(at)); return out; };
export function code(texts, name) {
  const pre = h('pre', { tabindex: 0 }), tabs = [['py', 'Python'], ['ts', 'TypeScript']].map(([k, t]) => { const b = h('button', { type: 'button', text: t, onclick: () => { lang = k; try { localStorage.setItem(KEY, k); } catch { /* fine */ } play('tap'); follow.forEach((f) => f()); } }); b.k = k; return b; }), root = h('div', { class: 'ce-code no-voice', role: 'group', 'aria-label': name }, h('div', { class: 'tabs' }, h('span', { text: name }), tabs), pre);
  const show = () => { pre.replaceChildren(...paint(texts[lang])); tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.k === lang))); }; follow.add(show); addEventListener('hashchange', () => follow.delete(show), { once: true }); show(); return root;
}

/* ---------- a customer's message, and what the model answered ---------- */
export const letter = (who, text) => h('div', { class: 'ce-letter' }, h('small', { text: `${who} writes` }), h('p', { text }));
const SAYS = { r: 'Right', m: 'Says that something’s missing', w: 'Wrong' }, SIGN = { r: '<path d="M4 12.5l5 5L20 6.5"/>', m: '<path d="M8.5 9a3.6 3.6 0 1 1 5 3.3c-1.1.5-1.5 1.1-1.5 2.4M12 18.6v.2"/>', w: '<path d="M6 6l12 12M18 6L6 18"/>' };
export const mark = (m) => { const i = h('i', { class: `ce-mark ${m}`, role: 'img', 'aria-label': SAYS[m] }); i.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${SIGN[m]}</svg>`; return i; };      // our own drawings
// all runs of one context: [tokens, [answers], 'rrwmr']. The first one is shown, and the others are one tap away
export function answers([, list, marks], first = 0) {
  const text = h('p', { class: 'ce-says' }), verdict = h('span', { class: 'ce-verdict' }), tabs = list.map((_, i) => h('button', { type: 'button', 'aria-label': `Run ${i + 1}: ${SAYS[marks[i]]}`, onclick: () => show(i) }, h('span', { text: String(i + 1) }), mark(marks[i])));
  const show = (i) => { text.textContent = list[i]; verdict.className = `ce-verdict ${marks[i]}`; verdict.textContent = SAYS[marks[i]]; tabs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); };
  const n = [...marks].filter((m) => m === 'r').length, root = h('div', { class: 'ce-answer' }, h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), text, verdict), h('div', { class: 'ce-runs no-voice', role: 'group', 'aria-label': 'The same context, run five times' }, h('span', {}, h('b', { text: `${n} of ${list.length}` }), ' runs right'), h('div', {}, tabs)));
  show(first); return root;
}
// which run to show first: one that's like most of the others
export const typical = ([, , marks]) => { const n = {}; for (const m of marks) n[m] = (n[m] || 0) + 1; const most = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; return marks.indexOf(most); };
