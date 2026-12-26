// The course page of "Python, part 2": the way down an old stepwell, from its sunny edge to the water. Every level has a stone with its name and a niche with an oil lamp. The lamp burns when the level was opened.
// The pictures are computed by tools/light/make.py, and js/python2/places.js says where everything stands in them.
import { WAY, places } from './places.js';
import { ART, picture } from './art.js';
import { editor, errorBox, run, wake, printed, python as state } from '../python/desk.js';
import { play } from '../lib/sound.js';
import { h } from '../lib/ui.js';

const pct = (v) => `${(v * 100).toFixed(3)}%`, box = (p, [x0, y0, x1, y1], big) => { const n = ['x', 'y', 'w', 'h'], v = [x0 / p.w, y0 / p.h, (x1 - x0) / p.w, (y1 - y0) / p.h]; return n.map((k, i) => `--${big ? k.toUpperCase() : k}:${pct(v[i])}`).join(';'); };

// the first thing to try: three lines of Python that turn a sentence around
const FIRST = 'text = "water the to Down"\nwords = text.split()\nprint(" ".join(words[::-1]))';
function stone() {
  const out = h('div', { class: 'wl-out', role: 'status' }), press = h('button', { type: 'button', class: 'btn py-run', onclick: () => go() }, 'Run'), ed = editor({ code: FIRST, label: 'Three lines of Python', signs: '"().[]:-', go: () => go(), change: () => out.replaceChildren() });
  const go = async () => {
    if (press.disabled) return; press.disabled = true; out.replaceChildren(); ed.clean(); if (!state.ready) out.append(h('p', { class: 'soft' }, 'Python is waking up. The first time takes a few seconds …')); const r = await run(ed.code); press.disabled = false; if (!out.isConnected) return;
    const text = printed(r).trim(), bad = r.halt === 'input' ? h('p', {}, 'input() works in the levels. Here there’s no place to answer.') : errorBox(r); if (r.error?.line) ed.oops(r.error.line); play(bad ? 'bad' : 'good');
    out.replaceChildren(...[text && h('p', { class: 'said' }, text.slice(0, 240)), bad || (!text && h('p', { class: 'soft' }, 'Done. It didn’t print anything.'))].filter(Boolean));
  };
  return h('div', { class: 'wl-stone' }, h('div', { class: 'py-sheetlet' }, ed.el), ed.keys, h('div', { class: 'wl-below' }, press, out));
}

export async function chart({ c, crumbs, seen, next, opened, boss, days, goOn }) {
  const done = opened(c.stations), more = next || !c.stations.some((s) => s.soon), [to, text] = goOn(c), here = next || (boss.open && !c.stations.some((s) => s.soon) ? boss : c.stations.findLast(seen)), all = [...c.stations, boss];
  const wide = WAY.wide.parts.map((_, i) => places('wide', i)), tall = WAY.tall.parts.map((_, i) => places('tall', i)), both = (i, what, k) => `${box(wide[i], wide[i].items.find((x) => x.what === what)[k])};${box(tall[i], tall[i].items.find((x) => x.what === what)[k], true)}`;
  // the light of a lamp is a piece of a second picture, in which all the lamps burn
  const light = (i, what) => { const one = (shape, p, on, big) => { const t = p.items.find((x) => x.what === what), [x0, y0, x1, y1] = t.niche, w = x1 - x0, g = y1 - y0, a = (s) => (big ? s.toUpperCase() : s); return `--${a('on')}:url("${ART(`way-${shape}-${i}-on`)}");--${a('sw')}:${pct(p.w / w)};--${a('sh')}:${pct(p.h / g)};--${a('px')}:${pct(x0 / (p.w - w))};--${a('py')}:${pct(y0 / (p.h - g))};--${a('fx')}:${pct((t.wick[0] - x0) / w)};--${a('fy')}:${pct((t.wick[1] - y0) / g)}`; }; return `${both(i, what, 'niche')};${one('wide', wide[i], 'on')};${one('tall', tall[i], 'on', true)}`; };
  const stop = (s, n, i) => {
    const end = s === boss, now = s === here, been = end ? boss.won : seen(s), what = end ? 'b' : n + 1;
    return h('li', { class: `${now ? 'now' : been ? 'done' : 'todo'} ${been ? 'lit' : ''} ${end ? 'end' : ''} ${s.soon ? 'soon' : ''}` }, h('a', { class: `wl-stop ${s.name.length > 22 ? 'long' : ''}`, id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null, style: both(i, what, 'tablet') },
      h('i', { 'aria-hidden': 'true' }, end ? '' : String(n + 1)), h('b', {}, h('span', { class: 'py-hide' }, end ? '' : `Level ${n + 1}: `), s.name), end ? null : h('span', { class: 'wl-teach' }, s.teaches), h('span', { class: 'wl-state' }, now ? h('em', { class: 'here' }, done ? 'You’re here' : 'Start here') : been ? h('em', { class: 'py-hide' }, end ? 'Won' : 'Opened') : null)),
    h('span', { class: 'wl-lamp', style: light(i, what), 'aria-hidden': 'true' }, h('span', { class: 'wl-light' }), h('span', { class: 'wl-flame', style: `--d:${((n * 7) % 11) / -5}s` })));
  };
  let from = 0; const parts = WAY.wide.parts.map((_, i) => {
    const last = i === c.sections.length, [name, count] = last ? ['', 1] : c.sections[i], first = from; from += count; const size = `--ratio:${(wide[i].w / wide[i].h).toFixed(4)};--RATIO:${(tall[i].w / tall[i].h).toFixed(4)}`, img = picture('wl-pic', `way-wide-${i}`, `way-tall-${i}`, i > 0);
    return h('section', { class: 'wl-part', style: size, 'aria-label': last ? boss.name : null }, img, last ? null : h('h2', { style: both(i, `h${i + 1}`, 'tablet') }, h('small', {}, `Part ${i + 1}`), name), h('ol', { start: first + 1 }, all.slice(first, from).map((s, j) => stop(s, first + j, i))), last ? h('p', { class: 'wl-end' }, boss.says) : null);
  });
  const head = h('header', { class: 'wl-head' }, picture('wl-back', 'head-wide', 'head-tall'), crumbs, h('div', { class: 'wl-say' }, h('h1', {}, c.name), h('p', { class: 'lede' }, c.intro), stone(), h('p', { class: 'wl-go' }, h('a', { class: 'btn go', href: done ? to : `#${c.id}/${c.stations[0].id}` }, done && more ? text : 'Start with level 1'), done ? h('span', { class: 'wl-log' }, `${done} of ${c.stations.length} levels opened.${days > 1 ? ` ${days} days in a row.` : ''}`) : null)));
  if (!navigator.connection?.saveData) setTimeout(() => { if (head.isConnected) wake(); }, 1600);
  return [head, h('div', { class: 'wl-band' }, h('p', {}, `${c.stations.length} levels lead down to the water. Every level you open lights its lamp.`)), h('div', { class: 'wl-way no-voice' }, parts)];
}
