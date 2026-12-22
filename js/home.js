// The front of Edulater: the home page, and each course as a path of stations with your progress beside it.
// Styles: css/home.css, which only applies while body has the class "hp" (set by main.js on these pages).
import { COURSES } from './courses.js';
import { MARKS } from './marks.js';
import { hedgehog } from './hedgehog.js';
import { scene, cheer } from './scene.js';
import { progress } from './lib/progress.js';
import { streak } from './lib/streak.js';

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) { if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v); }
  el.append(...kids.flat().filter((k) => k != null && k !== false));
  return el;
}
const drawn = (cls, svg) => { const s = h('span', { class: cls, 'aria-hidden': 'true' }); s.innerHTML = svg; return s; };      // our own static drawings
const load = (c, s) => import(`./${c.folder}/${s.id}.js`);
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const glide = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

const ICON = {
  flame: '<svg viewBox="0 0 32 32"><path d="M17 2c1 6 9 9 9 17a10 10 0 0 1-20 0c0-4 2-7 4-9 1 2 2 3 3 3 1-4 0-7 4-11z" fill="#ff8a1f"/><path d="M16 15c3 3 5 4 5 7a5 5 0 0 1-10 0c0-3 3-4 5-7z" fill="#ffd84d"/></svg>',
  bead: '<svg viewBox="0 0 32 32"><path d="M0 16h32" stroke="#dd2440" stroke-width="5"/><circle cx="16" cy="18" r="11" fill="#d99400"/><circle cx="16" cy="15" r="11" fill="#ffc526"/><ellipse cx="12" cy="10" rx="4" ry="2.5" fill="#fff" opacity=".75"/></svg>',
  flag: '<svg viewBox="0 0 32 32"><path d="M8 3v26" stroke="#8a97a3" stroke-width="4" stroke-linecap="round"/><path d="M10 4h17l-5 6.5 5 6.5H10z" fill="#1273cc"/></svg>',
  learn: '<svg viewBox="0 0 32 32"><path d="M16 3L2 14h4v13a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V14h4z" fill="#dd2440"/><path d="M13 29v-7a3 3 0 0 1 6 0v7z" fill="#ffd84d"/></svg>',
  talk: '<svg viewBox="0 0 32 32"><path d="M5 5h22a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H15l-8 7v-7H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z" fill="#a24bd9"/><path d="M9 12h14M9 17h9" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
};

// what the visitor has done, from progress.js
const seen = (s) => !!progress.get().seen[s.id];
const nextOf = (c) => c.stations.find((s) => !seen(s));
const opened = (list) => list.filter(seen).length;
const beadsOf = (id) => Object.entries(progress.get().beads).filter(([g]) => g === id || g.startsWith(`${id}-`)).reduce((a, [, n]) => a + n, 0);

// [{ name, stations, first }] for each section of a course
function sectionsOf(c) {
  let at = 0;
  return (c.sections || [[c.name, c.stations.length]]).map(([name, n]) => { const first = at; at += n; return { name, first, stations: c.stations.slice(first, at) }; });
}

function stats(c) {
  const days = streak(), beads = c.stations.reduce((a, s) => a + beadsOf(s.id), 0);
  const one = (icon, n, what) => h('li', { title: `${n} ${what}` }, drawn('ico', ICON[icon]), h('b', {}, String(n)), h('span', { class: 'hidden' }, what));
  return h('ul', { class: 'stats', 'aria-label': 'Your progress' }, one('flame', days, days === 1 ? 'day in a row' : 'days in a row'), one('bead', beads, 'beads won'), one('flag', `${opened(c.stations)}/${c.stations.length}`, 'stations opened'));
}

/* ---------- the path ---------- */

const BEND = [[0, -46, -66, -34], [0, 46, 66, 34]], MOOD = ['scared', 'curious', 'proud'];
let open = null;      // the station card that is open now
const shut = () => { if (!open) return; open.classList.remove('on'); open.querySelector('.node').setAttribute('aria-expanded', 'false'); open = null; };
document.addEventListener('click', (e) => { if (open && !open.querySelector('.card').contains(e.target)) shut(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { const b = open.querySelector('.node'); shut(); b.focus(); } });

function spot(c, s, i, x, started) {
  const isNext = s === nextOf(c), done = seen(s), beads = beadsOf(s.id), id = `card-${s.id}`;
  const node = h('button', { type: 'button', class: 'node', 'aria-expanded': 'false', 'aria-controls': id, 'aria-label': `Station ${i + 1}: ${s.name}${isNext ? ', next up' : done ? ', opened' : ''}` }, drawn('mark', MARKS[s.id] || ''));
  const card = h('div', { class: 'card', id }, h('b', {}, s.name), h('p', {}, s.teaches),
    h('a', { class: 'press', href: `#${c.id}/${s.id}` }, isNext ? (started ? 'Continue' : 'Start') : done ? 'Play again' : 'Jump here'),
    done ? h('small', {}, beads ? `${many(beads, 'bead', 'beads')} won` : 'No beads yet') : null);
  const li = h('li', { class: `spot ${isNext ? 'now' : done ? 'done' : 'todo'}`, id: `node-${s.id}`, style: `--x:${x}px` },
    isNext ? h('span', { class: 'tip', 'aria-hidden': 'true' }, started ? 'Continue' : 'Start') : null, node, h('span', { class: 'name', 'aria-hidden': 'true' }, s.name), card);
  node.addEventListener('click', (e) => {
    const was = open === li; e.stopPropagation(); shut(); if (was) return;
    li.classList.add('on'); node.setAttribute('aria-expanded', 'true'); open = li;
    const low = card.getBoundingClientRect().bottom - innerHeight + 16; if (low > 0) scrollBy({ top: low, behavior: glide() });
  });
  return li;
}

/* ---------- a small toy beside the path: GPT-2's real guesses for our sentence ---------- */

function gapToy(c) {
  const gap = h('button', { type: 'button', class: 'gap', 'aria-label': 'Show GPT-2’s next guess' }, '?'), say = h('p', { class: 'said', role: 'status' }, 'Tap the gap to ask a real AI.');
  let list = null, at = -1;
  gap.addEventListener('click', async () => {
    try {
      if (!list) { const r = await fetch('data/problem.json'); if (!r.ok) throw new Error(r.status); list = (await r.json()).compare.all; }
      at = (at + 1) % list.length; gap.textContent = list[at][0]; say.textContent = `GPT-2’s guess number ${at + 1}, with ${list[at][1].toFixed(1)}%.`;
    } catch (e) { console.warn('guesses', e); say.textContent = 'The guesses didn’t load. Please try again.'; }
  });
  return h('section', { class: 'box' }, h('h2', {}, 'What comes next?'), h('p', { class: 'words-line' }, `${c.sentence} `, gap), say);
}

/* ---------- the page ---------- */

export function course(c) {
  open = null;
  const parts = sectionsOf(c), started = opened(c.stations) > 0, all = !nextOf(c);
  const jump = (k) => document.querySelector(`#section-${k}`).scrollIntoView({ behavior: glide() });
  const bar = (p, k) => { const n = opened(p.stations), t = p.stations.length; return h('div', { class: `tally s${k % 3}` }, h('span', {}, p.name), h('b', {}, `${n}/${t}`), h('i', { role: 'progressbar', 'aria-label': p.name, 'aria-valuemin': 0, 'aria-valuemax': t, 'aria-valuenow': n }, n ? h('u', { style: `width:${(n / t) * 100}%` }) : null)); };
  return [h('div', { class: 'app' },
    h('nav', { class: 'side', 'aria-label': 'Main' },
      h('a', { class: 'on', href: `#${c.id}`, 'aria-current': 'page' }, drawn('ico', ICON.learn), 'Learn'),
      h('ul', {}, parts.map((p, k) => h('li', { class: `s${k % 3}` }, h('button', { type: 'button', onclick: () => jump(k) }, p.name)))),
      h('a', { href: `#${c.id}/interview` }, drawn('ico', ICON.talk), 'Interview')),
    h('div', { class: 'learn' },
      h('div', { class: 'phone-stats' }, stats(c)),
      h('div', { class: 'greet' }, drawn('hog', hedgehog(all ? 'proud' : 'curious')), h('h1', {}, all ? 'You did it! Every station is open.' : c.question)),
      parts.map((p, k) => h('section', { class: `part s${k % 3}`, id: `section-${k}` },
        h('header', { class: 'banner' }, h('p', {}, `Section ${k + 1}`), h('h2', {}, p.name)),
        h('div', { class: 'trail' }, h('ol', {}, p.stations.map((s, j) => spot(c, s, p.first + j, BEND[k % 2][j % 4], started))), drawn(`hog beside ${k % 2 ? 'left' : 'right'}`, hedgehog(MOOD[k % 3]))))),
      h('p', { class: `finish${all ? ' won' : ''}` }, `${c.sentence} `, h('b', {}, all ? c.answer || '…' : '?'))),
    h('aside', { class: 'extra' }, h('div', { class: 'wide-stats' }, stats(c)),
      h('section', { class: 'box' }, h('h2', {}, c.name), parts.map(bar)),
      gapToy(c),
      h('section', { class: 'box' }, h('h2', {}, 'More courses'), h('p', {}, 'This is our first one. We’re choosing what to take apart next.'))))];
}
/* ---------- the home page ---------- */

export function home() {
  const c = COURSES[0], next = nextOf(c), n = opened(c.stations), path = `#${c.id}`;
  const main = !n ? [path, 'Get started'] : next ? [`${path}/${next.id}`, `Continue with ${next.name}`] : [path, 'Open your path'];
  const row = (cls, title, text, ...pic) => h('section', { class: `tell ${cls}` }, h('div', {}, h('h2', {}, title), h('p', {}, text)), h('div', { class: 'pic' }, pic));
  return [
    h('section', { class: 'hello' }, drawn('scene', scene),
      h('div', {}, h('h1', {}, 'Learn how things work by playing with them'),
        h('p', {}, 'Games, 3D models and short films, in plain words and small steps. No sign-up needed.'),
        h('a', { class: 'big', href: main[0] }, main[1]), h('a', { class: 'big pale', href: next && n ? path : `${path}/interview` }, next && n ? 'See your path' : n ? 'Take the interview' : 'I know this already: test me'))),
    row('s0', 'Play, don’t just read', 'Every station has games. Turn arrows, cut up words, or switch off parts of a real AI and see what breaks. Each game wins you up to three beads.',
      h('ol', { class: 'mini' }, ['basics', 'tokens', 'heads', 'training'].map((id) => h('li', {}, drawn('mark', MARKS[id]))))),
    row('s1 flip', 'Ask a real AI', 'The answers come from GPT-2, a real model that we ran ourselves. When we make up an example, we say so. Try it: what comes next?', gapToy(c)),
    row('s2', 'Watch it happen', 'A short film opens almost every station, made for people who have never seen any of this before.',
      h('img', { src: c.cover.src, alt: c.cover.alt, width: 1280, height: 720, loading: 'lazy' })),
    h('section', { class: 'shelf' }, h('h2', {}, 'Your first course'),
      h('a', { class: 'pack', href: path }, h('span', { class: 'coins' }, c.stations.map((s) => h('i', { class: seen(s) ? 'got' : null }, drawn('mark', MARKS[s.id] || '')))),
        h('b', {}, c.name), h('span', {}, c.about), h('em', {}, n ? `${n} of ${c.stations.length} stations opened` : `${c.stations.length} stations`)),
      h('p', {}, 'More courses will follow. We’re choosing what to take apart next.')),
    h('section', { class: 'off' }, drawn('hog', cheer), h('div', {}, h('h2', {}, 'Ready to cross the street?'), h('a', { class: 'big', href: main[0] }, main[1]))),
  ];
}
export const countReady = async () => {};      // the home page has nothing to mark

// mark stations that aren't built yet
export async function markReady(c) {
  for (const s of c.stations) {
    const { ready } = await load(c, s), at = document.querySelector(`#node-${s.id}`);
    if (!ready && at) at.querySelector('.press').replaceWith(h('small', {}, 'Not built yet'));
  }
}
