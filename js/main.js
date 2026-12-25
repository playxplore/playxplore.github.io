// The shell: shows the home page, a course or one of its stations, depending on the #address.
import { COURSES } from './courses.js';
import { wireGlossary } from './lib/glossary.js';
import { progress } from './lib/progress.js';
import { toggle } from './lib/sound.js';
import { start as readAloud, voiceToggle } from './lib/reader.js';
import { watch } from './lib/fresh.js';
import { LOADS } from './loads.js';
import * as front from './home.js';      // the home page and the course path (css/home.css)

const app = document.querySelector('#app');

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
}
const thread = (i) => `t${(i % 3) + 1}`;
const load = (c, s) => import(`./${c.folder}/${s.id}.js`);
const crumbs = (...links) => h('nav', { class: 'crumbs', 'aria-label': 'Where you are' }, h('ol', {}, ...links.map(([text, to]) => h('li', {}, h('a', { href: to }, text)))));

function plan(s) {
  return [
    h('div', { class: 'note' }, h('p', {}, h('strong', {}, 'Not built yet. '), s.owner === 'Both' ? 'Raunak and Ghanshyam are making this one together.' : `${s.owner} is making this one.`)),
    h('h2', {}, s.games.length > 1 ? 'Games planned here' : 'Planned here'),
    h('ul', { class: 'plan' }, ...s.games.map((g) => h('li', {}, g))),
  ];
}

// ask for all of a station's files at once, instead of finding them one after another (tools/loads.py makes the lists)
function ahead(c, s) {
  const list = LOADS[`${c.folder}/${s.id}`] || [];
  delete LOADS[`${c.folder}/${s.id}`];      // once is enough
  document.head.append(...list.map((f) => h('link', f.endsWith('.js') ? { rel: 'modulepreload', href: f } : f.endsWith('.css') ? { rel: 'preload', as: 'style', href: f } : { rel: 'preload', as: 'fetch', crossorigin: 'anonymous', href: f })));
}

// PlayXplore was updated while this page was open: its old code can't load the new station. Reload once, never in a loop.
function startAgain() {
  const KEY = 'edulater-reloaded';
  try {
    if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem(KEY)) < 60000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch { return false; }      // private window: show the message instead
  location.reload();
  return true;
}

const stops = (c) => [...c.stations, c.boss];      // the final boss comes after the last station
async function station(c, i) {
  const all = stops(c), s = all[i], prev = all[i - 1], next = all[i + 1], to = (x) => (x ? `#${c.id}/${x.id}` : `#${c.id}`), body = h('div'), stop = c.stop || 'level';
  let mod = {};
  try {
    ahead(c, s);
    mod = await load(c, s);
    if (mod.ready) { await mod.build(body); if (c.clear) await (await import('./lib/clear.js')).clear(c, s, body); if (s !== c.boss) progress.see(s.id); } else body.append(...plan(s));
  } catch (err) {
    if (/import|export|module/i.test(err) && startAgain()) return new Promise(() => {});      // the page is about to reload
    console.error(err);
    body.replaceChildren(h('p', {}, `This ${stop} didn’t load. Please reload the page.`));
  }
  const header = c.id === 'transformer'
    ? [(await import('./transformer/map.js')).levelHeader(c, i, body)]
    : [crumbs(['Courses', '#home'], [c.name, `#${c.id}`]),
       h('p', { class: thread(i), style: 'margin:24px 0 0' }, h('span', { class: 'num' }, String(i + 1)))];
  return [
    ...header,
    ...(mod.opening ? [] : [h('h1', { style: 'margin-top:12px' }, s.name), h('p', { class: 'lede' }, s.teaches)]), body,
    h('nav', { class: 'next', 'aria-label': stop === 'level' ? 'Levels' : 'Stations' },
      h('a', { class: 'btn', href: to(prev) }, prev ? `Back to ${prev.name}` : `All ${stop}s`),
      h('a', { class: 'btn go', href: to(next) }, next ? `Next: ${next.name}` : `All ${stop}s`)),
  ];
}

// #transformer/attention is a station, #transformer a course, anything else the home page.
// Addresses from before there were courses, such as #attention, still work.
function where() {
  const [a, b] = location.hash.slice(1).split('/'), c = COURSES.find((x) => x.id === a);
  if (c) return { c, i: stops(c).findIndex((s) => s.id === b) };
  const old = COURSES[0], i = old.stations.findIndex((s) => s.id === a);
  if (i < 0) return {};
  history.replaceState(null, '', `#${old.id}/${a}`);
  return { c: old, i };
}

// a course can have its own look: one style sheet, for everything inside <html data-course="its id">
const dressed = {};
const dress = (c) => { if (!c?.css) return null; return (dressed[c.id] ||= new Promise((ok) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: c.css, onload: ok, onerror: ok })))); };
let turn = 0;
async function show(moved) {
  if (location.hash === '#app') return;                      // the "skip to content" link
  const mine = ++turn, { c, i } = where(); await dress(c); if (c && !app.querySelector('h1')) document.documentElement.dataset.course = c.id; if (c && i >= 0) document.documentElement.dataset.prize = (c.prize === false ? ['none'] : c.prize || ['bead', 'beads']).join(); const page = !c ? front.home() : i < 0 ? await front.course(c, crumbs(['Courses', '#home'])) : await station(c, i);
  if (mine !== turn) return;                                 // someone clicked on before this loaded
  document.documentElement.dataset.course = c?.id || ''; if (c && i >= 0) document.documentElement.dataset.deep = 1; else delete document.documentElement.dataset.deep; app.replaceChildren(...page);
  if (!c) front.lively().catch((e) => console.warn('3D home page', e)); else if (i < 0) front.markReady(c).catch((e) => console.error(e));
  document.title = !c ? 'PlayXplore: learn how things work by playing' : `${i < 0 ? '' : `${stops(c)[i].name} · `}${c.name} · PlayXplore`;
  if (moved) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
}
// a page that takes a moment says so, instead of leaving the old one standing there
const busy = h('p', { class: 'busy', role: 'status', hidden: '' }, 'Loading …');
document.body.append(busy);
let trips = 0;
async function go(moved) {
  const mine = ++trips, late = setTimeout(() => { if (mine === trips) busy.hidden = false; }, 250);
  try { await show(moved); } finally { clearTimeout(late); if (mine === trips) busy.hidden = true; }
}
wireGlossary();
document.querySelector('.tools').append(voiceToggle(), toggle());      // at the bottom of the page
 readAloud(); watch();
let place = location.hash.slice(1).split('/')[0];
addEventListener('hashchange', async () => { const { c, i } = where(), from = place, wait = front.passage(document.documentElement.dataset.course && !document.documentElement.dataset.deep ? from : '', c?.id || '', c && i >= 0); place = c?.id || ''; if (wait) await wait; go(true); });      // js/home/stage.js flies into a course, and back
go(false);
