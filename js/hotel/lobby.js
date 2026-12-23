// The course page of "SQL basics": the wall behind the front desk. Every level is a box in the key rack, every chapter a shelf. So the page is a table itself.
import { h, P, calm } from '../lib/ui.js';
import { actor, pic } from './parts.js';
import { ask } from './db.js';

export function chart({ c, crumbs, seen, next, opened, beadsOf, total, boss, days, goOn }) {
  const n = opened(c.stations); let at = 0;
  const box = (s, i) => {
    const done = seen(s), now = s === next, b = beadsOf(s.id);
    return h('li', { style: `--i:${i}` }, h('a', { class: `hh-box ${now ? 'now' : done ? 'done' : 'todo'}`, id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null },
      h('span', { class: 'hh-hang', 'aria-hidden': 'true' }, h('img', { src: pic('o-key'), alt: '', loading: 'lazy', draggable: 'false' }), h('b', { text: String(i + 1) })),
      h('span', { class: 'hh-label' }, h('b', { text: s.name }), h('span', { text: s.teaches }), h('em', { text: now ? (n ? 'You’re here' : 'Start here') : b ? `${b} ${b === 1 ? 'key' : 'keys'} won` : done ? 'Visited' : '' }))));
  };
  const shelves = c.sections.map(([name, count], k) => { const first = at; at += count; return h('section', { class: 'hh-shelf' }, h('h2', {}, h('small', { text: `Shelf ${k + 1}` }), name), h('ol', { class: 'no-voice' }, c.stations.slice(first, at).map((s, j) => box(s, first + j)), Array.from({ length: 4 - count }, () => h('li', { class: 'none', 'aria-hidden': 'true' }, h('img', { src: pic('o-hook'), alt: '', loading: 'lazy' }))))); });
  const man = actor('heron-bow'), first = goOn(c), status = h('p', { class: 'hh-tonight no-voice', role: 'status' }), last = h('a', { class: `hh-suite ${boss.state}`, id: 'node-boss', href: `#${c.id}/boss` }, h('img', { src: pic('hall'), alt: '', loading: 'lazy' }), h('span', {}, h('small', { text: 'Suite 312' }), h('b', { text: boss.name }), h('span', { text: boss.says }), h('em', { text: !boss.open ? 'Locked' : boss.won ? `Solved. ${boss.won} ${boss.won === 1 ? 'key' : 'keys'}` : 'The door is open' })));
  const rack = h('div', { class: 'hh-rack' }, h('div', { class: 'hh-crown', 'aria-hidden': 'true' }), shelves), root = h('div', { class: 'hh-lobby' }, h('div', { class: 'hh-wall', 'aria-hidden': 'true' }, h('img', { src: pic('lobby'), alt: '', fetchpriority: 'high' })), crumbs,
    h('header', { class: 'hh-welcome' }, h('div', {}, h('h1', { text: c.question }), h('p', { class: 'hh-date', text: c.ask }), P(c.intro, 'lede'), h('div', { class: 'row' }, h('a', { class: 'btn go', href: n ? first[0] : `#${c.id}/${c.stations[0].id}`, text: n ? first[1] : 'Go behind the desk' }), h('p', { class: 'hh-log', text: n || total ? `${n} of ${c.stations.length} levels visited, ${total} ${total === 1 ? 'key' : 'keys'} won.${days > 1 ? ` ${days} nights in a row.` : ''}` : 'Every game gives up to three keys.' }))), man), status, rack, last);
  if (!calm()) { rack.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = rack.getBoundingClientRect(); rack.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -2.4}deg`); rack.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 3}deg`); }); rack.addEventListener('pointerleave', () => { rack.style.setProperty('--rx', '0deg'); rack.style.setProperty('--ry', '0deg'); }); rack.addEventListener('pointerover', (e) => { const b = e.target.closest('.hh-box'); if (b) man.mood(b.classList.contains('now') ? 'heron-key' : 'heron-point'); }); rack.addEventListener('pointerleave', () => man.mood('heron-bow')); }
  // the first real answer of the course: how the hotel is doing tonight
  ask("SELECT count(*), (SELECT count(*) FROM keylog WHERE back_at IS NULL) FROM rooms").then((r) => { if (!r.error) status.textContent = `The night book says: ${r.rows[0][0]} rooms, and ${r.rows[0][1]} key missing.`; });
  return [root];
}
