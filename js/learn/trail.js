// What is behind a lesson: the rainforest, and the liana that runs through the whole page. It comes out of the trees at the left, holds the number of the level
// and every heading, winds around the game, and ends at a big leaf: the next level. Everything is measured on the page first, so the liana always touches what it holds.
import { progress } from '../lib/progress.js';
import { load } from '../lib/data.js';
import { h } from '../lib/ui.js';
import { COURSES } from '../courses.js';
import { symbols, lesson } from './jungle.js';
import { P, swing, tuft, lone, onTwig, whole } from './liana.js';
import { monstera } from './monstera.js';
import { flower, bud } from './flower.js';

export function canopy() {
  const back = h('span', { class: 'gh-wild gh-level', 'aria-hidden': 'true' }), trees = h('span'), vine = h('span', { class: 'gh-trail' }); back.innerHTML = symbols() + monstera(); back.append(trees, vine); let old = '', next = null;
  const draw = () => {
    if (!back.isConnected) return watch.disconnect(); const main = back.closest('main'); if (!main?.offsetWidth) return; next ||= ahead(main, draw);
    const W = document.documentElement.clientWidth, H = document.body.scrollHeight, first = main.querySelector('.gh-sheet, .boss-gate'), hero = Math.max(420, Math.round(first?.offsetWidth ? first.getBoundingClientRect().top + scrollY : 640)), size = [W, Math.round(H / 200), Math.round(hero / 40)].join();
    if (size !== old) { old = size; const m = main.getBoundingClientRect(); trees.innerHTML = lesson(W, H, hero, m.left, m.right); }
    vine.innerHTML = climb(main, next, W, H);
  };
  const watch = new ResizeObserver(draw); for (const el of [back, document.documentElement]) watch.observe(el); return back;
}

// The link to the next level becomes a leaf like on the course page
function ahead(main, draw) {
  const go = main.querySelector('.next .go'), c = COURSES.find((x) => x.id === 'learning'), all = [...c.stations, c.boss], i = all.findIndex((s) => go?.getAttribute('href') === `#learning/${s.id}`); if (i < 0) return {};
  const s = all[i], end = s === c.boss, p = progress.get(), open = end ? !!p.beads[c.boss.won] : !!p.seen[s.id], shut = end && !open && !progress.bossOpen(c.boss.key), state = open ? 'done' : shut ? 'todo' : 'now', art = h('span', { class: 'gh-leafed', 'aria-hidden': 'true' });
  const link = h('a', { class: `gh-stop ${state}`, href: go.getAttribute('href') }, art, h('span', { class: 'gh-text' }, h('b', {}, h('i', {}, String(i + 1)), s.name), h('span', { class: 'gh-teach' }, shut ? 'It opens when all eight answers in one interview were right.' : whole(s.teaches)), h('em', {}, shut ? 'Locked' : 'Next level')));
  go.replaceWith(link); link.parentNode.classList.add('gh-next'); const one = { link, art, state, open, i };
  if (open) load('iris').then(({ flowers }) => { one.f = flowers[[3, 62, 120, 14, 77, 108, 33, 86, 131, 18, 95, 143, 117][i]]; draw(); }); return one;
}

// on phones: a small leaf on a short twig, next to the words
const small = (x, y, bloom) => { const d = `M${P(x, y - 34)}C${P(x + 1, y - 10)} ${P(x + 12, y)} ${P(x + 34, y)}`; return `${lone(x + 32, y, 0.2, 56)}${['edge', '', 'sun'].map((c) => `<path class="gh-twig thin ${c}" d="${d}"/>`).join('')}<g transform="translate(${P(x + 32, y)})">${bloom}</g>`; };
function climb(main, next, W, H) {
  const phone = matchMedia('(max-width: 699px)').matches, box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY, w: r.width, h: r.height }; }, num = main.querySelector('.num'); if (!num) return '';
  const n = box(num), words = box(main.querySelector('h1')).l, cx = n.l + n.w / 2, X = swing(cx, phone ? 3 : 11), from = n.t + n.h / 2, games = [...main.querySelectorAll('.game')].filter((g) => g.offsetWidth).map(box), stop = main.querySelector('.next'), end = box(stop);
  let last = end.t - 10, art = '';
  if (next.link) {      // the leaf of the next level
    const a = box(next.link), now = next.state === 'now', y = phone ? 16 : 216, bloom = (cm, size, turn) => (next.f ? flower(next.f, cm, { fine: true, turn: next.i * 17 }) : `<g transform="rotate(${turn})">${bud(size * (now ? 1.45 : 1), now ? 1 : 0)}</g>`);
    next.art.innerHTML = `<svg width="1" height="1"><g transform="translate(${(cx - a.l).toFixed(1)} 0)">${phone ? small(X(a.t + y - 34) - cx, y, bloom(4, 21, 20)) : onTwig({ from: X(a.t + y - 62) - cx, y, base: 126, k: 0.9, bloom: bloom(7.6, 60, -12), open: next.open && !!next.f })}</g></svg>`;
    last = a.t + y + (phone ? 40 : 26);
  }
  const run = (f, a, b) => { let d = ''; for (let y = a; y <= b; y += 9) d += `L${P(f(y), y)}`; return d; }, up = Math.min(150, from - 8), start = `M${P(-24, from - up)}C${P(cx * 0.5, from - up * 0.35)} ${P(X(from), from - up * 0.72)} ${P(X(from), from)}`;
  const main2 = start + run(X, from, last), sun = start + run((y) => X(y) + 3, from, last), twist = run((y) => X(y) + (phone ? 5 : 10) * Math.sin(y / 31), from + 26, last).replace('L', 'M'), rings = games.map((g) => ring(g, phone));
  const leaves = []; if (!phone) for (let y = from + 150, i = 0; y < last - 60; y += 210 + (i * 53) % 70, i++) if (!games.some((g) => y > g.t - 60 && y < g.b + 20)) leaves.push(tuft(X(y), y, i, 1, words - X(y) - 4));
  return `<svg width="${W}" height="${H}"><path class="liana edge" d="${main2}"/>${rings.map((r) => `<path class="liana edge" d="${r.way}"/>`).join('')}<path class="liana live" d="${main2}"/><path class="liana sun" d="${sun}"/><path class="liana twist" d="${twist}"/>${rings.map((r) => `<path class="liana live" d="${r.way}"/><path class="liana sun" d="${r.sun}"/><path class="liana twist" d="${r.twist}"/>${r.leaves}`).join('')}${leaves.join('')}${art}</svg>`;
}

// The liana winds once around a game. It never runs quite straight
function ring(g, phone) {
  const o = phone ? 5 : 8, R = phone ? 22 : 30, l = g.l - o, r = g.r + o, t = g.t - o, b = g.b + o, w = r - l - 2 * R, hh = b - t - 2 * R, arc = Math.PI * R / 2, all = 2 * (w + hh) + 4 * arc;
  // the point at s along the way, and which way is out
  const at = (s) => { let q = ((s % all) + all) % all; const parts = [[w, (d) => [l + R + d, t, 0, -1]], [arc, (d) => { const a = d / R; return [r - R + Math.sin(a) * R, t + R - Math.cos(a) * R, Math.sin(a), -Math.cos(a)]; }], [hh, (d) => [r, t + R + d, 1, 0]], [arc, (d) => { const a = d / R; return [r - R + Math.cos(a) * R, b - R + Math.sin(a) * R, Math.cos(a), Math.sin(a)]; }], [w, (d) => [r - R - d, b, 0, 1]], [arc, (d) => { const a = d / R; return [l + R - Math.sin(a) * R, b - R + Math.cos(a) * R, -Math.sin(a), Math.cos(a)]; }], [hh, (d) => [l, b - R - d, -1, 0]], [arc, (d) => { const a = d / R; return [l + R - Math.cos(a) * R, t + R - Math.sin(a) * R, -Math.cos(a), -Math.sin(a)]; }]]; for (const [len, f] of parts) { if (q <= len) return f(q); q -= len; } return parts[0][1](0); };
  const turns = Math.round(all / 260), sway = (s) => 2.6 * Math.sin(s / all * turns * 2 * Math.PI) + 1.4 * Math.sin(s / all * turns * 2 * 2 * Math.PI + 1), line = (f) => { let d = ''; const n = Math.round(all / 10); for (let i = 0; i <= n; i++) { const s = i / n * all, [x, y, nx, ny] = at(s), k = f(s); d += `${i ? 'L' : 'M'}${P(x + nx * k, y + ny * k)}`; } return d; };
  const many = Math.round(all / 200) * 2, spots = [0.04, 0.2, 0.37, 0.47, 0.62, 0.71, 0.86], leaves = phone ? '' : spots.map((k, i) => { const s = k * all, [x, y, nx, ny] = at(s), a = Math.atan2(ny, nx) * 180 / Math.PI; return `<g class="gh-tuft" transform="translate(${P(x + nx * sway(s), y + ny * sway(s))}) rotate(${(a + (i % 2 ? 42 : -38)).toFixed(1)})"><use href="#lf-broad" transform="scale(${(0.15 + (i * 7 % 5) * 0.012).toFixed(3)})"/></g>`; }).join('');
  return { way: line(sway), sun: line((s) => sway(s) + 3), twist: line((s) => sway(s) + (phone ? 4 : 7) * Math.sin(s / all * many * Math.PI)), leaves };
}
