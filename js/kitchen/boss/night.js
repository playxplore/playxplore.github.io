// The final boss of "Python & TypeScript basics": one Saturday night in the ramen kitchen. Seven hours, seven disasters, and at midnight all of them at once.
// Every hour you save gives you a part of a real program (js/kitchen/code/night.py and night.ts). No game over: fewer mistakes give more bowls.
import { h, P, calm } from '../../lib/ui.js';
import { load } from '../../lib/data.js';
import { progress } from '../../lib/progress.js';
import { sound, toggle } from '../../lib/sound.js';
import { voiceToggle } from '../../lib/reader.js';
import { voice, speak, stop, unlock } from '../../lib/voice.js';
import { sfx } from '../../lib/sfx.js';
import { beads } from '../../lib/game.js';
import { code, language, tabs } from '../code.js';
import { stage } from './stage.js';
import { HOURS } from './hours.js';
import { MIDNIGHT, finale } from './midnight.js';

const ID = 'hiring-boss', ALL = [...HOURS, MIDNIGHT], wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), many = (n, s, p = `${s}s`) => `${n} ${n === 1 ? s : p}`;
// the sounds of the kitchen, from the marimba and the drums of js/lib/sfx.js
const NOISE = { tap: ['tap'], place: ['place'], ready: ['floor', 8], hit: ['hit'], bell: ['floor', 11], drop: ['drop'], boom: ['drop'], roar: ['drop'], crack: ['place'], shatter: ['drop'], whoosh: ['whoosh'], drip: ['floor', 3], done: ['done'], bad: ['bad'], power: ['power'], finale: ['finale'] };
const aloud = (find) => queueMicrotask(() => { const x = find(); if (voice.on && x) speak(x); });
let saved = null;      // where you left off, as long as the page is open

export async function fight({ from = null } = {}) {
  const [data] = await Promise.all([load('kitchen'), document.fonts.load('800 40px Barlow'), document.fonts.load('600 40px Barlow')]), quiet = calm();
  const clock = h('b', { class: 'kb-clock no-voice', text: '18:00' }), pips = h('ol', { class: 'kb-pips', 'aria-label': 'The hours of the evening' }, ALL.map((r) => h('li', { title: `${r.time} ${r.part}` }))), tries = h('p', { class: 'kb-tries' }), place = h('div', { class: 'kb-stage', tabindex: 0, role: 'application', 'aria-label': 'The kitchen. With the keyboard: choose with the arrow keys, tap or hold with space.' });
  const how = h('p', { class: 'kb-how' }), say = h('p', { class: 'kb-say', role: 'status' }), live = h('p', { class: 'kb-live no-voice' }), hint = h('button', { type: 'button', class: 'btn', text: 'Hint' }), work = h('div', { class: 'kb-work' }, how, h('div', { class: 'kb-bar' }, live, say, hint)), panel = h('div', { class: 'kb-panel' });
  const box = h('dialog', { class: 'kb', tabindex: -1, 'aria-label': 'The final boss: a Saturday night in the kitchen' }, h('header', { class: 'kb-hud' }, clock, pips, tries, voiceToggle(), toggle(), h('button', { type: 'button', class: 'kb-close', 'aria-label': 'Leave the kitchen', text: '×', onclick: () => box.close() })), place, h('footer', { class: 'kb-foot' }, work, panel));
  // sounds: one after the other, never two at the same moment. The big drum needs time until it can play again
  let gone = false, quietUntil = 0, drum = 0; const fx = sfx({ wood: true }), noise = (n) => { let [k, v] = NOISE[n] || ['tap']; const now = performance.now(), at = Math.max(now, quietUntil), long = { drop: 950, done: 950, power: 3000, finale: 1500 }[k]; if (at - now > 300) return; if (long) { if (at < drum) { k = k === 'drop' ? 'bad' : 'hit'; v = undefined; } else drum = at + long; } quietUntil = at + 120; setTimeout(() => { if (!gone) fx.play(k, v); }, at - now); }; document.body.append(box); document.documentElement.classList.add('kb-lock'); box.showModal();
  const S = stage(place, { quiet }), st = { hour: 0, bad: 0, hints: 0, time: 0 }; let game = null, over = 0;
  const off = () => box.close(); addEventListener('hashchange', off); box.addEventListener('close', () => { gone = true; removeEventListener('hashchange', off); stop(); fx.free(); S.free(); box.remove(); document.documentElement.classList.remove('kb-lock'); document.querySelector('.boss-gate button')?.focus({ preventScroll: true }); });
  const hud = () => { [...pips.children].forEach((x, i) => { x.className = i < st.hour ? 'lit' : i === st.hour ? 'now' : ''; }); clock.textContent = (ALL[st.hour] || { time: '6:00' }).time; const n = st.bad + st.hints; tries.replaceChildren(h('b', { text: String(n) }), n === 1 ? ' mistake' : ' mistakes'); };
  const tell = (t, kind = '') => { say.className = `kb-say ${kind}`; say.replaceChildren(...(t ? P(t).childNodes : [])); if (t && voice.on) speak(say); };
  const card = (...kids) => { work.hidden = true; panel.hidden = false; panel.replaceChildren(...kids.filter(Boolean)); panel.scrollTop = 0; panel.querySelector('.btn.go')?.focus({ preventScroll: true }); };
  const keep = () => { saved = { hour: st.hour, bad: st.bad, hints: st.hints, time: st.time }; };
  hint.addEventListener('click', () => { if (!game?.hint || over || S.game !== game) return; st.hints++; hud(); tell(`**Hint:** ${game.hint()}`, 'good'); place.focus({ preventScroll: true }); });
  // the picture while a card is open: the place of this hour, with its figure in front
  const LOOK = [['stove', 'cook-stir'], ['ice', 'cook-ice'], ['depot', 'cat-angry'], ['alley', 'dog-calm'], ['flood', 'cook-boat'], ['cellar', 'owl-lens'], ['office', 'cook-bored'], ['inside', 'cook-shock']];
  const poster = (i) => { const [bg, who] = LOOK[i] || LOOK[0]; S.need([bg, who]); S.idle = { draw() { S.place(bg, { fy: 0.55, dim: 0.12 }); S.figure(who, S.W * (S.wide ? 0.74 : 0.5), S.H + 24, S.H * (S.wide ? 0.72 : 0.62), { breathe: 1.6, shake: who === 'cook-ice' ? 1.5 : 0 }); const r = ALL[i], x = S.wide ? S.W * 0.32 : S.W / 2, y = S.H * (S.wide ? 0.4 : 0.16), m = S.wide ? S.W * 0.5 : S.W * 0.9; S.text(r.time, x, y, S.wide ? 190 : 150, { color: '#ffd66b', edge: '#24121a' }); S.text(r.name, x, y + (S.wide ? 140 : 108), S.wide ? 78 : 66, { color: '#fff3d6', edge: '#24121a', max: m }); } }; };
  // the lines of the program that belong to an hour, with a little of what's around them
  const lines = (i) => { const all = data.runs[`night.${language()}`].code.split('\n'), tag = ALL[i].time, on = all.flatMap((l, n) => (l.includes(`${language() === 'py' ? '#' : '//'} ${tag}`) ? [n] : [])), from = Math.max(0, on[0] - 1), show = on.at(-1) - on[0] < 6 ? all.slice(from, on.at(-1) + 3) : on.flatMap((n, k) => [...(k ? ['…'] : []), ...all.slice(n, n + 2)]), pad = Math.min(...show.filter((l) => l.trim() && l !== '…').map((l) => l.match(/^ */)[0].length)); while (show.length && !show.at(-1).trim()) show.pop(); return show.map((l) => (l === '…' ? l : l.slice(pad))).join('\n'); };
  const snippet = (i) => { const at = h('div', { class: 'kb-code no-voice' }), draw = () => at.replaceChildren(code(lines(i), language(), new RegExp(`(#|//) ${ALL[i].time}`))); draw(); const t = tabs(); t.addEventListener('click', () => queueMicrotask(draw)); return h('div', { class: 'kb-yours' }, h('div', {}, h('b', { text: 'New in your program' }), t), at); };

  const start = async (i) => {
    const r = ALL[i]; S.game = game = null; S.clear(); st.hour = i; over = 0; keep(); hud(); aloud(() => how); how.replaceChildren(...P(r.how).childNodes); tell(''); panel.hidden = true; work.hidden = false; hint.style.visibility = 'visible'; poster(i); await S.need(r.pics); if (gone) return; ALL[i + 1] && S.need(ALL[i + 1].pics).catch(() => {});
    game = r.start(S, { sound: noise, say: (t) => tell(t, 'good'), talking: () => voice.on && voice.talking, miss(t) { if (over) return; st.bad++; hud(); tell(t, 'bad'); noise('bad'); S.jolt(0.5); }, win: () => { if (!over) { over = 1; finished(i); } } });
    // the hour begins with your first tap, so there's time to read or listen
    const go = () => { if (S.game !== ready) return; S.game = game; S.hold = null; S.sel = null; S.shout(r.time, S.W / 2, S.H * 0.42, { size: S.wide ? 250 : 200, time: 0.9 }); noise('whoosh'); if (voice.on) stop(); }, ready = { live: game.live, hits: () => [{ id: 'go', x: S.W / 2, y: S.H / 2, w: S.W, h: S.H, tap: go, good: true }], draw() { game.draw(); S.g.fillStyle = 'rgba(12,7,16,.5)'; S.g.fillRect(0, 0, S.W, S.H); const k = quiet ? 1 : 1 + Math.sin(S.t * 4) * 0.025; S.g.save(); S.g.translate(S.W / 2, S.H * 0.47); S.g.scale(k, k); S.board('Tap to start', 0, 0, 520, 150, { size: 76, on: true }); S.g.restore(); } };
    S.game = ready; place.focus({ preventScroll: true });
  };
  S.over = (dt) => { if (S.game) { if (!over && S.game === game) st.time += dt; const v = game.live(), txt = v.join('|'); if (live.dataset.t !== txt) { live.dataset.t = txt; live.replaceChildren(h('b', { text: v[0] }), ` ${v[1]}`); } } };
  const finished = async (i) => {
    st.hour = i + 1; keep(); hud(); hint.style.visibility = 'hidden'; noise(i === ALL.length - 1 ? 'finale' : 'power'); if (i === ALL.length - 1) return won(); S.shout('Saved!', S.W / 2, S.H * 0.45, { size: S.wide ? 220 : 170, time: 1.8 }); for (let k = 0; k < 3; k++) S.burst(S.W * (0.25 + k * 0.25), S.H * 0.45, 'party', 26, 1.2);
    await wait(quiet ? 1300 : 2100); if (gone) return; stop(); S.game = null; S.clear(); const r = ALL[i], n = ALL[i + 1]; poster(i + 1); aloud(() => panel.querySelector('p')); S.need(n.pics).catch(() => {});
    card(h('small', { text: `${r.time}, saved` }), h('h2', { text: r.part }), P(r.learned), snippet(i), h('div', { class: 'kb-next' }, P(`**${n.time} ${n.name}.** ${n.story}`), h('button', { type: 'button', class: 'btn go', text: n === MIDNIGHT ? 'Face midnight' : 'Go on', onclick: () => start(i + 1) })));
  };
  const won = async () => {
    saved = null; const n = st.bad + st.hints, k = n <= 5 ? 3 : n <= 14 ? 2 : 1, sec = Math.round(st.time); progress.bead(ID, k); how.replaceChildren(); tell('**You did it.** Look who’s here!', 'good'); for (let i = 0; i < 9; i++) { if (gone) return; S.burst(S.W * (0.1 + Math.random() * 0.8), S.H * (0.2 + Math.random() * 0.3), 'party', 24, 1.3); await wait(quiet ? 250 : 420); } if (gone) return;
    let t0 = 4; S.idle = { draw() { finale(S, t0 += 0.016); } }; S.game = null; const run = () => data.runs[`night.${language()}`], whole = h('div', { class: 'kb-code no-voice' }), draw = () => whole.replaceChildren(code(run().code, language(), /(#|\/\/) \d\d:\d\d/), h('pre', { class: 'kn-out' }, run().out.map((x, i) => h('span', { text: `${i ? '\n' : ''}${x[1]}` })))); draw(); const t = tabs(); t.addEventListener('click', () => queueMicrotask(draw)); aloud(() => panel.querySelector('p'));
    card(h('h2', { text: 'The kitchen survived the night!' }), P('Everything that could go wrong did go wrong, and your program knew what to do each time. You beat the final boss.'), beads(k), h('p', { class: 'kb-small', text: `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} minutes, ${many(st.bad, 'mistake')}, ${many(st.hints, 'hint')}` }),
      h('details', { open: true }, h('summary', { text: 'Your program, with all seven parts' }), t, whole, P(`We ran this program for real, with Python ${data.with.python} and Node ${data.with.node}. The AI and the kitchen in it are stand-ins that make trouble on purpose: Ben’s order comes as a word first, Chen finds the kitchen busy, Dana’s pot never boils, and Emil’s order never gets better. Four guests eat, two get an honest answer, and no tap stays open.`, 'kb-small')),
      h('details', {}, h('summary', { text: 'What each hour taught you' }), h('ol', {}, HOURS.map((r) => h('li', {}, h('b', { text: `${r.time} ${r.part}. ` }), ...P(r.learned).childNodes)))), h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn go', text: 'Finish', onclick: () => box.close() }), h('button', { type: 'button', class: 'btn', text: 'Play the night again', onclick: () => { box.close(); fight(); } })), P('The pictures were painted with an AI, Nano Banana 3.', 'kb-small'));
  };

  if (from != null) { window.boss = { S, st, start, won, get game() { return game; } }; saved = { hour: from, bad: 0, hints: 0, time: 0 }; }      // only on your own computer: for testing
  const old = saved && saved.hour > 0 ? saved : null, first = ALL[old ? old.hour : 0]; if (old) st.hour = old.hour; hud(); poster(st.hour); S.need(first.pics).catch(() => {});
  card(h('h2', { text: old ? 'The kitchen is waiting for you.' : 'One Saturday night' }), P(old ? `It’s ${first.time}. **${first.name}.** ${first.story}` : `Seven hours, and in every hour something else goes wrong. Save the evening with your own hands. For each hour, your program gets a new part, and at midnight you’ll need all of them.`), old ? null : P(`**18:00 ${first.name}.** ${first.story}`), old ? null : h('div', { class: 'kb-lang' }, h('span', { text: 'Your program is written in' }), tabs()), h('div', { class: 'row' }, old ? [h('button', { type: 'button', class: 'btn go', text: 'Go on', onclick: () => { Object.assign(st, { bad: old.bad, hints: old.hints, time: old.time }); start(old.hour); } }), h('button', { type: 'button', class: 'btn', text: 'Start over', onclick: () => { saved = null; box.close(); fight(); } })] : [h('button', { type: 'button', class: 'btn go', text: sound.on ? 'Open the doors' : 'Open the doors, with sound', onclick: () => { sound.set(true); start(0); } }), sound.on ? null : h('button', { type: 'button', class: 'btn', text: 'Without sound', onclick: () => start(0) })]));
  if (!old) { unlock(); aloud(() => panel.querySelector('p')); }
}
