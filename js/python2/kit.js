// Parts that the levels of "Python, part 2" share: the top of a level, strings as rows of characters, chains of methods, and small drawings on slate.
// Everything else comes from part 1: js/python/desk.js and js/python/kit.js. Every result is worked out by real Python.
import { h, term } from '../lib/ui.js';
import { film } from '../lib/film.js';
import { play } from '../lib/sound.js';
import { desk, editor, errorBox, run, wake, onReady, python as state, py, T, listing, colours, printed } from '../python/desk.js';
import { ART, picture } from './art.js';
import { places } from './places.js';
export { desk, editor, errorBox, run, wake, onReady, py, T, listing, colours, printed };
import { pairs, pair, prints } from '../python/kit.js';
export { sheet, block, anatomy, pairs, pair, notes, real, prints, repairs, sorter, frame, trial, crowd, bench, lab, tracks, traced } from '../python/kit.js';

export const cinema = (id, name, seconds) => film(`python2-${id}`, name, seconds);      // the film of a level (films/python2)
export const words = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(`p2 ${w}`)));

/* ---------- the top of a level: the python lies on the edge of the well. The words stand on the wall in the shade, and the desk on the edge ---------- */
export function opening({ title, lede, desk: opt, side = null }) {
  return h('section', { class: 'py-open wl-open' }, h('div', { class: 'wl-rim' }, picture('', 'rim-wide', 'rim-tall')), h('div', { class: 'py-intro' }, h('h1', { text: title }), T(lede, 'lede')), h('div', { class: 'py-room', 'aria-hidden': 'true' }), opt ? desk(opt) : side);
}

/* ---------- a row of niches with oil lamps, cut out of the picture of the course page: n lamps, all of them out. light(i) lights one, out() puts all of them out ---------- */
export function lamps(n, what) {
  const part = places('wide', 3), pct = (v) => `${(v * 100).toFixed(3)}%`, list = Array.from({ length: n }, (_, i) => { const t = part.items.find((x) => x.what === [17, 14, 18, 15][i % 4]), x0 = t.x - 0.84, y0 = t.niche[1], w = 1.68, g = t.niche[3] - 0.6 - y0; return h('li', { style: `--off:url("${ART('way-wide-3')}");--on:url("${ART('way-wide-3-on')}");--sw:${pct(part.w / w)};--sh:${pct(part.h / g)};--px:${pct(x0 / (part.w - w))};--py:${pct(y0 / (part.h - g))};--fx:${pct((t.wick[0] - x0) / w)};--fy:${pct((t.wick[1] - y0) / g)};aspect-ratio:${(w / g).toFixed(3)}` }, h('span', { class: 'wl-light' }), h('span', { class: 'wl-flame', style: `--d:${((i * 7) % 11) / -5}s` })); });
  const el = h('ol', { class: 'wl-lamps', style: `--n:${n}`, role: 'img' }, list), tell = () => el.setAttribute('aria-label', `${what}: ${list.filter((x) => x.classList.contains('lit')).length} of ${n} lamps are burning`);
  el.light = (i, on = true) => { list[i]?.classList.toggle('lit', on); tell(); }; el.out = () => { list.forEach((x) => x.classList.remove('lit')); tell(); }; tell(); return el;
}

/* ---------- strings, character by character ---------- */
const many = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`, spoken = (t) => (t ? `The string “${t}”, ${many([...t].length, 'character')}${/^ | $/.test(t) ? `, with ${[[t.match(/^ */)[0].length, 'in front'], [t.trim() ? t.match(/ *$/)[0].length : 0, 'at the end']].filter(([n]) => n).map(([n, where]) => `${many(n, 'space')} ${where}`).join(' and ')}` : ''}` : 'An empty string');
// marks: a class for each character. cut: it's gone in the new string, new: it wasn't there before
export const chars = (t, marks = []) => h('span', { class: 'wl-chars', style: `--n:${[...t].length}`, role: 'img', 'aria-label': spoken(t) }, h('b', { text: '"' }), [...t].map((c, i) => h('i', { class: `${c === ' ' ? 'gap' : ''} ${marks[i] || ''}`, style: `--i:${Math.min(i, 24)}`, text: c === '\n' ? '\\n' : c })), h('b', { text: '"' }));
const literal = (v) => (typeof v === 'string' ? `"${v}"` : Array.isArray(v) ? `[${v.map(literal).join(', ')}]` : typeof v === 'boolean' ? (v ? 'True' : 'False') : v === null ? 'None' : typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `"${k}": ${literal(x)}`).join(', ')}}` : String(v));
const strings = (v) => Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === 'string');
// a value as you can see it: a string as a row of characters, a list with all its strings, anything else the way Python writes it
export function value(v, marks) {
  if (typeof v === 'string') return chars(v, marks); if (!strings(v)) return h('code', { class: 'wl-plain' }, colours(literal(v)));
  return h('span', { class: 'wl-list' }, h('b', { text: '[' }), v.map((x, i) => h('span', { class: 'wl-item' }, chars(x), h('small', { text: String(i), 'aria-hidden': 'true' }))), h('b', { text: ']' }));
}
const flat = (v) => (typeof v === 'string' ? v : strings(v) ? v.join('') : '');
// which characters of a are gone in b, and which ones in b are new
export function diff(a, b) {
  const A = [...a], B = [...b], m = A.length, n = B.length; if (m === n) return [[], B.map((c, i) => (c === A[i] ? '' : 'new'))];
  const L = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1)), x = A.map(() => 'cut'), y = B.map(() => 'new'); for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  for (let i = 0, j = 0; i < m && j < n;) { if (A[i] === B[j]) { x[i++] = ''; y[j++] = ''; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; } return [x, y];
}
// works out several expressions at once: [{ v, type, text, error }, …]
export async function work(list, given) {
  const r = await run('', { given, tests: list.flatMap((x) => [x, `type(${x}).__name__`, `print(__import__("json").dumps(${x}, ensure_ascii=False))`]) }); if (r.halt) return null;
  return list.map((_, i) => { const [a, b, c] = r.tests.slice(i * 3, i * 3 + 3); if (!a || a.error) return { error: a?.error || { says: 'Error', text: '' } }; let v; try { v = JSON.parse(c.events[0].t); } catch { v = undefined; } return { v, type: b.v.replace(/["']/g, ''), text: a.v }; });
}
const KIND = { str: 'a string', list: 'a list', int: 'a whole number', bool: 'True or False', tuple: 'a tuple', dict: 'a dictionary', NoneType: 'there’s no value' }, shown = (x, marks) => (x.v === undefined ? h('code', { class: 'wl-plain' }, colours(x.text)) : value(x.v, marks)), oops = (e) => errorBox({ error: { ...e, line: null } });

// one line to try out. Above stand the values it works with, below what comes out. ideas: lines to tap, says: { line: an explanation }
export function textlab({ given, code, ideas, says = {}, signs = '.()"[]:-,' }) {
  const names = Object.keys(given), tops = names.map((n) => h('div', { class: 'wl-var' }, h('code', { text: n }), value(given[n]))), out = h('div', { class: 'wl-board res no-voice' }), tell = h('div', { class: 'wl-tell', 'aria-live': 'polite' }), press = h('button', { type: 'button', class: 'btn py-run', text: 'Run', onclick: () => go() });
  const ed = editor({ code, label: 'One line to try out', one: true, signs, go: () => go(), change: () => mark() }), all = ideas.map((t) => h('button', { type: 'button', class: 'py-idea', onclick: () => { ed.code = t; go(); } }, colours(t))), mark = () => all?.forEach((b, i) => b.setAttribute('aria-pressed', String(ideas[i] === ed.code.trim()))); let turn = 0;
  const top = (name, marks) => { const i = names.indexOf(name); if (i >= 0) tops[i].replaceChildren(tops[i].firstChild, value(given[name], marks)); };
  const go = async (quiet) => {
    const me = ++turn, line = ed.code.trim(); if (!state.ready) tell.replaceChildren(h('p', { text: 'Python is waking up …' })); const [x] = (await work([line], given)) || []; if (me !== turn || !x) return;
    const from = names.find((n) => new RegExp(`\\b${n}\\b`).test(line)), a = flat(given[from] ?? ''), b = x.error ? '' : flat(x.v), [cut, fresh] = a && b ? diff(a, b) : [[], []]; names.forEach((n) => { if (typeof given[n] === 'string') top(n, n === from && !strings(x.v?.[0]) ? cut : []); });
    out.replaceChildren(...(x.error ? [h('small', { text: 'Python stops' })] : [h('small', { text: 'It gives back' }), shown(x, typeof x.v === 'string' ? fresh : []), h('small', { class: 'type' }, 'Type: ', h('b', { text: x.type }), KIND[x.type] ? `, ${KIND[x.type]}` : '')])); tell.replaceChildren(...[x.error && oops(x.error), says[line] && T(says[line])].filter(Boolean)); tell.hidden = !tell.childElementCount; if (quiet !== true) play(x.error ? 'bad' : 'tap');
  };
  mark(); onReady(() => { if (!turn) go(true); });      // the first line is already worked out when you get here
  return h('div', { class: 'wl-lab' }, h('div', { class: 'wl-board no-voice' }, tops), h('div', { class: 'py-ideas no-voice', role: 'group', 'aria-label': 'Lines to try' }, all), h('div', { class: 'py-try' }, ed.el, press), out, tell);
}

/* ---------- a chain of methods ---------- */
// every link works with what the one before it gave back. A tap takes a link out, another one puts it back. swap: a button that changes the order: { text, back, order }
export function chained({ name, start, links, swap, says }) {
  const on = links.map(() => true), rows = h('ol', { class: 'wl-chain no-voice' }), line = h('div', { class: 'py-listing' }), tell = h('div', { class: 'wl-tell', 'aria-live': 'polite' }); let order = links.map((_, i) => i), turned = false, turn = 0;
  const press = links.map((l, i) => h('button', { type: 'button', class: 'wl-link', 'aria-pressed': 'true', 'aria-label': `${l}: in the chain`, onclick: () => { on[i] = !on[i]; play('tap'); draw(); } }, colours(l)));
  const other = swap && h('button', { type: 'button', class: 'btn', text: swap.text, onclick: () => { turned = !turned; order = turned ? swap.order : links.map((_, i) => i); other.textContent = turned ? swap.back : swap.text; play('tap'); draw(); } });
  const draw = async () => {
    const me = ++turn, used = order.filter((i) => on[i]), code = used.map((_, n) => name + used.slice(0, n + 1).map((i) => links[i]).join('')); press.forEach((b, i) => { b.setAttribute('aria-pressed', String(on[i])); });
    const got = used.length ? await work(code, { [name]: start }) : []; if (me !== turn || !got) return; const bad = got.find((x) => x.error); let old = start;
    rows.replaceChildren(h('li', {}, h('code', { class: 'wl-link first' }, name), value(start)), ...order.map((i) => { const n = used.indexOf(i), x = got[n], stopped = n >= 0 && got.slice(0, n).some((y) => y.error), was = old; if (x && !x.error) old = x.v; return h('li', { class: !on[i] ? 'out' : x?.error || stopped ? 'bad' : '' }, press[i], !on[i] ? h('small', { text: 'taken out' }) : stopped ? h('small', { text: 'Python doesn’t get here' }) : x.error ? h('small', { text: 'Python stops here' }) : value(x.v, typeof x.v === 'string' && typeof was === 'string' ? diff(was, x.v)[1] : [])); }));
    line.replaceChildren(h('pre', { tabindex: 0, 'aria-label': 'The whole line' }, h('code', {}, colours(code.at(-1) || name)))); tell.replaceChildren(...[bad && oops(bad.error), T(says({ on: links.filter((_, i) => on[i]), bad, turned, v: got.at(-1)?.v }))].filter(Boolean));
  };
  onReady(draw); if (!state.ready) { rows.append(h('li', {}, h('code', { class: 'wl-link first' }, name), value(start)), ...links.map((_, i) => h('li', {}, press[i]))); tell.append(h('p', { text: 'Python is waking up …' })); }
  return h('div', { class: 'wl-lab wl-chained' }, h('div', { class: 'wl-board' }, rows), line, tell, other && h('div', { class: 'row' }, other));
}
// one part of a game: build a chain that is right for every row. pool: the links, most: how many fit in, rows: [[value, what it should be], …]
export function builder(f, { name, pool, most, rows, good, stuck }, done, last = false) {
  let used = [], over = false, turn = 0; const chain = h('div', { class: 'wl-build no-voice', role: 'group', 'aria-label': 'Your chain' }), links = h('div', { class: 'py-ideas no-voice', role: 'group', 'aria-label': 'Links you can use' }), tell = h('div', { class: 'wl-tell', role: 'status' });
  const lines = rows.map(([v, want]) => { const now = h('div', { class: 'now' }), li = h('li', {}, now, h('div', { class: 'want' }, h('small', { text: 'It should be' }), h('code', {}, colours(literal(want))))); return { v, want, now, li }; });
  const draw = (at) => {
    chain.replaceChildren(h('code', { class: 'wl-link first' }, name), ...Array.from({ length: most }, (_, i) => (used[i] == null ? h('span', { class: 'wl-slot', 'aria-hidden': 'true' }) : h('button', { type: 'button', class: 'wl-link', disabled: over, 'aria-label': `${pool[used[i]]}. Take it out`, onclick: () => { used.splice(i, 1); play('tap'); draw(i); go(); } }, colours(pool[used[i]])))));
    links.replaceChildren(...pool.map((l, i) => h('button', { type: 'button', class: 'py-idea', disabled: over || used.length >= most || used.includes(i), onclick: () => { used.push(i); play('tap'); draw(-1); go(); } }, colours(l)))); if (at === -1) links.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); else if (at != null) (chain.querySelectorAll('button')[at] || links.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true });
  };
  const go = async () => {
    const me = ++turn, given = Object.fromEntries(lines.map((l, i) => [`v${i}`, l.v])), code = used.map((i) => pool[i]).join(''); if (!state.ready) await f.wake(); const got = await work(lines.map((_, i) => `v${i}${code}`), given); if (me !== turn || !got || !chain.isConnected) return; let fine = 0;
    got.forEach((x, i) => { const l = lines[i], ok = !x.error && x.v === l.want; fine += ok; l.li.className = ok ? 'good' : x.error ? 'bad' : ''; l.now.replaceChildren(x.error ? h('small', { text: 'Python stops' }) : value(x.v)); }); const bad = got.find((x) => x.error); tell.replaceChildren(...(bad ? [oops(bad.error)] : [])); f.tell(fine ? `${fine} of ${lines.length} are right` : '');
    if (fine === lines.length && !over) { over = true; draw(); f.win(good); f.next(last ? 'See how you did' : 'Next one', done); } else if (!bad && used.length === most) tell.replaceChildren(T(stuck)); };
  draw(); go(); f.show(h('div', { class: 'wl-builder' }, h('ul', { class: 'wl-board wl-rows' }, lines.map((l) => l.li)), chain, links, tell));
}
// the methods you need most: [how you write it, what it gives back, an example, its result]
export const methods = (list, heads = ['Method', 'It gives back', 'Example']) => h('div', { class: 'py-table wl-methods' }, h('table', {}, h('thead', {}, h('tr', {}, heads.map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, list.map(([how, what, ex, res]) => h('tr', {}, h('td', {}, py(how)), h('td', { 'data-n': '' }, [...T(what).childNodes]), h('td', { 'data-n': '' }, py(ex), res != null && h('span', { class: 'wl-to' }, ' → ', py(res))))))));

// a table with words in it: heads, and rows of texts. tag: the columns that need their head on a phone as well, where every row becomes a small list
export const table = (heads, rows, tag = []) => h('div', { class: 'py-table wl-words' }, h('table', {}, h('thead', {}, h('tr', {}, heads.map((t) => h('th', { scope: 'col' }, [...T(t).childNodes])))), h('tbody', {}, rows.map((r) => h('tr', {}, r.map((t, i) => h('td', tag.includes(i) ? { 'data-n': heads[i].replace(/`/g, '') } : {}, [...T(t).childNodes])))))));
// a terminal that was recorded on a real computer. What somebody typed stands behind $ or (Pdb)
export const consoled = (text, name) => h('figure', { class: 'wl-console no-voice' }, h('figcaption', { text: name }), h('pre', { tabindex: 0, 'aria-label': name }, text.split('\n').map((l) => { const m = l.match(/^((?:\(\.venv\) )?\$ |\(Pdb\) )(.*)$/); return h('span', { class: m ? 'typed' : '' }, m ? [h('i', { text: m[1] }), h('b', { text: m[2] })] : l || ' '); })));

/* ---------- one line, and a picture of what it does ---------- */
export { literal };
export const said = (r) => printed(r).split('\n').map((x) => x.trimEnd()), has = (...all) => (r) => !r.error && !r.halt && all.every((x) => said(r).includes(x));
// js(expression): Python writes the value as JSON, got(test): the value in JavaScript
export const js = (x) => `print(__import__("json").dumps(${x}, default=str))`, got = (t) => JSON.parse(t.events.map((e) => e.t).join(''));
const wrong = (r) => { if (r.error || r.halt) return r; const t = r.tests.find((x) => x.error); return t ? { error: { ...t.error, line: null } } : null; }, list = (x) => [x].flat(9).filter(Boolean);
const held = (before, ed, after, press) => h('div', { class: `py-try ${before ? 'wl-held' : ''}` }, before ? h('div', { class: 'wl-line' }, h('code', { class: 'wl-fix' }, colours(before)), ed.el, after && h('code', { class: 'wl-fix' }, colours(after))) : ed.el, press);
// setup: a program that runs before the line. ask(line): what Python works out then. draw(tests, line): the picture (tests is null as long as there's no result). before, after: the fixed parts of the line. says: { line: an explanation }, or a function
export function probe({ setup = '', given, files, code, ideas = [], says = {}, signs, ask = (l) => [l], draw, top, before, after, name = 'One line to try out' }) {
  const pic = h('div', { class: 'wl-board res no-voice' }, list(draw(null, ''))), tell = h('div', { class: 'wl-tell', 'aria-live': 'polite' }), press = h('button', { type: 'button', class: 'btn py-run', text: 'Run', onclick: () => go() }); let turn = 0;
  const ed = editor({ code, label: name, one: true, signs, go: () => go(), change: () => mark() }), put = (t) => { ed.code = t; go(); }, all = ideas.map((t) => h('button', { type: 'button', class: 'py-idea', onclick: () => put(t) }, colours(t))), mark = () => all?.forEach((b, i) => b.setAttribute('aria-pressed', String(ideas[i] === ed.code.trim())));
  const go = async (quiet) => {
    const me = ++turn, line = ed.code.trim(); if (!state.ready) tell.replaceChildren(h('p', { text: 'Python is waking up …' })); const r = await run(setup, { given, files, tests: ask(line) }); if (me !== turn) return;
    const bad = wrong(r), more = typeof says === 'function' ? says(line, r.tests) : says[line]; pic.replaceChildren(...list(draw(bad ? null : r.tests, line))); tell.replaceChildren(...list([bad && errorBox(bad), more && T(more)])); tell.hidden = !tell.childElementCount; if (quiet !== true) play(bad ? 'bad' : 'tap');
  };
  mark(); onReady(() => { if (!turn) go(true); });
  return Object.assign(h('div', { class: 'wl-lab' }, top, ideas.length > 0 && h('div', { class: 'py-ideas no-voice', role: 'group', 'aria-label': 'Lines to try' }, all), held(before, ed, after, press), pic, tell), { put });
}
// one part of a game: write a line, until the picture is like the goal. rounds: [{ say, ok(tests, line), model, good, type, … }]. draw(tests, line, round) and ask(line, round) as in probe
export function aim(f, p, done, last = false) {
  let n = 0, over = false; const goal = h('p', { class: 'wl-goal' }), pic = h('div', { class: 'wl-board no-voice' }), out = h('div', { class: 'wl-tell', 'aria-live': 'polite' }), press = h('button', { type: 'button', class: 'btn py-run', text: 'Run', onclick: () => go() }), ed = editor({ code: '', label: 'Your line', one: true, signs: p.signs, go: () => go() });
  const many = p.rounds.length, see = (tests, line) => pic.replaceChildren(...list(p.draw(tests, line, p.rounds[n])));
  const begin = () => { const r = p.rounds[n]; over = false; press.disabled = false; ed.lock(false); goal.replaceChildren(many > 1 ? h('b', { text: `${n + 1} of ${many}: ` }) : '', ...T(r.say).childNodes); out.replaceChildren(); out.hidden = true; ed.code = r.type || ''; f.help(ed, r.model); see(null, ''); };
  const go = async () => {
    const line = ed.code.trim(), round = p.rounds[n]; if (over || press.disabled) return; if (!line) { ed.area.focus(); return; } press.disabled = true; await f.wake(); const r = await run(p.setup || '', { given: p.given, tests: p.ask(line, round) }); if (!pic.isConnected) return;
    const bad = wrong(r); see(bad ? null : r.tests, line); out.replaceChildren(...list(bad && errorBox(bad))); out.hidden = !bad; press.disabled = false; const miss = bad ? 'Python stopped. Read what it says, and try again.' : (p.miss?.(r.tests, line, round) || (round.ok(r.tests, line) ? '' : 'Not there yet. Compare the picture with the goal.'));
    if (miss) return f.lose(miss); over = true; press.disabled = true; ed.lock(true);
    if (n + 1 < many) { f.good(); f.say(round.good || 'Right.', 'yes'); f.next('Next one', () => { n++; f.row(); f.say(''); begin(); ed.area.focus({ preventScroll: true }); }); } else { f.win(round.good); f.next(last ? 'See how you did' : 'Next one', done); }
  };
  f.show(h('div', { class: 'wl-aim' }, goal, p.top, pic, held(p.before, ed, p.after, press), ed.keys, out)); begin();
}

/* ---------- nested data as boxes in boxes ---------- */
// path(p): how the path is written in Python. light(p): the way to a value lights up, goal(p): the value you should reach. pick(line, p): called when somebody taps a value
export function nest(data, { name = 'data', pick } = {}) {
  const all = new Map(), id = (p) => JSON.stringify(p), path = (p) => name + p.map((k) => `[${typeof k === 'number' ? k : `"${k}"`}]`).join('');
  const draw = (x, p) => {
    const many = x && typeof x === 'object', row = Array.isArray(x), kids = !many ? [] : row ? x.map((y, i) => [i, y]) : Object.entries(x);
    const head = h(pick ? 'button' : 'span', { class: 'wl-key', ...(pick ? { type: 'button', 'aria-label': `${path(p)}${many ? '' : `: ${literal(x)}`}`, onclick: () => pick(path(p), p) } : {}) }, h('b', {}, p.length ? colours(literal(p.at(-1))) : name), many ? h('small', { text: row ? 'list' : 'dict' }) : h('i', {}, colours(literal(x))));
    const el = h('div', { class: `wl-nest ${many ? (row ? 'list' : 'dict') : 'leaf'}` }, head, many && h('div', { class: 'wl-in' }, kids.map(([k, y]) => draw(y, [...p, k])))); all.set(id(p), el); return el;
  };
  const el = h('div', { class: 'wl-tree no-voice' }, draw(data, [])), set = (cls, p) => { for (const x of all.values()) x.classList.remove(cls, `${cls}-way`); if (!p) return; p.forEach((_, i) => all.get(id(p.slice(0, i)))?.classList.add(`${cls}-way`)); all.get(id(p))?.classList.add(cls); };
  return { el, path, light: (p) => set('lit', p), goal: (p) => set('goal', p) };
}
// the path in a line such as data["a"][-1]: ["a", 3]. null: the line is something else
export function pathOf(line, name, data) { const m = line.trim().match(new RegExp(`^${name}((?:\\s*\\[\\s*(?:"[^"]*"|'[^']*'|-?\\d+)\\s*\\])*)$`)); if (!m) return null; let at = data; return [...m[1].matchAll(/\[\s*(?:"([^"]*)"|'([^']*)'|(-?\d+))\s*\]/g)].map(([, a, b, n]) => { const k = a ?? b ?? (+n < 0 && Array.isArray(at) ? at.length + +n : +n); at = at?.[k]; return k; }); }
// a program with its result, as a card: [name, code, what it prints]
export const cards = (...all) => pairs(...all.map(([name, code, says, stops]) => pair(code, says != null && prints(says, stops ? 'Python stops' : 'It prints'), name)));

/* ---------- small drawings ---------- */
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), INK = { 'k-text': '#ffcf5e', 'k-word': '#ff9a6b', 'k-num': '#ffd98a', 'k-call': '#7fe3d2', 'k-note': '#aab4ae', 'k-gap': '#fff' }, MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const spans = (t) => colours(t).map((x) => (typeof x === 'string' ? esc(x) : `<tspan fill="${INK[x.className] || '#fff'}">${esc(x.textContent)}</tspan>`)).join('');
export const label = (x, y, t, size = 17, fill = '#2b211a') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Barlow, sans-serif" font-weight="700" font-size="${size}" fill="${fill}">${esc(t)}</text>`;
// a program on slate. The middle of its upper edge is at x, y
export const slate = (x, y, lines, min = 0, big = 15.5) => { const most = Math.max(...lines.map((l) => l.length)), size = Math.min(big, 262 / (most * 0.605)), w = Math.max(min, most * size * 0.605 + 40), high = 28 + lines.length * size * 1.55; return `<g transform="translate(${x} ${y})"><rect x="${-w / 2 + 4}" y="6" width="${w}" height="${high}" rx="2" fill="#2b211a" opacity=".32"/><rect x="${-w / 2}" width="${w}" height="${high}" rx="2" fill="#2e3432"/><path d="M${-w / 2} 1h${w}" stroke="#56605c" stroke-width="2"/><rect x="${-w / 2 + 5.5}" y="5.5" width="${w - 11}" height="${high - 11}" fill="none" stroke="#d9a94a" stroke-width="1.3"/>${lines.map((l, i) => `<text xml:space="preserve" font-family="${MONO}" font-weight="600" x="${-w / 2 + 20}" y="${14 + size + i * size * 1.55}" font-size="${size}" fill="#f4efe2">${spans(l)}</text>`).join('')}</g>`; };
// a string as a row of tiles. on: which of them are golden
export const row = (x, y, t, { size = 25, on = () => false, off = () => false } = {}) => { const all = [...t], step = size + 3, left = x - (all.length * step - 3) / 2; return all.map((c, i) => `<g transform="translate(${left + i * step} ${y})" ${off(i) ? 'opacity=".32"' : ''}><rect x="1.5" y="2.5" width="${size}" height="${size * 1.2}" rx="2" fill="#2b211a" opacity=".35"/><rect width="${size}" height="${size * 1.2}" rx="2" fill="${on(i) ? '#efb53d' : c === ' ' ? '#c9b88f' : '#f4eddd'}"/><path d="M1 1h${size - 2}" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/><text x="${size / 2}" y="${size * 0.86}" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="${size * 0.68}" fill="#2b211a">${esc(c)}</text></g>`).join(''); };
export const pic = (name, art) => `<svg viewBox="0 0 320 180" role="img" aria-label="${esc(name)}">${art}</svg>`;
// a brass plate with a word on it, and an arrow
export const plate = (x, y, t, { size = 18, fill = '#e2b04a', ink = '#2b211a', mono = true, w: wide = 0 } = {}) => { const w = Math.max(wide, String(t).length * size * (mono ? 0.605 : 0.54) + 22), g = size * 1.75; return `<g transform="translate(${x} ${y})"><rect x="${-w / 2 + 1.5}" y="${-g / 2 + 3}" width="${w}" height="${g}" rx="3" fill="#2b211a" opacity=".35"/><rect x="${-w / 2}" y="${-g / 2}" width="${w}" height="${g}" rx="3" fill="${fill}"/><path d="M${-w / 2 + 2} ${-g / 2 + 1}h${w - 4}" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/><text x="0" y="${size * 0.35}" text-anchor="middle" font-family="${mono ? MONO : 'Barlow, sans-serif'}" font-weight="700" font-size="${size}" fill="${ink}">${esc(t)}</text></g>`; };
export const arrow = (x1, y1, x2, y2, fill = '#2b211a') => { const a = Math.atan2(y2 - y1, x2 - x1), p = (d, r) => `${(x2 - r * Math.cos(a + d)).toFixed(1)} ${(y2 - r * Math.sin(a + d)).toFixed(1)}`; return `<path d="M${x1} ${y1}L${p(0, 7)}" stroke="${fill}" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M${x2} ${y2}L${p(0.46, 13)}L${p(-0.46, 13)}z" fill="${fill}"/>`; };
