// The course page of "How to build and ship an AI app": an airship in its hangar, early in the morning. It starts as a bare frame, and every finished part of the course builds on.
// The pictures are computed (art/ship/README.txt).
import { h } from '../lib/ui.js';

export const ART = (name) => new URL(`art/ship/${name}.webp`, document.baseURI).href;
// what each part of the course adds to the ship, and what the picture of it shows
const ADDS = [['the gas bags', 'The steel frame of an airship. Big gas bags hang inside it'], ['the cabin', 'A wooden cabin with lit windows under the frame, and a ladder up to it'], ['the first canvas', 'Canvas covers the front of the ship. Behind it, you still see the frame'], ['the engines', 'An engine with a big wooden propeller, below the hull'], ['the rest of the canvas', 'The finished airship, seen from the side']];

export async function chart({ c, crumbs, seen, next, opened, boss, days, goOn }) {
  const n = opened(c.stations), [to, text] = goOn(c); let from = 0;
  const parts = c.sections.map(([name, count], i) => { const first = from; from += count; const list = c.stations.slice(first, from); return { name, i, first, list, done: list.every(seen) }; });
  const state = parts.filter((p) => p.done).length, first = c.stations.find((s) => !s.soon);
  const level = (s, k) => {
    const now = s === next, been = seen(s);
    return h('li', { class: now ? 'now' : been ? 'done' : s.soon ? 'soon' : '' }, h('a', { class: 'sh-level', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null },
      h('i', { 'aria-hidden': 'true', text: String(k + 1) }), h('span', {}, h('b', {}, h('span', { class: 'sh-hide' }, `Level ${k + 1}: `), s.name), h('span', { class: 'sh-teach' }, s.teaches), now ? h('em', { class: 'here' }, n ? 'You’re here' : 'Start here') : been ? h('em', { class: 'sh-been' }, 'Opened') : null)));
  };
  const section = (p) => h('section', { class: 'sh-part' },
    h('figure', {}, h('img', { src: ART(`part-${p.i + 1}`), alt: ADDS[p.i][1], width: 960, height: 640, loading: p.i ? 'lazy' : null }), h('figcaption', {}, p.done ? `Built: ${ADDS[p.i][0]}` : `This part adds ${ADDS[p.i][0]}`)),
    h('div', { class: 'sh-levels no-voice' }, h('h2', {}, h('small', {}, `Part ${p.i + 1}`), p.name), h('ol', { start: p.first + 1 }, p.list.map((s, j) => level(s, p.first + j)))));
  const ship = h('picture', { class: 'sh-ship' }, h('source', { media: '(max-width: 760px)', srcset: ART(`tall-${state}`) }), h('img', { src: ART(`wide-${state}`), alt: state === 5 ? 'The finished airship in its hangar' : 'An airship in its hangar. It isn’t finished yet', fetchpriority: 'high' }));
  return [
    h('header', { class: 'sh-head' }, ship, crumbs, h('div', { class: 'sh-say' },
      h('div', {}, h('h1', {}, c.name), h('p', { class: 'lede' }, c.intro)),
      h('div', { class: 'sh-go' }, h('a', { class: 'btn go', href: n ? to : `#${c.id}/${first.id}` }, n ? text : `Start with level ${c.stations.indexOf(first) + 1}`), n ? h('p', {}, `${n} of ${c.stations.length} levels opened.${days > 1 ? ` ${days} days in a row.` : ''}`) : null))),
    h('p', { class: 'sh-lead' }, `${c.stations.length} levels, one real app. Every part you finish builds the airship. At the end, the doors open and it flies.`),
    ...parts.map(section),
    h('section', { class: 'sh-last' }, h('div', {}, h('h2', {}, boss.name), h('p', {}, boss.says)), h('a', { class: 'btn', id: 'node-boss', href: `#${c.id}/boss` }, boss.won ? 'Play it again' : 'Launch day')),
  ];
}
