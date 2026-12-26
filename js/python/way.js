// The course page of "Python basics": one long python winds down through the desert, and the levels are stones in its loops. Everything is measured on the page first.
import { python, skin, mine } from './snake.js';
import { stage, grass, picture } from './stage.js';
import { stone } from './stone.js';
import { editor, errorBox, run, wake, python as state } from './desk.js';
import { play } from '../lib/sound.js';
import { h } from '../lib/ui.js';

const whole = (t) => t.replace(/ (\S+)$/, '\u00a0$1'), title = (t) => t.split(/(\S+-\S+)/).map((x, i) => (i % 2 ? h('span', { class: 'py-nb' }, x) : x));      // f-strings stays on one line

export async function chart({ c, crumbs, seen, next, opened, boss, days, goOn }) {
  picture('morning'); const done = opened(c.stations), more = next || !c.stations.some((s) => s.soon), [to, text] = goOn(c), here = next || (boss.open ? boss : c.stations.findLast(seen)), stones = [];
  const stop = (s, i) => {
    const end = s === boss, now = s === here, been = end ? boss.won : seen(s), pic = h('canvas', { 'aria-hidden': 'true' });
    const a = h('a', { class: 'py-stone', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, pic, h('i', { 'aria-hidden': 'true' }, String(i + 1)), h('b', { class: /\w{13}/.test(s.name) ? 'long' : null }, h('span', { class: 'py-hide' }, `Level ${i + 1}: `), title(s.name)), h('span', { class: 'py-teach' }, whole(end ? boss.says : s.teaches)), now ? h('em', { class: 'here' }, done ? 'You’re here' : 'Start here') : been ? h('em', {}, end ? 'Won' : 'Opened') : null);
    stones.push([a, pic, i]); return h('li', { class: `${now ? 'now' : been ? 'done' : 'todo'} ${end ? 'end' : ''}` }, a);
  };
  let from = 0; const parts = c.sections.map(([name, count], q) => { const first = from; from += count; const list = c.stations.slice(first, from); if (q === c.sections.length - 1) list.push(boss); return h('section', {}, h('h2', {}, h('small', {}, `Part ${q + 1}`), name), h('ol', { start: first + 1 }, list.map((s, j) => stop(s, first + j)))); });
  // one line of real Python, right at the start
  const ed = editor({ code: 'paint("gold", "black")', label: 'One line of Python', one: true, go: () => go(), change: () => said.replaceChildren() }), said = h('div', { class: 'py-said', 'aria-live': 'polite' }), press = h('button', { type: 'button', class: 'btn py-run', onclick: () => go() }, 'Run');
  const go = async () => {
    if (press.disabled) return; press.disabled = true; said.replaceChildren(); if (!state.ready) said.append(h('p', {}, 'Python is waking up. The first time takes a few seconds …')); const r = await run(ed.code); said.replaceChildren(); press.disabled = false; if (!said.isConnected) return;
    const text = r.events.filter((e) => e.k === 'out').map((e) => e.t).join('').trim(), paint = r.events.findLast((e) => e.k === 'paint'), bands = r.events.filter((e) => e.k === 'band').map((e) => [e.c, e.w]), bad = r.halt === 'input' ? h('p', {}, 'input() works in the levels. Here there’s no place to answer.') : errorBox(r);
    if (text) said.append(h('p', {}, h('b', {}, 'Python says: '), text.slice(0, 200))); if (bad) { said.append(bad); play('bad'); } else play('tap'); if (paint || bands.length) { const s = bands.length ? skin(bands) : skin(paint.c, true); mine.set(s); await land?.paint(land.snakes[0], s, { ms: 1900, to: land.reach }); land?.done(); } else if (!text && !bad) said.append(h('p', {}, 'Done. It didn’t paint or print anything.'));
  };
  const head = h('header', { class: 'py-head' }, h('h1', {}, c.name), h('p', { class: 'lede' }, c.intro), h('div', { class: 'py-try' }, ed.el, press), said, h('a', { class: 'btn go', href: done ? to : `#${c.id}/${c.stations[0].id}` }, done && more ? text : 'Start with level 1'), done ? h('p', { class: 'py-log' }, `${done} of ${c.stations.length} levels opened.${days > 1 ? ` ${days} days in a row.` : ''}`) : null);
  const way = h('div', { class: 'py-way no-voice' }, parts, h('div', { class: 'py-end', 'aria-hidden': 'true' })), back = h('div', { class: 'py-land', 'aria-hidden': 'true' }); let old = '', land = null, been = false;
  const draw = () => {
    if (!way.isConnected) { if (been) { land?.stop(); watch.disconnect(); } return; } been = true; const W = document.documentElement.clientWidth, H = document.body.scrollHeight, size = [W, way.offsetHeight, Math.round(way.getBoundingClientRect().top + scrollY)].join(); if (!way.offsetWidth || size === old) return; old = size; land?.stop();
    for (const [a, pic, i] of stones) stone(pic, a.offsetWidth, a.offsetHeight, i + 1); land = lay({ W, H, parts, way, back });
  };
  const watch = new ResizeObserver(draw); watch.observe(way); watch.observe(document.documentElement); document.fonts?.ready.then(() => { if (way.isConnected) draw(); }); if (!navigator.connection?.saveData) setTimeout(() => { if (way.isConnected) wake(); }, 1600);
  return [back, crumbs, head, way];
}

function lay({ W, H, parts, way, back }) {
  const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, y: r.top + scrollY, b: r.bottom + scrollY }; }, phone = W < 700, k = phone ? 0.58 : Math.min(1, W / 1240), M = W / 2, top = box(way).y, rows = [];
  parts.forEach((p, q) => { let row = null; for (const li of p.querySelectorAll('li')) { const b = box(li.firstElementChild); if (!row || b.y > row.b - 20) { row = { ...b, part: q }; rows.push(row); } else { row.l = Math.min(row.l, b.l); row.r = Math.max(row.r, b.r); row.b = Math.max(row.b, b.b); } } });
  const hx = M + (phone ? -108 : 166 * k), at = (x, y) => [hx + (x - 806) * k, top + (y - 560) * k], pts = [[1172, 280], [1196, 368], [1160, 462], [1040, 528]].map(([x, y]) => at(x, y)), tail = 900;
  if (phone) {      // down one side of the stones, and across to the other side before the next part
    let side = -1; const X = (s) => (s < 0 ? 33 : W - 33); pts.push(at(880, 566), [X(-1) + 62, top + 14], [X(-1) + 4, top + 62]);
    parts.forEach((p, q) => { const b = box(p), list = rows.filter((r) => r.part === q); list.forEach((r, i) => { const wave = i % 2 ? 7 : -5; pts.push([X(side) - side * wave, (r.y + r.b) / 2 + 6]); }); if (q < parts.length - 1) { const y = box(parts[q + 1]).y + 8, s = side; pts.push([X(s) - s * 8, y - 74], [X(s) - s * 62, y - 14], [M, y], [X(-s) + s * 62, y + 14], [X(-s) + s * 6, y + 78]); side = -s; } else pts.push([X(side) - side * 2, b.b + 20], [X(side) - side * 40, b.b + 88], [M, b.b + 118], [X(-side) + side * 60, b.b + 96]); });
  } else {
    const L = Math.max(80 * k, M - 560), R = Math.min(W - 80 * k, M + 560), mid = (i) => (i === rows.length - 1 ? rows[i].b + 100 * k : rows[i + 1].part !== rows[i].part ? box(parts[rows[i + 1].part]).y : (rows[i].b + rows[i + 1].y) / 2); let ya = top;
    pts.push(at(860, 556), [M, top], [M - 220 * k, top + 6 * k]);
    rows.forEach((row, i) => { const yb = mid(i), g = yb - ya, left = i % 2 === 0, x = left ? L : R, d = left ? k : -k; pts.push([x + 168 * d, ya + 2 * k], [x + 58 * d, ya + 26 * k], [x + 9 * d, ya + g * 0.2], [x, ya + g * 0.42], [x + 7 * d, ya + g * 0.74], [x + 84 * d, yb - 24 * k], [x + 250 * d, yb + 8 * k]); if (i < rows.length - 1) pts.push([M - 130 * d, yb + 8 * k], [M + 170 * d, yb - 6 * k]); else pts.push([M, yb + 14 * k], [M + 250 * d, yb - 10 * k], [M + 380 * d, yb - 44 * k]); ya = yb; });
  }
  const s = python({ head: { x: hx, y: top - 322 * k }, size: k, points: pts, tail }), horizon = top - 164 * k, zoom = phone ? 0.66 : Math.max(1, W / 2560); s.skin.now = mine.get();
  const boxes = [...document.querySelectorAll('.py-stone, .py-way h2, .py-head')].map(box), free = (x, y) => !s.near(x, y, 74 * k + 6) && !boxes.some((b) => x > b.l - 30 && x < b.r + 34 && y > b.y - 6 && y < b.b + 46);
  const mid = phone ? M + 60 : M, st = stage(back, { W, H, mid, horizon, zoom, picture: 'morning', snakes: [s], tufts: grass({ W, H, mid, horizon, zoom: phone ? 0.7 : 1 }, free) });
  // how far the colours run: to the end of the window first, the rest is painted at once afterwards
  Object.defineProperty(st, 'reach', { get: () => { let far = 0; s.P.forEach(([, y], i) => { if (y < scrollY + innerHeight + 60) far = Math.max(far, s.S[i]); }); return Math.min(far, s.long) + 60; } }); st.done = () => { if (s.skin.front < s.long) { s.skin.front = s.long + 300; st.redraw?.(); } }; return st;
}
