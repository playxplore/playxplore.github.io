// The final boss of the RAG course: opens after a perfect interview. You build the island's answering machine, part by part.
// Every finished part switches on the lights of one place. No clock and no game over; fewer misses give more shells.
import { h, P, calm } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import { progress } from '../../lib/progress.js';
import { sound, toggle } from '../../lib/sound.js';
import { voiceToggle } from '../../lib/reader.js';
import { voice, speak, stop, unlock } from '../../lib/voice.js';
// says a text of the boss aloud, once it's on the page
const aloud = (find) => queueMicrotask(() => { const x = find(); if (voice.on && x) speak(x); });
import { sfx } from '../../lib/sfx.js';
import { beads } from '../../lib/game.js';
import { bench } from '../../lib/bench.js';
import * as props from '../props.js';
import { DUSK } from '../day.js';
import { ROUNDS, PLACES, CORE } from './rounds.js';
import { island } from './island.js';

const ID = 'exam-boss', wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const INTRO = 'You got the job! Night falls on Tindle Island, and tomorrow the first big boat arrives, full of people with questions. The machine that should answer them is only a drawing. **Build it, part by part.** With every part, one more light goes on.', WIN = 'The whole island is awake, and every visitor gets a true answer. You built a RAG system, with your own hands. You beat the final boss.';
let saved = null;      // where you left off, as long as the page is open

export async function fight({ from = null } = {}) {
  const names = ['rag', 'rag-vectors', 'rag-search'], [list] = await Promise.all([Promise.all(names.map(load)), document.fonts.load('400 40px Harbour'), document.fonts.load('400 40px Outfit'), document.fonts.load('600 40px Outfit')]), data = { rag: list[0], vectors: list[1], search: list[2] };
  const pips = h('ol', { class: 'rb-pips' }, ROUNDS.map((r) => h('li', { title: r.part }))), tries = h('p', { class: 'rb-tries' }), stage = h('div', { class: 'rb-stage', tabindex: 0, role: 'application', 'aria-label': 'The island and your workbench. With the keyboard: move with the arrow keys, press space to tap, hold space to carry.' });
  const how = h('p', { class: 'rb-how' }), say = h('p', { class: 'rb-say', role: 'status' }), live = h('p', { class: 'rb-live' }), hint = h('button', { type: 'button', class: 'btn', text: 'Hint' }), work = h('div', { class: 'rb-work' }, how, h('div', { class: 'rb-bar' }, live, say, hint)), panel = h('div', { class: 'rb-panel' });
  const box = h('dialog', { class: 'rb', tabindex: -1, 'aria-label': 'The final boss' }, h('header', { class: 'rb-hud' }, h('div', {}, h('b', { text: 'The island’s machine' }), pips), tries, voiceToggle(), toggle(), h('button', { type: 'button', class: 'rb-close', 'aria-label': 'Leave the game', text: '×', onclick: () => box.close() })), stage, h('footer', { class: 'rb-foot' }, work, panel));
  const fx = sfx({ wood: true }), play = (n, k) => fx.play(n, k); document.body.append(box); document.documentElement.classList.add('rb-lock'); box.showModal(); let B;
  try { B = bench(stage, DUSK); } catch (e) { box.close(); box.remove(); document.documentElement.classList.remove('rb-lock'); throw e; }
  const { w, arena, pop, onTick } = B, isle = island({ quiet: calm() }), room = props.place({ arena, w, onTick }); room.add(isle.group);
  const st = { ring: 0, bad: 0, hints: 0, time: 0 }; let gone = false, game = null, later = [], wide = false, zoom = 1, mid = [0, 0];
  const off = () => box.close(); addEventListener('hashchange', off); box.addEventListener('close', () => { gone = true; removeEventListener('hashchange', off); stop(); fx.free(); B.free(); box.remove(); document.documentElement.classList.remove('rb-lock'); document.querySelector('.boss-gate button')?.focus({ preventScroll: true }); });
  const hud = () => { [...pips.children].forEach((x, i) => { x.className = i < st.ring ? 'gone' : i === st.ring && game ? 'now' : ''; }); const n = st.bad + st.hints; tries.replaceChildren(h('b', { text: String(n) }), n === 1 ? ' miss' : ' misses'); };
  const tell = (t, kind = '') => { say.className = `rb-say ${kind}`; say.replaceChildren(...(t ? P(t).childNodes : [])); if (t && voice.on ) speak(say); }, stopGame = () => { game?.free?.(); game = null; later = []; w.clear(); live.replaceChildren(); };
  const card = (...kids) => { work.hidden = true; panel.hidden = false; panel.replaceChildren(...kids); panel.scrollTop = 0; panel.querySelector('button')?.focus({ preventScroll: true }); };
  const g = { w, arena, props, data, room, pop, calm: calm(), get mid() { return mid; }, get wide() { return wide; }, U: (x, y) => [(mid[0] + x) * w.S, (mid[1] + y) * w.S], sound: play, later: (t, f) => later.push({ t, f }), note: (t) => tell(t), fault(t) { st.bad++; hud(); tell(t, 'bad'); play('bad'); arena.jolt(0.35); }, done: () => built(), win: () => won() };
  hint.addEventListener('click', () => { if (!game?.hint) return; st.hints++; hud(); tell(`**Hint:** ${game.hint()}`, 'good'); });
  onTick((dt) => { if (gone) return; wide = w.F.w > w.F.h * 1.12; const show = !!game; if (wide) w.fit(18.4, 9.3); else w.fit(8.5, show ? 13.4 : 10.5); mid = wide ? [4.4, 0] : [0, -2.1]; zoom += ((show ? (wide ? 0.88 : 0.56) : wide ? 1.12 : 0.88) - zoom) * Math.min(1, dt * 3); isle.group.scale.setScalar(zoom); const p = isle.group.position, tx = wide && show ? -4.9 : 0, ty = show ? (wide ? -0.6 : 4.35) : -0.7; p.x += (tx - p.x) * Math.min(1, dt * 3); p.y += (ty - p.y) * Math.min(1, dt * 3); isle.tick(dt);
    for (const l of [...later]) { l.t -= dt; if (l.t <= 0) { later.splice(later.indexOf(l), 1); l.f(); if (gone) return; } } if (game) { st.time += dt; game.tick(dt); const v = game?.live(), txt = v ? v.join('|') : ''; if (live.dataset.t !== txt) { live.dataset.t = txt; live.replaceChildren(...(v ? [h('b', { text: v[0] }), ` ${v[2] || ''}`] : [])); } } });
  const keep = () => { saved = { ring: st.ring, bad: st.bad, hints: st.hints, time: st.time }; };
  const start = (i) => { stopGame(); st.ring = i; keep(); const r = ROUNDS[i] || CORE; aloud(() => how); how.replaceChildren(...P(r.how).childNodes); tell(''); panel.hidden = true; work.hidden = false; w.active(true); setTimeout(() => { if (gone) return; game = r.play(g); hud(); stage.focus({ preventScroll: true }); }, 60); };
  const built = async () => {
    const i = st.ring, r = ROUNDS[i]; stopGame(); stop(); st.ring = i + 1; keep(); hud(); how.replaceChildren(); tell(`**${r.part}: built!** ${PLACES[i]}`, 'good'); hint.style.visibility = 'hidden'; isle.light(i); play('power'); arena.jolt(0.3); if (i === 5) isle.sail(); await wait(calm() ? 1200 : 2300); if (gone) return; hint.style.visibility = '';
    const n = ROUNDS[i + 1]; aloud(() => panel.querySelector('p')); card(h('small', { text: `Part ${i + 1} of ${ROUNDS.length}` }), h('h2', { text: r.part }), P(r.learned), h('div', { class: 'rb-next' }, h('p', { text: n ? `Next: ${n.part.toLowerCase()}.` : 'Every part is in its place. Time to open the doors!' }), h('button', { type: 'button', class: 'btn go', text: n ? 'Go on' : 'Open the doors', onclick: () => start(i + 1) })));
  };
  const won = async () => {
    stopGame(); saved = null; const n = st.bad + st.hints, k = n <= 5 ? 3 : n <= 13 ? 2 : 1, sec = Math.round(st.time); progress.bead(ID, k); how.replaceChildren(); hint.style.visibility = 'hidden'; tell('**Every visitor has a true answer.** Look at the lighthouse!', 'good'); isle.beam(1); play('finale'); for (let i = 0; i < 6; i++) { if (gone) return; arena.burst((Math.random() - 0.5) * 9 * w.S, (1 + Math.random() * 3) * w.S, 60, [0xffc21d, 0x35e0b8, 0xff2f50, 0xfff0c0][i % 4], 6); await wait(calm() ? 200 : 480); } if (gone) return; aloud(() => WIN);
    card(h('h2', { text: 'The light is on. You built a RAG system!' }), P('The whole island is awake, and every visitor gets a true answer. You beat the final boss.'), beads(k), h('p', { class: 'rb-small', text: `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} minutes, ${st.bad} ${st.bad === 1 ? 'miss' : 'misses'}, ${st.hints} ${st.hints === 1 ? 'hint' : 'hints'}` }), h('details', {}, h('summary', { text: 'Your machine, part by part' }), h('ol', {}, [...ROUNDS, CORE].map((r) => h('li', {}, h('a', { href: `#rag/${r.id}`, text: r.part }), `: ${r.learned}`)))), h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn go', text: 'Finish', onclick: () => box.close() }), h('button', { type: 'button', class: 'btn', text: 'Build it again', onclick: () => { box.close(); fight(); } })));
  };
  if (from != null) { window.boss = { g, w, st, isle, get game() { return game; } }; saved = { ring: from, bad: 0, hints: 0, time: 0 }; }      // only on your own computer: for testing
  const old = saved && saved.ring > 0 ? saved : null; if (old) { st.ring = old.ring; for (let i = 0; i < Math.min(7, old.ring); i++) isle.light(i); } hud();
  card(h('h2', { text: old ? 'The island is waiting for you.' : 'One night, one machine' }), P(old ? `${Math.min(old.ring, 7)} of 7 parts are built. Go on?` : INTRO), h('div', { class: 'row' }, old ? [h('button', { type: 'button', class: 'btn go', text: 'Go on', onclick: () => { Object.assign(st, { bad: old.bad, hints: old.hints, time: old.time }); start(old.ring); } }), h('button', { type: 'button', class: 'btn', text: 'Start over', onclick: () => { saved = null; box.close(); fight(); } })] : [h('button', { type: 'button', class: 'btn go', text: sound.on ? 'Start building' : 'Start with sound', onclick: () => { sound.set(true); start(0); } }), sound.on ? null : h('button', { type: 'button', class: 'btn', text: 'Start without sound', onclick: () => start(0) })]), old ? null : h('p', { class: 'rb-small', text: 'About 8 minutes, and no clock. You can leave and come back while this page is open. The similarities are real; the letters on the scale, the knots and the blocks are made up for the puzzles.' }));
  if (!old) { unlock(); aloud(() => panel.querySelector('p')); }
}
