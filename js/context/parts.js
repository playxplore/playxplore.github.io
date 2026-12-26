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
export const top = (id, { lede, inside, name, label }) => { const i = STATIONS.findIndex((s) => s.id === id); return h('section', { class: 'ce-top' }, h('div', { class: 'ce-bill' }, h('span', { class: 'ce-no', text: label || `Level ${i + 1}` }), h('h1', { text: name || STATIONS[i].name }), P(lede, 'lede')), h('div', { class: 'ce-try' }, inside)); };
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
  const n = [...marks].filter((m) => m === 'r').length, root = h('div', { class: 'ce-answer' }, h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), text, verdict), h('div', { class: 'ce-runs no-voice', role: 'group', 'aria-label': `The same context, run ${['', 'once', 'twice', 'three times', 'four times', 'five times'][list.length]}` }, h('span', {}, h('b', { text: `${n} of ${list.length}` }), ' runs right'), h('div', {}, tabs)));
  show(first); return root;
}
// which run to show first: one that's like most of the others
export const typical = ([, , marks]) => { const n = {}; for (const m of marks) n[m] = (n[m] || 0) + 1; const most = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; return marks.indexOf(most); };

/* ---------- games ---------- */
// the frame of a game with several parts: what to do on top, the stage or a drawing on the left (it stays in view), and what you do on the right.
export function frame({ body, right, wrong, finish }, parts) {
  const steps = h('ol', { class: 'ce-steps', 'aria-hidden': 'true' }, Array.from({ length: parts }, (_, i) => h('li', { text: String(i + 1) }))), hud = h('p', { class: 'hud' }), say = h('p', { class: 'say' }), left = h('div', { class: 'ce-left' }), side = h('div', { class: 'ce-side' }), box = h('div', { class: 'ce-play' }, left, side); let tries = 0;
  body.replaceChildren(h('div', { class: 'ce-bar' }, steps, hud), say, box);
  const f = {
    left, side, right, wrong, tried: () => { tries++; }, say: (t) => say.replaceChildren(...ticks(P(t)).childNodes),
    part(n, text) { hud.textContent = `Part ${n} of ${parts}`; [...steps.children].forEach((li, i) => { li.className = i < n - 1 ? 'was' : i === n - 1 ? 'on' : ''; }); f.say(text); left.replaceChildren(); side.replaceChildren(); side.classList.remove('said'); if (n > 1) f.up(); },
    // the left part stays in view by itself, so it's the place of both that has to come back into the window
    up() { const at = box.getBoundingClientRect().top; if (at < 0 || at > innerHeight * 0.5) scrollTo({ top: scrollY + at - (innerWidth > 900 ? 14 : 0), behavior: calm() ? 'auto' : 'smooth' }); },
    // what happened, and why. won: green
    why(won, head, ...texts) { const el = h('div', { class: `ce-why ${won ? 'won' : ''}`, tabindex: -1, role: 'status' }, h('h3', { text: head }), texts.flat().filter(Boolean).map((t) => ticks(P(t)))); (won ? right : wrong)(); return el; },
    // with a board of results on the left: the explanation goes next to the controls, and on a phone right below the board. clear() takes the last one away and brings the board into view
    clear() { for (const x of box.querySelectorAll('.ce-why, .fin')) x.remove(); if (innerWidth <= 900) f.up(); },
    result(el, ...fin) { const to = innerWidth <= 900 ? left : side; to.append(el, ...fin.filter(Boolean)); el.focus({ preventScroll: true }); },
    // few tries are better, but only the sound says so
    end(few, many, head, lesson) { finish(tries <= few ? 3 : tries <= many ? 2 : 1, head, lesson); },
  };
  return f;
}
export const loading = async (body, level) => { body.replaceChildren(h('p', { text: 'Loading the answers …' })); try { return await load(level); } catch (e) { console.warn('answers', e); body.replaceChildren(h('p', { text: 'The answers didn’t load. Please reload the page.' })); return null; } };
// questions and what a real model answered: for each one the text, and a mark for each run. show([[text, 'rrw'], …])
export function replies(title, asked, note) {
  const head = h('p', { class: 'ce-room', role: 'status', text: 'Not tried yet.' }), rows = asked.map((q) => h('div', { class: 'ce-reply' }, h('b', { text: q }), h('p', { class: 'ce-says' }), h('span', { class: 'ce-three-marks' }))), el = h('div', { class: 'ce-board' }, h('h3', { text: title }), head, rows, note && h('p', { class: 'small', text: note }));
  el.head = (t, bad) => { head.textContent = t; head.className = `ce-room ${bad ? 'bad' : ''}`; };
  el.show = async (list) => { for (const r of rows) { r.className = 'ce-reply'; r.children[1].textContent = ''; r.children[2].replaceChildren(); } for (const [i, [text, marks]] of list.entries()) { if (!el.isConnected) return false; const k = [...marks].filter((m) => m === 'r').length; rows[i].className = `ce-reply ${k * 2 > marks.length ? 'good' : 'bad'}`; rows[i].children[1].textContent = text; rows[i].children[2].replaceChildren(...[...marks].map(mark), ...(marks.length > 1 ? [h('i', { class: 'n', text: `${k} of ${marks.length} runs` })] : [])); if (!calm()) await new Promise((r) => setTimeout(r, 200)); } return el.isConnected; };
  return el;
}
// one line with a choice of two or three
export const choice = (id, text, options, value, change, mono) => { const row = h('div', { class: 'ce-bit', 'data-i': id }, h('p', { class: mono ? 'mono' : '', text }), h('div', { class: `ce-three-keys ${options.length === 2 ? 'two' : ''}` }, options.map((t, k) => h('button', { type: 'button', 'data-s': k, 'aria-pressed': String(value === k), text: t, onclick: (e) => { for (const b of e.currentTarget.parentElement.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); row.classList.remove('off'); play('tap'); change(k); } })))); return row; };
// a model likes to write **bold** and * lists: here they're only in the way
export const plain = (t) => t.replaceAll('**', '').replace(/(^|\s)\*\s/g, '$1• ');
// what the answer of most runs looks like
export const usual = (texts, marks) => { const m = [...marks].sort((a, b) => [...marks].filter((x) => x === b).length - [...marks].filter((x) => x === a).length)[0]; return texts[marks.indexOf(m)]; };
// a slider with its value next to it
export function slider(label, min, max, step, value, show, change) { const out = h('output', { text: show(value) }), input = h('input', { type: 'range', min, max, step, value, 'aria-label': label, 'aria-valuetext': show(value), oninput: () => { const v = +input.value; out.textContent = show(v); input.setAttribute('aria-valuetext', show(v)); change(v); } }), el = h('label', { class: 'ce-slide no-voice' }, h('span', {}, h('b', { text: label }), out), input); el.set = (v) => { input.value = v; out.textContent = show(+input.value); }; el.input = input; return el; }

/* ---------- the window as a bar: what's in it, and how much room is left ---------- */
// parts: [[kind, name, tokens], …]; kinds: sys, tool, data, hist, msg, answer. max: the size of the window. room: say how much is left for the answer
export function meter(max, label = 'Context window') {
  const bar = h('div', { class: 'bar' }), list = h('ul'), sum = h('b'), root = h('div', { class: 'ce-meter no-voice' }, h('p', {}, h('span', { text: label }), sum), bar, list);
  root.set = (parts, { room = true } = {}) => {
    const all = parts.reduce((s, p) => s + p[2], 0), wide = Math.max(max, all), over = all > max; root.classList.toggle('over', over); sum.textContent = `${all.toLocaleString('en')} of ${max.toLocaleString('en')} tokens`;
    bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', `${label}: ${all} of ${max} tokens are used`); bar.replaceChildren(...[...parts.map(([kind, , n], i) => h('i', { class: kind, style: `width:${(n / wide) * 100}%` }, n / wide > 0.045 ? h('span', { text: String(i + 1) }) : null)), over ? h('u', { style: `left:${(max / wide) * 100}%` }) : room && all < max ? h('em', { style: `width:${((max - all) / wide) * 100}%` }) : null].filter(Boolean));
    list.replaceChildren(...[...parts.map(([kind, name, n], i) => h('li', { class: kind }, h('i', { text: String(i + 1) }), h('span', { text: name }), h('b', { text: n.toLocaleString('en') }))), room && h('li', { class: `room ${over ? 'none' : ''}` }, h('i', { text: over ? '!' : '' }), h('span', { text: over ? 'Too much' : 'Room for the answer' }), h('b', { text: Math.abs(max - all).toLocaleString('en') }))].filter(Boolean));
    return max - all;
  };
  return root;
}
// writes an answer piece by piece, and stops after `most` pieces. Resolves with true if it was finished
export async function typed(el, pieces, most, live = () => true) { const n = Math.min(pieces.length, most); el.textContent = ''; if (calm()) el.textContent = pieces.slice(0, n).join(''); else for (let i = 0; i < n; i += 3) { if (!live() || !el.isConnected) return null; el.textContent = pieces.slice(0, Math.min(n, i + 3)).join('').trim(); await new Promise((ok) => setTimeout(ok, 24)); } if (n < pieces.length) el.append(h('b', { class: 'ce-cut', text: ' ✂' })); return n >= pieces.length; }
