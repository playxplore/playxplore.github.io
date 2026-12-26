// "The way to Station 4", the final boss of "How AI agents work": three parts of about a minute, each one a real drive. You are the agent.
// The rules (rules.js, rules2.js, rules3.js) decide what is right. way.js and yard.js say how each part is driven, world.js draws it.
// Nothing leaves the browser: best times are kept in localStorage.
import { h, P, btn, calm, ticks } from '../../lib/ui.js';
import { sfx } from '../../lib/sfx.js';
import { play, toggle } from '../../lib/sound.js';
import { progress } from '../../lib/progress.js';
import { STATIONS } from '../stations.js';
import * as out from './rules.js';
import * as station from './rules2.js';
import * as back from './rules3.js';
import { way, calmWay } from './way.js';
import { yard, calmYard } from './yard.js';

const KEY = 'edulater-station-4', BEAD = 'station-boss';
const clock = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
// { 1: { t, rec, split }, 2: …, stars: { 1: 3, … }, flags: { seed, ids, used } }
const store = { all() { let v = null; try { v = JSON.parse(localStorage.getItem(KEY)); } catch { /* private window */ } return { stars: {}, ...v }; }, put(f) { const v = store.all(); f(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private window */ } } };
const style = () => new Promise((ok) => { if (document.querySelector('link[data-rover]')) return ok(); document.head.append(h('link', { rel: 'stylesheet', href: 'css/rover.css', 'data-rover': '', onload: ok, onerror: ok })); });
const text = (t) => ticks(h('span', { text: t })), key = (t) => h('kbd', { text: t });

// the flags of your last way out show the way home once. After that, it's a new night with flags from another trip
const mine = () => { const f = store.all().flags; return f && !f.used ? f : null; };
const PARTS = [
  { n: 1, name: 'The way out', about: 'Look, decide, drive. And know when to stop', takeaway: out.takeaway, rules: (seed) => out.run({ seed }), drive: (g) => way(g), calm: (c) => calmWay(c, false),
    how: () => [['Pulse', 'It shows what lies ahead: cracks, passes, fuel. Each pulse costs battery.'], ['Four notes', 'What you’ve seen stays marked only as long as you hold its note. A fifth note pushes out the oldest one. Drop what’s behind you.'], ['Five flags', 'Set them at ice bridges and in open passes. They stay there and show you the way home in part 3.'], ['The mark', 'It shows how much battery you need to get home. If the battery reaches it, turn round.']] },
  { n: 2, name: 'At the station', about: 'Check the result, and ask before what can’t be undone', takeaway: station.takeaway, rules: (seed) => station.run({ seed }), drive: yard, calm: calmYard,
    how: () => [['The goal', 'The base has to hear the call again. Your plan shows what’s missing for that.'], ['Do it or ask', 'Can it be undone? Then do it. If not, ask the base first. The answer takes a moment, so do something else until then.'], ['Proof', 'Listen at the mast before you report. The display at the door only says that all is fine.']] },
  { n: 3, name: 'The way home', about: 'Follow your flags through the storm', takeaway: back.takeaway, rules: (seed) => { const f = seed === undefined && mine(); return f ? back.run({ seed: f.seed, flags: f.ids }) : back.run({ seed }); }, drive: (g) => way(g, { back: true }), calm: (c) => calmWay(c, true),
    how: () => { const f = mine(); return [['Your flags', !f ? 'Five flags from another trip mark the way. Drive part 1 first if you want to follow your own.' : f.ids.length ? `You set ${f.ids.length} ${f.ids.length === 1 ? 'flag' : 'flags'} on the way out. Where one stands, you don’t need a pulse.` : 'You set none on the way out, so you have to look everywhere again.'], ['A new plan', 'The ice has moved since. If a bridge is gone, look again and take another way.'], ['Rover 5', 'It comes to meet you and says which bridge it takes. No bridge carries both of you.'], ['Battery', 'There’s little left. Braking saves some.']]; } },
];

export async function fight() {
  const from = document.activeElement; await style(); await Promise.all(['600 20px Barlow', '800 20px Barlow'].map((f) => document.fonts.load(f).catch(() => {})));
  let gone = false, W = null, S = null, R = null, D = null, part = PARTS[0], raf = 0, mode = 'ready', fx = null, last = 0, texts = 0;

  /* ---------- the display ---------- */
  const stage = h('div', { class: 's4-stage' }), time = h('b', { class: 's4-time', text: '0:00.0' }), delta = h('span', { class: 's4-delta' }), say = h('div', { class: 's4-say', role: 'status' }), sheet = h('div', { class: 's4-sheet' }), helpLine = h('p', { class: 's4-help' });
  const hold = (name, label, t) => { const b = h('button', { type: 'button', class: `s4-key ${name}`, 'aria-label': label }, t), off = () => { b.classList.remove('on'); press(name, false); }; b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.classList.add('on'); press(name, true); }); for (const q of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(q, off); b.addEventListener('contextmenu', (e) => e.preventDefault()); return b; };
  const el = { way: h('span', { class: 's4-way' }), level: h('i'), mark: h('u'), charge: h('span'), title: h('span'), count: h('span'), list: h('ol', { class: 's4-notes' }), labels: h('div', { class: 's4-labels', 'aria-hidden': 'true' }), spot: h('div', { class: 's4-spot', hidden: true }), act: hold('act', 'Pulse, or ask the base', 'Pulse'), flag: hold('flag', 'Set a flag', 'Flag'), down: hold('down', 'Brake', 'Brake'), turn: h('button', { type: 'button', class: 's4-turn', hidden: true, onclick: () => turn() }, 'Turn round', key('T')) };
  const pads = h('div', { class: 's4-pads' }, h('div', {}, hold('left', 'Steer left', '←'), hold('right', 'Steer right', '→')), el.flag, el.act, h('div', {}, el.down, hold('up', 'Faster', 'Faster'))), stop = h('button', { type: 'button', class: 's4-icon', 'aria-label': 'Pause', onclick: () => pause() }, h('i', { class: 's4-bars' }));
  const hud = h('div', { class: 's4-hud', hidden: true }, el.labels, h('div', { class: 's4-clock' }, time, el.way, delta), h('div', { class: 's4-bat' }, el.charge, h('div', {}, el.level, el.mark), h('small', { text: 'The mark: enough to get home' })), h('div', { class: 's4-window' }, h('h3', {}, el.title, el.count), el.list), h('div', { class: 's4-mid' }, say, el.turn), el.spot, helpLine, pads);
  const box = h('dialog', { class: 's4 no-voice', tabindex: -1, 'data-course': 'agents', 'aria-label': 'The way to Station 4' }, stage, hud, h('div', { class: 's4-tools' }, toggle(), stop, h('button', { type: 'button', class: 's4-icon', 'aria-label': 'Leave the game', text: '×', onclick: () => box.close() })), sheet);
  document.body.append(box); document.documentElement.classList.add('s4-lock'); box.showModal(); const off = () => box.close(); addEventListener('hashchange', off);
  const away = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', away);
  box.addEventListener('cancel', (e) => { if (mode === 'run') { e.preventDefault(); pause(); } });
  box.addEventListener('close', () => { gone = true; cancelAnimationFrame(raf); removeEventListener('hashchange', off); document.removeEventListener('visibilitychange', away); fx?.free(); W?.free(); box.remove(); document.documentElement.classList.remove('s4-lock'); const to = from?.isConnected && from !== document.body ? from : document.querySelector('.boss-gate .btn.go'); to?.focus({ preventScroll: true }); });
  const sound = (name, k) => { fx ||= sfx(); fx.play(name, k); }, tell = (t, kind = '', secs = 4.6) => { if (!t) return; say.className = `s4-say ${kind}`; say.replaceChildren(text(t)); S.quiet = S.clock + secs; };

  /* ---------- sheets: the three parts, how to play, pause, result ---------- */
  const show = (...kids) => { sheet.replaceChildren(h('div', { class: 's4-paper' }, ...kids)); sheet.scrollTop = 0; sheet.hidden = false; hud.hidden = true; stop.hidden = true; sheet.querySelector('.go, .s4-pick button')?.focus({ preventScroll: true }); }, row = (...kids) => h('div', { class: 's4-row' }, ...kids), small = (t) => h('p', { class: 's4-small', text: t }), over = () => small(`Part ${part.n} of 3: ${part.name}`);
  function opening() {
    mode = 'ready'; const v = store.all(), next = PARTS.find((p) => !v.stars[p.n]) || PARTS[0], all = PARTS.every((p) => v[p.n]);
    show(h('h2', { text: 'The way to Station 4' }), P('Station 4 has gone silent. Nobody from the base can go there tonight, so you drive. You are the agent: you know only what you see and what you’ve kept.'), h('div', { class: 's4-parts' }, PARTS.map((p) => h('button', { type: 'button', class: p === next ? 'btn go' : 'btn', onclick: () => brief(p) }, h('i', { text: String(p.n) }), h('span', {}, h('b', { text: p.name }), h('small', { text: p.about })), h('em', { text: v[p.n] ? clock(v[p.n].t) : v.stars[p.n] ? 'Done' : '' })))), all ? P(`All three parts together: **${clock(PARTS.reduce((s, p) => s + v[p.n].t, 0))}**`) : null);
  }
  function brief(p) {
    mode = 'ready'; part = p; const b = store.all()[p.n]; show(small(`Part ${p.n} of 3`), h('h2', { text: p.name }), h('ul', { class: 's4-how' }, p.how().map(([a, t]) => h('li', {}, h('b', { text: a }), h('span', { text: t })))), b ? P(`Your best time: **${clock(b.t)}**`) : null, row(btn('Start', () => go(), 'go'), btn('Calm version', () => slow()), btn('Back', opening)), small('Calm version: the same decisions without driving and without a clock.')); if (W && S && S.part !== p.n) { fresh(3); S.idle = true; }
  }
  const resume = () => { sheet.hidden = true; hud.hidden = stop.hidden = false; mode = 'run'; last = 0; box.focus({ preventScroll: true }); };
  const pause = () => { if (mode !== 'run') return; mode = 'pause'; for (const k of ['left', 'right', 'up', 'down']) press(k, false); show(h('h2', { text: 'Pause' }), P('The clock stands still.'), row(btn('Go on', resume, 'go'), btn('Start again', () => go()), btn('Calm version', () => slow()), btn('All parts', opening))); };
  // the lines about what went wrong, each with its level
  const lessons = (wrong) => { const seen = new Map(); for (const w of wrong) { const x = seen.get(w.what) || { ...w, n: 0 }; x.n++; seen.set(w.what, x); } const top = [...seen.values()].sort((a, b) => b.n - a.n).slice(0, 3), name = (id) => STATIONS.find((s) => s.id === id)?.name; return top.length ? h('div', {}, h('h3', { text: 'What cost you the most' }), h('ul', { class: 's4-wrong' }, top.map((w) => h('li', {}, h('b', { text: w.n > 1 ? `${w.what}, ${w.n} times` : w.what }), h('span', { text: w.text }), name(w.level) ? h('a', { href: `#agents/${w.level}`, text: `Level: ${name(w.level)}` }) : null)))) : P('**Not a single wrong decision.**'); };
  // the trace: every step of the drive. The first wrong one is marked
  const trace = (r, timed) => { const L = r.state.log, first = L.findIndex((q) => !q.ok); return h('details', { class: 's4-trace', open: part.n === 3 }, h('summary', { text: `The trace: ${L.length} steps` }), h('ol', {}, L.map((q, i) => h('li', { class: q.ok ? '' : 'no' }, h('span', { text: timed ? clock(q.t) : String(i + 1) }), h('span', {}, q.text, i === first ? h('b', { text: 'The first wrong step' }) : null))))); };
  // a part is over, driven or calm. The boss is beaten when all three are done
  function done(r, s, timed, again, again2) {
    const n = r.state.wrong.length, stars = !s.ok || !s.there ? 0 : n ? n < 4 ? 2 : 1 : 3, was = PARTS.every((p) => store.all().stars[p.n]);
    if (stars) store.put((v) => { v.stars[part.n] = Math.max(v.stars[part.n] || 0, stars); if (part.n === 1) v.flags = { seed: r.state.seed, ids: r.state.flags }; if (part.n === 3 && v.flags && !r.state.borrowed) v.flags.used = true; });
    const v = store.all(), all = PARTS.every((p) => v.stars[p.n]), next = stars ? PARTS.find((p) => p.n > part.n && !v.stars[p.n]) || PARTS.find((p) => !v.stars[p.n]) : null; if (all && stars) progress.bead(BEAD, Math.round(PARTS.reduce((t, p) => t + v.stars[p.n], 0) / 3)); play(stars ? 'win' : 'tap', stars);
    return [lessons(r.state.wrong), trace(r, timed), h('h3', { text: 'What you can take with you' }), P(part.takeaway), all && !was ? P('**You’ve beaten the final boss.** The agent loop, the context window, memory, planning, verification, autonomy, several agents: you’ve used every one of them yourself.', 's4-won') : null, row(next ? btn(`On to part ${next.n}`, () => brief(next), 'go') : null, btn(stars ? 'Again' : 'Try again', again, next ? '' : 'go'), again2, btn('All parts', opening), btn('Leave', () => box.close()))];
  }
  function result() {
    mode = 'end'; const t = S.t, s = R.summary(S.end), old = store.all()[part.n], good = s.ok && s.there, record = good && (!old || t < old.t); if (record) store.put((v) => { v[part.n] = { t: Math.round(t * 100) / 100, rec: S.rec, split: S.split }; });
    show(over(), h('h2', { text: record && old ? 'A new best time' : s.title }), good ? h('p', { class: 's4-big' }, h('b', { text: clock(t) }), h('span', { text: record ? (old ? `${(old.t - t).toFixed(1)} seconds faster than before` : part.n === 2 ? 'Your first time' : 'Your first time. Next time, it drives along as a rover of light') : `Best time ${clock(old.t)}` })) : null, P(s.line), ...done(R, s, true, () => go()));
  }

  /* ---------- the calm version: the same rules, step by step ---------- */
  function slow() {
    mode = 'calm'; const r = part.rules(), choice = (t, note, f) => h('button', { type: 'button', class: 'btn', onclick: f }, h('b', { text: t }), note ? h('small', { text: note }) : null);
    part.calm({ h, P, r, show, choice, play, small, end: (how) => { const q = r.summary(how); show(over(), h('h2', { text: q.title }), P(q.line), ...done(r, q, false, () => slow(), btn('Drive it', () => go()))); } });
  }

  /* ---------- driving: what all parts share ---------- */
  const turn = () => { if (mode === 'run') D.turn?.(); }, drop = (i) => D.number?.(i);
  function press(k, on) { if (k === 'act') { if (on && mode === 'run') D.act(); } else if (k === 'flag') { if (on && mode === 'run') D.second?.(); } else if (S) S[k] = on; }
  const KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ' ': 'act', Enter: 'act', f: 'flag', F: 'flag' };
  box.addEventListener('keydown', (e) => { if (mode !== 'run' || e.target.closest?.('.s4-tools')) return; const k = KEYS[e.key]; if (k) { e.preventDefault(); if (!e.repeat) press(k, true); } else if (/^[1-4]$/.test(e.key)) { e.preventDefault(); if (!e.repeat) drop(+e.key - 1); } else if (e.key === 't' || e.key === 'T') turn(); else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { e.preventDefault(); pause(); } });
  box.addEventListener('keyup', (e) => { const k = KEYS[e.key]; if (k === 'act') { if (mode === 'run' && !e.target.closest?.('.s4-tools')) e.preventDefault(); } else if (k && k !== 'flag') press(k, false); });
  // what a part of the game may use
  const g = { h, el, tell, sound, get S() { return S; }, get W() { return W; }, get R() { return R; }, running: () => mode === 'run',
    help: (list) => helpLine.replaceChildren(...list.filter(Boolean).map(([keys, t, between]) => h('span', {}, key(keys[0]), keys[1] ? [between || null, key(keys[1])] : null, t))),
    // the seconds against the best run, at every crack and wall
    score: (i) => { S.split[i] = S.clock; const o = S.best?.split?.[i]; if (o) { const d = S.clock - o; delta.textContent = `${d < 0 ? '−' : '+'}${Math.abs(d).toFixed(1)} s`; delta.className = `s4-delta ${d < 0 ? 'ok' : 'no'}`; } },
  };
  function tick(dt) { S.clock += dt; if (!S.over) S.t = S.clock; R.state.now = S.clock; D.tick(dt); }
  const screen = () => { time.textContent = clock(S.t); D.screen(); if (S.clock > S.quiet) say.replaceChildren(); };
  const loop = (now) => { if (gone) return; raf = requestAnimationFrame(loop); const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (mode === 'pause' || mode === 'calm' || !S) return; if (mode === 'run') { for (let left = dt; left > 0.0001; left -= 0.017) tick(Math.min(left, 0.017)); D.shade(); if (now - texts > 60) { texts = now; screen(); } W.seen(now); if (S.over && Math.abs(S.v) < 0.05 && !S.told) { S.told = true; setTimeout(() => { if (!gone && mode === 'run') result(); }, 1100); } } W.frame({ ...D.view(), dt: mode === 'run' ? dt : dt * 0.4 }); };
  const fresh = (seed) => {
    W.reset(); R = part.rules(seed); box.dataset.part = String(part.n); S = { part: part.n, s: 0, v: 0, t: 0, clock: 0, next: 0, over: false, end: null, rec: [], split: {}, quiet: 0, best: store.all()[part.n] }; el.turn.hidden = el.spot.hidden = true; el.down.textContent = part.n === 2 ? 'Back' : 'Brake'; el.down.setAttribute('aria-label', el.down.textContent); el.labels.replaceChildren(); say.replaceChildren(); D = part.drive(g);
    delta.textContent = S.best ? `Best ${clock(S.best.t)}` : ''; delta.className = 's4-delta';
  };
  async function world3d() { if (W) return true; try { const { world } = await import('../../agents/rover/world.js'); if (gone) return false; const beats = []; let was = 0; await new Promise((ok) => { const f = (t) => { if (was) beats.push(t - was); was = t; if (beats.length < 14) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); beats.sort((a, b) => a - b); if (gone) return false; W ||= world(stage, { calm: calm(), beat: Math.min(34, beats[4]) }); return true; } catch (e) { console.warn('3D', e); return false; } }
  async function go(seed, n) { if (n) part = PARTS[n - 1]; if (!(await world3d())) { if (gone) return; slow(); sheet.firstChild.prepend(P('This browser can’t show the 3D game, so here is the calm version.')); return; } fresh(typeof seed === 'number' ? seed : undefined); resume(); D.begin(); raf ||= requestAnimationFrame(loop); }
  opening(); world3d().then((ok) => { if (ok && !gone && !S) { fresh(3); S.idle = true; raf ||= requestAnimationFrame(loop); } });
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.rover = { get S() { return S; }, get W() { return W; }, get R() { return R; }, get D() { return D; }, get mode() { return mode; }, go, press, tick, turn, drop, brief: (n) => brief(PARTS[n - 1]), slow: (n) => { if (n) part = PARTS[n - 1]; slow(); }, box };      // only on your own computer: for testing
}
