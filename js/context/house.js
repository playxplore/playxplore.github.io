// The course page of "Context engineering": the whole theatre, with the real terms on its signs, a playbill, and below it the programme with all levels.
import { h, P } from '../lib/ui.js';
import { stage } from './stage.js';

const SIGNS = [['Dynamic filters', 'Only what fits comes down', 79, 6, 'hang wide'], ['Long-term memory', 'Kept for later', 84.5, 28, 'wide'], ['Compaction', 'A long history becomes a short summary', 60, 84, 'wide']];
export async function chart({ c, crumbs, seen, next, opened, boss, goOn }) {
  const n = opened(c.stations), S = stage({ full: true }), first = goOn(c), start = next || c.stations[0]; let i = 0;
  S.put('order', true, { pic: 'sheet', name: 'Order', place: 1 }); S.put('rule', true, { pic: 'book', name: 'Current rule', place: 2 }); S.pose('read'); S.count('All the text the model can read right now');
  for (const [name, says, x, y, cls] of SIGNS) S.firstChild.append(h('div', { class: `ce-plate ${cls}`, style: `left:${x}%;top:${y}%` }, h('b', { text: name }), h('small', { text: says })));
  const act = ([name, count], k) => { const at = i; i += count; return h('section', { class: 'ce-act' }, h('h2', {}, h('small', { text: `Part ${k + 1}` }), name), h('ol', { start: at + 1 }, c.stations.slice(at, at + count).map((s, j) => { const now = s === next, says = s.soon ? 'Not built yet' : now ? (n ? 'You’re here' : 'Start here') : seen(s) ? 'Visited' : 'Open'; return h('li', { class: s.soon ? 'soon' : now ? 'now' : seen(s) ? 'done' : '' }, h('a', { id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, h('b', { class: 'no', text: String(at + j + 1) }), h('span', {}, h('strong', { text: s.name }), h('span', { text: s.teaches }), h('em', { text: says })))); }))); };
  return [h('div', { class: 'ce-front' }, S, h('div', { class: 'ce-bill' }, crumbs, h('h1', { text: c.name }), h('p', { class: 'big', text: c.question }), P(c.intro), h('a', { class: 'btn go', href: n && next ? first[0] : `#${c.id}/${start.id}`, text: n && next ? first[1] : 'Start with level 1' }))),
    h('div', { class: 'ce-programme' }, c.sections.map(act), h('section', { class: 'ce-act last' }, h('h2', {}, h('small', { text: 'At the end' }), boss.name), h('ol', {}, h('li', { class: boss.soon ? 'soon' : boss.state }, h('a', { id: 'node-boss', href: `#${c.id}/boss` }, h('b', { class: 'no', text: '★' }), h('span', {}, h('strong', { text: 'Opening night' }), h('span', { text: c.boss.teaches }), h('em', { text: boss.soon ? 'Not built yet' : boss.won ? 'Won' : 'Open' }))))))),
    h('p', { class: 'ce-credit', text: 'The Lantern Theatre is made up. The pictures were painted with an AI, Nano Banana.' })];
}
