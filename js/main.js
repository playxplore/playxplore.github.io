// The shell: shows the home page, a course or one of its stations, depending on the #address.
import { COURSES } from './courses.js';
import { wireGlossary } from './lib/glossary.js';
import { progress } from './lib/progress.js';
import { toggle } from './lib/sound.js';

const app = document.querySelector('#app');

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
}
const thread = (i) => `t${(i % 3) + 1}`;
const string = (text) => h('ul', { class: 'string', 'aria-label': `${text}, blank` },
  ...text.split(' ').map((w) => h('li', {}, h('span', {}, w))), h('li', { class: 'gap' }, h('span', {}, '?')));
const load = (c, s) => import(`./${c.folder}/${s.id}.js`);
const crumbs = (...links) => h('nav', { class: 'crumbs', 'aria-label': 'Where you are' }, h('ol', {}, ...links.map(([text, to]) => h('li', {}, h('a', { href: to }, text)))));
const seen = (c) => c.stations.filter((s) => progress.get().seen[s.id]).length;

// Edulater itself: what it is, and its courses
function home() {
  return [
    h('h1', { class: 'wide' }, 'Learn how things work by playing with them'),
    h('p', { class: 'lede' }, 'Edulater takes one thing apart at a time. You learn it with games, 3D models, short films and real results, in plain words and small steps.'),
    h('h2', {}, 'Courses'),
    h('ul', { class: 'courses' }, ...COURSES.map((c, i) => h('li', {}, h('a', { class: 'course', href: `#${c.id}` },
      h('img', { src: c.cover.src, alt: c.cover.alt, width: 1280, height: 720 }),
      h('div', {}, h('p', { class: 'kicker' }, `Course ${i + 1}`), h('h3', {}, c.name), h('p', {}, c.about),
        h('p', { class: 'count', id: `count-${c.id}` }, `${c.stations.length} stations`),
        h('span', { class: 'btn go' }, seen(c) ? 'Carry on' : 'Start the course')))))),
    h('p', { class: 'lede later' }, `${COURSES.length === 1 ? 'This is our first course' : 'These are our first courses'}. More will follow.`),
  ];
}
async function countReady() {
  for (const c of COURSES) {
    const n = (await Promise.all(c.stations.map((s) => load(c, s)))).filter((m) => m.ready).length, box = document.querySelector(`#count-${c.id}`), done = seen(c);
    if (box) box.textContent = `${n < c.stations.length ? `${n} of ${c.stations.length} stations ready to play` : `${n} stations`}${done ? ` · you’ve opened ${done}` : ''}`;
  }
}

// one course: its question and its stations
function course(c) {
  return [
    crumbs(['Courses', '#home']),
    h('p', { class: 'kicker' }, `Course ${COURSES.indexOf(c) + 1}: ${c.name}`),
    h('h1', {}, c.question),
    string(c.sentence),
    h('p', { class: 'lede' }, c.intro),
    h('div', { class: 'note', id: 'building' }, h('p', {}, h('strong', {}, 'We’re still building this course. '), 'Stations marked “Ready to play” are finished. The others show what’s planned.')),
    h('h2', {}, `The ${c.stations.length} stations`),
    h('ol', { class: 'stations' }, ...c.stations.map((s, i) => h('li', { class: thread(i) }, h('a', { href: `#${c.id}/${s.id}` },
      h('span', { class: 'num' }, String(i + 1)), h('span', {}, h('b', {}, s.name), h('small', {}, s.teaches)), h('span', { class: 'who', id: `who-${s.id}` }, s.owner === 'Both' ? 'Raunak and Ghanshyam' : s.owner))))),
  ];
}

// mark the finished stations on the course page
async function markReady(c) {
  let all = true;
  for (const s of c.stations) {
    const { ready } = await load(c, s), who = document.querySelector(`#who-${s.id}`);
    if (ready && who) { who.textContent = 'Ready to play'; who.classList.add('ready'); } else all = false;
  }
  const note = document.querySelector('#building'); if (note) note.hidden = all;
}

function plan(s) {
  return [
    h('div', { class: 'note' }, h('p', {}, h('strong', {}, 'Not built yet. '), s.owner === 'Both' ? 'Raunak and Ghanshyam are making this one together.' : `${s.owner} is making this one.`)),
    h('h2', {}, s.games.length > 1 ? 'Games planned here' : 'Planned here'),
    h('ul', { class: 'plan' }, ...s.games.map((g) => h('li', {}, g))),
  ];
}

async function station(c, i) {
  const s = c.stations[i], prev = c.stations[i - 1], next = c.stations[i + 1], to = (x) => (x ? `#${c.id}/${x.id}` : `#${c.id}`), body = h('div');
  let mod = {};
  try {
    mod = await load(c, s);
    if (mod.ready) { await mod.build(body); progress.see(s.id); } else body.append(...plan(s));
  } catch (err) {
    console.error(err);
    body.replaceChildren(h('p', {}, 'This station didn’t load. Please reload the page.'));
  }
  return [
    crumbs(['Courses', '#home'], [c.name, `#${c.id}`]),
    h('p', { class: `${thread(i)}`, style: 'margin:24px 0 0' }, h('span', { class: 'num' }, String(i + 1))),
    ...(mod.opening ? [] : [h('h1', { style: 'margin-top:12px' }, s.name), h('p', { class: 'lede' }, s.teaches)]), body,
    h('nav', { class: 'next', 'aria-label': 'Stations' },
      h('a', { class: 'btn', href: to(prev) }, prev ? `Back to ${prev.name}` : 'All stations'),
      h('a', { class: 'btn go', href: to(next) }, next ? `Next: ${next.name}` : 'All stations')),
  ];
}

// #transformer/attention is a station, #transformer a course, anything else the home page.
// Addresses from before there were courses, such as #attention, still work.
function where() {
  const [a, b] = location.hash.slice(1).split('/'), c = COURSES.find((x) => x.id === a);
  if (c) return { c, i: c.stations.findIndex((s) => s.id === b) };
  const old = COURSES[0], i = old.stations.findIndex((s) => s.id === a);
  if (i < 0) return {};
  history.replaceState(null, '', `#${old.id}/${a}`);
  return { c: old, i };
}

let turn = 0;
async function show(moved) {
  if (location.hash === '#app') return;                      // the "skip to content" link
  const mine = ++turn, { c, i } = where(), page = !c ? home() : i < 0 ? course(c) : await station(c, i);
  if (mine !== turn) return;                                 // someone clicked on before this loaded
  app.replaceChildren(...page);
  if (!c) countReady().catch((e) => console.error(e)); else if (i < 0) markReady(c).catch((e) => console.error(e));
  document.title = !c ? 'Edulater: learn how things work by playing' : `${i < 0 ? '' : `${c.stations[i].name} · `}${c.name} · Edulater`;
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
document.querySelector('.tools').prepend(toggle());
addEventListener('hashchange', () => go(true));
go(false);
