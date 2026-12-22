// The front of Edulater: the home page, and each course as a path of stations. Styles: css/home.css.
import { COURSES } from './courses.js';
import { MARKS } from './marks.js';
import { look } from './look.js';
import { progress } from './lib/progress.js';
import { streak } from './lib/streak.js';

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) el.setAttribute(k, v);
  el.append(...kids.flat().filter((k) => k != null && k !== false));
  return el;
}
const load = (c, s) => import(`./${c.folder}/${s.id}.js`);
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;

// what the visitor has done, from progress.js
const seen = (s) => !!progress.get().seen[s.id];
const nextOf = (c) => c.stations.find((s) => !seen(s));
const opened = (list) => list.filter(seen).length;
const beadsOf = (id) => Object.entries(progress.get().beads).filter(([g]) => g === id || g.startsWith(`${id}-`)).reduce((a, [, n]) => a + n, 0);
const beadsIn = (c) => c.stations.reduce((a, s) => a + beadsOf(s.id), 0);
const goOn = (c) => { const n = nextOf(c); return !opened(c.stations) ? [`#${c.id}`, 'Start learning'] : n ? [`#${c.id}/${n.id}`, `Continue with ${n.name}`] : [`#${c.id}/interview`, 'Take the interview again']; };

const coin = (c, s) => { const el = h('span', { class: `f-coin ${s === nextOf(c) ? 'f-now' : seen(s) ? 'f-done' : 'f-todo'}`, 'aria-hidden': 'true' }); el.innerHTML = MARKS[s.id] || ''; return el; };      // our own drawings
const press = ([to, text]) => h('a', { class: 'f-press', href: to }, text);

/* ---------- the home page ---------- */

export function home() {
  const c0 = COURSES[0], n0 = opened(c0.stations);
  return [
    h('section', { class: 'f-hero' },
      h('div', {}, h('h1', {}, 'Learn how things work by playing with them'),
        h('p', { class: 'lede' }, 'First up: the AI behind chatbots. Take a real one apart, one small game at a time.'),
        h('div', { class: 'f-row' }, press(goOn(c0)), n0 ? h('a', { class: 'f-link', href: `#${c0.id}` }, 'See all stations') : null)),
      look()),
    ...COURSES.map((c) => { const n = opened(c.stations); return h('section', { class: 'f-course' },
      h('div', { class: 'f-course-top' }, h('div', {}, h('h2', {}, h('a', { href: `#${c.id}` }, c.name)), h('p', {}, c.about)), h('p', { class: 'f-count' }, n ? `${n} of ${c.stations.length} stations, ${many(beadsIn(c), 'bead', 'beads')}` : `${c.stations.length} stations`)),
      h('ol', { class: 'f-shelf' }, c.stations.map((s) => h('li', {}, h('a', { href: `#${c.id}/${s.id}` }, coin(c, s), h('span', {}, s.name))))));
    }),
    h('section', { class: 'f-films' }, h('h2', {}, 'Every idea starts with a short film'),
      h('ul', {}, [['tokens', 'Tokens'], ['attention', 'Attention'], ['training', 'Training']].map(([id, name]) => h('li', {}, h('a', { href: `#${c0.id}/${id}` }, h('img', { src: `film/${id}.jpg`, alt: '', width: 1280, height: 720, loading: 'lazy' }), h('b', {}, name)))))),
    h('p', { class: 'f-later' }, 'More courses will follow. You don’t need an account: your progress stays in this browser.'),
  ];
}
export const countReady = async () => {};      // nothing to mark on the home page

/* ---------- a course: its stations as a path ---------- */

// the course's sentence as beads on a string, with its last word missing
const gapped = (text) => h('ul', { class: 'string', 'aria-label': `${text}, blank` }, text.split(' ').map((w) => h('li', {}, h('span', {}, w))), h('li', { class: 'gap' }, h('span', {}, '?')));

const BEND = [0, 36, 56, 28];
export function course(c, crumbs) {
  const next = nextOf(c), n = opened(c.stations), days = streak();
  let at = 0;
  const parts = (c.sections || [[c.name, c.stations.length]]).map(([name, count]) => { const first = at; at += count; return { name, first, list: c.stations.slice(first, at) }; });
  const stop = (s, i, j) => { const b = beadsOf(s.id), now = s === next; return h('li', { style: `--x:${BEND[j % 4]}px` }, h('a', { class: 'f-stop', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, coin(c, s),
    h('span', {}, h('b', {}, s.name), h('span', { class: 'f-teach' }, s.teaches), now ? h('em', {}, n ? 'You’re here' : 'Start here') : b ? h('em', {}, many(b, 'bead', 'beads')) : null))); };
  return [
    crumbs,
    h('header', { class: 'f-head' }, h('h1', {}, c.question), gapped(c.sentence), h('p', { class: 'lede' }, c.intro)),
    h('div', { class: 'f-split' },
      h('div', {}, parts.map((p, k) => h('section', { class: 'f-part' }, h('h2', {}, h('small', {}, `Section ${k + 1}`), p.name), h('ol', { class: 'f-path' }, p.list.map((s, j) => stop(s, p.first + j, j)))))),
      h('aside', { class: 'f-side' }, press(goOn(c).map((x, i) => (!n && !i ? `#${c.id}/${c.stations[0].id}` : x))),
        parts.map((p) => { const d = opened(p.list), t = p.list.length; return h('div', { class: 'f-tally' }, h('span', {}, p.name), h('b', {}, `${d} of ${t}`), h('i', { role: 'progressbar', 'aria-label': p.name, 'aria-valuemin': 0, 'aria-valuemax': t, 'aria-valuenow': d }, d ? h('u', { style: `width:${(d / t) * 100}%` }) : null)); }),
        h('p', {}, `${many(beadsIn(c), 'bead', 'beads')} won. ${days > 1 ? `${days} days in a row.` : 'Each game gives up to three.'}`))),
  ];
}
// mark stations that aren't built yet
export async function markReady(c) {
  for (const s of c.stations) {
    const { ready } = await load(c, s), a = document.querySelector(`#node-${s.id}`);
    if (!ready && a) a.lastChild.append(h('em', {}, 'Not built yet'));
  }
}
