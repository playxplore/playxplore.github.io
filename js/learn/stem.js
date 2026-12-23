// The course page of "How machines learn": a rainforest, from the treetops down to the forest floor. One long liana hangs from the big iris,
// and every level is a leaf on it. A level you've finished has a real flower, drawn from its measurements (data/iris.json).
import { load } from '../lib/data.js';
import { flower, bud } from './flower.js';
import { blade, grow } from './jungle.js';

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
  const vine = art(h, '', 'gh-vine'), hang = h('div', { class: 'gh-hang no-voice' }, vine, parts), back = art(h, '', 'gh-wild');
  const draw = () => {
    if (!hang.isConnected) return watch.disconnect(); if (!hang.offsetWidth) return;
    const W = document.documentElement.clientWidth, H = document.body.scrollHeight, top = hang.getBoundingClientRect().top + scrollY;
    grow(back, W, H, Math.round(top)); climb({ hang, vine, levels, here, head });
  };
  const watch = new ResizeObserver(draw); watch.observe(hang); document.fonts?.ready.then(() => { if (hang.isConnected) draw(); });
  return [back, crumbs, head, hang];
}

// The liana and its leaves. Everything is measured on the page first, so every branch starts on the liana and ends in its leaf.
function climb({ hang, vine, levels, here, head }) {
  const box = hang.getBoundingClientRect(), small = matchMedia('(max-width: 900px)').matches, cx = small ? 14 : box.width / 2, sway = small ? 4 : 13, X = (y) => cx + sway * Math.sin(y / 97) + sway * 0.4 * Math.sin(y / 43 + 1), P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`, ends = [];
  for (const l of levels) {
    const a = l.leaf.parentNode.getBoundingClientRect(), w = l.words.getBoundingClientRect(), left = !small && l.li.classList.contains('left'), k = small ? 0.66 : 1;
    // in the leaf's own space, 0 is the middle of the liana and the leaf grows to the right. For a leaf on the left, all of it is mirrored
    const off = a.left - box.left - cx, near = left ? -(w.right - box.left - cx) : w.left - box.left - cx, foot = w.bottom - a.top, up = (w.height + 24) / (left ? 0.72 : 0.8), base = near - (small ? 16 : 32), len = (w.width + (small ? 30 : 48)) / 0.62, y0 = foot + 12, onVine = (y) => (left ? -1 : 1) * (X(y + a.top - box.top) - cx), start = y0 - 56 * k, node = [base - 48 * k, y0 + 7 * k];
    const twig = `M${P(onVine(start), start)}C${P(onVine(start) + 2, y0 - 8)} ${P(node[0] - 24 * k, node[1] + 5)} ${P(...node)}S${P(base - 14, y0 + 1)} ${P(base + 6, y0)}`, bloom = [node[0], node[1] - (l.state === 'done' ? 44 : 0) * k];
    l.leaf.innerHTML = `<svg width="1" height="1"><g transform="translate(${(-off).toFixed(1)} 0) scale(${left ? -1 : 1} 1)"><g class="gh-blade" style="transform-origin:${base.toFixed(1)}px ${y0.toFixed(1)}px"><g class="cast" transform="translate(${base.toFixed(1)} ${(y0 + 13).toFixed(1)})">${blade({ len, up, down: up * 0.34, bend: 16, shape: 'heart', veins: 0 })}</g><g class="face" transform="translate(${base.toFixed(1)} ${y0.toFixed(1)})">${blade({ len, up, down: up * 0.34, bend: 16, shape: 'heart', veins: 34, rib: 9, lean: 0.07 })}</g></g>
      <path class="gh-twig edge" d="${twig}"/><path class="gh-twig" d="${twig}"/><path class="gh-twig sun" d="${twig}"/>${l.state === 'done' ? `<path class="gh-twig edge" d="M${P(...node)}L${P(...bloom)}"/><path class="gh-twig" d="M${P(...node)}L${P(...bloom)}"/>` : ''}
      <g class="gh-bloom" transform="translate(${P(...bloom)})">${l.state === 'done' ? flower(l.f, 7.6 * k, { fine: true, turn: l.i * 17 }) : `<g transform="rotate(${l.state === 'now' ? 8 : 14}) scale(${k})">${bud(l.state === 'now' ? 92 : 62, l.state === 'now' ? 1 : 0)}</g>`}</g></g></svg>`;
    ends.push(start + a.top - box.top);
  }
  // the liana itself: it comes out of the big iris, and ends a little below the last leaf
  const iris = head.querySelector('.gh-plate .gh-heart').getBoundingClientRect(), fx = iris.left + iris.width / 2 - box.left, fy = iris.top + iris.height / 2 - box.top, stop = ends.at(-1) + 70, run = (from, to, f = X) => { let d = ''; for (let y = from; y <= to; y += 9) d += `${d ? 'L' : 'M'}${P(f(y), y)}`; return d; };
  const y1 = small ? 24 : 12, rise = `M${P(fx, fy)}C${P(fx - (small ? 10 : 30), fy + (y1 - fy) * 0.62)} ${P(X(y1) - 3, y1 - (small ? 150 : 210))} ${P(X(y1), y1)}`, awake = here >= 0 ? ends[Math.min(here, ends.length - 1)] + 8 : 0, twist = (y) => X(y) + (small ? 6 : 11) * Math.sin(y / 31), full = rise + run(y1, stop).replace('M', 'L');
  vine.innerHTML = `<svg width="${box.width}" height="${box.height}"><path class="liana edge" d="${full}"/><path class="liana" d="${full}"/><path class="liana live" d="${rise}${run(y1, awake).replace('M', 'L')}"/><path class="liana sun" d="${rise}${run(y1, awake, (y) => X(y) + 3).replace('M', 'L')}"/><path class="liana twist" d="${run(y1 + 20, stop, twist)}"/>${ends.map((y, i) => tuft(X(y + 40), y + 40, i, small ? 0.6 : 1)).join('')}</svg>`;
}
// small leaves that grow on the liana itself
const tuft = (x, y, i, k) => [[1, 24], [-1, 200]].map(([, turn], j) => `<g class="gh-tuft" transform="translate(${x.toFixed(1)} ${(y + j * 24).toFixed(1)}) rotate(${turn + (i * 37) % 30 - (i % 2 ? 0 : 20)}) scale(${k})">${blade({ len: 44, up: 13, down: 12, bend: 4, veins: 5, rib: 2 })}</g>`).join('');

// one flower, large, with its four measurements
function plate(f) {
  const cm = 25, [sl, sw, pl, pw] = f, mark = (x1, y1, x2, y2, x, y, label, v, a = 'start') => `<path class="gh-measure" d="M${x1} ${y1}L${x2} ${y2}"/><text class="gh-size" x="${x}" y="${y}" text-anchor="${a}"><tspan>${v} cm</tspan><tspan class="what" x="${x}" dy="19">${label}</tspan></text>`;
  const r = Math.PI / 180, end = (a, l) => [Math.sin(a * r) * l, -Math.cos(a * r) * l], [px, py] = end(60, pl * cm), w = sw * cm / 2;
  return `<svg viewBox="-215 -190 430 330"><circle class="gh-heart" r="1"/>${flower(f, cm, { fine: true })}${mark(0, 0, 0, -sl * cm, w + 6, -sl * cm + 2, 'sepal length', sl)}${mark(-w, -sl * cm * 0.68, w, -sl * cm * 0.68, -w - 10, -sl * cm * 0.68 - 2, 'sepal width', sw, 'end')}${mark(0, 0, px, py, px + 10, py + 2, 'petal length', pl)}${(() => { const [mx, my] = end(-60, pl * cm * 0.68), hw = pw * cm / 2, ox = Math.cos(-60 * r) * hw, oy = Math.sin(-60 * r) * hw; return mark(mx - ox, my - oy, mx + ox, my + oy, mx - 46, my + 14, 'petal width', pw, 'end'); })()}</svg>`;
}
