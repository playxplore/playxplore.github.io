// The game-style front of Edulater: the home page, and each course as a winding path of stations.
// Styles: css/home.css, which only applies while body has the class "hp" (set by main.js on these two pages).
import { COURSES } from './courses.js';
import { progress } from './lib/progress.js';
import { streak } from './lib/streak.js';

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) el.setAttribute(k, v);
  el.append(...kids.flat().filter((k) => k != null && k !== false));
  return el;
}
const art = (svg, label) => { const s = h('span', { class: 'art', ...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' }) }); s.innerHTML = svg; return s; };      // our own static drawings
const load = (c, s) => import(`./${c.folder}/${s.id}.js`);

// small drawings
const FLAME = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.5-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="#FF7A45"/><path d="M12 12c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 1.5-3 3-5z" fill="#FFC23C"/></svg>';
const BEAD = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M0 12h24" stroke="#FF5D73" stroke-width="3"/><circle cx="12" cy="12" r="8" fill="#FFC23C"/><circle cx="9.5" cy="9.5" r="2.4" fill="#fff" opacity=".7"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="10" fill="#3BA7FF"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24" width="30" height="30"><rect x="5" y="10" width="14" height="11" rx="3" fill="#B7BED0"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#B7BED0" stroke-width="3"/></svg>';
const TROPHY = '<svg viewBox="0 0 64 64" width="64" height="64"><path d="M18 8h28v10a14 14 0 0 1-28 0z" fill="currentColor"/><path d="M18 12H9a9 9 0 0 0 10 12M46 12h9a9 9 0 0 1-10 12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M28 32h8v10h-8z" fill="currentColor"/><rect x="20" y="42" width="24" height="8" rx="3" fill="currentColor"/></svg>';
// Bobbin, our guide: a gold bead on a red thread. Our own character.
const BOBBIN = `<svg viewBox="0 0 120 120" width="120" height="120"><path d="M0 92c30-14 50 10 60 0s30-24 60-8" fill="none" stroke="#FF5D73" stroke-width="7" stroke-linecap="round"/>
  <circle cx="60" cy="58" r="40" fill="#FFC23C"/><circle cx="60" cy="58" r="40" fill="none" stroke="#E09A00" stroke-width="5"/>
  <ellipse cx="46" cy="40" rx="9" ry="6" fill="#fff" opacity=".6"/><circle cx="47" cy="58" r="6" fill="#24304D"/><circle cx="73" cy="58" r="6" fill="#24304D"/>
  <circle cx="49" cy="56" r="2" fill="#fff"/><circle cx="75" cy="56" r="2" fill="#fff"/><path d="M48 72q12 10 24 0" fill="none" stroke="#24304D" stroke-width="4" stroke-linecap="round"/>
  <circle cx="38" cy="70" r="5" fill="#FF8C7A" opacity=".6"/><circle cx="82" cy="70" r="5" fill="#FF8C7A" opacity=".6"/></svg>`;

// what the visitor has done, from progress.js
const beadsOf = (id) => Object.entries(progress.get().beads).filter(([g]) => g === id || g.startsWith(`${id}-`)).reduce((a, [, n]) => a + n, 0);
const totalBeads = () => Object.values(progress.get().beads).reduce((a, n) => a + n, 0);
const seen = (s) => !!progress.get().seen[s.id];
const nextOf = (c) => c.stations.find((s) => !seen(s));

function stats() {
  const opened = COURSES.reduce((a, c) => a + c.stations.filter(seen).length, 0), days = streak();
  const stat = (svg, n, what) => h('li', {}, art(svg), h('b', {}, String(n)), h('span', {}, what));
  return h('ul', { class: 'hp-stats', 'aria-label': 'Your progress, kept only in this browser' },
    stat(FLAME, days, days === 1 ? 'day in a row' : 'days in a row'), stat(BEAD, totalBeads(), 'beads won'), stat(CHECK, opened, opened === 1 ? 'station opened' : 'stations opened'));
}
const bar = (part, all) => h('div', { class: 'hp-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': all, 'aria-valuenow': part, 'aria-label': `${part} of ${all} stations opened` }, h('i', { style: `width:${Math.round((part / all) * 100)}%` }));

export function home() {
  const c0 = COURSES[0], next = nextOf(c0), started = c0.stations.some(seen);
  const say = !started ? 'Hi! I’m Bobbin. Shall we take a machine apart?' : next ? `Welcome back! Next up: ${next.name}.` : 'You opened every station. Want to try the interview again?';
  const go = !started ? [`#${c0.id}`, 'Start learning'] : next ? [`#${c0.id}/${next.id}`, 'Continue'] : [`#${c0.id}/interview`, 'Take the interview'];
  return [
    stats(),
    h('section', { class: 'hp-hero' },
      h('div', { class: 'hp-guide' }, art(BOBBIN, 'Bobbin, a smiling gold bead on a red thread'), h('p', { class: 'hp-bubble' }, say)),
      h('div', {}, h('h1', { class: 'wide' }, 'Learn how things work by playing with them'),
        h('p', { class: 'lede' }, 'Edulater takes one thing apart at a time. Games, 3D models, short films and real results, in plain words and small steps.'),
        h('a', { class: 'hp-btn', href: go[0] }, go[1]))),
    h('h2', {}, 'Courses'),
    h('ul', { class: 'hp-courses' }, ...COURSES.map((c, i) => {
      const n = c.stations.filter(seen).length, nx = nextOf(c);
      return h('li', {}, h('a', { class: 'hp-course', href: nx && n ? `#${c.id}/${nx.id}` : `#${c.id}` },
        h('img', { src: c.cover.src, alt: c.cover.alt, width: 1280, height: 720 }),
        h('div', { class: 'hp-course-in' }, h('p', { class: 'hp-kicker' }, `Course ${i + 1}`), h('h3', {}, c.name), h('p', {}, c.about),
          bar(n, c.stations.length), h('p', { class: 'hp-count', id: `count-${c.id}` }, `${n} of ${c.stations.length} stations opened`),
          h('span', { class: 'hp-btn' }, !n ? 'Start' : nx ? 'Continue' : 'Review'))));
    }),
    h('li', {}, h('div', { class: 'hp-course locked', 'aria-label': 'The next course is coming soon' }, art(LOCK), h('div', { class: 'hp-course-in' }, h('p', { class: 'hp-kicker' }, `Course ${COURSES.length + 1}`), h('h3', {}, 'Coming soon'), h('p', {}, 'We’re choosing the next thing to take apart.'))))),
    h('h2', {}, 'How it works'),
    h('ul', { class: 'hp-how' },
      h('li', { class: 'c1' }, h('b', {}, 'Play, don’t read'), h('span', {}, 'Every station has games. You learn by trying, and by getting things wrong.')),
      h('li', { class: 'c2' }, h('b', {}, 'Real results'), h('span', {}, 'The numbers come from a real AI model that we ran ourselves, never made up.')),
      h('li', { class: 'c3' }, h('b', {}, 'Win beads'), h('span', {}, 'Each game gives up to three beads. Your progress stays in your own browser.'))),
  ];
}
export async function countReady() {
  for (const c of COURSES) {
    const n = (await Promise.all(c.stations.map((s) => load(c, s)))).filter((m) => m.ready).length, box = document.querySelector(`#count-${c.id}`);
    if (box && n < c.stations.length) box.textContent += ` · ${n} of ${c.stations.length} ready to play`;
  }
}

// one course: a winding path of stations, in sections
const WAVE = [0, 1, 1.5, 1, 0, -1, -1.5, -1];
export function course(c, crumbs, string) {
  const n = c.stations.filter(seen).length, next = nextOf(c), sections = c.sections || [[c.name, c.stations.length]];
  let at = 0;
  const parts = sections.map(([name, count], k) => {
    const mine = c.stations.slice(at, at + count), first = at; at += count;
    return h('section', { class: `hp-section s${k % 3}` },
      h('div', { class: 'hp-unit' }, h('p', {}, `Section ${k + 1} · stations ${first + 1} to ${first + mine.length}`), h('h2', {}, name)),
      h('ol', { class: 'hp-path', start: first + 1 }, ...mine.map((s, j) => {
        const i = first + j, done = seen(s), isNext = s === next, b = beadsOf(s.id);
        return h('li', { style: `--x:${WAVE[i % WAVE.length]}` },
          h('a', { class: `hp-node${done ? ' done' : ''}${isNext ? ' next' : ''}`, id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-label': `Station ${i + 1}, ${s.name}${done ? ', opened' : ''}${isNext ? ', next up' : ''}${b ? `, ${b} beads` : ''}` },
            isNext ? h('span', { class: 'hp-tip', 'aria-hidden': 'true' }, n ? 'Next up' : 'Start') : null,
            h('span', { class: 'hp-dot', 'aria-hidden': 'true' }, done ? art(CHECK.replace('#3BA7FF', 'none')) : String(i + 1)),
            h('span', { class: 'hp-name', 'aria-hidden': 'true' }, h('b', {}, s.name), b ? h('small', {}, `${b} ${b === 1 ? 'bead' : 'beads'}`) : h('small', { class: 'soon', id: `soon-${s.id}` }, ''))));
      })));
  });
  const all = n === c.stations.length;
  return [
    crumbs,
    h('header', { class: 'hp-banner' }, h('p', { class: 'hp-kicker' }, `Course ${COURSES.indexOf(c) + 1}: ${c.name}`), h('h1', {}, c.question),
      bar(n, c.stations.length), h('p', { class: 'hp-count' }, `${n} of ${c.stations.length} stations opened · ${c.stations.reduce((a, s) => a + beadsOf(s.id), 0)} beads won`)),
    string,
    h('p', { class: 'lede' }, c.intro),
    ...parts,
    h('div', { class: `hp-trophy${all ? ' won' : ''}` }, art(TROPHY, all ? 'Trophy: course finished' : 'Trophy: not won yet'), h('p', {}, all ? 'You opened every station. Well done!' : 'Open every station to win the trophy.')),
  ];
}
// mark stations that aren't built yet
export async function markReady(c) {
  for (const s of c.stations) {
    const { ready } = await load(c, s), node = document.querySelector(`#node-${s.id}`);
    if (!ready && node) { node.classList.add('soon'); const t = document.querySelector(`#soon-${s.id}`); if (t) t.textContent = 'Coming soon'; }
  }
}
