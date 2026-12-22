// The shell: shows the home page or one station, depending on the #address.
import { STATIONS } from './stations.js';
import { wireGlossary } from './lib/glossary.js';
import { progress } from './lib/progress.js';
import { toggle } from './lib/sound.js';

const app = document.querySelector('#app');
const SENTENCE = 'The animal didn’t cross the street because it was too'.split(' ');

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
}
const thread = (i) => `t${(i % 3) + 1}`;
const string = () => h('ul', { class: 'string', 'aria-label': `${SENTENCE.join(' ')}, blank` },
  ...SENTENCE.map((w) => h('li', {}, h('span', {}, w))), h('li', { class: 'gap' }, h('span', {}, '?')));

function home() {
  return [
    h('h1', {}, 'How does a machine guess the next word?'),
    string(),
    h('p', { class: 'lede' }, 'You probably filled that gap without thinking. Chatbots do it too, with an invention from 2017 called the Transformer. Here you’ll follow this one sentence through every step, and play your way to understanding it.'),
    h('div', { class: 'note' }, h('p', {}, h('strong', {}, 'We’re still building this. '), 'Stations marked “Ready to play” are finished. The others show what’s planned.')),
    h('h2', {}, 'The twelve stations'),
    h('ol', { class: 'stations' }, ...STATIONS.map((s, i) => h('li', { class: thread(i) }, h('a', { href: `#${s.id}` },
      h('span', { class: 'num' }, String(i + 1)), h('span', {}, h('b', {}, s.name), h('small', {}, s.teaches)), h('span', { class: 'who', id: `who-${s.id}` }, s.owner === 'Both' ? 'Raunak and Ghanshyam' : s.owner))))),
  ];
}

// mark the finished stations on the home page
async function markReady() {
  for (const s of STATIONS) {
    const { ready } = await import(`./stations/${s.id}.js`), who = document.querySelector(`#who-${s.id}`);
    if (ready && who) { who.textContent = 'Ready to play'; who.classList.add('ready'); }
  }
}

function plan(s) {
  return [
    h('div', { class: 'note' }, h('p', {}, h('strong', {}, 'Not built yet. '), s.owner === 'Both' ? 'Raunak and Ghanshyam are making this one together.' : `${s.owner} is making this one.`)),
    h('h2', {}, s.games.length > 1 ? 'Games planned here' : 'Planned here'),
    h('ul', { class: 'plan' }, ...s.games.map((g) => h('li', {}, g))),
  ];
}

async function station(i) {
  const s = STATIONS[i], prev = STATIONS[i - 1], next = STATIONS[i + 1], body = h('div');
  let mod = {};
  try {
    mod = await import(`./stations/${s.id}.js`);
    if (mod.ready) { await mod.build(body); progress.see(s.id); } else body.append(...plan(s));
  } catch (err) {
    console.error(err);
    body.replaceChildren(h('p', {}, 'This station didn’t load. Please reload the page.'));
  }
  return [
    h('p', { class: `${thread(i)}`, style: 'margin:24px 0 0' }, h('span', { class: 'num' }, String(i + 1))),
    ...(mod.opening ? [] : [h('h1', { style: 'margin-top:12px' }, s.name), h('p', { class: 'lede' }, s.teaches)]), body,
    h('nav', { class: 'next', 'aria-label': 'Stations' },
      h('a', { class: 'btn', href: prev ? `#${prev.id}` : '#home' }, prev ? `Back to ${prev.name}` : 'All stations'),
      h('a', { class: 'btn go', href: next ? `#${next.id}` : '#home' }, next ? `Next: ${next.name}` : 'All stations')),
  ];
}

let turn = 0;
async function show(moved) {
  if (location.hash === '#app') return;                      // the "skip to content" link
  const mine = ++turn, i = STATIONS.findIndex((s) => `#${s.id}` === location.hash);
  const page = i < 0 ? home() : await station(i);
  if (mine !== turn) return;                                 // someone clicked on before this loaded
  app.replaceChildren(...page);
  if (i < 0) markReady().catch((e) => console.error(e));
  document.title = `${i < 0 ? 'How a Transformer works' : STATIONS[i].name} · Edulater`;
  if (moved) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
}
wireGlossary();
document.querySelector('.tools').prepend(toggle());
addEventListener('hashchange', () => show(true));
show(false);
