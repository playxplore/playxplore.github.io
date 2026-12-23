// The frame around the 3D games of the RAG course: a goal, the bench, lamps, a sheet of paper, a line of text and one button.
// rig({ id, title, how, label, size }, play) is a game (js/lib/game.js); play(g) gets everything it needs, and may be async.
import { h, P, btn } from '../lib/ui.js';
import { game } from '../lib/game.js';
import { sfx } from '../lib/sfx.js';

export const nice = (t) => t.replaceAll("'", '’').replace(/"([^"]*)"/g, '“$1”'), many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const GONE = Symbol('the page is gone');
export const rig = ({ id, title, how, label, size = 'mid', sheet: paper = true }, play) => game({
  id, title, how,
  start({ body, finish, right, wrong }) {
    const hud = h('p', { class: 'hud' }), goal = h('p', { class: 'bench-goal' }), box = h('div', { class: `bench ${size}`, tabindex: 0, role: 'application', 'aria-label': `${label} With the keyboard: move with the arrow keys, press space to tap, hold space to carry.` }), lamps = h('ol', { class: 'rag-lamps' }), sheet = h('p', { class: 'rag-sheet' }), cards = h('p', { class: 'rag-aloud' }), say = h('p', { class: 'say', role: 'status' }), go = btn('', () => run(fire), 'go'), alt = btn('', () => run(fire2)), fx = sfx({ wood: true });
    let fire = null, fire2 = null, misses = 0, part = ''; const alive = () => box.isConnected, run = (f, ...a) => { const oops = (e) => { if (e !== GONE) console.error(e); }; try { f?.(...a)?.catch?.(oops); } catch (e) { oops(e); } }, head = () => { hud.textContent = `${part}${part ? ' · ' : ''}${many(misses, 'miss', 'misses')}`; };
    lamps.hidden = go.hidden = alt.hidden = true; sheet.hidden = !paper; body.replaceChildren(hud, goal, cards, box, lamps, sheet, h('div', { class: 'row bench-row' }, say, h('div', { class: 'bench-buttons' }, alt, go))); say.textContent = 'Loading …';
    const g = { box, sound: fx.play, run, get misses() { return misses; }, alive, wait: (ms) => new Promise((ok, no) => setTimeout(() => (alive() ? ok() : no(GONE)), ms)),
      part: (t, plain, text) => { if (text == null) { text = plain; plain = false; } part = t; head(); if (plain) hud.textContent = t; goal.replaceChildren(...P(text).childNodes); }, // what is written on the cards of the game: for the voice, and for screen readers
      aloud: (t) => { cards.textContent = t; }, tell: (t) => say.replaceChildren(...P(t).childNodes),
      show: (name, text = '') => { if (name) delete sheet.dataset.quiet; else sheet.dataset.quiet = '1'; sheet.replaceChildren(...(name ? [h('b', { text: `${name} ` })] : []), text); }, go: (t, f) => { fire = f; go.hidden = !t; go.disabled = false; go.textContent = t || ''; }, alt: (t, f) => { fire2 = f; alt.hidden = !t; alt.textContent = t || ''; }, busy: (v) => { go.disabled = alt.disabled = v; },
      next: (t, f) => { g.go(t, f); go.focus({ preventScroll: true }); }, lamps: (names) => { lamps.hidden = !names; lamps.replaceChildren(...(names || []).map((n) => h('li', { text: n }))); }, lamp: (i, cls = '') => { lamps.children[i].className = cls; },
      miss: (t) => { misses++; head(); wrong(); fx.play('bad'); if (t) g.tell(t); }, good: (t, s = 'done') => { right(); fx.play(s); if (t) g.tell(t); },
      end: (n, headline, lesson) => { fx.free(); finish(n, headline, lesson); } };
    const near = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; near.disconnect(); Promise.all([import('../lib/bench.js'), import('./props.js'), import('./day.js'), document.fonts.load('400 40px Harbour'), document.fonts.load('400 40px Outfit'), document.fonts.load('600 40px Outfit')]).then(([{ bench }, props, { DAY }]) => { if (!alive()) return; Object.assign(g, bench(box, DAY), { props, paint: DAY.paint }); if (location.hostname === 'localhost') box.test = g; say.textContent = ''; const more = play(g); more?.catch?.((e) => { if (e !== GONE) console.error(e); }); if (box.test) Object.defineProperties(g, Object.getOwnPropertyDescriptors(more || {})); }).catch((e) => { console.warn(id, e); say.textContent = 'This game needs 3D graphics, and they didn’t start here. The rest of the page works without it.'; }); }, { rootMargin: '300px' }); near.observe(box);
  },
});
export const beadsFor = (misses, three, two) => (misses <= three ? 3 : misses <= two ? 2 : 1);
