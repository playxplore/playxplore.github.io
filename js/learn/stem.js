// The course page of "How machines learn": a rainforest, from the treetops down to the forest floor. A liana hangs from the big iris, and every level is a
// monstera leaf on it. A level you've finished has a real flower, drawn from its measurements (data/iris.json).
import { load } from '../lib/data.js';
import { flower, bud } from './flower.js';
import { blade, grow } from './jungle.js';
import { monstera } from './monstera.js';

const art = (h, html, cls) => { const s = h('span', { class: cls, 'aria-hidden': 'true' }); s.innerHTML = html; return s; };
const PICK = [3, 62, 120, 14, 77, 108, 33, 86, 131, 18, 95, 143, 117];      // which flower grows at which level: every third one is a setosa

export async function chart({ c, h, crumbs, seen, next, opened, beadsOf, total, boss, seeds, days, goOn }) {
  const { flowers } = await load('iris'), n = opened(c.stations), here = Math.max(next ? c.stations.indexOf(next) : -1, c.stations.findLastIndex(seen)), more = next || !c.stations.some((s) => s.soon), levels = [];      // here: how far the liana is awake
  const [to, text] = more ? goOn(c) : [`#${c.id}/${c.stations[here].id}`, `Go back to level ${here + 1}`];
  const stop = (s, i) => {
    const end = s === boss, now = end ? boss.open && !next : s === next, done = end ? boss.won : seen(s), state = now ? 'now' : done ? 'done' : 'todo', b = end ? boss.won : beadsOf(s.id), words = h('span', { class: 'gh-text' }, h('b', {}, h('i', {}, String(i + 1)), s.name), h('span', { class: 'gh-teach' }, end ? boss.says : s.teaches), now ? h('em', {}, n ? 'You’re here' : 'Start here') : b ? h('em', {}, seeds(b)) : null);
    const leaf = art(h, '', 'gh-leafed'), li = h('li', { class: `${state}${i % 2 ? ' left' : ''}` }, h('a', { class: 'gh-stop', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, leaf, words));
    levels.push({ li, leaf, words, state, f: flowers[PICK[i]], i }); return li;
  };
  let from = 0;
  const parts = c.sections.map(([name, count], k) => { const first = from; from += count; const list = c.stations.slice(first, from); if (k === c.sections.length - 1) list.push(boss); return h('section', {}, h('h2', {}, name), h('ol', { start: first + 1 }, list.map((s, j) => stop(s, first + j)))); });
  const head = h('header', { class: 'gh-head' },
    h('div', {}, h('h1', {}, c.question), h('p', { class: 'lede' }, c.intro), h('a', { class: 'btn go', href: n ? to : `#${c.id}/${c.stations[0].id}` }, n ? text : 'Start learning'),
      h('p', { class: 'gh-log' }, `${n} of ${c.stations.length} flowers open, ${seeds(total)} collected.${days > 1 ? ` ${days} days in a row.` : ''}`)),
    h('figure', {}, art(h, plate(flowers[120]), 'gh-plate'), h('figcaption', {}, h('b', {}, c.ask), ' You’ll soon be able to say, and to teach a machine to say it.')));
  const vine = art(h, '', 'gh-vine'), hang = h('div', { class: 'gh-hang no-voice' }, art(h, monstera(), 'mo-box'), vine, parts), back = art(h, '', 'gh-wild');
  let old = '';
  const draw = () => {
    if (!hang.isConnected) return watch.disconnect(); if (!hang.offsetWidth) return;
    const W = document.documentElement.clientWidth, top = Math.round(hang.getBoundingClientRect().top + scrollY), size = [W, hang.offsetHeight, top].join(); if (size === old) return; old = size;
    climb({ hang, vine, levels, here, head }); grow(back, W, document.body.scrollHeight, top);      // the liana first: until it is new, the old one can make the page longer than it is
  };
  const watch = new ResizeObserver(draw); watch.observe(hang); watch.observe(document.documentElement); document.fonts?.ready.then(() => { if (hang.isConnected) draw(); });
  return [back, crumbs, head, hang];
}

// The liana and its leaves. Everything is measured on the page first, so every branch starts on the liana and ends in its leaf.
// Wide pages have leaves on both sides of the liana, narrower ones only on its right. On phones the words don't fit on a leaf and are beside it.
function climb({ hang, vine, levels, here, head }) {
  const box = hang.getBoundingClientRect(), is = (q) => matchMedia(q).matches, phone = is('(max-width: 699px)'), both = is('(min-width: 1280px)'), ends = [], P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const cx = both ? box.width / 2 : 50, sway = phone ? 5 : 13, X = (y) => cx + sway * Math.sin(y / 97) + sway * 0.4 * Math.sin(y / 43 + 1);
  for (const l of levels) {
    const a = l.leaf.parentNode.getBoundingClientRect(), top = a.top - box.top, left = both && l.i % 2, open = l.state === 'done', now = l.state === 'now', bloom = (cm, size, turn) => (open ? flower(l.f, cm, { fine: true, turn: l.i * 17 }) : `<g transform="rotate(${turn})">${bud(size * (now ? 1.45 : 1), now ? 1 : 0)}</g>`);
    const y = phone ? 16 : both ? 240 : 216, blade = (x, k, turn) => `<g class="gh-blade" style="transform-origin:${x.toFixed(1)}px ${y}px"><use href="#mo-leaf" transform="translate(${P(x, y)}) rotate(${turn}) scale(${k})"/></g>`; let draw;      // 0 is the middle of the liana. A leaf on the left is mirrored
    if (phone) { const x = X(y + top) - cx; draw = `${blade(x, 0.19, l.i % 2 ? 80 : 100)}<g transform="translate(${P(x, open ? y : y + 8)})">${bloom(4, 21, 0)}</g>`; ends.push(y + top); }
    else {
      const base = both ? 136 : 126, y1 = y - 62, x1 = (left ? -1 : 1) * (X(y1 + top) - cx), node = [base - 58, y + 8], stem = `M${P(...node)}V${y - 38}`, twig = `M${P(x1, y1)}C${P(x1 + 2, y - 14)} ${P(node[0] - 30, node[1] + 5)} ${P(...node)}S${P(base - 14, y + 1)} ${P(base + 4, y)}`;
      draw = `${blade(base, both ? 1 : 0.9, 0)}<path class="gh-twig edge" d="${twig}"/><path class="gh-twig" d="${twig}"/><path class="gh-twig sun" d="${twig}"/>${open ? `<path class="gh-twig edge" d="${stem}"/><path class="gh-twig" d="${stem}"/>` : ''}<g transform="translate(${P(node[0], open ? y - 38 : node[1])})">${bloom(7.6, 60, -12)}</g>`; ends.push(y1 + top);
    }
    l.leaf.innerHTML = `<svg width="1" height="1"><g transform="translate(${(cx + box.left - a.left).toFixed(1)} 0) scale(${left ? -1 : 1} 1)">${draw}</g></svg>`;
  }
  // the liana itself: it comes out of the big iris, runs past the words below it, and ends a little below the last leaf
  const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; }, iris = mid(head.querySelector('.gh-plate .gh-heart')), note = head.querySelector('figcaption').getBoundingClientRect(), past = Math.min(iris[0], note.left - box.left - 26), foot = 12, stop = ends.at(-1) + (phone ? 30 : 90);
  const way = [iris, [past, note.top - box.top - 4], ...(both || phone ? [] : [[past, note.bottom - box.top]]), [X(foot), foot]], rise = way.map(([x, y], i) => { if (!i) return `M${P(x, y)}`; const [a, b] = way[i - 1], m = (y - b) / 2; return `C${P(a, b + m)} ${P(x, y - m)} ${P(x, y)}`; }).join('');
  const run = (to, f = X, from = foot) => { let d = ''; for (let y = from; y <= to; y += 9) d += `L${P(f(y), y)}`; return d; }, awake = here >= 0 ? ends[Math.min(here, ends.length - 1)] + 8 : 0, twist = (y) => X(y) + (phone ? 6 : 11) * Math.sin(y / 31);
  vine.innerHTML = `<svg width="${box.width}" height="${box.height}"><path class="liana edge" d="${rise}${run(stop)}"/><path class="liana" d="${rise}${run(stop)}"/><path class="liana live" d="${rise}${run(awake)}"/><path class="liana sun" d="${rise}${run(awake, (y) => X(y) + 3)}"/><path class="liana twist" d="${run(stop, twist, foot + 20).replace('L', 'M')}"/>${phone ? '' : ends.map((y, i) => tuft(X(y + 40), y + 40, i, 1)).join('')}</svg>`;
}
// small leaves that grow on the liana itself
const tuft = (x, y, i, k) => [[1, 24], [-1, 200]].map(([, turn], j) => `<g class="gh-tuft" transform="translate(${x.toFixed(1)} ${(y + j * 24).toFixed(1)}) rotate(${turn + (i * 37) % 30 - (i % 2 ? 0 : 20)}) scale(${k})">${blade({ len: 44, up: 13, down: 12, bend: 4, veins: 5, rib: 2 })}</g>`).join('');

// one flower, large, with its four measurements
function plate(f) {
  const cm = 25, [sl, sw, pl, pw] = f, mark = (x1, y1, x2, y2, x, y, label, v, a = 'start') => `<path class="gh-measure" d="M${x1} ${y1}L${x2} ${y2}"/><text class="gh-size" x="${x}" y="${y}" text-anchor="${a}"><tspan>${v} cm</tspan><tspan class="what" x="${x}" dy="19">${label}</tspan></text>`;
  const r = Math.PI / 180, end = (a, l) => [Math.sin(a * r) * l, -Math.cos(a * r) * l], [px, py] = end(60, pl * cm), w = sw * cm / 2;
  return `<svg viewBox="-215 -190 430 330"><circle class="gh-heart" r="1"/>${flower(f, cm, { fine: true })}${mark(0, 0, 0, -sl * cm, w + 6, -sl * cm + 2, 'sepal length', sl)}${mark(-w, -sl * cm * 0.68, w, -sl * cm * 0.68, -w - 10, -sl * cm * 0.68 - 2, 'sepal width', sw, 'end')}${mark(0, 0, px, py, px + 10, py + 2, 'petal length', pl)}${(() => { const [mx, my] = end(-60, pl * cm * 0.68), hw = pw * cm / 2, ox = Math.cos(-60 * r) * hw, oy = Math.sin(-60 * r) * hw; return mark(mx - ox, my - oy, mx + ox, my + oy, mx - 46, my + 14, 'petal width', pw, 'end'); })()}</svg>`;
}
