// The course page of "How APIs and MCP work": every level is a station board beside one railway line. The landscape behind it is js/rail/land.js.
import { land, way } from './land.js';
import { train, trainLength } from './paint.js';
import { noise, layers } from './paint.js';

const n = noise(31), whole = (t) => t.replace(/ (\S+)$/, '\u00a0$1');
export async function chart({ c, h, crumbs, seen, next, opened, beadsOf, total, boss, tickets, days, goOn }) {
  const done = opened(c.stations), more = next || !c.stations.some((s) => s.soon), [to, text] = goOn(c), levels = [];
  const here = next || (boss.open ? boss : c.stations.findLast(seen));      // where the small train stands
  const stop = (s, i, k) => {
    const end = s === boss, now = s === here, been = end ? boss.won : seen(s), state = now ? 'now' : been ? 'done' : 'todo', won = end ? boss.won : beadsOf(s.id);
    const a = h('a', { class: 'rw-board', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, h('i', { 'aria-hidden': 'true' }, been ? '✓' : String(i + 1)), h('span', {}, h('b', {}, h('span', { class: 'rw-hide' }, `Level ${i + 1}: `), s.name), h('span', { class: 'rw-teach' }, whole(end ? boss.says : s.teaches)), now ? h('em', {}, done ? 'You’re here' : 'Start here') : null, won ? h('em', {}, tickets(won)) : null)), li = h('li', { class: `${state} ${k % 2 ? 'left' : 'right'}${end ? ' end' : ''}` }, a);
    levels.push({ li, a, now }); return li;
  };
  let from = 0;
  const parts = c.sections.map(([name, count], q) => { const first = from; from += count; const list = c.stations.slice(first, from); if (q === c.sections.length - 1) list.push(boss); return h('section', {}, h('h2', {}, h('small', {}, `Part ${q + 1}`), name), h('ol', { start: first + 1 }, list.map((s, j) => stop(s, first + j, j)))); });
  const head = h('header', { class: 'rw-head' }, h('h1', {}, c.name), h('p', { class: 'rw-ask' }, `“${c.ask}”`), h('p', { class: 'lede' }, c.intro), h('a', { class: 'btn go', href: done ? to : `#${c.id}/${c.stations[0].id}` }, done && more ? text : 'Start with level 1'),
    done || total ? h('p', { class: 'rw-log' }, `${done} of ${c.stations.length} levels opened, ${tickets(total)} collected.${days > 1 ? ` ${days} days in a row.` : ''}`) : null);
  const last = h('div', { class: 'rw-end', 'aria-hidden': 'true' }), hang = h('div', { class: 'rw-hang no-voice' }, parts, last), back = h('div', { class: 'rw-land', 'aria-hidden': 'true' }), cars = h('div', { class: 'rw-train' }), air = h('div', { class: 'rw-air', 'aria-hidden': 'true' }, cars);      // air: cuts off what is outside of the page
  let old = '', off = null;
  const draw = () => {
    if (!hang.isConnected) { off?.(); return watch.disconnect(); } const W = document.documentElement.clientWidth, H = document.body.scrollHeight, size = [W, hang.offsetHeight, Math.round(hang.getBoundingClientRect().top + scrollY)].join(); if (!hang.offsetWidth || size === old) return; old = size; off?.();
    off = lay({ W, H, head, hang, parts, levels, last, back, cars });
  };
  const watch = new ResizeObserver(draw); watch.observe(hang); watch.observe(document.documentElement); document.fonts?.ready.then(() => { if (hang.isConnected) draw(); });
  return [back, air, crumbs, head, hang];
}

// Everything is measured on the page first, so that the line really runs past every board
function lay({ W, H, head, hang, parts, levels, last, back, cars }) {
  const Y = (el) => el.getBoundingClientRect().top + scrollY, phone = W < 700, k = phone ? 0.62 : 1, half = Math.min(560, W / 2 - (phone ? 6 : 24)), bend = phone ? 30 : Math.min(130, W * 0.1), L = W / 2 - half + bend + (phone ? 6 : 0), R = W - L, under = phone ? 22 : 34, drop = phone ? 10 : 26;
  const runs = [], firsts = parts.map((p) => p.querySelector('li')), decks = [];
  for (const l of levels) { const y = Y(l.li) + under; if (firsts.indexOf(l.li) > 0) { const d = y - (phone ? 188 : 262); decks.push(d); runs.push({ y: d, right: false, flat: true }); } l.run = { y, right: !runs.length || !runs.at(-1).right, drop }; runs.push(l.run); }
  const endY = Y(last) + last.offsetHeight - (phone ? 46 : 78); runs.push({ y: endY, right: true, drop: 0 });
  const deck = runs[0].y - (phone ? 176 : 240), at = (r) => (x) => { const t = Math.max(0, Math.min(1, (r.right ? x - L : R - x) / (R - L))); return r.y + r.drop * (t * t * (3 - 2 * t)); }, line = way({ W, L, R, bend, runs, deck, k, last: R - bend });
  // a gorge under each bridge: the far rim, and the edge of the near side, just behind the next run
  const gorges = decks.map((d, i) => { const x0 = L + (phone ? 14 : 70), x1 = R - (phone ? 14 : 70), next = at(runs[runs.findIndex((r) => r.y === d) + 1]), round = (x) => Math.sqrt(Math.max(0, 1 - (Math.abs(x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 3.4)), rough = (x) => 16 * (layers(n, x / 40, i * 9) - 0.5);
    return { x0, x1, deck: d, steel: i === 1, rim: (x) => d - (phone ? 56 : 84) * round(x) + rough(x) * round(x), edge: (x) => { const low = next(x) - (phone ? 40 : 58); return d + 24 * k + (low - d - 24 * k) * Math.min(1, round(x) ** 2.2 * 1.15) + rough(x + 500) * round(x); } }; });
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, w: r.width, y: r.top + scrollY, b: r.bottom + scrollY + (phone ? 26 : 50) }; }, now = levels.find((l) => l.now), b = now && box(now.a), long = trainLength({ freight: 2, k: 1.75 }), hx = !now ? 0 : phone ? W / 2 : b.x + b.w / 2 < W / 2 ? Math.min(R - long / 2 + 40, b.x + b.w + long * 0.62) : Math.max(L + long / 2 - 40, b.x - long * 0.62), hy = now ? at(now.run)(hx) : 0;
  const low = Y(head) + head.offsetHeight, x0 = L + (phone ? 22 : 118);
  const stop = land(back, { W, H, line, deck, x0, first: at(runs[0]), gorges, boards: [...levels.map((l) => box(l.a)), ...parts.map((p) => box(p.querySelector('h2')))], parts: [0, ...decks], phone, k, peak: phone ? Math.max(130, deck - low + 26) : Math.min(410, deck - 60, W * 0.36), end: { x: W / 2, y: endY - (phone ? 24 : 46), w: Math.min(860, W - 28), high: 400 * Math.min(1, (W - 28) / 860) }, here: now && { x: hx, y: hy, right: now.run.right, turn: (now.run.right ? 1 : -1) * Math.atan2(at(now.run)(hx + 40) - at(now.run)(hx - 40), 80) * (now.run.right ? 1 : 1) } });
  // the night train comes over the first bridge
  const s = phone ? 0.62 : 1, dpr = Math.min(2, devicePixelRatio || 1), o = { cars: phone ? 3 : 5, k: s }, w = trainLength(o) + 12, tall = 48 * s, el = document.createElement('canvas'), g = (el.width = w * dpr, el.height = tall * dpr, el.getContext('2d')); el.style.cssText = `width:${w}px;height:${tall}px`; g.scale(dpr, dpr); train(g, 8 * s, tall - 2, o);
  cars.replaceChildren(...Array.from({ length: 14 }, (_, i) => Object.assign(document.createElement('i'), { style: `left:${20 * s}px;--i:${i}` })), el); cars.parentNode.style.height = `${deck + 20}px`; cars.style.cssText = `top:${deck - 4 * s - tall + 2}px;left:${phone ? W * 0.3 : Math.max(x0 + 60, W * 0.44)}px;--s:${s};--from:${W * 0.7}px`;
  return stop;
}
