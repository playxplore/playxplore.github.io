// The course page of "How AI agents work": every level is a flag beside one route over the ice. The landscape behind it is js/agents/land.js.
import { land } from './land.js';

const whole = (t) => t.replace(/ (\S+)$/, '\u00a0$1');
// what stands across the route from each level: [thing, to the side, down, size]
const PROPS = {
  agent: [['tent', -40, -34, 1], ['tent', 62, 0, 1.15], ['sledge', -130, 18, 1]], loop: [['mast', 0, 10, 1.15], ['birds', 40, 96, 5]], goal: [['signpost', 10, 12, 1.2], ['drums', -110, 26, 1]], stop: [['wall', 0, 0, 1.1], ['tent', 10, 34, 1]],
  context: [['sledge', -20, 6, 1.35], ['drums', 110, 22, 1]], logbook: [['tent', 20, 0, 1.25], ['mast', -100, 14, 1]], plan: [['birds', -20, 10, 7]], proof: [['drums', -50, 0, 1.1], ['sledge', 66, 20, 1.1]],
  team: [['rover', -70, -40, 0.72], ['rover', 90, 6, 0.86]], freedom: [['signpost', -10, 10, 1.2], ['tent', 110, 24, 1]], wrong: [['mast', -10, 10, 1.15], ['sledge', 90, 26, 1]], rate: [['tent', -60, 0, 1.1], ['tent', 40, 24, 1.2]], hired: [['tent', 10, 6, 1.4], ['drums', 110, 22, 1]],
};
export async function chart({ c, h, crumbs, seen, next, opened, beadsOf, total, boss, prizes, days, goOn }) {
  const done = opened(c.stations), more = next || !c.stations.some((s) => s.soon), [to, text] = goOn(c), levels = [];
  const here = next || (boss.open ? boss : c.stations.findLast(seen));      // where the rover stands
  const stop = (s, i) => {
    const end = s === boss, now = s === here, been = end ? boss.won : seen(s), state = now ? 'now' : been ? 'done' : 'todo', won = end ? boss.won : beadsOf(s.id), side = i % 2 ? 'left' : 'right';
    const a = h('a', { class: 'ag-stop', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, h('i', { 'aria-hidden': 'true' }, String(i + 1)), h('b', {}, h('span', { class: 'ag-hide' }, `Level ${i + 1}: `), s.name), h('span', { class: 'ag-teach' }, whole(end ? boss.says : s.teaches)), now ? h('em', { class: 'here' }, done ? 'You’re here' : 'Start here') : null, been && !now ? h('em', {}, 'Opened') : null, won ? h('em', {}, prizes(won)) : null), li = h('li', { class: `${state} ${side}${end ? ' end' : ''}` }, a);
    levels.push({ li, a, now, state, id: s.id, end, right: side === 'right' }); return li;
  };
  let from = 0;
  const parts = c.sections.map(([name, count], q) => { const first = from; from += count; const list = c.stations.slice(first, from); if (q === c.sections.length - 1) list.push(boss); return h('section', {}, h('h2', {}, h('small', {}, `Part ${q + 1}`), name), h('ol', { start: first + 1 }, list.map((s, j) => stop(s, first + j)))); });
  const head = h('header', { class: 'ag-head' }, h('h1', {}, c.name), h('p', { class: 'ag-ask' }, `“${c.ask}”`), h('p', { class: 'lede' }, c.intro), h('a', { class: 'btn go', href: done ? to : `#${c.id}/${c.stations[0].id}` }, done && more ? text : 'Start with level 1'),
    done || total ? h('p', { class: 'ag-log' }, `${done} of ${c.stations.length} levels opened, ${prizes(total)} collected.${days > 1 ? ` ${days} days in a row.` : ''}`) : null);
  const last = h('div', { class: 'ag-end', 'aria-hidden': 'true' }), trail = h('div', { class: 'ag-trail no-voice' }, parts, last), back = h('div', { class: 'ag-land', 'aria-hidden': 'true' }); let old = '', off = null;
  const draw = () => {
    if (!trail.isConnected) { off?.(); return watch.disconnect(); } const W = document.documentElement.clientWidth, H = document.body.scrollHeight, size = [W, trail.offsetHeight, Math.round(trail.getBoundingClientRect().top + scrollY)].join(); if (!trail.offsetWidth || size === old) return; old = size; off?.();
    off = lay({ W, H, head, parts, levels, last, back, won: boss.won });
  };
  const watch = new ResizeObserver(draw); watch.observe(trail); watch.observe(document.documentElement); document.fonts?.ready.then(() => { if (trail.isConnected) draw(); });
  return [back, crumbs, head, trail];
}

// Everything is measured on the page first, so that the route really runs past every label
function lay({ W, H, head, parts, levels, last, back, won }) {
  const Y = (el) => el.getBoundingClientRect().top + scrollY, box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, r: r.right, w: r.width, y: r.top + scrollY, b: r.bottom + scrollY }; }, phone = W < 700, k = phone ? 0.66 : 1;
  const stops = levels.map((l) => { const b = box(l.a), y = b.y + (phone ? 40 : 66), side = l.right ? 1 : -1, x = phone ? b.x - 34 : l.right ? b.x - 74 : b.r + 74; return { x, y, side, state: l.state, end: l.end, props: PROPS[l.id], far: phone ? 0 : l.right ? Math.max(170, W / 2 - 330) : Math.min(W - 170, W / 2 + 330) }; });
  const deck = Y(parts[0]) - (phone ? 84 : 120), cracks = parts.slice(1).map((p) => Y(p) - (phone ? 60 : 96)), edge = Y(last) + (phone ? 96 : 70), start = { x: W * (phone ? 0.42 : 0.27), y: deck + (phone ? 40 : 66), s: phone ? 0.36 : Math.min(0.8, W / 1700) };
  // the route: from the base to the first flag, then from flag to flag, a little wavy
  const marks = [[start.x + 250 * start.s, start.y + 8], ...stops.map((s) => [s.x, s.y + 4 * k])], way = []; if (phone) marks[0] = [start.x - 226 * start.s, start.y + 4];
  const end = marks.at(-1), st = phone ? { x: W * 0.62, y: edge - 26, s: 0.62 } : { x: Math.max(210, end[0] - 330), y: edge - 40, s: 1.15 }; if (phone) marks.push([end[0] + 6, edge - 40], [st.x - 60, edge - 22]); else marks.push([st.x + 130, st.y + 10]);
  for (let i = 0; i < marks.length - 1; i++) { const [ax, ay] = marks[i], [bx, by] = marks[i + 1], long = Math.hypot(bx - ax, by - ay), m = Math.ceil(long / 3); for (let j = i ? 1 : 0; j <= m; j++) { const t = j / m, e = phone && i ? t : t * t * (3 - 2 * t), y = ay + (by - ay) * t; way.push([ax + (bx - ax) * e + (phone ? 4 : 13) * Math.sin(t * Math.PI * 2) * (i ? 1 : 0), y, k * Math.min(1, 0.3 + 0.7 * (y - start.y) / 420)]); } }
  const now = levels.findIndex((l) => l.now), s = stops[now], here = s && (phone ? null : { x: s.x + (s.right ? 0 : 0) - s.side * 118, y: s.y + 44, s: 1 }), low = Y(head) + head.offsetHeight;
  return land(back, { W, H, deck, way, stops, cracks, edge, k, phone, here, peak: phone ? 150 : Math.min(400, Math.max(230, W * 0.27)), base: start, station: { ...st, on: won }, low });
}
