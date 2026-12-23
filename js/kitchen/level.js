// The parts that every level of the kitchen course is made of.
import { h, P, btn, term, shuffle } from '../lib/ui.js';

export const title = (name, lede) => h('div', { class: 'kn-title' }, h('h1', { text: name }), P(lede, 'lede'));
export const newWords = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(w)));
export const flow = (label, list) => h('ol', { class: 'flow', 'aria-label': label }, list.map(([text, art]) => { const a = h('div', { class: 'art' }); a.innerHTML = art; return h('li', {}, a, h('b', { text })); }));      // our own drawings
// a small painted scene that stands beside a paragraph. Goes into a block() as its first extra
export const spot = (art) => { const d = h('div', { class: 'kn-spot', 'aria-hidden': 'true' }); d.innerHTML = art; return d; };
export const sheet = (...parts) => h('div', { class: 'kn-sheet' }, parts);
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
