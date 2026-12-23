// The parts that every level of the hotel is made of.
import './words.js';
import { h, P, btn, term, shuffle, calm } from '../lib/ui.js';
import { film } from '../lib/film.js';
import { game } from '../lib/game.js';
import { questions } from '../lib/questions.js';
import { T, code, compose, bench, grid, sql } from './desk.js';
export { h, P, T, btn, term, shuffle, calm, game, questions, code, compose, bench, grid, sql };

export const pic = (n) => `art/hotel/${n}.webp`;
export const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? Math.min(ms, 30) : ms));
const TALL = { heron: 1, piet: 0.8, odile: 1.02, vera: 0.98, g: 0.92 };
// somebody from the hotel. mood() changes the picture with a small bow
export function actor(name, alt = '') { const img = h('img', { src: pic(name), alt, draggable: 'false' }), el = h('div', { class: 'hh-actor', style: `--tall:${TALL[name.split('-')[0]] || 1}` }, img); el.mood = (n) => { if (img.src.endsWith(`/${n}.webp`)) return; const next = new Image(); next.src = pic(n); (next.decode?.() || Promise.resolve()).catch(() => {}).then(() => { img.src = next.src; el.style.setProperty('--tall', TALL[n.split('-')[0]] || 1); el.classList.remove('turn'); void el.offsetWidth; el.classList.add('turn'); }); }; for (const n of [name]) void n; return el; }
// the room at the top of a level. inside: what can be tried there
export function room({ place, name, lede, who = 'heron-bow', side = 'right', inside = [], tall = false }) {
  const man = actor(who), says = h('p', { class: 'hh-says', role: 'status' }), root = h('section', { class: `hh-room ${side} ${tall ? 'tall' : ''}` }, h('div', { class: 'hh-back', 'aria-hidden': 'true' }, h('img', { src: pic(place), alt: '', fetchpriority: 'high', draggable: 'false' }), h('i', { class: 'hh-dust' })), h('div', { class: 'hh-front' }, h('header', {}, h('h1', { text: name }), P(lede, 'lede')), man), h('div', { class: 'hh-glass' }, inside, says));
  if (!calm()) { const back = root.querySelector('.hh-back img'); root.addEventListener('pointermove', (e) => { const r = root.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; back.style.transform = `scale(1.06) translate(${(-x * 1.6).toFixed(2)}%, ${(-y * 1.2).toFixed(2)}%)`; man.style.translate = `${(x * 10).toFixed(1)}px 0`; }); }
  root.man = man; root.says = (t) => { says.textContent = t; }; return root;
}
export const sheet = (...parts) => h('div', { class: 'hh-sheet' }, parts);
export const newWords = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(w)));
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', { text: title }), lead && [lead].flat().map((t) => T(t)), ...kids);
export const flow = (label, list) => h('ol', { class: 'flow', 'aria-label': label }, list.map(([text, art]) => { const a = h('div', { class: 'art' }); if (typeof art === 'string') a.innerHTML = art; else a.append(art); return h('li', {}, a, h('b', { text })); }));      // our own drawings
export const movie = (id, name, seconds) => h('div', { class: 'hh-cinema' }, film(`hotel-${id}`, name, seconds), P('The rooms and the animals were painted with an AI, Nano Banana. Our own code makes them move.', 'hh-credit'));
// next to each other: something and its answer
export const pair = (...kids) => h('div', { class: 'hh-pair' }, kids);
export const live = (text, r, opts) => h('div', { class: 'hh-live' }, code(text), grid(r, opts));
export const source = (extra = '') => P(`The hotel, its guests and all its books are made up. The answers are real: they come from SQLite, a real database that runs on this page (sql.js). ${extra}`, 'source');

// a game with several rounds. Every round starts with an empty stage
export function rounds({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), count = h('p', { class: 'hh-score no-voice' }), say = P('', 'say'), stage = h('div', { class: 'hh-stage' }), row = h('div', { class: 'row' }), bar = h('div', { class: 'hh-steps', 'aria-hidden': 'true' }, Array.from({ length: parts }, () => h('i'))); let points = 0; body.append(h('div', { class: 'hh-top' }, hud, bar, count), say, stage, row);
  const put = (...k) => { stage.replaceChildren(...k.flat()); stage.classList.remove('in'); void stage.offsetWidth; stage.classList.add('in'); };
  const r = {
    stage, right, wrong, add: (n) => { points += n; }, get points() { return points; }, say: (t) => { say.replaceChildren(...T(t).childNodes); },
    part(n, text) { hud.textContent = `Part ${n} of ${parts}`; [...bar.children].forEach((b, i) => { b.className = i < n - 1 ? 'was' : i === n - 1 ? 'on' : ''; }); r.say(text); count.replaceChildren(); stage.replaceChildren(); row.replaceChildren(); }, tell: (big, rest) => count.replaceChildren(h('b', { text: String(big) }), ` ${rest}`), show: put,
    row: (...k) => row.replaceChildren(...k), next: (text, fn) => { const b = btn(text, fn, 'go'); row.replaceChildren(b); b.focus({ preventScroll: true }); },
    // one question, one try. opts: [text, right?]
    ask(opts, after, where = stage, fixed = false) { const all = (fixed ? opts : shuffle(opts)).map(([text, ok]) => { const b = h('button', { type: 'button', class: 'opt', onclick: () => { all.forEach((x) => { x.disabled = true; if (x.ok) x.classList.add('right'); }); if (ok) { right(); points++; } else { wrong(); b.classList.add('wrong'); } after(ok); } }, [...T(text).childNodes]); b.ok = ok; return b; }); where.append(h('div', { class: 'opts' }, all)); },
    // questions for the database, one after another. tasks: see compose() in desk.js
    tasks(list, after, book) { const go = (i) => { r.row(); r.say(list[i].goal); r.tell(i + 1, `of ${list.length} questions`); const c = compose(list[i], { right, wrong, say: r.say, book, done: (n) => { points += n; r.next(i + 1 < list.length ? 'Next question' : 'Go on', () => (i + 1 < list.length ? go(i + 1) : after())); } }); put(c); }; go(0); },
    end(most, best, other, lesson) { const n = points >= most * 0.85 ? 3 : points >= most * 0.5 ? 2 : 1; finish(n, n === 3 ? best : other, lesson); },
  };
  return r;
}
// several quick questions about something that is shown. list: [what to show, question, options, why]
export function several(r, list, last, after) { const ask = (i) => { const [show, q, opts, why] = list[i], place = h('div'), el = typeof show === 'function' ? show() : show; r.say(q); r.row(); r.tell(i + 1, `of ${list.length}`); r.show(...(Array.isArray(el) ? el : [el]), place); r.ask(opts, (ok) => { r.say(`${ok ? 'Right.' : 'Not quite.'} ${why}`); r.next(i + 1 < list.length ? 'Next one' : last, () => (i + 1 < list.length ? ask(i + 1) : after())); }, place); }; ask(0); }
// things that have to be tapped in the right order. done(mistakes)
export function order(lines, { right, wrong, done, head = 'In this order', draw = (t) => sql(t) }) {
  let n = 0, bad = 0; const out = h('ol', { class: 'hh-order-out no-voice' }), tiles = h('div', { class: 'hh-order-in no-voice' }); let mix; do mix = shuffle(lines.map((t, i) => [t, i])); while (lines.length > 2 && mix.every(([, i], k) => i === k));
  const all = mix.map(([t]) => { const b = h('button', { type: 'button', class: 'hh-slip', onclick: () => { if (t !== lines[n]) { bad++; wrong(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; } right(); b.disabled = true; b.classList.add('gone'); out.append(h('li', {}, draw(t))); n++; if (n === lines.length) done(bad); } }, draw(t)); b.word = t; return b; }); tiles.append(...all);
  const root = h('div', { class: 'hh-order' }, tiles, h('div', {}, h('small', { text: head }), out)); root.solve = () => lines.forEach((t) => all.find((b) => b.word === t).click()); return root;
}
// moves things to their new places instead of letting them jump. change(): does the change
export function glide(box, change, ms = 520) { if (calm()) { change(); return; } const kids = [...box.children], from = new Map(kids.map((k) => [k, k.getBoundingClientRect()])); change(); for (const k of box.children) { const a = from.get(k), b = k.getBoundingClientRect(); if (!a) { k.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: ms * 0.7, easing: 'ease-out' }); continue; } const dx = a.left - b.left, dy = a.top - b.top; if (dx || dy) k.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,.9,.3,1)' }); } }
// cards that go into one of several bins, one after another. cards: [text or element maker, number of the bin, why]; bins: [[text, drawing]]. done(how many were right)
export function sorter(r, cards, bins, done, { last = 'Go on', head = '' } = {}) {
  const list = shuffle(cards); let n = 0, got = 0, card = null; const belt = h('div', { class: 'hh-belt no-voice' }), keys = bins.map(([text, art], i) => { const a = h('div', { class: 'hh-binart', 'aria-hidden': 'true' }); a.innerHTML = art; const b = h('button', { type: 'button', class: 'hh-bin', onclick: () => pick(i) }, a, h('b', { text })); return b; });      // our own drawings
  let root = null; const go = () => { if (root) root.again = true; const t = list[n][0]; card = h('div', { class: 'hh-slipcard' }, head && h('b', { text: head }), typeof t === 'function' ? t() : T(t)); belt.replaceChildren(card); keys.forEach((b) => { b.disabled = false; b.classList.remove('yes', 'no'); }); r.tell(got, `of ${list.length} right`); };
  const pick = (i) => { if (!card) return; const [, home, why] = list[n], ok = i === home, mine = card; card = null; root.again = false; keys.forEach((b) => { b.disabled = true; }); keys[home].classList.add('yes'); if (!ok) keys[i].classList.add('no'); if (ok) { got++; r.add(1); } (ok ? r.right : r.wrong)(); r.tell(got, `of ${list.length} right`);
    const a = mine.getBoundingClientRect(), z = keys[home].getBoundingClientRect(); if (!calm()) mine.animate([{ transform: 'none' }, { transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px, ${z.top + z.height / 3 - a.top - a.height / 2}px) scale(.18) rotate(${(home - 1) * 9}deg)`, opacity: 0.2 }], { duration: 520, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }); else mine.style.opacity = 0.3;
    r.say(`${ok ? 'Yes.' : `Not quite: “${bins[home][0]}”.`} ${why}`); n++; r.next(n < list.length ? 'Next one' : last, () => { r.row(); if (n < list.length) go(); else done(got); }); };
  root = h('div', { class: 'hh-sorter', style: `--n:${bins.length}` }, belt, h('div', { class: 'hh-bins' }, keys)); r.show(root); go(); root.solve = () => { if (card) keys[list[n][1]].click(); }; root.again = true;
}
// a row of choices of which one is on. change(value)
export function choice(label, opts, value, change) { const all = opts.map(([v, t]) => h('button', { type: 'button', class: 'hh-pick', 'aria-pressed': String(v === value), onclick: (e) => { all.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); change(v); } }, h('span', {}, [...T(t).childNodes]))); return h('div', { class: 'hh-choice no-voice', role: 'group', 'aria-label': label }, h('small', { text: label }), h('div', {}, all)); }
// shows a question and its answer together, and changes when the question does
export function answer(most = 6) { const q = h('div'), a = h('div', { class: 'hh-out' }), el = h('div', { class: 'hh-answer' }, q, a); let mine = 0; el.put = async (text, { mark = null, book = 'main', ask } = {}) => { const me = ++mine; q.replaceChildren(code(text)); const r = await ask(text, { book }); if (me !== mine) return r; a.replaceChildren(grid(r, { most, mark })); a.classList.remove('flash'); void a.offsetWidth; a.classList.add('flash'); return r; }; return el; }
// a slider with its value
export function dialer(label, min, max, step, value, show, change) { const out = h('output', { text: show(value) }), input = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: () => { out.textContent = show(+input.value); change(+input.value); } }), el = h('label', { class: 'hh-dial no-voice' }, h('span', { text: label }), input, out); el.input = input; return el; }
