// The front of PlayXplore: the home page, and each course as a path of stations. Styles: css/home.css.
import { COURSES } from './courses.js';
import { MARKS } from './marks.js';
import { progress } from './lib/progress.js';
import { streak } from './lib/streak.js';
import { wall } from './home/wall.js';
import { row } from './home/row.js';

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) el.setAttribute(k, v);
  el.append(...kids.flat().filter((k) => k != null && k !== false));
  return el;
}
const load = (c, s) => import(`./${c.folder}/${s.id}.js`);

// what the visitor has done, from progress.js
const seen = (s) => !!progress.get().seen[s.id];
const nextOf = (c) => c.stations.find((s) => !seen(s) && !s.soon), built = (c) => c.stations.filter((s) => !s.soon);      // soon: not built yet
const opened = (list) => list.filter(seen).length;
// the final boss: locked until the interview went perfectly, then open (now), then beaten
const bossOf = (c) => { const p = progress.get(), won = p.beads[c.boss.won] || 0, open = !!(progress.bossOpen(c.boss.key) || won); return { ...c.boss, won, open, state: won ? 'done' : open ? 'now' : 'todo', says: open ? c.boss.teaches : 'Get all eight interview questions right in one go to unlock it.' }; };
const goOn = (c) => { const n = nextOf(c); return !opened(c.stations) ? [`#${c.id}`, 'Start learning'] : n ? [`#${c.id}/${n.id}`, `Continue with ${n.name}`] : c.stations.some((s) => s.soon) ? [`#${c.id}/${built(c).at(-1).id}`, `Visit ${built(c).at(-1).name} again`] : bossOf(c).state === 'now' ? [`#${c.id}/boss`, 'Face the final boss'] : [`#${c.id}/${c.stations.at(-1).id}`, 'Take the interview again']; };

const coin = (c, s) => { const el = h('span', { class: `f-coin ${s === nextOf(c) ? 'f-now' : seen(s) ? 'f-done' : 'f-todo'}`, 'aria-hidden': 'true' }); el.innerHTML = MARKS[s.id] || ''; return el; };      // our own drawings
const bossCoin = (b) => { const el = h('span', { class: `f-coin f-${b.state}`, 'aria-hidden': 'true' }); el.innerHTML = MARKS[b.open ? 'boss' : 'lock']; return el; };
const press = ([to, text]) => h('a', { class: 'f-press', href: to }, text);

/* ---------- the home page: choose a course, nothing else ---------- */

// hidden: not public yet, but its address already works. hidden: 'here' = it has its poster, so the home page shows it on your own computer, and only there
const HERE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), shown = () => COURSES.filter((c) => !c.hidden || (HERE && c.hidden === 'here')).map((c) => (c.poster ? { ...c, name: c.poster } : c));
export function home() {
  const list = shown();
  return [h('section', { class: 'hm' }, h('h1', {}, 'Choose a course'),
    h('ul', { class: `hm-list ${list.length > 4 ? 'hm-many' : ''}`, style: `--n:${list.length > 4 ? 3 : list.length}` }, list.map((c) => h('li', {}, h('a', { class: 'hm-course', href: `#${c.id}` },
      h('span', { class: 'hm-screen' }, h('img', { src: `js/home/still-${c.id}.webp`, alt: '', fetchpriority: 'high', width: 230, height: 285 }),
        h('span', { class: 'hm-text' }, h('b', {}, c.name), h('span', { class: 'hm-line' }, c.line))))))))];
}
// The posters are drawn by js/home/stage.js, the names too. If that needs longer than a moment, or if a device has no 3D graphics, stills of the same
// posters take their place. (A new still: open the page on localhost and save what document.querySelector('.hm-3d').test.still(0) returns.)
let art = null;
export async function lively() {
  const root = document.querySelector('.hm'); if (!root) return;
  if (getComputedStyle(root).position !== 'relative') return;      // css/home.css didn't arrive: the plain page with pictures and links still works, but the drawings need their places
  row(root); const { lay } = wall(root);
  const stills = async () => { await Promise.all([...root.querySelectorAll('.hm-screen img')].map((i) => i.decode().catch(() => {}))); if (!root.classList.contains('hm-live')) root.classList.add('hm-still'); }, late = setTimeout(stills, 450);
  try { art = await import('./home/stage.js'); if (root.isConnected) await art.stage(root, shown(), stills, lay); } catch (e) { stills(); throw e; } finally { clearTimeout(late); }
  // the course pages wait in the background, so that they are there at once
  (globalThis.requestIdleCallback || setTimeout)(() => { for (const c of shown()) if (c.css) document.head.append(h('link', { rel: 'preload', as: 'style', href: c.css })); for (const f of ['./transformer/map.js', './rag/chart.js', './rag/map/map.js', './kitchen/street.js', './hotel/lobby.js', './rail/line.js', './agents/route.js', './evals/track.js', './python/way.js', './python2/well.js', ...(shown().some((c) => c.hangar) ? ['./ship/hangar.js'] : []), ...(shown().some((c) => c.garden) ? ['./tune/garden.js'] : []), ...(shown().some((c) => c.gears) ? ['./models/train.js'] : [])]) import(f).catch(() => {}); });
}
// Called before the page changes. From a course back to the selection, the drawing takes over, and says when the page may change. In a station it is put away
export function passage(from, to, deep) {
  const kept = art?.passage(); if (!kept) return null; if (deep) { kept.end(); return null; } return from && !to ? kept.back(from) : null;
}

/* ---------- a course: its stations as a path ---------- */

// the course's sentence as beads on a string, with its last word missing
const gapped = (text) => h('ul', { class: 'string', 'aria-label': `${text}, blank` }, text.split(' ').map((w) => h('li', {}, h('span', {}, w))), h('li', { class: 'gap' }, h('span', {}, '?')));

// how much time to bring along, right below the course's description. It takes over the style of that text, so it fits into every course
const CLOCK = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.2"/><path d="M12 6.6V12l3.8 2.4"/></svg>';
const hours = (m) => { const n = Math.max(1, Math.round(m / 30)), full = Math.floor(n / 2); return n === 1 ? 'half an hour' : `${full}${n % 2 ? '½' : ''} ${n === 2 ? 'hour' : 'hours'}`; };
function howLong(c, page) {
  const about = c.time && page.filter((x) => x.querySelectorAll).flatMap((x) => [x, ...x.querySelectorAll('p')]).find((p) => p.matches('p') && !p.closest('dialog') && p.textContent.startsWith(c.intro.slice(0, 50))); if (!about) return page;
  const each = Math.max(5, Math.round(c.time / (c.stations.length + 1) / 5) * 5), what = c.stop || 'level', el = h('p', { class: `${about.className} how-long no-voice` }), clock = h('i'); clock.innerHTML = CLOCK;      // our own drawing
  el.append(clock, h('span', {}, h('b', {}, `Takes about ${hours(c.time)}.`), h('span', { class: 'each' }, ` ${c.stations.length} ${what}s of around ${each} minutes, and a final boss.`), h('span', { class: 'more' }, ' You can stop at any time.'))); about.after(el); return page;
}

const BEND = [0, 36, 56, 28];
export const course = async (c, crumbs) => howLong(c, await path(c, crumbs));
async function path(c, crumbs) {
  const next = nextOf(c), n = opened(c.stations), days = streak();
  if (c.id === 'transformer') return (await import('./transformer/map.js')).chart({ c, seen, next, opened, boss: bossOf(c), days });
  if (c.chart) return (await import('./rag/chart.js')).chart({ c, h, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });      // a course can have its own kind of path
  if (c.street) return (await import('./kitchen/street.js')).chart({ c, h, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.ring) return (await import('./evals/track.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.press) return (await import('./news/house.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.stage) return (await import('./context/house.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.rack) return (await import('./hotel/lobby.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.ice) return (await import('./agents/route.js')).chart({ c, h, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.snake) return (await import('./python/way.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.well) return (await import('./python2/well.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.dock) return (await import('./cloud/dock.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.rain) return (await import('./rain/street.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.gears) return (await import('./models/train.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.garden) return (await import('./tune/garden.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.hangar) return (await import('./ship/hangar.js')).chart({ c, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.rail) return (await import('./rail/line.js')).chart({ c, h, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  if (c.stem) return (await import('./learn/stem.js')).chart({ c, h, crumbs, seen, next, opened, boss: bossOf(c), days, goOn });
  let at = 0; const boss = bossOf(c);
  const parts = (c.sections || [[c.name, c.stations.length]]).map(([name, count]) => { const first = at; at += count; return { name, first, list: c.stations.slice(first, at) }; });
  const stop = (s, i, j) => { const now = s === next; return h('li', { style: `--x:${BEND[j % 4]}px` }, h('a', { class: 'f-stop', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, coin(c, s),
    h('span', {}, h('b', {}, s.name), h('span', { class: 'f-teach' }, s.teaches), now ? h('em', {}, n ? 'You’re here' : 'Start here') : seen(s) ? h('em', {}, 'Visited') : null))); };
  const last = h('li', { style: `--x:${BEND[parts.at(-1).list.length % 4]}px` }, h('a', { class: 'f-stop', id: 'node-boss', href: `#${c.id}/boss`, 'aria-current': boss.state === 'now' && !next ? 'step' : null }, bossCoin(boss),
    h('span', {}, h('b', {}, boss.name), h('span', { class: 'f-teach' }, boss.says), h('em', {}, !boss.open ? 'Locked' : boss.won ? 'Won' : 'Open'))));
  return [
    crumbs,
    h('header', { class: 'f-head' }, h('h1', {}, c.question), c.ask ? h('p', { class: 'f-ask' }, c.ask) : gapped(c.sentence), h('p', { class: 'lede' }, c.intro)),
    h('div', { class: 'f-split' },
      h('div', {}, parts.map((p, k) => h('section', { class: 'f-part' }, h('h2', {}, h('small', {}, `Section ${k + 1}`), p.name), h('ol', { class: 'f-path' }, p.list.map((s, j) => stop(s, p.first + j, j)), k === parts.length - 1 && last)))),
      h('aside', { class: 'f-side' }, press(goOn(c).map((x, i) => (!n && !i ? `#${c.id}/${c.stations[0].id}` : x))),
        parts.map((p) => { const d = opened(p.list), t = p.list.length; return h('div', { class: 'f-tally' }, h('span', {}, p.name), h('b', {}, `${d} of ${t}`), h('i', { role: 'progressbar', 'aria-label': p.name, 'aria-valuemin': 0, 'aria-valuemax': t, 'aria-valuenow': d }, d ? h('u', { style: `width:${(d / t) * 100}%` }) : null)); }),
        days > 1 && h('p', {}, `${days} days in a row.`))),
  ];
}
// mark stations that aren't built yet
export async function markReady(c) {
  for (const s of c.stations) {
    const { ready } = await load(c, s), a = document.querySelector(`#node-${s.id}`);
    if (!ready && a) a.lastChild.append(h('em', {}, 'Not built yet'));
  }
}
