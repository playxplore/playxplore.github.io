// The final boss: opens after a perfect interview. You build a working Transformer, part by part, from everything in the course.
// No clock and no game over: a test run that goes wrong shows you what's wrong. Fewer of them give more beads.
import { h, P, calm } from '../lib/ui.js';
import { load } from '../lib/data.js';
import { progress } from '../lib/progress.js';
import { sound, toggle } from '../lib/sound.js';
import { voiceToggle } from '../lib/reader.js';
import { voice, speak, stop, unlock } from '../lib/voice.js';
// says a text of the boss aloud, once it's on the page
const aloud = (find) => queueMicrotask(() => { const x = find(); if (voice.on && x) speak(x); });
import { sfx } from '../lib/sfx.js';
import { beads } from '../lib/game.js';
import { ROUNDS, CORE } from './rounds.js';

const ID = 'interview-boss', wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const INTRO = 'You got the job! And your first task is the big one. Up there is only the blueprint of a Transformer. **Build it, part by part, from everything you learned.** Ten parts, then twelve floors, and it has to work.', WIN = 'It works. You built a Transformer! Every part, in the right order, with your own hands. You beat the final boss.';
let saved = null;      // where you left off, as long as the page is open

const style = () => new Promise((ok) => { if (document.querySelector('link[data-boss]')) return ok(); document.head.append(h('link', { rel: 'stylesheet', href: 'css/boss.css', 'data-boss': '', onload: ok, onerror: ok })); });

export async function fight({ from = null } = {}) {
  const names = ['tokens', 'embeddings', 'position', 'attention', 'heads', 'predict', 'machine', 'broken'];
  const [list, { arena: make }, { world, GOLD, RED, TEAL }] = await Promise.all([Promise.all(names.map(load)), import('./arena.js'), import('../lib/workbench.js'), style(), document.fonts.load('700 50px Barlow'), document.fonts.load('800 100px Barlow')]), data = Object.fromEntries(names.map((n, i) => [n, list[i]]));

  const pips = h('ol', { class: 'b-pips' }, ROUNDS.map((r) => h('li', { title: r.name }))), tries = h('p', { class: 'b-tries' }), pops = h('div', { class: 'b-pops', 'aria-hidden': 'true' }), stage = h('div', { class: 'b-stage' });
  const say = h('p', { class: 'b-say', role: 'status' }), how = h('p', { class: 'b-how' }), live = h('p', { class: 'b-live' }), run = h('button', { type: 'button', class: 'b-chip red big' }), hint = h('button', { type: 'button', class: 'b-chip b-hint', text: 'Hint' }), work = h('div', { class: 'b-work' }, how, h('div', { class: 'b-bar' }, live, run, hint)), panel = h('div', { class: 'b-panel' }), foot = h('div', { class: 'b-foot' }, say, work, panel);
  const box = h('dialog', { class: 'boss', tabindex: -1, 'aria-label': 'The final boss' }, stage, pops, h('header', { class: 'b-hud' }, h('div', { class: 'b-name' }, h('b', { text: 'Your Transformer' }), pips), tries, voiceToggle(), toggle(), h('button', { type: 'button', class: 'b-close', 'aria-label': 'Leave the game', text: '✕', onclick: () => box.close() })), foot);
  const fx = sfx({ hum: true }), play = (n, k) => fx.play(n, k); document.body.append(box); document.documentElement.classList.add('b-lock'); box.showModal();
  let arena, w; try { arena = make(stage, { calm: calm() }); w = world(arena, box); } catch (e) { box.close(); box.remove(); document.documentElement.classList.remove('b-lock'); throw e; }      // the gate says that it didn't load

  const st = { ring: 0, on: false, bad: 0, hints: 0, time: 0 }; let gone = false, game = null, later = [], fire = null, show3 = null, B = { l: -5, r: 5, w: 10, t: 0, b: -8 };
  const off = () => box.close(); addEventListener('hashchange', off);
  box.addEventListener('close', () => { gone = true; removeEventListener('hashchange', off); stop(); fx.free(); w.free(); arena.free(); box.remove(); document.documentElement.classList.remove('b-lock'); document.querySelector('.boss-gate button')?.focus({ preventScroll: true }); });
  // the bench sits right above the text at the bottom, and the boss gets the room above it
  const measure = () => { const H = box.clientHeight, f = foot.offsetHeight, F = w.F, S = w.S, [, y] = arena.under(0, foot.getBoundingClientRect().top), wide = Math.min(F.w - 0.5 * S, 15 * S); B = { l: -wide / 2, r: wide / 2, w: wide, b: y, t: y + 7.75 * S }; const W = box.clientWidth, side = W > 860 && W / H > 1.15, tall = 8.1 * S / F.h * H, busy = !work.hidden || show3; w.side(side); box.classList.toggle('side', side); if (side) { arena.layout(14, 40, W * 0.52); foot.style.bottom = `${Math.max(0, busy ? (H - 76 - f - tall) * 0.5 : (H - f) * 0.36)}px`; } else { foot.style.bottom = ''; arena.layout(f * 0.9 + (busy ? tall * 0.84 : 0), 58); } };

  const hud = () => { [...pips.children].forEach((x, i) => { x.className = i < st.ring ? 'gone' : i === st.ring && st.on ? 'now' : ''; }); const n = st.bad + st.hints; tries.replaceChildren(h('b', { text: String(n) }), n === 1 ? ' miss' : ' misses', h('span', { text: n === 1 ? ' or hint' : ' and hints' })); };
  const tell = (t, kind = '') => { say.className = `b-say ${kind}`; say.replaceChildren(...(t ? P(t).childNodes : [])); if (t && voice.on ) speak(say); };
  const card = (...kids) => { work.hidden = true; panel.hidden = false; panel.replaceChildren(h('div', { class: 'b-card' }, ...kids)); panel.scrollTop = 0; panel.querySelector('button')?.focus({ preventScroll: true }); };
  const quiet = () => { st.on = false; w.active(false); fire = null; later = []; game = null; w.clear(); live.replaceChildren(); };

  arena.onTick((dt) => {
    if (gone) return; w.tick(dt); measure(); w.bench(B, !!game, dt); for (const l of [...later]) { l.t -= dt; if (l.t <= 0) { later.splice(later.indexOf(l), 1); l.f(); if (gone) return; } }
    if (game) { st.time += dt; game.tick(dt); const v = game?.live(); live.className = `b-live ${v?.[1] || ''}`; const txt = v ? `${v[0]}|${v[2] || ''}` : ''; if (live.dataset.t !== txt) { live.dataset.t = txt; live.replaceChildren(...(v ? [h('b', { text: v[0] }), v[2] || ''] : [])); } } else show3?.(dt); w.paint();
  });

  const g = { w, arena, data, get B() { return B; }, get top() { return arena.top(); }, sound: (n, k) => play(n, k), later: (t, f) => later.push({ t, f }), note: (t) => tell(t, 'good'),
    pop(text, x, y, cls = '') { const [a, b] = arena.spot(x, y, 4), e = h('span', { class: cls, text }); pops.append(e); const half = e.offsetWidth / 2 + 8; e.style.transform = `translate(${Math.max(half, Math.min(stage.clientWidth - half, a))}px, ${Math.max(70, b)}px) translate(-50%, -50%)`; setTimeout(() => e.remove(), 1700); },
    run(label, f) { fire = f || null; run.hidden = !label; run.textContent = label || ''; },
    fault(t) { st.bad++; hud(); tell(t, 'bad'); play('bad'); arena.wrong(); },
    done: () => built(), win: () => won() };
  run.addEventListener('click', () => fire?.()); hint.addEventListener('click', () => { if (!game?.hint) return; const t = game.hint(); st.hints++; hud(); tell(`**Hint:** ${t}`, 'good'); });

  const keep = () => { saved = { ring: st.ring, bad: st.bad, hints: st.hints, time: st.time }; };
  const start = (i) => { quiet(); aloud(() => how); show3 = null; st.ring = i; keep(); const r = ROUNDS[i] || CORE; st.on = true; hud(); tell(''); how.replaceChildren(...P(r.how).childNodes); g.run(null); panel.hidden = true; work.hidden = false; measure(); w.active(true); game = r.play(g); (run.hidden ? hint : run).focus({ preventScroll: true }); };

  // your machine so far, standing in front of the boss: every finished part is one layer
  const tower = (n, fresh) => { const parts = ROUNDS.slice(0, n).map((r, i) => w.add({ g: w.bead(r.part, { exact: 6.4, high: 0.66, size: 0.42, flat: true, color: [0xa3213a, 0x1c4f8a, 0x6a35a8][i < 3 ? 0 : i < 7 ? 1 : 2], glow: 0.35 }), i, x: 0, y: B.b + (i === fresh ? 14 : 0.5 + i * 0.69) * w.S, ease: i === fresh ? 9 : 30 })); let t = 0; show3 = (dt) => { t += dt; parts.forEach((p) => { p.to = [0, B.b + (0.55 + p.i * 0.69) * w.S]; }); const y0 = B.b + 0.2 * w.S, y1 = B.b + (0.9 + n * 0.69) * w.S; for (const s of [-1, 1]) { w.line(s * 3.45 * w.S, y0, s * 3.45 * w.S, y1, 0.1, GOLD, 1.6); const k = (t * 0.9 + (s > 0 ? 0.5 : 0)) % 1, y = y0 + (y1 - y0) * k; w.line(s * 3.45 * w.S, y - 0.35 * w.S, s * 3.45 * w.S, y + 0.35 * w.S, 0.26, RED, 3, 0.2); } }; return () => B.b + (0.9 + n * 0.69) * w.S; };
  const built = async () => {
    const i = st.ring, r = ROUNDS[i]; quiet(); stop(); how.replaceChildren(); g.run(null); hint.style.visibility = 'hidden'; tell(`**${r.part}: installed!**`, 'good'); st.ring = i + 1; keep(); const top = tower(i + 1, i);
    await wait(620); if (gone) return; arena.jolt(0.8); play('drop'); arena.burst(0, top(), 70, GOLD, 7); await wait(650); if (gone) return; arena.from(0, top()); arena.wave(0, top(), TEAL, 3); arena.install(i); play('whoosh'); setTimeout(() => { if (!gone) play('weld'); }, 220); hud(); await wait(2100); if (gone) return; hint.style.visibility = '';
    const n = ROUNDS[i + 1]; tell(''); play('done'); aloud(() => panel.querySelector('p')); w.clear(); show3 = null; card(h('small', { text: `Part ${i + 1} of 10 installed` }), h('h2', { text: r.part }), P(r.learned), h('div', { class: 'b-next' }, h('p', {}, h('b', { text: n ? `Next: ${n.part}` : 'Every part works. Now make it tall!' })), h('button', { type: 'button', class: 'b-chip red big', text: n ? `Build part ${i + 2}` : 'Build the tower', onclick: () => start(i + 1) })));
  };
  const won = async () => {
    st.on = false; w.active(false); saved = null; const n = st.bad + st.hints, k = n <= 6 ? 3 : n <= 15 ? 2 : 1, sec = Math.round(st.time); progress.bead(ID, k); tell('**“… because it was too scared.”**', 'good'); hint.hidden = true; stop(); play('power');
    for (let i = 1; i <= 12; i++) { arena.from((i % 2 ? -1 : 1) * 2 * w.S, B.t); arena.pulse(i / 12); await wait(calm() ? 90 : 150); if (gone) return; } quiet(); work.hidden = true; tell(''); play('finale'); await arena.finish('YOU DID IT'); if (gone) return; aloud(() => WIN);
    card(h('h2', { text: 'It works. You built a Transformer!' }), P('Every part, in the right order, with your own hands. You beat the final boss.'), beads(k), h('p', { class: 'b-small', text: `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} minutes · ${st.bad} ${st.bad === 1 ? 'miss' : 'misses'} · ${st.hints} ${st.hints === 1 ? 'hint' : 'hints'}` }), h('details', {}, h('summary', { text: 'Your machine, part by part' }), h('ol', { class: 'b-list' }, [...ROUNDS, CORE].map((r) => h('li', {}, h('a', { href: `#transformer/${r.id}`, text: r.part }), `: ${r.learned}`)))), h('div', { class: 'b-row' }, h('button', { type: 'button', class: 'b-chip red big', text: 'Finish', onclick: () => box.close() }), h('button', { type: 'button', class: 'b-chip big', text: 'Build it again', onclick: () => { box.close(); fight(); } })));
  };

  if (from != null) window.boss = { g, w, st, get game() { return game; } };      // only on your own computer: for testing
  if (from != null) saved = { ring: from, bad: 0, hints: 0, time: 0 }; const old = saved && saved.ring > 0 ? saved : null; if (old) { arena.skip(old.ring); st.ring = old.ring; } hud();
  card(h('h2', { text: old ? 'Your machine is waiting.' : 'Your first day at work' }), P(old ? `Your machine has ${old.ring} of its 10 parts. Go on building?` : INTRO),
    h('div', { class: 'b-row' }, old ? [h('button', { type: 'button', class: 'b-chip red big', text: 'Go on', onclick: () => { Object.assign(st, { bad: old.bad, hints: old.hints, time: old.time }); start(old.ring); } }), h('button', { type: 'button', class: 'b-chip big', text: 'Start over', onclick: () => { saved = null; box.close(); fight(); } })] : [h('button', { type: 'button', class: 'b-chip red big', text: sound.on ? 'Start building' : 'Start with sound', onclick: () => { sound.set(true); start(0); } }), sound.on ? null : h('button', { type: 'button', class: 'b-chip big', text: 'Start without sound', onclick: () => start(0) })]), old ? null : h('p', { class: 'b-small', text: 'About 10 minutes. No clock: take your time. You can leave and come back while this page is open. The words and numbers are GPT-2’s own.' }));
  if (!old) { unlock(); aloud(() => panel.querySelector('p')); }
}
