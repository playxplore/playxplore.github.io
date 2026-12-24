// The parts that every level of the race track is made of.
import './words.js';
import { h, P, btn, term, shuffle, calm } from '../lib/ui.js';
import { film } from '../lib/film.js';
import { game } from '../lib/game.js';
import { questions } from '../lib/questions.js';
import { play } from '../lib/sound.js';
import { STATIONS } from './stations.js';
export { h, P, btn, term, shuffle, calm, game, questions, play };

export const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? Math.min(ms, 30) : ms));
export const load = () => (load.once ||= fetch('data/evals.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
export const one = (n, a, b = `${a}s`) => `${n} ${n === 1 ? a : b}`;
// a paragraph in which `this` is code
export const T = (text, cls) => { const p = P(text.replace(/`[^`]+`/g, (m) => `\u0002${m.slice(1, -1)}\u0003`), cls), walk = (n) => { for (const c of [...n.childNodes]) { if (c.nodeType !== 3) { walk(c); continue; } if (!c.data.includes('\u0002')) continue; const f = document.createDocumentFragment(); c.data.split(/(\u0002[^\u0003]*\u0003)/).forEach((x) => { if (x) f.append(x[0] === '\u0002' ? h('code', { class: 'ev-in', text: x.slice(1, -1) }) : x); }); c.replaceWith(f); } }; walk(p); return p; };

/* ---------- the page ---------- */
// the top of a level: the picture of its place, its number and name, and a board with something to try
export function top(id, { lede, inside = [], says = '', name }) {
  const i = STATIONS.findIndex((s) => s.id === id), line = h('p', { class: 'ev-says', role: 'status' }), root = h('section', { class: 'ev-top' }, h('div', { class: 'ev-pic', 'aria-hidden': 'true' }, h('img', { src: `art/evals/s-${id}.webp`, alt: '', fetchpriority: 'high', draggable: 'false' })), h('header', { class: 'ev-head' }, h('span', { class: 'ev-no', text: i < 0 ? '★' : String(i + 1) }), h('h1', { text: name || STATIONS[i].name }), P(lede, 'lede')), h('div', { class: 'ev-board' }, h('div', { class: 'ev-tools' }, inside), line));
  if (!calm()) { const img = root.querySelector('.ev-pic img'); root.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = root.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; img.style.transform = `scale(1.045) translate(${(-x * 1.3).toFixed(2)}%, ${(-y * 1).toFixed(2)}%)`; }); }
  root.says = (t) => line.replaceChildren(...T(t).childNodes); if (says) root.says(says); return root;
}
export const sheet = (...parts) => h('div', { class: 'ev-sheet' }, parts);
export const newWords = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(w)));
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', {}, title), lead && [lead].flat().map((t) => T(t)), ...kids);
const drawn = (art) => { const a = h('div', { class: 'art' }); if (typeof art === 'string') a.innerHTML = art; else a.append(art); return a; };      // our own drawings
export const flow = (label, list) => h('ol', { class: 'flow', 'aria-label': label }, list.map(([text, art]) => h('li', {}, drawn(art), h('b', { text }))));
export const movie = (id, name, seconds) => h('div', { class: 'ev-cinema' }, film(`evals-${id}`, name, seconds), P('The race track was built and filmed in Blender.', 'ev-credit'));
export const source = (extra = '') => P(`The Lantern Ring, its handbook and its visitors are made up. The answers are real: language models wrote them on our own computer. ${extra}`, 'source');
export const pair = (...kids) => h('div', { class: 'ev-pair' }, kids);
// code with a few colours
const MARKS = /(#[^\n]*|\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(def|return|if|else|for|in|import|from|assert|with|as|not|and|or|True|False|None|lambda|on|jobs|steps|run|name|uses)\b|\b(\d+(?:\.\d+)?)\b/g;
export function code(text) { const el = h('pre', { class: 'ev-code no-voice', tabindex: 0 }); let at = 0; for (const m of text.matchAll(MARKS)) { if (m.index > at) el.append(text.slice(at, m.index)); el.append(h('span', { class: m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n', text: m[0] })); at = m.index + m[0].length; } el.append(text.slice(at)); return el; }
export const table = (cols, rows, nr = []) => h('div', { class: 'ev-wide' }, h('table', { class: 'ev-grid' }, h('thead', {}, h('tr', {}, cols.map((c, i) => h('th', { scope: 'col', class: nr.includes(i) ? 'nr' : null, text: c })))), h('tbody', {}, rows.map((r) => h('tr', { class: r.cls || null }, (r.cells || r).map((c, i) => h('td', { class: nr.includes(i) ? 'nr' : null }, c instanceof Node ? c : [...T(String(c)).childNodes])))))));

/* ---------- a message and its answer ---------- */
export const talk = (q, a, { c = '', who = 'Visitor', me = 'Helper' } = {}) => h('div', { class: 'ev-talk', 'data-c': c || null }, h('div', { class: 'q' }, h('small', { text: who }), h('span', { text: q })), a != null && h('div', { class: 'a' }, h('small', { text: me }), a instanceof Node ? a : h('span', { text: a })));
// an answer in pieces that can be tapped. pick(index, button)
export const bits = (text) => text.match(/\S.*?(?:[.!?,;:]["”)]?(?=\s|$)|$)\s*/g) || [text];
export const tappable = (pieces, pick) => h('span', {}, pieces.map((s, i) => h('button', { type: 'button', class: 'ev-bit', text: s, onclick: (e) => pick(i, e.currentTarget) })));

// one real answer from the data: ans(d, 'v1', 'park') gives { q, a, bad }: the message, the answer, and what's wrong with it, if anything
export const ans = (d, v, id) => { const i = d.m.findIndex((m) => m[0] === id); return { q: d.m[i][2], a: d.a[v][i], bad: d.label[v]?.[id] || null, ok: d.ok[v][i] === '1' }; };

/* ---------- games ---------- */
// a game with several parts. Every part starts with an empty stage
export function rounds({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), count = h('p', { class: 'ev-score no-voice' }), say = P('', 'say'), stage = h('div', { class: 'ev-stage' }), row = h('div', { class: 'row' }), bar = h('div', { class: 'ev-lamps', 'aria-hidden': 'true' }, Array.from({ length: parts }, () => h('i'))); let points = 0; body.append(h('div', { class: 'ev-bar' }, bar, hud, count), say, stage, row);
  const r = {
    stage, right, wrong, add: (n) => { points += n; }, get points() { return points; }, say: (t) => { say.replaceChildren(...T(t).childNodes); },
    part(n, text) { hud.textContent = `Part ${n} of ${parts}`; [...bar.children].forEach((b, i) => { b.className = i < n - 1 ? 'was' : i === n - 1 ? 'on' : ''; }); r.say(text); count.replaceChildren(); stage.replaceChildren(); row.replaceChildren(); }, tell: (big, rest) => count.replaceChildren(h('b', { text: String(big) }), ` ${rest}`),
    show: (...k) => { stage.replaceChildren(...k.flat().filter(Boolean)); stage.classList.remove('in'); void stage.offsetWidth; stage.classList.add('in'); },
    row: (...k) => row.replaceChildren(...k), next: (text, fn) => { const b = btn(text, fn, 'go'); row.replaceChildren(b); b.focus({ preventScroll: true }); },
    // one question, one try. opts: [text, right?]
    ask(opts, after, where = stage, { fixed = false, flat = false } = {}) { const all = (fixed ? opts : shuffle(opts)).map(([text, ok]) => { const b = h('button', { type: 'button', class: 'opt', onclick: () => { all.forEach((x) => { x.disabled = true; if (x.ok) x.classList.add('right'); }); if (ok) { right(); points++; } else { wrong(); b.classList.add('wrong'); } after(!!ok); } }, [...T(text).childNodes]); b.ok = ok; return b; }); where.append(h('div', { class: `opts ${flat ? 'flat' : ''}` }, all)); },
    end(most, best, other, lesson) { const n = points >= most * 0.85 ? 3 : points >= most * 0.5 ? 2 : 1; finish(n, n === 3 ? best : other, lesson); },
  };
  return r;
}
// several quick questions about something that is shown. list: [what to show, question, options, why]
export function several(r, list, last, after, opts = {}) { const ask = (i) => { const [show, q, o, why] = list[i], place = h('div'), el = typeof show === 'function' ? show() : show; r.say(q); r.row(); r.tell(i + 1, `of ${list.length}`); r.show(...(Array.isArray(el) ? el : [el]), place); r.ask(o, (ok) => { r.say(`${ok ? 'Right.' : 'Not quite.'} ${why}`); r.next(i + 1 < list.length ? 'Next one' : last, () => (i + 1 < list.length ? ask(i + 1) : after())); }, place, opts); }; ask(0); }
// cards that go into one of several bins, one after another. cards: [text or element maker, number of the bin, why]; bins: [[text, drawing]]
export function sorter(r, cards, bins, done, { last = 'Go on', mix = true } = {}) {
  const list = mix ? shuffle(cards) : cards; let n = 0, got = 0, card = null; const belt = h('div', { class: 'ev-belt no-voice' }), keys = bins.map(([text, art], i) => h('button', { type: 'button', class: 'ev-bin', onclick: () => pick(i) }, art && drawn(art), h('b', { text })));
  const go = () => { const t = list[n][0]; card = h('div', { class: 'ev-card' }, typeof t === 'function' ? t() : T(t)); belt.replaceChildren(card); if (!calm()) card.animate([{ opacity: 0, transform: 'translateX(70px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1)' }); keys.forEach((b) => { b.disabled = false; b.classList.remove('yes', 'no'); }); r.tell(got, `of ${list.length} right`); };
  const pick = (i) => { if (!card) return; const [, home, why] = list[n], ok = i === home, mine = card; card = null; keys.forEach((b) => { b.disabled = true; }); keys[home].classList.add('yes'); if (!ok) keys[i].classList.add('no'); if (ok) { got++; r.add(1); } (ok ? r.right : r.wrong)(); r.tell(got, `of ${list.length} right`);
    const a = mine.getBoundingClientRect(), z = keys[home].getBoundingClientRect(); if (!calm()) mine.animate([{ transform: 'none' }, { transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px, ${z.top + z.height / 3 - a.top - a.height / 2}px) scale(.16) rotate(${(home - 1) * 8}deg)`, opacity: 0.15 }], { duration: 480, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }); else mine.style.opacity = 0.3;
    r.say(`${ok ? 'Yes.' : `Not quite: “${bins[home][0]}”.`} ${why}`); n++; r.next(n < list.length ? 'Next one' : last, () => { r.row(); if (n < list.length) go(); else done(got); }); };
  const root = h('div', { class: 'ev-sorter' }, belt, h('div', { class: 'ev-bins' }, keys)); r.show(root); go(); root.solve = () => { if (card) keys[list[n][1]].click(); };
}
// a row of choices of which one is on. change(value)
export function choice(label, opts, value, change) { const all = opts.map(([v, t]) => h('button', { type: 'button', class: 'ev-pick', 'aria-pressed': String(v === value), onclick: (e) => { all.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); play('tap'); change(v); } }, h('span', {}, [...T(t).childNodes]))), el = h('div', { class: 'ev-choice no-voice', role: 'group', 'aria-label': label }, h('small', { text: label }), h('div', {}, all)); el.all = all; return el; }
// a slider with its value
export function dialer(label, min, max, step, value, show, change) { const out = h('output', { text: show(value) }), input = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: () => { out.textContent = show(+input.value); change(+input.value); } }), el = h('label', { class: 'ev-dial no-voice' }, h('span', { text: label }), out, input); el.input = input; return el; }
