// The parts that every level of the kitchen course is made of.
import { h, P, btn, term, shuffle } from '../lib/ui.js';
import { code, language, onLanguage, tabs } from './code.js';
import { film } from '../lib/film.js';

export const title = (name, lede) => h('div', { class: 'kn-title' }, h('h1', { text: name }), P(lede, 'lede'));
export const newWords = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(w)));
export const flow = (label, list) => h('ol', { class: 'flow', 'aria-label': label }, list.map(([text, art]) => { const a = h('div', { class: 'art' }); a.innerHTML = art; return h('li', {}, a, h('b', { text })); }));      // our own drawings
// a small painted scene that stands beside a paragraph. Goes into a block() as its first extra
export const spot = (art) => { const d = h('div', { class: 'kn-spot', 'aria-hidden': 'true' }); d.innerHTML = art; return d; };
export const sheet = (...parts) => h('div', { class: 'kn-sheet' }, parts);
// the anime film of a level, on a cinema screen (made with films/anime.mjs)
export const movie = (id, name, seconds) => h('div', { class: 'kn-cinema' }, film(id, name, seconds), P('The pictures were painted with an AI, Nano Banana 3. Our own code makes them move.', 'kn-credit'));
// the dark panel under a kitchen: buttons and what happened
export const panel = (...parts) => h('div', { class: 'kn-under' }, parts);
export const dial = (label, min, max, step, value, show, change) => { const out = h('output', { text: show(value) }), input = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: () => { out.textContent = show(+input.value); change(+input.value); } }), el = h('label', { class: 'kn-dial' }, h('span', { text: label }), out, input); el.input = input; return el; };

// a game with several rounds. Every round starts with an empty stage
export function rounds({ body, right, wrong, finish }, parts) {
  const hud = h('p', { class: 'hud' }), count = h('p', { class: 'kn-score no-voice' }), say = P('', 'say'), stage = h('div'), row = h('div', { class: 'row' }); let points = 0; body.append(h('div', { class: 'kn-top' }, hud, count), say, stage, row);
  const r = {
    stage, right, wrong, add: (n) => { points += n; }, get points() { return points; },
    part(n, text) { hud.textContent = `Part ${n} of ${parts}`; say.textContent = text; count.replaceChildren(); stage.replaceChildren(); row.replaceChildren(); }, say: (t) => { say.textContent = t; }, tell: (big, rest) => count.replaceChildren(h('b', { text: String(big) }), ` ${rest}`), show: (...k) => stage.replaceChildren(...k),
    row: (...k) => row.replaceChildren(...k), next: (text, fn) => row.replaceChildren(btn(text, fn, 'go')),
    // one question, one try. opts: [text, right?]
    ask(opts, after, where = stage) { const all = shuffle(opts).map(([text, ok]) => { const b = h('button', { type: 'button', class: 'opt', text, onclick: () => { all.forEach((x) => { x.disabled = true; if (x.ok) x.classList.add('right'); }); if (ok) { right(); points++; } else { wrong(); b.classList.add('wrong'); } after(ok); } }); b.ok = ok; return b; }); where.append(h('div', { class: 'opts' }, all)); },
    // most: all the points there are
    end(most, best, other, lesson) { const n = points >= most * 0.85 ? 3 : points >= most * 0.5 ? 2 : 1; finish(n, n === 3 ? best : other, lesson); },
  };
  return r;
}
// lines that have to be tapped in the right order. done(mistakes)
export function order(lines, { right, wrong, done, head = 'What the program prints' }) {
  let n = 0, bad = 0; const out = h('ol', { class: 'kn-printed no-voice' }), tiles = h('div', { class: 'kn-tiles' }); let mix; do mix = shuffle(lines.map((t, i) => [t, i])); while (lines.length > 2 && mix.every(([, i], k) => i === k));
  tiles.append(...mix.map(([t]) => { const b = h('button', { type: 'button', class: 'kn-tile', text: t, onclick: () => { if (t !== lines[n]) { bad++; wrong(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; } right(); b.disabled = true; out.append(h('li', { text: t })); n++; if (n === lines.length) { tiles.hidden = true; done(bad); } } }); return b; })); return h('div', { class: 'kn-order' }, tiles, h('div', { class: 'kn-screen' }, h('small', { text: head }), out));
}
// three programs, and only one is good. list: { py: [[text, good?, why not], …], ts: […] }
export function variants(r, list, { yes, next, after, points = 2, label = 'Choose this program' }) {
  const shift = Math.floor(Math.random() * 3), put = () => { let miss = 0; r.row(); const own = list[language()], all = own.map((_, i) => own[(i + shift) % 3]).map(([text, ok, why]) => { const b = h('button', { type: 'button', class: 'kn-variant', 'aria-label': label, onclick: () => { if (!ok) { miss++; r.wrong(); b.classList.add('wrong'); b.disabled = true; return r.say(why); } r.right(); r.add(miss ? points / 2 : points); b.classList.add('right'); all.forEach((x) => { x.disabled = true; }); r.say(yes); r.next(next, after); } }); b.append(code(text)); return b; }); r.show(h('div', { class: 'kn-bar-top' }, tabs()), h('div', { class: 'kn-three no-voice' }, all)); onLanguage(r.stage.firstChild, put); }; put();
}
// cards ride along on the belt and go into one of two bins. cards: [text, first bin?, why]; bins: [[text, drawing], [text, drawing]]. Then done(how many were right)
export function sorter(r, cards, bins, done, last = 'Go on') {
  const list = shuffle(cards); let n = 0, got = 0, card = null; const belt = h('div', { class: 'kn-belt' }), show = () => r.tell(got, `of ${list.length} right`), keys = bins.map(([text, svg], i) => { const art = h('div', { class: 'kn-bin-art', 'aria-hidden': 'true' }); art.innerHTML = svg; return h('button', { type: 'button', class: `kn-bin ${i ? 'kn-work' : 'kn-wait'}`, onclick: () => pick(!i) }, art, h('b', { text })); });      // our own drawings
  const go = () => { card = h('div', { class: 'kn-job kn-saying' }, h('span', { text: list[n][0] })); belt.replaceChildren(card); keys.forEach((b) => { b.disabled = false; }); };
  const pick = (v) => { if (!card) return; const [, first, why] = list[n], ok = v === first, mine = card; card = null; keys.forEach((b) => { b.disabled = true; }); if (ok) got++; (ok ? r.right : r.wrong)(); show(); mine.style.setProperty('--x', `${mine.getBoundingClientRect().left - belt.getBoundingClientRect().left}px`); mine.className = `kn-job kn-saying ${first ? 'stove' : 'hand'}`; r.say(`${ok ? 'Yes.' : 'Not quite.'} ${why}`); n++; r.next(n < list.length ? 'Next card' : last, () => { r.row(); if (n < list.length) go(); else done(got); }); };
  r.show(belt, h('div', { class: 'kn-bins' }, keys)); show(); go();
}
// lines that can be switched on and off, and a check. lines: [text, belongs?]. bad(which ones are on) says what's wrong
export function choose(r, lines, { yes, no, next, after, points = 2, key = 'Check', code: mono = false }) {
  const on = new Set(); let miss = 0; const all = lines.map(([t], i) => h('button', { type: 'button', class: 'kn-line', 'aria-pressed': 'false', onclick: (e) => { on.has(i) ? on.delete(i) : on.add(i); e.currentTarget.setAttribute('aria-pressed', String(on.has(i))); } }, h(mono ? 'code' : 'span', { text: t })));
  r.row(btn(key, () => { if (!lines.every(([, ok], i) => on.has(i) === !!ok)) { miss++; r.wrong(); return r.say(typeof no === 'function' ? no(on) : no); } r.right(); r.add(miss === 0 ? points : miss < 3 ? points / 2 : 0); all.forEach((b, i) => { b.disabled = true; b.classList.add(lines[i][1] ? 'right' : 'off'); }); r.say(yes); r.next(next, after); }, 'go')); return h('div', { class: 'kn-lines no-voice' }, all);
}
// several quick questions about something that is shown. list: [what to show, question, options, why]
export function several(r, list, last, after) { const ask = (i) => { const [show, q, opts, why] = list[i], place = h('div'), el = typeof show === 'function' ? show() : show; r.say(q); r.row(); r.show(...(Array.isArray(el) ? el : [el]), place); r.ask(opts, (ok) => { if (ok) r.add(1); r.say(`${ok ? 'Right.' : 'Not quite.'} ${why}`); r.next(i + 1 < list.length ? 'Next one' : last, () => (i + 1 < list.length ? ask(i + 1) : after())); }, place); }; ask(0); }
