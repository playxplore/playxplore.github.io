// The course page of "How AWS, Azure and Google Cloud work": a ship in the evening. Every level that was opened loads one more box onto it. Below, the levels stand on the quay, their names painted on the sides.
// The pictures are computed by tools/light/make.py (cloud-…), and js/cloud/ship.js says where every level's place is in them.
import { ART, PHONE, clouds, picture } from './kit.js';
import { placeOf } from './ship.js';
import { h } from '../lib/ui.js';

const pct = (v) => `${(v * 100).toFixed(3)}%`, COLOUR = [0, 1, 3, 2, 4, 5];
// one place on the ship: a piece of the picture in which everything is loaded. Small letters: big windows, capitals: phones
const spot = (n) => ['wide', 'tall'].map((shape) => { const [x, y, w, g] = placeOf(shape, n), a = (k) => (shape === 'tall' ? k.toUpperCase() : k); return `--${a('x')}:${pct(x)};--${a('y')}:${pct(y)};--${a('w')}:${pct(w)};--${a('h')}:${pct(g)};--${a('sw')}:${pct(1 / w)};--${a('sh')}:${pct(1 / g)};--${a('px')}:${pct(x / (1 - w))};--${a('py')}:${pct(y / (1 - g))}`; }).join(';');
const ship = (list, seen, here) => { const n = list.filter(seen).length; return h('div', { class: 'cl-ship', role: 'img', 'aria-label': `The ship: ${n} of ${list.length} places are loaded`, style: `--full:url("${ART('ship-wide-full')}");--FULL:url("${ART('ship-tall-full')}")` }, h('picture', {}, h('source', { media: PHONE, srcset: ART('ship-tall'), width: 1080, height: 410 }), h('img', { src: ART('ship-wide'), alt: '', width: 2400, height: 361 })), list.map((s, i) => h('i', { class: seen(s) ? 'in' : s === here ? 'next' : '', style: spot(i) }))); };

export async function chart({ c, crumbs, seen, next, opened, boss, days, goOn }) {
  const done = opened(c.stations), more = next || !c.stations.some((s) => s.soon), [to, text] = goOn(c), here = next || (c.stations.some((s) => s.soon) ? c.stations.findLast(seen) : boss);
  const box = (s, n, wide) => { const now = s === here, been = seen(s), style = `--k:${COLOUR[(n + Math.floor(n / 6)) % 6]}`, inner = [h('i', { 'aria-hidden': 'true' }, String(n + 1)), h('span', { class: 'cl-name' }, h('b', {}, h('span', { class: 'cl-hide' }, `Level ${n + 1}: `), s.name), h('span', {}, s.teaches), now ? h('em', {}, done ? 'You’re here' : 'Start here') : been ? h('em', {}, 'Opened') : s.soon ? h('em', { class: 'soon' }, 'Not built yet') : null)];
    return h('li', { class: `${wide ? 'wide' : ''} ${now ? 'now' : been ? 'done' : ''}` }, s.soon ? h('div', { class: 'cl-box soon', style }, inner) : h('a', { class: 'cl-box', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null, style }, inner)); };
  // three beside each other, and what's left over stands below in twos, like longer boxes under shorter ones
  const rows = (k) => { const twos = (3 - (k % 3)) % 3; return (i) => i >= k - twos * 2; };
  let from = 0; const parts = c.sections.map(([name, count], k) => { const first = from, wide = rows(count); from += count; return h('section', { class: 'cl-part' }, h('h2', {}, h('small', {}, `Part ${k + 1}`), name), h('ol', { start: first + 1 }, c.stations.slice(first, from).map((s, i) => box(s, first + i, wide(i))))); });
  const head = h('header', { class: 'cl-head' }, picture('cl-back', 'head'), crumbs, h('div', { class: 'cl-say' }, h('h1', {}, c.name), h('p', { class: 'lede' }, c.intro), clouds('Which cloud do you want to follow? You can change it at any time'), h('p', { class: 'cl-go' }, h('a', { class: 'btn go', href: done ? to : `#${c.id}/${c.stations[0].id}` }, done && more ? text : 'Start with level 1'), done ? h('span', {}, `${done} of ${c.stations.length} levels opened.${days > 1 ? ` ${days} days in a row.` : ''}`) : null)));
  const last = h('section', { class: 'cl-part cl-last' }, h('h2', {}, h('small', {}, 'At the end'), boss.name), h('p', {}, boss.teaches), c.stations.some((s) => s.soon) ? h('p', { class: 'cl-wait' }, 'Not built yet') : h('p', {}, h('a', { class: 'btn go', id: 'node-boss', href: `#${c.id}/boss` }, boss.won ? 'Play it again' : 'Go to the final boss')));
  return [head, h('div', { class: 'cl-sea' }, h('p', {}, `${c.stations.length} levels, ${c.stations.length} places on the ship. Every level you open loads one more.`), ship(c.stations, seen, here), h('div', { class: 'cl-water', 'aria-hidden': 'true' })), h('div', { class: 'cl-yard no-voice' }, parts, last)];
}
