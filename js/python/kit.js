// Parts that the levels of this course share: the desert with the desk, small pythons, the frame of a game, and small drawings.
import { h, P, btn, term, shuffle, calm } from '../lib/ui.js';
import { film } from '../lib/film.js';
import { play } from '../lib/sound.js';
import { python, skin, UNIT, NAPE, mine, body, shadow, PAINT } from './snake.js';
import { stage, grass, picture, nice } from './stage.js';
import { studio } from './gl.js';
import { clamp } from './noise.js';
import { desk, boxes, editor, errorBox, run, wake, wait, onReady, python as state, py, T, listing, colours, printed, skinOf } from './desk.js';
export { desk, editor, errorBox, run, wake, wait, py, T, listing, colours, printed, skinOf, mine, skin, shuffle };

export const cinema = (id, name, seconds) => film(`python-${id}`, name, seconds);      // the film of a level (films/python)
export const words = (...list) => h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), list.map((w) => term(`py ${w}`)));
export const sheet = (...kids) => h('div', { class: 'py-sheet' }, kids);
export const block = (title, lead, ...kids) => h('section', { class: 'block' }, h('h2', { text: title }), lead && T(lead), ...kids);
const wide = (list) => list.reduce((a, [, w]) => a + w, 0) * UNIT, BARE = skin([]);

/* ---------- a python in its piece of desert ---------- */
// plan(): what js/python/stage.js wants to know. It's asked again when the page changes its size, and the python keeps its colours
export function habitat(host, plan, first = { now: mine.get(), old: null, front: 1e6 }) {
  let land = null, old = '', p = null, under = BARE, been = false; const put = (s) => { first = { shine: 0, ...s }; if (p) { Object.assign(p.skin, first); land.redraw(); } };
  const draw = () => { if (!host.isConnected) { if (been) { land?.stop(); watch.disconnect(); } return; } been = true; const s = plan(); if (!s) return; const q = s.snakes[0], key = [s.W, s.H, q.head.x, q.head.y].map(Math.round).join(); if (key === old) return; old = key; land?.stop(); Object.assign(q.skin, p?.skin || first, { shine: 0 }); p = q; land = stage(host, s); };
  const watch = new ResizeObserver(draw), paint = async (next, o) => (land ? land.paint(p, next, o) : put({ now: next, front: 1e6 }));
  return {
    watch, draw, get python() { return p; },
    // what the desk calls: shed the skin, paint one more band, paint the whole python, show it as it is after a line, put the old colours back
    async shed(on) { if (!on) return; under = BARE; await paint(BARE, { ms: 700 }); },
    async band(list, ms = 150) { const to = wide(list); if (!p) return put({ now: skin(list), old: under, front: to }); p.skin.old = under; await paint(skin(list), { ms: Math.max(40, ms * 1.35), start: to - list.at(-1)[1] * UNIT, to, keep: true }); },
    async paint(list) { under = skin(list, true); await paint(under, { ms: 1000 }); },
    now(all, list) { under = all ? skin(all, true) : BARE; put(list.length ? { now: skin(list), old: under, front: wide(list) } : { now: under, old: under, front: 1e6 }); },
    rest() { paint(mine.get(), { ms: 900 }); },
  };
}
const say = (list, over) => { const n = list.map((x) => (Array.isArray(x) ? x[0] : x)); return over ? `A python with ${[...new Set(n)].join(' and ')} bands` : n.length ? `A python. Its bands from the head on: ${n.join(', ')}` : 'A python without bands'; };
// a small python on a piece of sand, from the head on the left to the edge on the right
export function strip(list, { over = false, size = 0.62, label, cls = '' } = {}) {
  const host = h('div', { class: `py-strip ${cls}`, role: 'img', 'aria-label': label || say(list, over) }), plan = () => { const W = host.clientWidth, H = host.clientHeight; if (!W) return null; const k = size, y = H / 2 + 5; return { W, H, mid: W / 2, horizon: -640, zoom: 1, snakes: [python({ head: { x: 14, y: y - 4 * k, turn: 0.03 }, size: k, points: [[14 + 400 * k, y + 1], [14 + 560 * k, y - 2], ...Array.from({ length: Math.ceil(W / 240) + 1 }, (_, i) => [14 + 560 * k + 240 * (i + 1), y + (i % 2 ? -3 : 3)])], from: 250 })] }; };
  const home = habitat(host, plan, { now: skin(list, over), old: BARE, front: 1e6 }); home.watch.observe(host); return Object.assign(host, { home, tell: (l) => host.setAttribute('aria-label', say(l)) });
}

// a whole python on a small picture of its own, without sand. long: how long it is, 1 is the shortest
export function critter(list, { long = 4, size = 0.36, label } = {}) {
  const k = size, end = 330 + long * 88, W = Math.ceil((end + 34) * k + 10), H = Math.ceil(150 * k + 10), d = nice(), y = H / 2 + 2, v = { x: 0, y: 0, w: W, h: H, dpr: d }, c = h('canvas', { class: 'py-critter', width: Math.round(W * d), height: Math.round(H * d), role: 'img', 'aria-label': label || say(list, true) }); c.style.cssText = `width:${W}px;height:${H}px`;
  if (!studio()) { c.style.background = `repeating-linear-gradient(90deg, ${list.map((n, i) => `${PAINT[n][0]} ${i * 22}px ${i * 22 + 22}px`).join(', ')})`; return c; }
  const n = Math.max(2, Math.round((end - 330) / 150)), p = python({ head: { x: 5, y: y - 4 * k, turn: 0.02 }, size: k, points: Array.from({ length: n }, (_, i) => [5 + (330 + ((end - 330) * (i + 1)) / n) * k, y + (i % 2 ? -9 : 7) * k]), tail: Math.min(520, 210 + long * 60), from: 190, step: 3 }); p.skin.now = skin(list, true); p.skin.front = 1e6;
  const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; body(t.getContext('2d'), p, v); const g = c.getContext('2d'); shadow(g, p, v, { strength: 0.62, sun: [10, 13] }); g.drawImage(t, 0, 0); return c;
}
// a python whose bands have places: a button lies on every band. wide: how wide a band is, free: room for more bands at the end
export function shelf(list, { wide: w = 1.6, free = 1, pick, label } = {}) {
  let now = list.map((c) => c), spots = []; const land = h('div', { class: 'py-land2', 'aria-hidden': 'true' }), host = h('div', { class: 'py-shelf', role: 'group', 'aria-label': label || 'The bands of the python' }, land), of = (l) => skin(l.map((c) => [c, w]));
  const plan = () => { const W = land.clientWidth, H = land.clientHeight; if (!W) return null; const n = now.length + free, k = Math.min(0.86, (W - 16) / (NAPE + n * w * UNIT)), y = H / 2 + 6, p = python({ head: { x: 10, y: y - 4 * k, turn: 0.02 }, size: k, points: [[10 + 430 * k, y + 2], ...Array.from({ length: Math.ceil(W / 220) + 2 }, (_, i) => [10 + 430 * k + 220 * (i + 1), y + (i % 2 ? -3 : 3)])], from: 250 }); spots = Array.from({ length: n + 1 }, (_, i) => p.at(NAPE + i * w * UNIT)[0]); place(); return { W, H, mid: W / 2, horizon: -640, zoom: 1, snakes: [p], flat: [spots[0], (spots[n] - spots[0]) / (n * w)] }; };
  const home = habitat(land, plan, { now: of(now), old: BARE, front: 1e6 }); home.watch.observe(land); let marks = [];
  const place = () => marks.forEach((m) => { const i = +m.dataset.i; m.style.left = `${spots[i]}px`; m.style.width = `${spots[i + 1] - spots[i]}px`; });
  return Object.assign(host, {
    get list() { return now; }, home,
    // which: how many places can be tapped. text(i): what stands below a place
    places(which, text, tap = pick) { marks.forEach((m) => m.remove()); marks = Array.from({ length: which }, (_, i) => h(tap ? 'button' : 'div', { ...(tap ? { type: 'button', onclick: () => tap(i), 'aria-label': `Band ${i + 1}${now[i] ? `, ${now[i]}` : ', still empty'}` } : {}), class: 'py-place', 'data-i': i }, h('span', { text: text?.(i) ?? '' }))); host.append(...marks); place(); return marks; },
    mark(i, cls) { marks.forEach((m, j) => { if (j === i) m.classList.add(cls); }); }, shut() { marks.forEach((m) => { m.disabled = true; }); },
    // the new colours come from the head to the tail
    async wear(next) { now = [...next]; await home.shed(true); const l = []; for (const c of now) { l.push([c, w]); await home.band(l, 70); } },
    async change(next) { now = [...next]; const l = now.map((c) => [c, w]); await home.band(l, 300); home.now(null, l); },
  });
}
// a python that bites its own tail. its colours can run around in it
export function ring({ list = ['green', 'black', 'cream', 'black'], label = 'A python that bites its own tail' } = {}) {
  const host = h('div', { class: 'py-ring', role: 'img', 'aria-label': label }), plan = () => { const W = host.clientWidth, H = host.clientHeight; if (!W) return null; const k = Math.min(W, H) / 640, R = 218 * k, cx = W / 2, cy = H / 2 + 6 * k, x = cx - 214 * k, y = cy - R + 8 * k, pts = []; for (let a = 34; a <= 272; a += 14) pts.push([cx + R * Math.sin((a * Math.PI) / 180), cy - R * Math.cos((a * Math.PI) / 180)]); pts.push([x - 13 * k, y + 128 * k], [x - 21 * k, y + 84 * k], [x - 6 * k, y + 52 * k], [x + 26 * k, y + 42 * k]); return { W, H, mid: W / 2, horizon: -900, zoom: 1, snakes: [python({ head: { x, y: y + 34 * k, turn: -0.17, shut: true }, size: k, points: pts, tail: 700, from: 60 })] }; };
  const all = (f) => { const [a, ...b] = list; return skin(f ? [[a, 1 - f], ...b.map((c) => [c, 1]), [a, f]] : list, true); }, home = habitat(host, plan, { now: all(0), old: BARE, front: 1e6 }); home.watch.observe(host); let f = 0, order = list;
  return Object.assign(host, { home, step() { f += 0.25; if (f >= 1) { f = 0; order = [...order.slice(1), order[0]]; } const [a, ...b] = order, l = f ? [[a, 1 - f], ...b.map((c) => [c, 1]), [a, f]] : order.map((c) => [c, 1]); home.now(l, []); } });
}

/* ---------- the top of a level: words on the left, the desk on the right, and the python in front ---------- */
// without a desk, there can be something else on the right: side
export function opening({ title, lede, desk: opt, side = null, light = 'morning' }) {
  picture(light); const back = h('div', { class: 'py-land', 'aria-hidden': 'true' }), room = h('div', { class: 'py-room', 'aria-hidden': 'true' }), at = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, b: r.bottom + scrollY }; };
  const plan = () => {
    const W = document.documentElement.clientWidth, R = at(room), H = Math.round(at(el).b + 46), phone = W < 900, k = W < 600 ? 0.6 : phone ? 0.78 : clamp(W / 1850, 0.62, 0.8), M = W / 2; if (!room.offsetHeight) return null; back.style.height = `${H}px`;
    const y = R.y + (phone ? 150 * (k / 0.6) ** 0.6 : 104), x = phone ? 12 : R.x - 6, up = phone ? 40 : 56, pts = [[x + 440 * k, y - 16 * k], [x + 620 * k, y + 4 * k]]; for (let i = 0, X = x + 860 * k; X < W + 420; i++, X += 260 * k) pts.push([X, y + (i % 2 ? 7 : -9) * k]);
    const s = python({ head: { x, y: y - up * k, turn: 0.02 }, size: k, points: pts, from: 420 }), horizon = phone ? R.y + 62 : Math.min(R.y - 172, 470), zoom = phone ? 0.62 : Math.max(1, W / 2560), boxes = [...el.querySelectorAll('.py-intro, .py-desk, .py-tips')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.right, r.top + scrollY, r.bottom + scrollY]; });
    const mid = M + (phone ? 40 : -24), free = (a, b) => !s.near(a, b, 74 * k + 8) && !boxes.some(([l, r, t, u]) => a > l - 14 && a < r + 14 && b > t && b < u + 20); return { W, H, mid, horizon, zoom, picture: light, light, snakes: [s], tufts: grass({ W, H, mid, horizon, zoom: phone ? 0.7 : 1, many: 0.8 }, free) };
  };
  const home = habitat(back, plan), d = !opt ? side : desk({ ...opt, skin: home, after: (r, code) => { const { paint, bands } = skinOf(r); if (new Set(bands.map(([c]) => c)).size > 1) mine.set(skin(bands, true)); else if (paint) mine.set(skin(paint, true)); opt.after?.(r, code); } });
  const el = h('section', { class: `py-open l-${light}` }, back, h('div', { class: 'py-intro' }, h('h1', { text: title }), T(lede, 'lede')), room, d); home.watch.observe(el); home.watch.observe(document.documentElement); return el;
}

/* ---------- pieces of a page ---------- */
// one line of Python, taken apart. parts: [text, number of its explanation]
// long lines get a smaller type, and on phones each part a line of its own
export const anatomy = (parts, says) => h('div', { class: 'py-anat' }, h('p', { class: `py-big no-voice ${parts.map(([t]) => t).join('').length > 27 ? 'long' : ''}`, style: `--n:${parts.map(([t]) => t).join('').length}` }, parts.map(([t, n, cls]) => h('span', { class: n ? 'on' : t.trim() ? null : 'sp' }, h('code', { class: cls || null }, colours(t)), n ? h('i', { 'aria-hidden': 'true', text: String(n) }) : null))), h('ol', {}, says.map((s) => h('li', {}, T(s)))));
export const pairs = (...list) => h('div', { class: 'py-pairs' }, list);
export const pair = (code, more, name) => h('figure', { class: 'py-pair' }, name && h('figcaption', { text: name }), listing(code), more);
// a program with numbers at its lines, and what they mean. list: [[line, text], …]
export const notes = (code, list) => { const fig = listing(code), rows = fig.querySelectorAll('.py-l'); list.forEach(([l], i) => rows[l - 1].insertBefore(h('i', { class: 'py-mark', 'aria-hidden': 'true', text: String(i + 1) }), rows[l - 1].lastChild)); return h('div', { class: 'py-notes' }, fig, h('ol', {}, list.map(([, t]) => h('li', {}, T(t))))); };
// the last line of every page: what's real here, and what's made up
export const real = (t) => T(`Everything on this page runs in real Python. ${t}`, 'source');
export const prints = (t, name = 'It prints') => h('div', { class: `py-prints ${name === 'It prints' ? '' : 'stops'}` }, h('small', { text: name }), h('span', { text: t }));
// lines with a mistake, to be repaired. ok(r, code): is it right now?
// want: what it should print. inputs: the answers, if the line asks for something
export function repairs(list) {
  return h('ol', { class: 'py-fixes' }, list.map(({ code, ok, good, want, inputs }) => {
    const out = h('div', { class: 'py-out', 'aria-live': 'polite' }), one = !code.includes('\n'), ed = editor({ code, label: one ? 'A line with a mistake' : 'A program with a mistake', one, go: () => go() }), press = btn('Run', () => go(), 'py-run'), li = h('li', {}, want && h('p', { class: 'py-want' }, 'It should print ', h('b', { text: want })), h('div', { class: `py-try ${one ? '' : 'long'}` }, ed.el, one ? null : ed.keys, press), out); let busy = false;
    const go = async () => { if (busy) return; busy = true; press.disabled = true; out.replaceChildren(); if (!state.ready) out.append(h('p', { text: 'Python is waking up …' })); const r = await run(ed.code, { inputs }), bad = errorBox(r), text = printed(r).trim(), fine = !bad && (ok ? ok(r, ed.code) : text === want); ed.clean(); if (!one && bad) ed.oops(r.error?.line); out.replaceChildren(...[text && h('div', { class: 'py-line', text }), bad || (fine ? T(good, 'py-good') : T('There’s no mistake now, but it does something else than it was meant to.'))].filter(Boolean)); li.classList.toggle('fixed', fine); play(fine ? 'good' : 'bad'); press.disabled = false; busy = false; }; return li;
  }));
}
// lines that are put in order: tap one to use it, tap it in the program to take it out again
export function sorter({ lines, many = lines.length, change = () => {} }) {
  const order = shuffle(lines.map((_, i) => i)), pool = h('div', { class: 'py-pool no-voice', role: 'group', 'aria-label': 'Lines you can use' }), prog = h('ol', { class: 'py-prog no-voice', 'aria-label': 'Your program' }); let used = [], shut = false;
  const draw = (next) => { pool.replaceChildren(...order.map((i) => h('button', { type: 'button', class: 'py-tile', disabled: shut || used.includes(i) || used.length >= many, onclick: () => { used.push(i); draw(true); change(); } }, colours(lines[i])))); prog.replaceChildren(...Array.from({ length: many }, (_, n) => (used[n] == null ? h('li', { class: 'empty' }) : h('li', {}, h('button', { type: 'button', class: 'py-tile', disabled: shut, 'aria-label': `Line ${n + 1}: ${lines[used[n]]}. Take it out`, onclick: () => { used.splice(n, 1); draw(true); change(); } }, colours(lines[used[n]])))))); if (next) (pool.querySelector('button:not(:disabled)') || prog.querySelector('button'))?.focus({ preventScroll: true }); };
  draw(); return { pool, prog, get code() { return used.map((i) => lines[i]).join('\n'); }, get full() { return used.length === many; }, shut: (on) => { shut = on; draw(); }, mark: (n) => { [...prog.children].forEach((li, i) => li.classList.toggle('bad', i + 1 === n)); } };
}

/* ---------- the frame of a game with several parts ---------- */
export function frame({ body, right, wrong, finish }, parts, what = 'Part') {
  const hud = h('p', { class: 'hud' }), count = h('p', { class: 'py-tally no-voice', role: 'status' }), task = Object.assign(P('', 'say'), { tabIndex: -1 }), stage = h('div', { class: 'py-stage' }), hint = h('div', { class: 'py-hint', role: 'status' }), row = h('div', { class: 'row' }); let points = 0, tries = 0, rescue = null;
  // the task stays at the top. What you did, and what it means, stands below the game, next to the button
  const see = () => requestAnimationFrame(() => (row.childElementCount ? row : hint).scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' })), say = (t, cls = '') => { hint.className = `py-hint ${cls}`; hint.replaceChildren(...(t ? [T(t)] : [])); if (t) see(); };
  body.append(h('div', { class: 'py-gametop' }, hud, count), task, stage, hint, row);
  return {
    stage, get points() { return points; },
    part(n, t) { hud.textContent = `${what} ${n} of ${parts}`; task.replaceChildren(...T(t).childNodes); say(''); tries = 0; rescue = null; count.replaceChildren(); stage.replaceChildren(); row.replaceChildren(); task.focus({ preventScroll: true }); },      // the next Tab goes to the first button of the new part
    // the first program of a visit may have to wait until Python has started
    async wake() { if (state.ready) return; say('Python is waking up. The first time takes a few seconds …'); await wake(); say(''); },
    add: (n) => { points += n; }, say, tell: (t) => { count.textContent = t; }, show: (...k) => stage.replaceChildren(...k.filter(Boolean)), row: (...k) => row.replaceChildren(...k.filter(Boolean)), next: (t, fn) => { const b = btn(t, fn, 'go'); row.replaceChildren(b); b.focus({ preventScroll: true }); see(); }, good: right, bad: wrong,
    win(t) { right(); points += tries ? 0.5 : 1; say(t, 'yes'); }, lose(t) { tries++; wrong(); if (tries >= 3 && rescue) row.replaceChildren(btn('Show me one way', () => { const go = rescue; rescue = null; row.replaceChildren(); go(); })); say(t, 'no'); },
    // for tasks where you write code: after three misses, a button puts one good way into the editor
    help(ed, model) { if (model) rescue = () => { ed.code = model; ed.el.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); say('This is one good way to write it. Read it first, and then run it.'); }; },      // full points on the first try, half after that
    end(max, best, other, lesson) { const n = points >= max - 0.5 ? 3 : points >= max / 2 ? 2 : 1; finish(n, n === 3 ? best : other, lesson); },      // only the sound at the end depends on it
  };
}
// one part of a game: put lines in order (lines) or write them yourself (type), and run them in real Python
// goal: the bands it should paint, or text: what it should print, or check(r, code): says what's wrong. given: variables that are already there. tail: lines that run after yours. stuck: what to say if it never ends, laps: after how many lines Python stops it. ran(r): called after every run
export function trial(f, p, done, last = false) {
  let over = false; const mine = p.goal && strip([], { label: 'Your python' }), out = h('div', { class: 'py-out', 'aria-live': 'polite' }), press = btn('Run', () => go(), 'py-run');
  const s = p.lines ? sorter({ lines: p.lines, many: p.many, change: () => { s.mark(0); press.disabled = !s.full; } }) : null, ed = s ? null : editor({ code: p.type || '', label: 'Your program', keep: p.keep || 5, signs: p.signs, go: () => go() }); press.disabled = !!s;
  // first: the program came in broken, so it runs once by itself and shows its error
  const go = async (first = false) => {
    if (over || press.disabled) return; press.disabled = true; s?.shut(true); await f.wake(); const code = s ? s.code : ed.code, r = await run(code + (p.tail || ''), { given: p.given, inputs: p.inputs, files: p.files, tests: p.tests, most: p.laps }); if (!out.isConnected) return; const bad = errorBox(r), said = printed(r), rows = said.trimEnd().split('\n'); ed?.clean(); p.ran?.(r, code);
    out.replaceChildren(...[said && h('div', { class: 'py-line', text: rows.length > 14 ? [...rows.slice(0, 12), '…'].join('\n') : said.trimEnd() }), bad].filter(Boolean)); if (bad) { s?.mark(r.error?.line); ed?.oops(r.error?.line); } if (mine) await wear(mine, r);
    const miss = r.halt && r.halt !== 'down' && p.stuck ? p.stuck : bad ? `Python stopped${r.error?.line && r.error.line <= code.split('\n').length ? ` in line ${r.error.line}` : ''}. Read what it says, and try again.` : (p.goal ? compare(r, p.goal) : p.text != null && said.trim() !== p.text.trim() ? p.hint?.(said.trim(), code) || p.miss || 'That’s not quite what it should print.' : '') || (await p.check?.(r, code)) || '';
    if (miss) { if (!first) f.lose(miss); s?.shut(false); press.disabled = false; return; } over = true; p.won?.(); f.win(p.good); f.next(last ? 'See how you did' : 'Next one', done);
  };
  if (p.broken) go(true); if (ed) f.help(ed, p.model);
  f.show(h('div', { class: `py-order ${p.goal ? '' : 'plain'} ${s ? '' : 'typed'}` }, p.goal && h('figure', {}, h('figcaption', { text: 'The picture' }), strip(p.goal)), p.top, p.given && h('div', { class: 'py-there' }, h('b', { text: 'Already there' }), listing(already(p.given))), s && h('div', {}, h('b', { text: 'Lines' }), s.pool), h('div', {}, h('b', { text: 'Your program' }), s ? s.prog : h('div', { class: 'py-sheetlet' }, ed.el), ed?.keys, h('div', { class: 'py-row' }, press)), h('figure', { class: 'mine' }, h('figcaption', { text: p.goal ? 'Your python' : 'Output' }), mine, out)));
}
// variables that are already there, as lines of Python. Long lists and dictionaries go over several lines
const already = (given) => Object.entries(given).map(([k, v]) => { const one = `${k} = ${literal(v)}`; if (one.length < 35 || !v || typeof v !== 'object') return one; const list = Array.isArray(v), parts = list ? v.map(literal) : Object.entries(v).map(([a, b]) => `"${a}": ${literal(b)}`), rows = ['']; for (const [i, p] of parts.entries()) { const x = p + (i < parts.length - 1 ? ',' : ''), row = rows.at(-1); if (row && k.length + 4 + row.length + x.length > 33) rows.push(x); else rows[rows.length - 1] = row ? `${row} ${x}` : x; } return `${k} = ${list ? '[' : '{'}${rows.join(`\n${' '.repeat(k.length + 4)}`)}${list ? ']' : '}'}`; }).join('\n');
const literal = (v) => (typeof v === 'string' ? `"${v}"` : Array.isArray(v) ? `[${v.map(literal).join(', ')}]` : typeof v === 'boolean' ? (v ? 'True' : 'False') : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `"${k}": ${literal(x)}`).join(', ')}}` : String(v));
// a small python puts on what a program painted, band by band
export async function wear(small, r) { const { paint, bands } = skinOf(r), list = [], ms = Math.max(30, Math.min(170, 2200 / Math.max(1, bands.length))); await small.home.shed(true); if (paint) await small.home.paint(paint); for (const b of bands) { list.push(b); await small.home.band(list, ms); } small.tell(list.length ? list : paint || []); }
// one part of a game: the same lines for several guests, each with other values. want(guest): what it should print. must(code, uses): says what else is wrong
export function crowd(f, p, done, last = false) {
  let over = false; const press = btn('Run it for everybody', () => go(), 'py-run'), ed = editor({ code: p.type, label: 'Your program', keep: p.keep || 3, signs: p.signs, go: () => go() }), out = h('div', { class: 'py-out', 'aria-live': 'polite' }), names = Object.keys(p.guests[0]);
  const rows = p.guests.map((g) => { const got = h('td', { 'data-n': 'Yours prints', text: '' }); return { g, got, tr: h('tr', {}, names.map((n) => h('td', { 'data-k': n }, py(literal(g[n])))), h('td', { 'data-n': 'It should print', text: p.want(g) }), got) }; });
  const go = async () => {
    if (over || press.disabled) return; press.disabled = true; ed.clean(); out.replaceChildren(); await f.wake(); let fine = 0, bad = null, uses = [];
    for (const { g, got, tr } of rows) { const r = await run(ed.code, { given: g }); uses = r.uses; const said = printed(r).trim(), ok = !r.error && !r.halt && said === p.want(g); if (r.error || r.halt) bad ||= r; got.textContent = r.error || r.halt ? 'It stopped' : said || 'Nothing'; tr.className = ok ? 'good' : 'bad'; fine += ok; await wait(140); }
    if (!out.isConnected) return; if (bad) { out.append(errorBox(bad)); ed.oops(bad.error?.line); } if (fine < rows.length) { f.lose(bad ? 'Python stopped. Read what it says, and try again.' : fine ? 'It’s right for some of them, but not for all. What’s different from one row to the next?' : 'Compare your output with the one it should be, sign by sign.'); press.disabled = false; return; } const more = p.must?.(ed.code, uses); if (more) { f.lose(more); press.disabled = false; return; } over = true; f.win(p.good); f.next(last ? 'See how you did' : 'Next one', done);
  };
  f.help(ed, p.model);
  f.show(h('div', { class: 'py-crowd' }, h('div', { class: 'py-table' }, h('table', {}, h('thead', {}, h('tr', {}, names.map((n) => h('th', { scope: 'col' }, py(n))), h('th', { scope: 'col', text: 'It should print' }), h('th', { scope: 'col', text: 'Yours prints' }))), h('tbody', {}, rows.map((r) => r.tr)))), h('b', { text: 'Your program' }), h('div', { class: 'py-sheetlet' }, ed.el), ed.keys, h('div', { class: 'py-row' }, press), out));
}

// one part of a game: write code until every test passes. tests: [[expression, what it should give], …]. tail: lines that run after yours, before the tests. hidden: more of them, but nobody sees them. most: after how many lines Python stops it
// stuck: what to say if Python stopped it. help(got, r, code): a hint that fits what came out. check(r, code): one more thing to look at. done(code): the visitor's program goes on to the next part
export function bench(f, p, done, last = false) {
  let over = false; const press = btn('Run the tests', () => go(), 'py-run'), ed = editor({ code: p.type, label: 'Your program', keep: p.keep || 5, signs: p.signs, go: () => go() }), out = h('div', { class: 'py-out', 'aria-live': 'polite' });
  const rows = p.tests.map(([call, want]) => { const got = h('td', { 'data-n': 'Yours gives' }); return { want, got, tr: h('tr', {}, h('td', { 'data-n': 'The test' }, py(call)), h('td', { 'data-n': 'It should give' }, py(want)), got) }; });
  const go = async (first = false) => {
    if (over || press.disabled) return; press.disabled = true; ed.clean(); out.replaceChildren(); await f.wake(); const code = ed.code, r = await run([code, p.tail, p.hidden].filter(Boolean).join('\n'), { tests: p.tests.map(([c]) => c), given: p.given, files: p.files, most: p.most }); if (!out.isConnected) return;
    const stopped = r.error || r.halt, wrong = !stopped && r.tests.find((t, i) => t.error && t.error.type !== rows[i].want), got = rows.map((_, i) => (stopped ? null : r.tests[i]?.error ? r.tests[i].error.type : r.tests[i]?.v)); let fine = 0;
    for (const [i, x] of rows.entries()) { const ok = got[i] === x.want; fine += ok; x.tr.className = ok ? 'good' : 'bad'; x.got.replaceChildren(got[i] == null ? 'nothing yet' : stopped || r.tests[i].error ? got[i] : py(got[i])); await wait(90); }
    const bad = stopped ? r : wrong ? { error: wrong.error } : null, line = bad?.error?.line; if (r.halt === 'lines' && p.stuck) out.append(h('p', { class: 'py-line', text: p.stuck })); else if (bad) { out.append(errorBox(line > code.split('\n').length ? { ...bad, error: { ...bad.error, line: null } } : bad)); if (line) ed.oops(line <= code.split('\n').length ? line : 0); }
    if (p.objects) { const mine = r.vars.filter(([, kind]) => kind === 'object'); if (mine.length) out.append(h('b', { class: 'py-then', text: 'The objects after your program' }), h('div', { class: 'py-names' }, boxes(mine))); }
    const miss = fine < rows.length ? p.help?.(got, r, code) || (bad ? 'Python stopped. Read what it says, and try again.' : got.some((g, i) => g === 'None' && rows[i].want !== 'None') ? 'Your function gives back `None`. Does it have a `return`?' : `${fine} of ${rows.length} tests pass. Look at the first one with a cross.`) : await p.check?.(r, code);
    if (miss) { if (first !== true) f.lose(miss); press.disabled = false; return; } over = true; ed.lock(true); p.won?.(); f.win(p.good); f.next(last ? 'See how you did' : 'Next one', () => done(code));
  };
  if (p.broken) go(true); f.help(ed, p.model);
  f.show(h('div', { class: 'py-crowd py-bench' }, h('b', { text: 'Your program' }), p.given && listing(already(p.given)), h('div', { class: 'py-sheetlet' }, ed.el), ed.keys, p.tail && h('div', { class: 'py-tail' }, h('b', { text: 'These lines run after yours' }), listing(p.tail)), h('div', { class: 'py-row' }, press), out, h('div', { class: 'py-table' }, h('table', {}, h('thead', {}, h('tr', {}, ['The test', 'It should give', 'Yours gives'].map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, rows.map((r) => r.tr))))));
}

/* ---------- the variables after each line ---------- */
// rows: [line, { name: value }, what it prints]. What's new in a line is lit up
export function tracks(rows) {
  let old = {}; return h('ol', { class: 'py-trace no-voice' }, rows.map(([code, now, says]) => { const li = h('li', {}, h('code', {}, colours(code)), h('div', {}, Object.entries(now).map(([n, v]) => h('span', { class: `py-tag ${old[n] === v ? '' : 'new'}` }, h('b', { text: n }), h('i', {}, colours(v)))), says && h('em', { text: `prints ${says}` }))); old = now; return li; }));
}
export async function traced(code, { most = 16, files, inputs, given } = {}) {
  const r = await run(code, { trace: true, files, inputs, given }), steps = r.steps.filter((s) => s.w === 'line'), text = code.split('\n'), real = (v) => Object.fromEntries((v || []).filter(([, k]) => k !== 'function' && k !== 'module').map(([n, , t]) => [n, t]));
  const rows = steps.slice(0, most).map((s, i) => { const next = steps[i + 1]; return [text[s.l - 1], real(next ? [...next.v, ...(next.i || [])] : r.vars), r.events.slice(s.e, next ? next.e : undefined).filter((e) => e.k === 'out').map((e) => e.t.trim()).join(', ')]; }); const list = tracks(rows); if (steps.length > most) list.append(h('li', { class: 'more', text: '… and so on' })); return list;
}
// one line to try out, with ideas to tap. value: the line is worked out, and you see the result and what kind it is. says: { line: an explanation }
const KIND = { str: 'a string', int: 'a whole number', float: 'a number with a decimal point', dict: 'a dictionary', NoneType: 'there’s no value' };
// setup: a program that has run before the line
export function lab({ code, ideas, value = false, says = {}, signs, given, setup = '' }) {
  const out = h('div', { class: 'py-out', 'aria-live': 'polite' }), ed = editor({ code, label: 'One line to try out', one: true, signs, go: () => go(), change: () => mark() }), press = btn('Run', () => go(), 'py-run'), all = ideas.map((t) => h('button', { type: 'button', class: 'py-idea', onclick: () => { ed.code = t; go(); } }, colours(t))), mark = () => all?.forEach((b, i) => b.setAttribute('aria-pressed', String(ideas[i] === ed.code.trim()))); let turn = 0;
  const go = async (quiet) => {
    const me = ++turn, line = ed.code.trim(); if (!state.ready) out.replaceChildren(h('p', { text: 'Python is waking up …' })); const r = await run(value ? setup : line, value ? { given, tests: [line, `type(${line}).__name__`] } : { given }); if (me !== turn) return; const t = r.tests[0], bad = value && t?.error ? errorBox({ error: { ...t.error, line: null } }) : errorBox(r), more = says[line];
    out.replaceChildren(...[bad, !bad && value && h('div', { class: 'py-line' }, h('b', {}, colours(t.v)), h('small', {}, 'Type: ', h('b', { text: r.tests[1].v.replace(/["']/g, '') }), KIND[r.tests[1].v.replace(/["']/g, '')] ? `, ${KIND[r.tests[1].v.replace(/["']/g, '')]}` : '')), !bad && !value && h('div', { class: 'py-line', text: printed(r).trimEnd() || 'Python takes it.' }), more && T(more)].filter(Boolean)); if (quiet !== true) play(bad ? 'bad' : 'tap');
  };
  mark(); onReady(() => { if (!turn) go(true); });      // the first line is already worked out when you get here
  return h('div', { class: 'py-lab' }, setup && listing(setup), given && listing(already(given)), h('div', { class: 'py-ideas no-voice', role: 'group', 'aria-label': 'Ideas to try' }, all), h('div', { class: 'py-try' }, ed.el, press), out);
}
// what is different between the python that was painted and the one in the picture
export function compare(r, goal) {
  if (r.error) return 'Python stopped.'; const got = skinOf(r).bands.flatMap(([c, w]) => Array(w).fill(c)), n = Math.max(got.length, goal.length);
  for (let i = 0; i < n; i++) if (got[i] !== goal[i]) return !goal[i] ? `The picture ends after ${goal.length} bands, and yours goes on.` : !got[i] ? `Band ${i + 1} is missing. In the picture it’s ${goal[i]}.` : `Look at band ${i + 1}, counted from the head: it should be ${goal[i]}, and yours is ${got[i]}.`; return '';
}

/* ---------- small drawings ---------- */
const INK = { 'k-text': '#ffd166', 'k-word': '#ff9f7f', 'k-num': '#d3bcff', 'k-call': '#8fe6d4', 'k-note': '#c2a5ba', 'k-gap': '#fff' }, esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const spans = (t) => colours(t).map((x) => (typeof x === 'string' ? esc(x) : `<tspan fill="${INK[x.className] || '#fff'}">${esc(x.textContent)}</tspan>`)).join('');
export const at = (x, y, art, k = 1) => `<g transform="translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}">${art}</g>`;
export const text = (x, y, t, cls = '', anchor = 'middle') => `<text class="py-t ${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${esc(String(t))}</text>`;
// a card with a program on it. The middle of its upper edge is at x, y
// it gets as wide as its longest line needs, and never wider than the picture
export const card = (x, y, lines, min = 0, big = 14.5) => { const most = Math.max(...lines.map((l) => l.length)), size = Math.min(big, 278 / (most * 0.605)), w = Math.max(min, most * size * 0.605 + 30); return at(x, y, `<rect x="${-w / 2}" width="${w}" height="${20 + lines.length * size * 1.55}" rx="7" fill="#2a1126"/>${lines.map((l, i) => `<text class="py-c" xml:space="preserve" x="${-w / 2 + 14}" y="${11 + size + i * size * 1.55}" font-size="${size}">${spans(l)}</text>`).join('')}`); };
export const paper = (x, y, lines, w = 150) => at(x, y, `<path fill="#7c2f41" opacity=".25" d="M${-w / 2 + 5} 5h${w}v${22 + lines.length * 22}h${-w}z"/><path fill="#fffaf1" d="M${-w / 2} 0h${w}v${22 + lines.length * 22}h${-w}z"/>${lines.map((l, i) => text(-w / 2 + 14, 27 + i * 22, l, 'mono', 'start')).join('')}`);
export const arrow = (x, y, l = 34) => `<path fill="none" stroke="#2a1126" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M${x} ${y}h${l}m-10 -8l10 8l-10 8"/>`;
let count = 0;
// every drawing stands on a piece of desert
export const pic = (label, art, sky = false) => { const id = `py${++count}`; return `<svg viewBox="0 0 320 180" role="img" aria-label="${esc(label)}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky ? '#7cc7c9' : '#f7c98d'}"/><stop offset="1" stop-color="${sky ? '#f8d9a6' : '#eea463'}"/></linearGradient></defs><rect width="320" height="180" fill="url(#${id})"/><path fill="#e9834f" opacity="${sky ? 1 : 0.42}" d="M0 132C52 116 96 118 150 134S262 156 320 128V180H0z"/><path fill="#cf5c36" opacity="${sky ? 1 : 0.4}" d="M0 158C70 142 128 150 186 162S286 170 320 156V180H0z"/>${art}</svg>`; };
