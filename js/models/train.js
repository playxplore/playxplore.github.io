// The course page of "Machine learning, part 2": the movement of a watch. Every level is a gear. Each one meshes with the one before it, so they can only turn when the ones before them are in place.
import { h, calm } from '../lib/ui.js';

export const ART = (name) => new URL(`art/models/${name}.webp`, document.baseURI).href;
// centre x, centre y and number of teeth. Two gears touch when their centres are half the sum of their teeth apart (a tooth is 1 wide). Found by a program that tries places at random
const GEARS = [[81.15, 103.11, 24], [111.05, 91.72, 40], [85.84, 77.4, 18], [60.84, 77.38, 32], [56.01, 33.65, 56], [33.43, 64.21, 20], [21.05, 89.33, 36], [10.64, 113.15, 16], [35.14, 130.47, 44], [68.99, 133.62, 24], [96.95, 132.04, 32], [121.43, 126.98, 18], [153.97, 132.45, 48], [143.71, 100.03, 20], [154.21, 78.46, 28], [187.92, 82.87, 40], [188.34, 54.87, 16], [187.85, 28.88, 36], [159.64, 18.69, 24], [123.2, 39.58, 60]];
const W = 210, H = 158, START = GEARS.reduce((a, [x, y, t], i) => { if (!i) return [0]; const [px, py, pt] = GEARS[i - 1], d = Math.atan2(y - py, x - px); return [...a, d + Math.PI + Math.PI / t + (d - a[i - 1]) * pt / t]; }, []);

export function train({ c, seen, next, big = true }) {
  const parts = GEARS.map(([x, y, t], i) => { const s = c.stations[i], now = s === next, on = seen(s) || now, r = (t + 4) / 2, img = h('img', { src: ART(`g${t}`), alt: '', draggable: 'false' }); return { t, img, on, el: h(big ? 'a' : 'span', { class: `wm-gear ${on ? 'on' : ''} ${now ? 'now' : ''}`, ...(big ? { href: `#${c.id}/${s.id}`, tabindex: '-1', title: `${i + 1}. ${s.name}` } : {}), style: `left:${((x + 4 - r) / W * 100).toFixed(2)}%;top:${((y + 3 - r) / H * 100).toFixed(2)}%;width:${(2 * r / W * 100).toFixed(2)}%` }, img, h('b', { text: String(i + 1) })) }; });
  let end = parts.findIndex((p) => !p.on); if (end < 0) end = 20;      // the first gap: nothing behind it can turn
  const turn = (a) => parts.forEach((p, i) => { p.img.style.transform = `rotate(${(START[i] * 180 / Math.PI + (i < end ? (i % 2 ? -1 : 1) * a * 24 / p.t : 0)).toFixed(2)}deg)`; }); turn(0);
  const box = h('div', { class: 'wm-train', 'aria-hidden': 'true' }, parts.map((p) => p.el)); let see = true, last = 0, a = 0;
  new IntersectionObserver((e) => { see = e.at(-1).isIntersecting; }).observe(box);
  const tick = (t) => { if (!box.isConnected && last) return; if (see && last) { a += Math.min(50, t - last) * 0.012; turn(a); } last = t; requestAnimationFrame(tick); }; if (!calm()) requestAnimationFrame(tick);
  return box;
}
export async function chart({ c, crumbs, seen, next, opened, boss, days, goOn }) {
  const n = opened(c.stations), [to, text] = goOn(c); let from = 0;
  const parts = c.sections.map(([name, count], i) => { const at = from; from += count; return { name, i, at, list: c.stations.slice(at, from) }; });
  const level = (s, k) => { const now = s === next, been = seen(s); return h('li', { class: now ? 'now' : been ? 'done' : '' }, h('a', { class: 'wm-level', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, h('i', { 'aria-hidden': 'true' }, h('img', { src: ART('g18'), alt: '' }), h('em', { text: String(k + 1) })), h('span', {}, h('b', {}, h('span', { class: 'wm-hide' }, `Level ${k + 1}: `), s.name), h('span', { class: 'what' }, s.teaches), now ? h('strong', {}, been ? 'Go on here' : 'Start here') : been ? h('span', { class: 'wm-hide' }, ' Opened') : null))); };
  return [
    h('header', { class: 'wm-head' }, h('img', { class: 'wm-plate', src: ART('plate'), alt: '', fetchpriority: 'high' }), crumbs,
      h('div', { class: 'wm-say' }, h('h1', {}, 'Machine learning, ', h('span', { class: 'wm-one' }, 'part 2')), h('p', { class: 'lede' }, c.intro), h('div', { class: 'wm-go' }, h('a', { class: 'btn go', href: n ? to : `#${c.id}/${c.stations[0].id}` }, n ? text : 'Start with level 1'), h('p', {}, n ? `${n} of ${c.stations.length} gears are in place.${days > 1 ? ` ${days} days in a row.` : ''}` : 'Best after part 1.'))), train({ c, seen, next })),
    h('p', { class: 'wm-lead' }, 'You work for a small watch company. It needs models for everything: how long will this watch run, which one will come back, what do customers like, how much will we sell? For every level that you open, a gear goes into the movement.'),
    h('div', { class: 'wm-parts' }, parts.map((p) => h('section', { class: 'wm-part' }, h('h2', {}, p.name), h('ol', { class: 'no-voice', start: p.at + 1 }, p.list.map((s, j) => level(s, p.at + j)))))),
    h('section', { class: 'wm-last' }, h('div', {}, h('h2', {}, boss.name), h('p', {}, boss.says)), h('a', { class: 'btn go', id: 'node-boss', href: `#${c.id}/boss` }, boss.won ? 'Play it again' : boss.open ? 'To the final boss' : 'Look at the door')),
  ];
}
