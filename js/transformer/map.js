// The level map of "How a Transformer works": a cut through the moon. On top is its surface, below it a secret base with one room for each level, and in the core the final boss.
// Glass tubes connect the rooms, and in them travels what the lessons make of the sentence: words, then numbers, then guesses. What moves inside the rooms is drawn by moon.js.
import { h, P, calm } from '../lib/ui.js';
import { play } from '../lib/sound.js';
import { defs } from './art.js';
import { alive, tubes } from './moon.js';

function art(markup, cls) {
  const node = h('span', { class: cls, 'aria-hidden': true });
  node.innerHTML = markup;
  return node;
}
const jump = (target, block = 'center') => {
  target.scrollIntoView({ block, behavior: calm() ? 'instant' : 'smooth' });
  target.focus({ preventScroll: true });
};
const lock = '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M7 12V8a5 5 0 0 1 10 0v4" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
const back = (href, label) => h('a', { class: 'tf-back', href, 'aria-label': label, title: label }, '←');
const number = (i) => String(i + 1).padStart(2, '0'), many = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`;
const src = (name) => `art/moon/${name}.webp`;

export function chart({ c, seen, next, opened, beadsOf, total, boss, days }) {
  const n = opened(c.stations), levels = [...c.stations, boss], here = next || (boss.open ? boss : c.stations.at(-1)), first = c.stations[0];
  const info = h('dialog', { class: 'tf-info', 'aria-label': 'About this course' },
    h('button', { 'aria-label': 'Close', onclick: (e) => e.target.closest('dialog').close() }, '×'),
    h('h2', {}, 'About this course'), h('p', {}, `${c.sentence} ___`), h('p', {}, c.intro),
    h('b', {}, 'Each game awards up to three beads.'), days > 1 && h('p', {}, `${days} days in a row.`), h('p', { class: 'small' }, 'The moon base was painted with an AI, Nano Banana. Our own code makes it move.'));

  /* ---------- the rooms ---------- */
  const rooms = levels.map((s, i) => {
    const end = s === boss, now = s === here && !boss.won, locked = end && !boss.open, done = end ? !!boss.won : seen(s), beads = end ? boss.won : beadsOf(s.id), most = end ? 3 : (s.games?.length || 1) * 3;
    const status = locked ? 'Locked' : now ? (n ? 'Continue' : 'Start here') : done ? 'Visited' : '';
    const picture = end ? 'core' : s.id, img = h('img', { src: src(picture), srcset: `${src(`${picture}-s`)} 720w, ${src(picture)} 1200w`, sizes: '(max-width: 760px) 108vw, 57vw', width: 1200, height: 900, alt: '', loading: i > 1 ? 'lazy' : null, decoding: 'async', draggable: 'false' });
    const canvas = h('canvas', { class: 'mo-live' });
    const link = h('a', { class: `mo-room ${done ? 'done' : now ? 'now' : locked ? 'locked' : 'todo'}${now ? ' here' : ''}${end ? ' core' : ''}`, id: `node-${s.id}`, href: `#transformer/${s.id}`, 'aria-current': now ? 'step' : null, onclick: () => play('tap') },
      h('span', { class: 'mo-cave', 'aria-hidden': true }, img, canvas),
      h('span', { class: 'mo-plate' }, h('span', { class: 'mo-num' }, locked ? art(lock, 'mo-lock') : String(i + 1)),
        h('span', { class: 'mo-text' }, h('b', {}, s.name), h('span', { class: 'mo-teach' }, end ? boss.says : s.teaches),
          h('span', { class: 'mo-facts' }, status && h('em', {}, status, now && ' →'), beads ? h('span', { class: 'mo-beads', role: 'img', 'aria-label': `${beads} of ${most} beads` }, `${beads} / ${most}`) : null))));
    link.room = { id: picture, canvas, lit: done || now }; return link;
  });
  let at = 0;
  const chapters = c.sections.map(([name, count], k) => { const from = at, list = c.stations.slice(from, at += count); return h('li', { class: 'mo-layer', style: `--k:${k}`, value: null }, h('h2', { id: `mo-${k}`, tabindex: -1 }, h('small', {}, `Chapter ${k + 1}`), name, h('span', { class: 'mo-meter', role: 'img', 'aria-label': `${opened(list)} of ${count} visited` }, list.map((s) => h('i', { class: seen(s) ? 'on' : '' })))), h('ol', { start: from + 1 }, rooms.slice(from, at).map((r, j) => h('li', { style: `--i:${from + j}` }, r)))); });
  const pipes = h('div', { class: 'mo-pipes', 'aria-hidden': true }), rock = h('ol', { class: 'mo-rock' }, chapters, h('li', { class: 'mo-end' }, rooms.at(-1)));
  rock.prepend(h('li', { class: 'mo-hold', role: 'presentation' }, pipes));

  /* ---------- the surface ---------- */
  const go = h('a', { class: 'mo-go', href: `#transformer/${here.id}`, onclick: () => play('tap') }, n ? h('span', {}, h('small', {}, boss.won ? 'Once more' : 'Continue'), here.name) : h('span', {}, h('small', {}, 'Start here'), first.name), h('i', { 'aria-hidden': true }, '→'));
  const top = h('header', { class: 'mo-top' }, h('picture', { 'aria-hidden': true }, h('source', { media: '(max-width: 760px)', srcset: src('top-s') }), h('img', { src: src('top'), width: 2400, height: 1029, alt: '', fetchpriority: 'high', draggable: 'false' }), h('canvas', { class: 'mo-sky' })),
    h('div', { class: 'mo-hello' }, h('h1', {}, c.question), h('p', { class: 'mo-gap' }, `${c.sentence} `, h('b', { 'aria-label': 'blank' }, '?')), P(c.intro, 'mo-intro'), h('div', { class: 'mo-start' }, go, h('button', { class: 'mo-down', onclick: () => jump(rooms[levels.indexOf(here)]) }, 'Look into the moon', h('i', { 'aria-hidden': true }, '↓')))));

  /* ---------- the bar on top, and the lift at the side ---------- */
  const menu = h('details', { class: 'tf-menu' }, h('summary', {}, 'Chapters'),
    h('div', {}, chapters.map((_, k) => h('button', { onclick: () => { menu.open = false; jump(rock.querySelector(`#mo-${k}`), 'start'); } }, `${number(k)}  ${c.sections[k][0]}`)), h('button', { onclick: () => { menu.open = false; jump(rooms.at(-1)); } }, '★  Final boss')));
  menu.addEventListener('toggle', () => { if (menu.open) document.addEventListener('pointerdown', (e) => { if (!menu.contains(e.target)) menu.open = false; }, { once: true }); });
  menu.addEventListener('focusout', (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.open = false; });
  const stops = levels.map((s, i) => h('button', { class: rooms[i].className.replace('mo-room', '').trim(), title: s.name, 'aria-label': `Go to level ${i + 1}: ${s.name}`, onclick: () => jump(rooms[i]) }, h('span', {}, s.name))), cabin = h('i', { class: 'mo-cabin', 'aria-hidden': true }), lift = h('nav', { class: 'mo-lift no-voice', 'aria-label': 'All levels' }, h('div', {}, cabin, stops));

  const map = h('div', { class: 'tf-map mo' }, top, h('div', { class: 'mo-body no-voice' }, rock), lift);
  requestAnimationFrame(() => { if (map.isConnected) { tubes({ map, rock, pipes, rooms, top, reached: n + (boss.won ? 1 : 0) }); alive({ map, rooms, lift, cabin, stops }); } });

  // keep the player's place on the way back from a level, including browser Back
  const previous = document.querySelector('.tf-level')?.dataset.station, returning = rooms.find((r) => r.id === `node-${previous}`);
  if (returning) requestAnimationFrame(() => { if (!returning.isConnected) return; returning.scrollIntoView({ block: 'center' }); returning.focus({ preventScroll: true }); });
  return [art(defs, 'tf-defs'), info,
    h('div', { class: 'tf-bar no-voice' }, back('#home', 'All courses'), h('b', { class: 'tf-name' }, c.name),
      h('button', { class: 'tf-about', 'aria-label': 'About this course', onclick: () => info.showModal() }, 'i'),
      h('button', { class: 'tf-progress', onclick: () => jump(rooms[levels.indexOf(here)]), title: 'Find my level' }, `${n} / ${c.stations.length} visited`),
      h('span', { class: 'tf-score', title: 'Beads earned' }, many(total, 'bead')), menu),
    map];
}

export function levelHeader(c,i,body) {
  const station = c.stations[i] || c.boss;
  const title = body.querySelector('h1')?.textContent || station.name;
  const banner = title === station.name
    ? (station === c.boss ? 'Bonus level' : 'Level '+number(i)+' of '+c.stations.length)
    : 'Level '+number(i)+'  ·  '+station.name;
  const shortcuts = [...body.querySelectorAll('.film,.game,.qcards')];
  let game=0;
  body.classList.add('first-level');      // the look that began on level 1
  return h('header',{class:'tf-level','data-station':station.id},art(defs,'tf-defs'),
    h('a',{href:'#transformer'},'← Level map'),
    h('strong',{},banner),
    shortcuts.length>0 && h('nav',{'aria-label':'Jump to activity'},shortcuts.map(el=>{
      const label=el.matches('.film')?'▶ Film':el.matches('.game')?'Game '+(++game):'Quiz';
      return h('button',{onclick:()=>{el.tabIndex=-1; jump(el,'start');}},label);
    })));
}
