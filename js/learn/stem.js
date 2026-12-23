// The course page of "How machines learn": a rainforest, from the treetops down to the forest floor. A liana grows out of the big iris and winds from
// level to level. A level you've finished has a real flower, drawn from its measurements (data/iris.json).
import { load } from '../lib/data.js';
import { flower, bud } from './flower.js';
import { grow, jaguar } from './jungle.js';

const art = (h, html, cls) => { const s = h('span', { class: cls, 'aria-hidden': 'true' }); s.innerHTML = html; return s; };
const BEND = [-40, 90, 170, 90, -60, -170, -90];      // how far each button is from the middle
const PICK = [3, 62, 120, 14, 77, 108, 33, 86, 131, 18, 95, 143, 117];      // which flower grows at which level: every third one is a setosa

export async function chart({ c, h, crumbs, seen, next, opened, beadsOf, total, boss, seeds, days, goOn }) {
  const { flowers } = await load('iris'), n = opened(c.stations), here = Math.max(next ? c.stations.indexOf(next) : -1, c.stations.findLastIndex(seen)), more = next || !c.stations.some((s) => s.soon), discs = [];      // here: how far the liana is awake
  const [to, text] = more ? goOn(c) : [`#${c.id}/${c.stations[here].id}`, `Go back to level ${here + 1}`];
  const stop = (s, i) => {
    const end = s === boss, now = end ? boss.open && !next : s === next, done = end ? boss.won : seen(s), state = now ? 'now' : done ? 'done' : 'todo', b = end ? boss.won : beadsOf(s.id), words = h('span', { class: 'gh-text' }, h('b', {}, h('i', {}, String(i + 1)), s.name), h('span', { class: 'gh-teach' }, end ? boss.says : s.teaches), now ? h('em', {}, n ? 'You’re here' : 'Start here') : b ? h('em', {}, seeds(b)) : null);
    const x = BEND[i % BEND.length], face = done && !end ? flower(flowers[PICK[i]], 8.4, { fine: true, turn: i * 17 }) : end ? `<g transform="translate(0 8) scale(.42)">${jaguar()}</g>` : `<g transform="translate(0 ${now ? 38 : 29})">${bud(now ? 80 : 58, now ? 1 : 0)}</g>`, disc = art(h, `<svg viewBox="-60 -60 120 120">${face}</svg>`, 'gh-disc');
    discs.push(disc); return h('li', { class: `${state}${x > 0 ? ' flip' : ''}`, style: `--x:${x}px;--m:${Math.round(x / 9)}px` }, h('a', { class: 'gh-stop', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, disc, words));
  };
  let from = 0;
  const parts = c.sections.map(([name, count], k) => { const first = from; from += count; const list = c.stations.slice(first, from); if (k === c.sections.length - 1) list.push(boss); return h('section', {}, h('h2', { style: `--x:${(BEND[first % BEND.length] + BEND[Math.max(0, first - 1) % BEND.length]) / 2}px` }, name), h('ol', { start: first + 1 }, list.map((s, j) => stop(s, first + j)))); });
  const head = h('header', { class: 'gh-head' },
    h('div', {}, h('h1', {}, c.question), h('p', { class: 'lede' }, c.intro), h('a', { class: 'btn go', href: n ? to : `#${c.id}/${c.stations[0].id}` }, n ? text : 'Start learning'),
      h('p', { class: 'gh-log' }, `${n} of ${c.stations.length} flowers open, ${seeds(total)} collected.${days > 1 ? ` ${days} days in a row.` : ''}`)),
    h('figure', {}, art(h, plate(flowers[120]), 'gh-plate'), h('figcaption', {}, h('b', {}, c.ask), ' You’ll soon be able to say, and to teach a machine to say it.')));
  const vine = art(h, '', 'gh-vine'), hang = h('div', { class: 'gh-hang no-voice' }, vine, parts), back = art(h, '', 'gh-wild');
  let old = '';
  const draw = () => {
    if (!hang.isConnected) return watch.disconnect(); if (!hang.offsetWidth) return;
    const W = document.documentElement.clientWidth, H = document.body.scrollHeight, top = Math.round(hang.getBoundingClientRect().top + scrollY), size = [W, H, top].join(); if (size === old) return; old = size;
    grow(back, W, H, top); wind(vine, hang, discs, here, head);
  };
  const watch = new ResizeObserver(draw); watch.observe(hang); watch.observe(document.documentElement); document.fonts?.ready.then(() => { if (hang.isConnected) draw(); });
  return [back, crumbs, head, hang];
}

// The liana. Everything is measured on the page first, so it really goes through the middle of every button.
function wind(vine, hang, discs, here, head) {
  const box = hang.getBoundingClientRect(), mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; }, P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const stops = discs.map(mid), note = head.querySelector('figcaption').getBoundingClientRect(), heart = mid(head.querySelector('.gh-heart')), points = [heart, [Math.min(heart[0], note.left - box.left - 24), note.top - box.top - 4], [Math.min(stops[0][0] + 20, note.left - box.left - 24), 0], ...stops], path = (list) => list.map(([x, y], i) => { if (!i) return `M${P(x, y)}`; const [a, b] = list[i - 1], m = (y - b) / 2; return `C${P(a, b + m)} ${P(x, y - m)} ${P(x, y)}`; }).join('');
  const all = path(points), awake = path(points.slice(0, here + 4));
  vine.innerHTML = `<svg width="${box.width}" height="${box.height}"><path class="liana edge" d="${all}"/><path class="liana" d="${all}"/><path class="liana live" d="${awake}"/><path class="liana sun" d="${awake}"/></svg>`;
}

// one flower, large, with its four measurements
function plate(f) {
  const cm = 25, [sl, sw, pl, pw] = f, mark = (x1, y1, x2, y2, x, y, label, v, a = 'start') => `<path class="gh-measure" d="M${x1} ${y1}L${x2} ${y2}"/><text class="gh-size" x="${x}" y="${y}" text-anchor="${a}"><tspan>${v} cm</tspan><tspan class="what" x="${x}" dy="19">${label}</tspan></text>`;
  const r = Math.PI / 180, end = (a, l) => [Math.sin(a * r) * l, -Math.cos(a * r) * l], [px, py] = end(60, pl * cm), w = sw * cm / 2;
  return `<svg viewBox="-215 -190 430 330"><circle class="gh-heart" r="1"/>${flower(f, cm, { fine: true })}${mark(0, 0, 0, -sl * cm, w + 6, -sl * cm + 2, 'sepal length', sl)}${mark(-w, -sl * cm * 0.68, w, -sl * cm * 0.68, -w - 10, -sl * cm * 0.68 - 2, 'sepal width', sw, 'end')}${mark(0, 0, px, py, px + 10, py + 2, 'petal length', pl)}${(() => { const [mx, my] = end(-60, pl * cm * 0.68), hw = pw * cm / 2, ox = Math.cos(-60 * r) * hw, oy = Math.sin(-60 * r) * hw; return mark(mx - ox, my - oy, mx + ox, my + oy, mx - 46, my + 14, 'petal width', pw, 'end'); })()}</svg>`;
}
