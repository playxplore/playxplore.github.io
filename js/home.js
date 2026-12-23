// The front of Edulater: the home page, and each course as a path of stations. Styles: css/home.css.
import { COURSES } from './courses.js';
import { MARKS } from './marks.js';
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
const nextOf = (c) => c.stations.find((s) => !seen(s) && !s.soon), built = (c) => c.stations.filter((s) => !s.soon);      // soon: not built yet
const opened = (list) => list.filter(seen).length;
const beadsOf = (id) => Object.entries(progress.get().beads).filter(([g]) => g === id || (g.startsWith(`${id}-`) && !g.endsWith('-boss'))).reduce((a, [, n]) => a + n, 0);
const beadsIn = (c) => c.stations.reduce((a, s) => a + beadsOf(s.id), 0) + bossOf(c).won;
// the final boss: locked until the interview went perfectly, then open (now), then beaten
const bossOf = (c) => { const p = progress.get(), won = p.beads[c.boss.won] || 0, open = !!(p.open?.[c.boss.key] || won); return { ...c.boss, won, open, state: won ? 'done' : open ? 'now' : 'todo', says: open ? c.boss.teaches : 'Get all eight interview questions right in one go to unlock it.' }; };
const goOn = (c) => { const n = nextOf(c); return !opened(c.stations) ? [`#${c.id}`, 'Start learning'] : n ? [`#${c.id}/${n.id}`, `Continue with ${n.name}`] : c.stations.some((s) => s.soon) ? [`#${c.id}/${built(c).at(-1).id}`, `Visit ${built(c).at(-1).name} again`] : bossOf(c).state === 'now' ? [`#${c.id}/boss`, 'Face the final boss'] : [`#${c.id}/${c.stations.at(-1).id}`, 'Take the interview again']; };

const coin = (c, s) => { const el = h('span', { class: `f-coin ${s === nextOf(c) ? 'f-now' : seen(s) ? 'f-done' : 'f-todo'}`, 'aria-hidden': 'true' }); el.innerHTML = MARKS[s.id] || ''; return el; };      // our own drawings
const bossCoin = (b) => { const el = h('span', { class: `f-coin f-${b.state}`, 'aria-hidden': 'true' }); el.innerHTML = MARKS[b.open ? 'boss' : 'lock']; return el; };
const press = ([to, text]) => h('a', { class: 'f-press', href: to }, text);

/* ---------- the home page: choose a course, nothing else ---------- */
const SHOWN = COURSES.filter((c) => !c.hidden);      // hidden: still being built

export function home() {
  const two = (n) => String(n).padStart(2, '0');
  return [h('section', { class: 'hm' }, h('h1', {}, 'Choose a course'),
    h('ul', { class: 'hm-list' }, SHOWN.map((c, i) => { const n = opened(c.stations), all = c.stations.length; return h('li', {}, h('a', { class: 'hm-course', href: `#${c.id}` },
      h('span', { class: 'hm-screen' }, h('img', { src: `js/home/still-${c.id}.webp`, alt: '', fetchpriority: 'high' }),
        h('span', { class: 'hm-text' }, h('small', {}, `${two(i + 1)} / ${two(SHOWN.length)}${n ? `  ·  ${n} of ${all} opened` : ''}`), h('b', {}, c.name), h('span', { class: 'hm-line' }, c.line))))); })))];
}
// The ribbon and the 3D scenes draw everything, the names too. If they need longer than a moment, or if a device has no 3D graphics, stills of the same
// scenes take their place. (A new still: open the page on localhost and save what document.querySelector('.hm-3d').test.still(0) returns.)
export async function lively() {
  const root = document.querySelector('.hm'); if (!root) return;
  const stills = async () => { await Promise.all([...root.querySelectorAll('.hm-screen img')].map((i) => i.decode().catch(() => {}))); if (!root.classList.contains('hm-live')) root.classList.add('hm-still'); }, late = setTimeout(stills, 450);
  try { const { stage } = await import('./home/stage.js'); if (root.isConnected) await stage(root, SHOWN, stills); } catch (e) { stills(); throw e; } finally { clearTimeout(late); }
}

/* ---------- a course: its stations as a path ---------- */

// the course's sentence as beads on a string, with its last word missing
const gapped = (text) => h('ul', { class: 'string', 'aria-label': `${text}, blank` }, text.split(' ').map((w) => h('li', {}, h('span', {}, w))), h('li', { class: 'gap' }, h('span', {}, '?')));

const BEND = [0, 36, 56, 28];
export async function course(c, crumbs) {
  const next = nextOf(c), n = opened(c.stations), days = streak();
  if (c.id === 'transformer') return (await import('./transformer/map.js')).chart({ c, seen, next, opened, beadsOf, total: beadsIn(c), boss: bossOf(c), days });
  if (c.chart) return (await import('./rag/chart.js')).chart({ c, h, crumbs, seen, next, opened, beadsOf, total: beadsIn(c), boss: bossOf(c), shells: (n) => many(n, ...c.prize), days, goOn });      // a course can have its own kind of path
  if (c.stem) return (await import('./learn/stem.js')).chart({ c, h, crumbs, seen, next, opened, beadsOf, total: beadsIn(c), boss: bossOf(c), seeds: (n) => many(n, ...c.prize), days, goOn });
  let at = 0; const boss = bossOf(c);
  const parts = (c.sections || [[c.name, c.stations.length]]).map(([name, count]) => { const first = at; at += count; return { name, first, list: c.stations.slice(first, at) }; });
  const stop = (s, i, j) => { const b = beadsOf(s.id), now = s === next; return h('li', { style: `--x:${BEND[j % 4]}px` }, h('a', { class: 'f-stop', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, coin(c, s),
    h('span', {}, h('b', {}, s.name), h('span', { class: 'f-teach' }, s.teaches), now ? h('em', {}, n ? 'You’re here' : 'Start here') : b ? h('em', {}, many(b, 'bead', 'beads')) : null))); };
  const last = h('li', { style: `--x:${BEND[parts.at(-1).list.length % 4]}px` }, h('a', { class: 'f-stop', id: 'node-boss', href: `#${c.id}/boss`, 'aria-current': boss.state === 'now' && !next ? 'step' : null }, bossCoin(boss),
    h('span', {}, h('b', {}, boss.name), h('span', { class: 'f-teach' }, boss.says), h('em', {}, !boss.open ? 'Locked' : boss.won ? many(boss.won, 'bead', 'beads') : 'Open'))));
  return [
    crumbs,
    h('header', { class: 'f-head' }, h('h1', {}, c.question), c.ask ? h('p', { class: 'f-ask' }, c.ask) : gapped(c.sentence), h('p', { class: 'lede' }, c.intro)),
    h('div', { class: 'f-split' },
      h('div', {}, parts.map((p, k) => h('section', { class: 'f-part' }, h('h2', {}, h('small', {}, `Section ${k + 1}`), p.name), h('ol', { class: 'f-path' }, p.list.map((s, j) => stop(s, p.first + j, j)), k === parts.length - 1 && last)))),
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
