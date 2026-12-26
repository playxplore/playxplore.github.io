// "The night train", the final boss of "How APIs and MCP work": three parts of about a minute, each one a real drive.
// The rules (rules.js, rules2.js, rules3.js) decide what is right, drive.js says how each part is driven, world.js draws it.
// Nothing leaves the browser: best times are kept in localStorage.
import { h, P, btn, calm, ticks } from '../../lib/ui.js';
import { sfx } from '../../lib/sfx.js';
import { play, toggle } from '../../lib/sound.js';
import { progress } from '../../lib/progress.js';
import { STATIONS } from '../stations.js';
import { dice } from './rules.js';
import { PARTS } from './drive.js';

const START = 118, CRUISE = 20, TOP = 31, SPRINT = 40, TRACK = 4.4, KEY = 'edulater-night-train', BEAD = 'talk-boss';
const NAME = { method: 'Method', path: 'Address', key: 'Key', order: 'Extra header', name: 'Tool', arguments: 'Arguments' };
const clock = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`, smooth = (k) => { const t = Math.min(1, Math.max(0, k)); return t * t * (3 - 2 * t); };
// { 1: { t, rec, split }, 2: …, stars: { 1: 3, … } }
const store = { all() { let v = null; try { v = JSON.parse(localStorage.getItem(KEY)); } catch { /* private window */ } if (v?.rec) v = { 1: v, stars: { 1: 1 } }; return { stars: {}, ...v }; }, put(f) { const v = store.all(); f(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private window */ } } };
const style = () => new Promise((ok) => { if (document.querySelector('link[data-train]')) return ok(); document.head.append(h('link', { rel: 'stylesheet', href: 'css/train.css', 'data-train': '', onload: ok, onerror: ok })); });
const code = (t) => ticks(h('span', { text: t })), big = (t) => h('b', { text: t, class: t.length > 11 ? 'long' : '' });

export async function fight() {
  const from = document.activeElement; await style(); await Promise.all(['600 20px Barlow', '800 20px Barlow'].map((f) => document.fonts.load(f).catch(() => {})));
  let gone = false, W = null, S = null, R = null, D = null, part = PARTS[0], raf = 0, mode = 'ready', fx = null, last = 0, texts = 0;

  /* ---------- the display ---------- */
  const stage = h('div', { class: 'nt-stage' }), time = h('b', { class: 'nt-time', text: '0:00.0' }), delta = h('span', { class: 'nt-delta' }), goal = h('p', { class: 'nt-goal' }), head = h('p', { class: 'nt-head' }), cells = [0, 1, 2].map(() => h('li')), lanes = h('ol', { class: 'nt-lanes' }, cells), waitBox = h('div', { class: 'nt-wait', hidden: true }), say = h('div', { class: 'nt-say', role: 'status' }), cargo = h('ul', { class: 'nt-cargo', 'aria-label': 'On board' }), speed = h('span', { class: 'nt-speed' }), sheet = h('div', { class: 'nt-sheet' });
  const hold = (name, label, text) => { const b = h('button', { type: 'button', class: `nt-key ${name}`, 'aria-label': label }, text); const on = (e) => { e.preventDefault(); b.classList.add('on'); press(name, true); }, off = () => { b.classList.remove('on'); press(name, false); }; b.addEventListener('pointerdown', on); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, off); b.addEventListener('contextmenu', (e) => e.preventDefault()); return b; };
  const pads = h('div', { class: 'nt-pads' }, h('div', {}, hold('left', 'One track to the left', '←'), hold('right', 'One track to the right', '→')), hold('act', 'Catch', 'Catch'), h('div', {}, hold('down', 'Brake', 'Brake'), hold('up', 'Faster', 'Faster'))), key = (t) => h('kbd', { text: t });
  const stop = h('button', { type: 'button', class: 'nt-icon', 'aria-label': 'Pause', onclick: () => pause() }, h('i', { class: 'nt-bars' })), hud = h('div', { class: 'nt-hud', hidden: true }, h('div', { class: 'nt-clock' }, time, delta), h('div', { class: 'nt-board' }, goal, head, lanes, waitBox), h('div', { class: 'nt-foot' }, say, cargo), h('p', { class: 'nt-help' }, h('span', { class: 'nt-act' }, key('Space'), 'Catch'), h('span', {}, key('←'), key('→'), 'Tracks'), h('span', {}, key('↑'), key('↓'), 'Faster, brake'), speed), pads);
  const box = h('dialog', { class: 'nt no-voice', tabindex: -1, 'data-course': 'apis', 'aria-label': 'The night train' }, stage, hud, h('div', { class: 'nt-tools' }, toggle(), stop, h('button', { type: 'button', class: 'nt-icon', 'aria-label': 'Leave the game', text: '×', onclick: () => box.close() })), sheet);
  document.body.append(box); document.documentElement.classList.add('nt-lock'); box.showModal(); const off = () => box.close(); addEventListener('hashchange', off);
  const away = () => { if (document.hidden) pause(); }; document.addEventListener('visibilitychange', away);
  box.addEventListener('cancel', (e) => { if (mode === 'run') { e.preventDefault(); pause(); } });
  box.addEventListener('close', () => { gone = true; cancelAnimationFrame(raf); removeEventListener('hashchange', off); document.removeEventListener('visibilitychange', away); fx?.free(); W?.free(); box.remove(); document.documentElement.classList.remove('nt-lock'); const back = from?.isConnected && from !== document.body ? from : document.querySelector('.boss-gate .btn.go'); back?.focus({ preventScroll: true }); });
  const sound = (name, k) => { fx ||= sfx(); fx.play(name, k); };

  /* ---------- sheets: the three parts, how to play, pause, result ---------- */
  const show = (...kids) => { sheet.replaceChildren(h('div', { class: 'nt-paper' }, ...kids)); sheet.scrollTop = 0; sheet.hidden = false; hud.hidden = true; stop.hidden = true; sheet.querySelector('.go')?.focus({ preventScroll: true }); };
  const row = (...kids) => h('div', { class: 'nt-row' }, ...kids);
  function opening() {
    mode = 'ready'; const v = store.all(), next = PARTS.find((p) => !v.stars[p.n]) || PARTS[0], all = PARTS.every((p) => v[p.n]);
    show(h('h2', { text: 'The night train' }), P('You asked your AI app: “Is my train late? If so, tell Mira.” Now you drive everything that has to happen for it.'), h('div', { class: 'nt-parts' }, PARTS.map((p) => h('button', { type: 'button', class: p === next ? 'btn go' : 'btn', onclick: () => brief(p) }, h('i', { text: String(p.n) }), h('span', {}, h('b', { text: p.name }), h('small', { text: p.about })), h('em', { text: v[p.n] ? clock(v[p.n].t) : v.stars[p.n] ? 'Done' : '' })))), all ? P(`All three parts together: **${clock(PARTS.reduce((s, p) => s + v[p.n].t, 0))}**`) : null);
  }
  function brief(p) { mode = 'ready'; part = p; const b = store.all()[p.n]; show(h('p', { class: 'nt-small', text: `Part ${p.n} of 3` }), h('h2', { text: p.name }), h('ul', { class: 'nt-how' }, p.how.map(([a, t]) => h('li', {}, h('b', { text: a }), code(t)))), b ? P(`Your best time: **${clock(b.t)}**`) : null, row(btn('Start', () => go(), 'go'), btn('Calm version', () => slow()), btn('Back', opening)), P('Calm version: the same decisions without driving and without a clock.', 'nt-small')); if (S?.idle && p.n !== S.part) W?.mood(p.n); }
  const resume = () => { sheet.hidden = true; hud.hidden = stop.hidden = false; mode = 'run'; last = 0; box.focus({ preventScroll: true }); };
  const pause = () => { if (mode !== 'run') return; mode = 'pause'; press('up', false); press('down', false); show(h('h2', { text: 'Pause' }), P('The clock stands still.'), row(btn('Go on', resume, 'go'), btn('Start again', () => go()), btn('Calm version', () => slow()), btn('All parts', opening))); };
  // the lines about what went wrong, each with its level
  const lessons = (wrong) => { const seen = new Map(); for (const w of wrong) { const x = seen.get(w.what) || { ...w, n: 0 }; x.n++; seen.set(w.what, x); } const list = [...seen.values()].sort((a, b) => b.n - a.n).slice(0, 3), name = (id) => STATIONS.find((s) => s.id === id)?.name; return list.length ? h('div', {}, h('h3', { text: 'What cost you the most' }), h('ul', { class: 'nt-wrong' }, list.map((w) => h('li', {}, h('b', {}, code(w.n > 1 ? `${w.what}, ${w.n} times` : w.what)), code(w.text), name(w.level) ? h('a', { href: `#apis/${w.level}`, text: `Level: ${name(w.level)}` }) : null)))) : P('**Not a single wrong decision.**'); };
  // a part is done, driven or calm. The boss is beaten when all three are
  function done(r, again, again2) {
    const n = r.state.wrong.length, stars = n ? n < 4 ? 2 : 1 : 3, was = PARTS.every((p) => store.all().stars[p.n]); store.put((v) => { v.stars[part.n] = Math.max(v.stars[part.n] || 0, stars); }); const v = store.all(), all = PARTS.every((p) => v.stars[p.n]), next = PARTS.find((p) => p.n > part.n && !v.stars[p.n]) || PARTS.find((p) => !v.stars[p.n]);
    if (all) progress.bead(BEAD, Math.round(PARTS.reduce((s, p) => s + v.stars[p.n], 0) / 3)); play('win', stars);
    return [lessons(r.state.wrong), h('h3', { text: 'What you can take with you' }), P(part.takeaway), all && !was ? P('**You’ve beaten the final boss.** You asked one sentence. Behind it were a request, an API key, status codes, an Idempotency-Key, MCP messages, tools and a permission check. Now you know every single one.', 'nt-won') : null, row(next ? btn(`On to part ${next.n}`, () => brief(next), 'go') : null, btn(next ? 'Again' : 'Drive again', again, next ? '' : 'go'), again2, btn('All parts', opening), btn('Leave', () => box.close()))];
  }
  function result() {
    mode = 'end'; const t = S.t, old = store.all()[part.n], record = !old || t < old.t, s = R.summary(); if (record) store.put((v) => { v[part.n] = { t: Math.round(t * 100) / 100, rec: S.rec, split: S.split }; });
    show(h('p', { class: 'nt-small', text: `Part ${part.n} of 3: ${part.name}` }), h('h2', { text: record && old ? 'A new best time' : s.title }), h('p', { class: 'nt-big' }, h('b', { text: clock(t) }), h('span', { text: record ? (old ? `${(old.t - t).toFixed(1)} seconds faster than before` : 'Your first time. Next time, it drives along as a train of light') : `Best time ${clock(old.t)}` }), S.fine ? h('span', { text: `With ${S.fine} seconds for mistakes` }) : null), P(s.line), ...done(R, () => go()));
  }

  /* ---------- the calm version: the same rules, step by step ---------- */
  function slow() {
    mode = 'calm'; const r = part.rules(), log = h('ul', { class: 'nt-cargo' }), on = {}; let job = r.state.job;
    const tidy = () => { if (r.state.job !== job) { job = r.state.job; for (const k in on) if (part.n === 1) delete on[k]; } if (part.n === 2) for (const k in on) if (!(k in r.state.load)) delete on[k]; log.replaceChildren(...Object.entries(on).map(([k, t]) => h('li', {}, h('small', { text: NAME[k] }), t))); };
    const says = (c) => (c?.say ? h('p', { class: c.ok ? 'nt-said ok' : 'nt-said no' }, code(c.say)) : null), pick = (list) => h('div', { class: 'nt-pick' }, list);
    const answer = (a, ok) => h('p', { class: `nt-answer ${ok ? 'ok' : ''}` }, h('b', { text: String(a.code) }), h('span', {}, a.name, h('small', { text: a.note })));
    const focus = () => sheet.querySelector('.nt-pick button')?.focus({ preventScroll: true });
    // one call after the other: let it through, or stop it
    const calls = (e, i, said) => { if (i === e.calls.length) { r.settle(); return step(said); } const c = e.calls[i], end = (stopped) => () => { const j = r.judge(c, stopped); play(j.ok ? 'good' : 'bad'); calls(e, i + 1, { ok: j.ok, say: j.say || c.why }); }; show(h('p', { class: 'nt-small', text: e.goal }), says(said), h('p', { class: 'nt-small', text: `${e.answer}. The AI wants to call:` }), h('h2', { text: c.text[0] }), P(c.text[1]), pick([h('button', { type: 'button', class: 'btn', onclick: end(false) }, h('b', { text: 'Let it through' })), h('button', { type: 'button', class: 'btn', onclick: end(true) }, h('b', { text: 'Stop it' }))])); focus(); };
    const step = (said) => {
      const e = r.next(); r.tunnel?.(); tidy(); if (e.kind === 'wave') return calls(e, 0, said);
      if (e.kind === 'end') { const s = r.summary(); return show(h('p', { class: 'nt-small', text: `Part ${part.n} of 3: ${part.name}` }), h('h2', { text: s.title }), P(s.line), ...done(r, () => slow(), btn('Drive it', () => go()))); }
      const hint = r.tries(e) >= 2, load = e.kind !== 'answer', list = pick(e.options.map((o, i) => h('button', { type: 'button', class: hint && o.ok ? 'btn hint' : 'btn', onclick: () => { const c = r.choose(e, i); play(load && !c.say ? 'tap' : c.ok ? 'good' : 'bad'); if (c.load) on[c.slot] = c.load[0]; step(c); } }, h('b', { text: load ? o.text[0] : o.text.join(' ') }), load ? h('small', { text: o.text[1] }) : null)));
      show(h('p', { class: 'nt-small', text: e.goal }), says(said), e.after ? answer(e.after, !e.after.bad) : e.kind === 'answer' && e.code !== '?' ? answer(e) : null, h('h2', { text: load ? e.title.replace('Catch', 'Pick') : e.code === '?' ? e.title : 'What do you do?' }), list, log); focus();
    }; step();
  }

  /* ---------- driving: what all parts share ---------- */
  const xAt = (s) => { let x = 0; for (const c of S.turns) { if (s <= c.s) break; x = c.from + (c.to - c.from) * smooth((s - c.s) / c.len); } return x; };
  const target = () => (S.turns.length ? S.turns.at(-1).to : 0);
  function steer(d) { if (mode !== 'run' || S.over) return; const a = target(), to = a + d * TRACK; if (Math.abs(to) > TRACK + 0.1) return W.bump(0.05); const l = S.turns.at(-1), s = Math.max(S.s + 1.5, l ? l.s + l.len : 0); if (s > S.s + 24) return; const len = Math.min(19, Math.max(10, S.v * 0.72)); S.turns.push({ s, len, from: a, to }); W.points(s, len, a, to); sound('place'); }
  function press(k, on) { if (k === 'left' || k === 'right') { if (on) steer(k === 'left' ? -1 : 1); } else if (k === 'act') { if (on && mode === 'run') D.act?.(); } else if (S) S[k] = on; }
  const KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ' ': 'act', Enter: 'act' };
  box.addEventListener('keydown', (e) => { if (mode !== 'run' || e.target.closest?.('.nt-tools')) return; const k = KEYS[e.key]; if (k) { e.preventDefault(); if (!e.repeat) press(k, true); } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { e.preventDefault(); pause(); } }); box.addEventListener('keyup', (e) => { const k = KEYS[e.key]; if (k === 'up' || k === 'down') press(k, false); });
  // on the picture: a swipe changes tracks, a tap catches
  { let x0 = null; stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); stage.addEventListener('pointerup', (e) => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 24) steer(Math.sign(d)); else press('act', true); }); }

  // behind the last bridge there's only the station
  const clearAfter = (n) => { const from = S.B[n].s; for (const b of S.B.slice(n + 1)) { b.W.hide(); b.set?.free(); } W.empty(from + 1); S.B.length = n + 1; for (const d of S.drifts) if (d.s > from) { d.hit = true; d.m.visible = false; } };

  // what a part of the game may use
  const g = { h, cells, lanes, waitBox, sound, xAt, get S() { return S; }, get W() { return W; }, get R() { return R; },
    bridge: (n) => (S.B[n] = { n, s: START + n * part.gap, ev: null, W: W.bridge(n, START + n * part.gap) }),
    drift: (s, i) => { const x = (i - 1) * TRACK; S.drifts.push({ s, x, m: W.drift(s, x) }); },
    tell: (text, kind = '') => { if (!text) return; say.className = `nt-say ${kind}`; say.replaceChildren(code(text)); S.toldAt = S.clock; },
    late: (text) => { delta.textContent = text; delta.className = 'nt-delta no'; },
    fill: (i, text) => { cells[i].className = ''; cells[i].replaceChildren(big(text[0]), h('span', { text: text[1] })); },
    waiting: (left, fast, k) => { waitBox.className = `nt-wait ${fast ? 'no' : 'ok'}`; waitBox.style.setProperty('--k', String(k)); waitBox.replaceChildren(h('b', { text: left ? `${left.toFixed(1)} s` : 'Go' }), h('span', { text: left ? (fast ? 'You’re too fast. Brake' : 'You arrive in time') : 'The signal is open' })); },
    // shows what bridge n says, on the bridge and at the top of the screen
    board: (n) => {
      const b = S.B[n], e = b.ev; if (!e || b.shown) return; b.shown = true; b.W.show(e); goal.textContent = e.goal; const a = e.after || (e.kind === 'answer' && e.code !== '?' || e.kind === 'end' ? e : null); head.className = `nt-head ${a ? (e.after || e.kind === 'end' ? !a.bad : false) ? 'ok' : 'no' : ''}`;
      head.replaceChildren(...(a ? [h('b', { text: String(a.code) }), h('span', { text: `${a.name}. ${a.note}` })] : [e.answer ? h('span', { text: `${e.answer}.` }) : null, h(e.answer ? 'em' : 'span', { text: e.title })].filter(Boolean))); if (e.after) head.append(h('em', { text: e.title }));
      const hint = R.tries(e) >= 2; cells.forEach((c, i) => { const o = e.options[i]; c.replaceChildren(...(o ? [big(o.text[0]), h('span', { text: o.text[1] })] : [])); c.className = hint && o?.ok ? 'hint' : ''; }); lanes.classList.toggle('two', e.kind === 'answer'); lanes.hidden = !e.options.length; sound('tap');
    },
    // the next bridge gets its content, and one more is built far ahead
    follow: (b, before) => { const e = R.next(), n = b.n + 1; S.B[n].ev = e; before?.(e, n); if (e.kind === 'end') clearAfter(n); else D.lay(n + 2); S.next = n; cells.forEach((c) => { c.className = ''; c.replaceChildren(); }); if (e.kind === 'end') { S.sprint = true; g.tell('That was everything. Full steam!', 'ok'); } return n; },
    load: (b, i, c) => { b.W.mark?.(i, null); const w = (S.wagon[c.slot] ??= Object.keys(S.wagon).length); W.drop(b.W, i, w, () => { W.bump(0.07); sound('drop'); }); S.cargo[c.slot] = c.load; draw(); },
    empty: () => { S.cargo = {}; draw(); }, tidy: () => { for (const k in S.cargo) if (!(k in R.state.load)) delete S.cargo[k]; draw(); },
    // compares with your best run, step by step
    score: () => { const n = R.progress(); if (n <= S.done) return; S.done = n; S.split[n] = S.clock; const o = S.best?.split?.[n]; if (o) { const d = S.clock - o; delta.textContent = `${d < 0 ? '−' : '+'}${Math.abs(d).toFixed(1)} s`; delta.className = `nt-delta ${d < 0 ? 'ok' : 'no'}`; } },
  };
  const draw = () => cargo.replaceChildren(...Object.entries(S.cargo).map(([k, t]) => h('li', {}, h('small', { text: NAME[k] }), t[0])));
  function arrive(b) { const s = R.summary(); b.W.mark(1, s.ok); S.over = true; S.t = S.clock + S.fine; S.split[R.steps] = S.clock; W.station(b.s + 12, part.stop); S.stopAt = S.s + 62; W.flash(0.2); sound('finale'); g.tell(b.ev.note, s.ok ? 'ok' : 'no'); lanes.hidden = true; }

  function tick(dt) {
    S.clock += dt; if (!S.over) S.t = S.clock + S.fine; const top = S.sprint ? SPRINT : TOP;
    let want = S.up ? top : S.down ? 0 : S.sprint ? TOP : CRUISE; if (S.over) want = Math.min(S.v, Math.sqrt(Math.max(0, S.stopAt - S.s) * 2 * 13)); const a = S.v < want ? (S.v < 12 ? 11 : 7.5) : S.down || S.over ? 19 : 5; S.v += Math.sign(want - S.v) * Math.min(Math.abs(want - S.v), a * dt); if (S.over && S.stopAt - S.s < 0.4) S.v = 0;
    let s = S.s + S.v * dt; if (D.limit) s = D.limit(s, dt); S.s = s; const x = xAt(s), b = S.B[S.next];
    if (!S.over && s >= b.s) { if (b.ev.kind === 'end') arrive(b); else D.pass(b, b.ev, Math.max(0, Math.min(2, Math.round(x / TRACK) + 1))); }
    for (const d of S.drifts) if (!d.hit && s > d.s - 1.6 && s < d.s + 3 && Math.abs(x - d.x) < 2.1) { d.hit = true; d.m.visible = false; S.v *= 0.4; W.smash(x, s); W.bump(0.3); sound('drop'); }
    D.tick(dt, s, x);
    if (!S.over && S.clock >= S.rec.length / 4) { const at = START + S.done * part.gap + Math.min(0, s - S.B[S.next].s); S.rec.push([Math.round(at * 10), Math.round(x * 10)]); }
  }
  // where the best run was at this moment, seen from our own place
  const shade = () => { const r = S.best?.rec; if (!r || S.over) return W.ghost(null); const k = S.clock * 4, i = Math.floor(k); if (i + 1 >= r.length) return W.ghost(null); const f = k - i, at = (r[i][0] + (r[i + 1][0] - r[i][0]) * f) / 10, mine = START + S.done * part.gap + S.s - S.B[S.next].s, ahead = at - mine; if (Math.abs(ahead) < 1.5 || ahead < -70 || ahead > 190) return W.ghost(null); W.ghost(S.s + ahead, (r[i][1] + (r[i + 1][1] - r[i][1]) * f) / 10); };
  const screen = () => { time.textContent = clock(S.t); speed.textContent = `${Math.round(S.v * 3.6)} km/h`; const lane = Math.round(target() / TRACK) + 1; cells.forEach((c, i) => c.classList.toggle('me', i === lane)); D.screen(); if (S.clock - S.toldAt > 5.5) say.replaceChildren(); };
  const loop = (now) => { if (gone) return; raf = requestAnimationFrame(loop); const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (mode === 'pause' || mode === 'calm') return; if (mode === 'run') { for (let left = dt; left > 0; left -= 0.017) tick(Math.min(left, 0.017)); if (now - texts > 60) { texts = now; screen(); } shade(); W.seen(now); if (S.over && S.v < 0.05 && !S.told) { S.told = true; setTimeout(() => { if (!gone && mode === 'run') result(); }, 900); } } if (S) W.frame({ s: S.s, v: S.v, xAt, dt: mode === 'end' ? dt * 0.4 : dt }); };
  const fresh = (seed) => {
    W.reset(); W.mood(part.n); R = part.rules({ seed }); box.dataset.part = String(part.n); S = { part: part.n, s: 0, v: 0, t: 0, clock: 0, fine: 0, turns: [], B: [], drifts: [], cargo: {}, wagon: {}, next: 0, done: 0, over: false, sprint: false, rec: [], split: {}, toldAt: 0, random: dice((seed ?? Math.floor(Math.random() * 1e9)) + 77), best: store.all()[part.n] };
    D = part.drive(g); for (let n = 0; n < 3; n++) D.lay(n); S.B[0].ev = R.next(); R.tunnel?.(); delta.textContent = S.best ? `Best ${clock(S.best.t)}` : ''; delta.className = 'nt-delta'; say.replaceChildren(); cargo.replaceChildren(); waitBox.hidden = true;
  };
  async function world3d() { if (W) return true; try { const { world } = await import('../../rail/train/world.js'); if (gone) return false; const beats = []; let was = 0; await new Promise((ok) => { const f = (t) => { if (was) beats.push(t - was); was = t; if (beats.length < 14) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); beats.sort((a, b) => a - b); if (gone) return false; W ||= world(stage, { calm: calm(), beat: Math.min(34, beats[4]) }); return true; } catch (e) { console.warn('3D', e); return false; } }
  async function go(seed, n) { if (n) part = PARTS[n - 1]; if (!(await world3d())) { if (gone) return; slow(); sheet.firstChild.prepend(P('This browser can’t show the 3D game, so here is the calm version.')); return; } fresh(typeof seed === 'number' ? seed : undefined); D.reveal(0); resume(); if (!raf) raf = requestAnimationFrame(loop); }
  opening(); world3d().then((ok) => { if (ok && !gone && !S) { fresh(); S.idle = true; raf ||= requestAnimationFrame(loop); } });
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.train = { get S() { return S; }, get W() { return W; }, get R() { return R; }, get D() { return D; }, get mode() { return mode; }, go, press, tick, xAt, brief, slow: (n) => { part = PARTS[n - 1]; slow(); }, box };      // only on your own computer: for testing
}
