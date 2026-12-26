// Driving along the way: part 1 (out) and part 3 (home, in a storm, along the flags). Rules: rules.js and rules3.js. Everything shared is in game.js.
import { dice, side, LONG, PASSES, ROOM, WIDE, FLAGS, COST, letter } from './rules.js';
import { bend } from './noise.js';

const CRUISE = 19, FAST = 26, SLOW = 9, LOST = 8;
export const km = (s) => `${(Math.max(0, LONG - s) / 1000).toFixed(2)} km`, behind = (q, s) => q.s !== undefined && q.s < s;
// the notes as a list. Each one can be dropped with its number, a click or a tap
export const notes = (h, st, s, ondrop) => st.notes.map((q, i) => { const full = i === 0 && st.notes.length === ROOM, goal = q.kind === 'goal'; return h('li', { class: `${q.kind} ${behind(q, s) ? 'old' : ''}` }, h('button', { type: 'button', 'aria-label': goal ? `${q.text.join(', ')}. The goal stays` : `Drop the note: ${q.text.join(', ')}`, disabled: goal, onclick: () => ondrop(i) }, h('kbd', { text: String(i + 1) }), h('span', {}, h('b', { text: q.text[0] }), h('small', { text: behind(q, s) && q.kind !== 'loop' ? 'behind you' : q.text[1] })), full ? h('em', { text: 'falls out next' }) : null)); });

export function way(g, { back = false } = {}) {
  const { h, el, S, W, R } = g, tell = g.tell, sound = g.sound, d = dice(R.state.seed + 31), cr = R.state.items.filter((q) => q.kind === 'crack' && !q.two); let shown = '';
  Object.assign(S, { x: 0, vx: 0, hist: [[-9, 0], [0, 0]], sunk: 0, stuck: null, pulse: null, ready: 0, asking: 0, warned: 4, low: null, storm: back, mate: null, blanks: cr.filter((_, i) => i % 3 === 1).map((q) => [q.s - 42 - d() * 8, q.x * 0.5]) });
  for (const [s, x] of S.blanks) W.blank(s, x);
  const at = (s) => { const H = S.hist; let i = H.length - 1; while (i > 0 && H[i][0] > s) i--; const a = H[i], b = H[i + 1]; return !b || s <= a[0] ? a[1] : a[1] + (b[1] - a[1]) * Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)); };
  const slick = () => S.blanks.some(([s, x]) => Math.abs(S.s - s) < 14 && Math.abs(S.x - x) < 17), lost = () => !R.aim();
  function panel() {
    const now = R.state.notes.map((q) => q.n + (behind(q, S.s) ? 'b' : '')).join() + '|' + R.state.flags.length; if (now === shown) return; shown = now; const n = R.state.notes.length; el.title.textContent = 'Context window'; el.count.textContent = `${n} of ${ROOM}`; el.count.className = n === ROOM ? 'full' : ''; el.list.replaceChildren(...notes(h, R.state, S.s, drop));
    const t = lost() ? 'Ask the base' : 'Pulse'; el.act.textContent = t; el.act.classList.toggle('ask', lost()); const left = FLAGS - R.state.flags.length; el.flag.textContent = `Flag: ${left}`; el.flag.hidden = back;
    g.help([[['←', '→'], 'Steer'], [['Space'], t], back ? null : [['F'], `Flag, ${left} left`], [['1', '4'], 'Drop a note', 'to'], [['↑', '↓'], 'Faster, brake']]);
  }
  function drop(i) { if (!g.running() || S.over) return; const q = R.drop(i); if (!q) return; sound('tap'); if (!behind(q, S.s) && q.kind !== 'noise') tell(`Dropped: ${q.text[0].toLowerCase()}. You’ll have to look again.`, 'no'); panel(); }
  function act() {
    if (S.over || S.stuck) return; if (lost()) { if (S.asking) return; S.asking = 1.1; tell('Asking the base …'); return sound('tap'); }
    if (S.pulse || S.clock < S.ready) return; const { got, out } = R.pulse(S.s); S.pulse = { x: S.x, s: S.s, r: 0, k: 1 }; S.ready = S.clock + 1; sound('whoosh'); W.flash(0.05);
    const gone = out.filter((q) => !behind(q, S.s)); if (lost()) tell('The goal was the oldest note. Now it’s gone.', 'no'); else if (gone.length) tell(`Full. This note fell out: ${gone[0].text[0].toLowerCase()}`, 'no'); else tell(got.length ? got.map((q) => R.words(q).join(', ')).join('. ') : back ? 'In the storm, the pulse doesn’t reach far. Nothing nearby yet.' : 'Nothing new ahead.', 'pulse'); panel();
  }
  function flag() { if (back || S.over || S.stuck) return; const c = R.flag(S.s, S.x); tell(c.say, c.ok ? 'ok' : ''); if (c.ok) { plant(c.it); sound('place'); W.bump(0.05); panel(); } }
  // beside the bridge, so that nobody drives over it
  const plant = (it) => { const x = it.kind === 'wall' ? PASSES[it.open] + 2.5 : it.flagX !== undefined ? it.flagX + it.w / 2 - 0.2 : it.x + it.w / 2 - 0.2; W.flag(x, it.s + (it.kind === 'crack' ? bend(it, x) : 0) - 2.4); };
  function turn() { if (S.over || el.turn.hidden) return; R.turn(); finish('home', 'You turn round. That was the right moment.', 'ok'); }
  const finish = (end, t, kind) => { S.over = true; S.end = end; S.t = S.clock; el.turn.hidden = true; tell(t, kind); sound(kind === 'ok' ? 'finale' : 'bad'); };
  function reach(it) {
    const c = R.reach(it, S.x); if (it.kind === 'depot') { if (c.ok) { sound('power'); tell(c.say, 'ok'); W.bump(0.08); } S.next++; return; }
    if (c.back) { W.flash(1); W.jump(); S.s = it.s - 85; S.hist = [[S.s, S.x]]; S.v = 12; S.vx = 0; S.rub = false; sound('whoosh'); tell(c.say, 'no'); panel(); return; }
    if (c.stuck) { S.stuck = { t: 0, to: S.s + 10.5 }; W.hit(1); W.smash(S.x, S.s + 2); sound('bad'); tell(c.say, 'no'); } else { if (c.say) tell(c.say, 'ok'); sound(c.clean ? 'done' : 'place'); }
    g.score(S.next); S.next++;
  }
  // Rover 5 drives about 48 metres ahead and takes its own bridges
  function partner(dt) {
    const next = R.state.items.find((q) => q.two && (!S.mate || q.s > S.mate.s)); if (!S.mate) { if (!next || next.s - S.s > 175) return; const H = [[S.s + 90, 12], [S.s + 99, 12]]; S.mate = { s: S.s + 100, x: 12, v: 12, H, at: (s) => { let i = H.length - 1; while (i > 0 && H[i][0] > s) i--; const a = H[i], b = H[i + 1]; return !b || s <= a[0] ? a[1] : a[1] + (b[1] - a[1]) * Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)); } }; tell('Rover 5 from the base has come to meet you. It drives ahead.', 'ok'); sound('done'); }
    const m = S.mate, lead = m.s - S.s, to = next ? next.xs[next.taken] : 13; m.v = Math.max(3, S.v + (48 - lead) * 0.45); if (m.s > LONG + 22) m.v = 0; m.s += m.v * dt; m.x += Math.max(-8, Math.min(8, (to - m.x) * 1.6)) * dt * Math.min(1, m.v / 8); if (m.s - m.H.at(-1)[0] > 0.4) { m.H.push([m.s, m.x]); if (m.H.length > 60) m.H.shift(); }
    for (const q of R.state.items) if (q.two && !q.used && m.s > q.s + 4) q.used = true;
  }

  function tick(dt) {
    const it = R.state.items[S.next], gone = lost();
    if (S.asking) { S.asking -= dt; if (S.asking <= 0) { S.asking = 0; const out = R.remind(); tell(out.length ? `The goal is back. ${out[0].text[0]} fell out` : back ? 'The base repeats the goal: come home.' : 'The base repeats the goal: Station 4.', 'ok'); sound('done'); panel(); } }
    if (S.pulse) { S.pulse.r += dt * 125; const far = back ? 115 : 215; S.pulse.k = Math.min(1, Math.max(0, (far - S.pulse.r) / 60)); if (S.pulse.r > far) S.pulse = null; }
    if (S.stuck) { const q = S.stuck; q.t += dt; S.vx = 0; if (q.t < 1.2) { S.v *= Math.exp(-dt * 9); S.sunk = Math.min(1, q.t * 3.2); } else { S.v = 9; S.sunk = Math.max(0, S.sunk - dt * 1.7); if (S.s >= q.to) { S.stuck = null; S.sunk = 0; } } S.s += S.v * dt; } else {
      let want = gone ? LOST : S.up ? FAST : S.down ? SLOW : CRUISE; if (S.over) want = S.end === 'there' ? Math.min(S.v, Math.sqrt(Math.max(0, S.stopAt - S.s) * 14)) : 0; const a = S.v < want ? 8 : S.over || S.down || gone ? 13 : 5; S.v += Math.sign(want - S.v) * Math.min(Math.abs(want - S.v), a * dt); if (S.over && S.end === 'there' && S.stopAt - S.s < 0.3) S.v = 0;
      const grip = slick() ? 0.85 : 2.3, dir = S.over ? 0 : (S.right ? 1 : 0) - (S.left ? 1 : 0), to = dir * (6.2 + S.v * 0.24) * Math.min(1, S.v / 8); S.vx += (to - S.vx) * (1 - Math.exp(-dt * (dir ? grip : grip * 1.15))); let x = S.x + S.vx * dt; if (Math.abs(x) > WIDE) { x = Math.sign(x) * WIDE; S.vx *= -0.2; }
      // the pass gets narrower, so nobody drives through the ice
      if (it?.kind === 'wall') { const d = it.s - S.s; if (d < 13) { const p = PASSES.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)), half = Math.max(2, d * 0.72 - 1.4); if (Math.abs(x - p) > half) { x = p + Math.sign(x - p) * half; S.vx = 0; if (!S.rub) { S.rub = true; S.v *= 0.55; W.bump(0.2); W.smash(x, S.s + 1, 12); sound('drop'); } } } else S.rub = false; }
      const m = S.v * dt; S.x = x; S.s += m; if (!S.over) R.drive(m, S.up && !gone, S.down && !gone);
    }
    const H = S.hist; if (S.s - H.at(-1)[0] > 0.4) { H.push([S.s, S.x]); if (H.length > 60) H.shift(); }
    if (back) partner(dt);
    /* what lies ahead comes into the world, and what we know about it glows */
    for (const q of R.state.items) { if (!q.h && q.s < S.s + 228) { q.h = q.kind === 'crack' ? W.crack(q) : q.kind === 'wall' ? W.wall(q) : W.depot(q); if (back && !q.two && R.state.flags.includes(q.id)) plant(q); } if (!q.h || q.h.it !== q) continue; q.h.want = (q.known && q.s - S.s < 130) || (R.holds(q.id) && !(S.pulse && q.s - S.pulse.s > S.pulse.r)) ? 1 : 0; if (q.kind === 'wall') { const k = R.holds(`tried${q.id}`); q.h.tried.forEach((_, i) => { q.h.tried[i] = k && q.tried.includes(i) ? 1 : 0; }); } }
    if (!S.house && S.s > LONG - 226) { S.house = true; W.station(LONG + 42, back ? { name: 'THE BASE' } : {}); } if (S.over) return;
    if (back && it) { if (it.two && !it.told && it.s - S.s < 98) { const c = R.report(it); tell(lost() ? 'The goal was the oldest note. Now it’s gone.' : c.say, lost() ? 'no' : 'pulse'); sound('done'); panel(); } if (it.s - S.s < 82) { const t = R.doubt(it); if (t) { tell(t, 'no'); sound('bad'); } } }
    if (it) { if (!S.stuck && S.s + (it.kind === 'crack' ? 1.9 - bend(it, S.x) : 0) >= it.s) reach(it); } else if (S.s >= LONG) { S.stopAt = LONG + 26; g.score('end'); return finish('there', back ? 'The base. You’re home, and you’ve brought the proof.' : 'Station 4. The lights are on, but the call is silent.', 'ok'); }
    if (S.s < LONG && S.clock > S.warned && it && !it.known && !it.two && !R.holds(it.id) && it.kind !== 'depot' && it.s - S.s < 75 && it.s - S.s > 30 && !it.broken && !S.pulse && R.aim()) { S.warned = S.clock + 9; tell(back ? 'No flag here, and no note. Look first.' : 'It’s dark ahead. None of your notes says what comes next.'); }
    /* the mark on the battery */
    if (R.state.battery <= 0) { if (back) R.spent(); return finish('empty', 'The battery is empty.', 'no'); }
    if (back) { if (R.low(S.s)) { if (!R.state.below) { R.past(); sound('bad'); tell('That isn’t enough to get home. Brake: driving slowly saves battery.', 'no'); } } else R.state.below = false; } else if (R.low(S.s) && !R.state.below) { if (S.low === null) { S.low = 6; el.turn.hidden = false; sound('bad'); tell('The battery has reached the mark. Turn round now, and you’ll get home.', 'no'); } else if ((S.low -= dt) <= 0) { R.past(); el.turn.hidden = true; tell('Behind the mark. From here on, it isn’t enough to get home.', 'no'); } } else if (S.low !== null && !R.low(S.s)) { S.low = null; el.turn.hidden = true; }
    if (S.clock >= S.rec.length / 4) S.rec.push([Math.round(S.s * 10), Math.round(S.x * 10)]);
  }
  // where the best run was at this moment
  const shade = () => { const r = S.best?.rec; if (!r || S.over) return W.ghost(null); const k = S.clock * 4, i = Math.floor(k); if (i + 1 >= r.length || r[i + 1][0] < r[i][0]) return W.ghost(null); const f = k - i, s = (r[i][0] + (r[i + 1][0] - r[i][0]) * f) / 10, d = s - S.s; if (Math.abs(d) < 2 || d < -14 || d > 160) return W.ghost(null); W.ghost(s, (r[i][1] + (r[i + 1][1] - r[i][1]) * f) / 10); };
  const screen = () => { el.way.textContent = S.over && S.end === 'there' ? (back ? 'At the base' : 'At Station 4') : R.aim() ? `${km(S.s)} to ${back ? 'the base' : 'Station 4'}` : 'Where to?'; const b = R.state.battery, m = Math.min(100, R.mark(S.s)); el.charge.textContent = `Battery ${Math.round(b)}%`; el.level.style.width = `${b}%`; el.mark.style.left = `${m}%`; el.level.className = b < m + 6 ? 'low' : ''; panel(); };
  return { tick, act, second: flag, turn, number: drop, shade, screen, view: () => ({ s: S.s, x: S.x, v: S.v, slide: S.vx, at, sunk: S.sunk, pulse: S.pulse, storm: back, mate: S.mate }), begin: () => tell(back ? 'A storm. Follow your flags.' : 'It’s dark ahead. Send a pulse.') };
}

/* ---------- the calm version: the same rules, step by step ---------- */
export function calmWay(c, back) {
  const { h, P, r, show, choice, end, play, small } = c, st = r.state, names = ['left', 'middle', 'right']; let at = 0, s = 0;
  const move = (to) => { r.drive(Math.max(0, to - s), false, back && r.low(s)); s = to + 0.5; }, fell = (out) => (out?.length ? `Pushed out of the context window: “${out.map((q) => q.text[0]).join('”, “')}”.` : '');
  const step = (said, ok, crossed = null) => {
    while (st.items[at]?.kind === 'depot' && !r.holds(st.items[at].id)) at++;      // nobody drives to a depot that they don't know about
    const it = st.items[at], out = () => { if (back) r.spent(); end('empty'); }; if (st.battery <= 0) return out(); if (!it) { move(LONG); if (!back && r.low(s)) r.past(); return st.battery <= 0 ? out() : end('there'); }
    const told = back && it.two ? r.report(it) : null; if (told) said = [said, told.say, fell(told.out)].filter(Boolean).join(' '); const seen = back && !r.holds(it.id) ? it.broken : false; if (seen) r.doubt(it);
    const flagged = it.known, known = flagged || r.holds(it.id), low = r.low(s), next = (q) => { play(q.ok ? 'good' : 'bad'); if (!q.back) at++; if (low && !back) r.past(); step([q.say || (q.ok ? 'Safely across.' : ''), fell(q.out)].filter(Boolean).join(' '), q.ok, q.ok && it.kind !== 'depot' ? it : null); };
    const pulse = choice('Send a pulse', `${COST.pulse}% battery`, () => { const near = back && it.s - s > 100 ? it.s - 100 : s; r.drive(near - s, false); s = near; const { got, out } = r.pulse(s); play('tap'); step([got.length ? `The pulse shows: ${got.map((q) => r.words(q).join(', ')).join('. ')}.` : 'The pulse shows nothing new.', fell(out)].filter(Boolean).join(' '), true); }), ask = choice('Ask the base for the goal', `${COST.goal}% battery`, () => { const out = r.remind(); play('tap'); step([back ? 'The base repeats it: come home, with the proof.' : 'The base repeats it: Station 4, make sure that the base hears its call.', fell(out)].filter(Boolean).join(' '), true); });
    const aim = (w, i) => (it.two ? it.xs.find((x) => side(x) === w) : side(it.x) === w ? it.x : it.flagX !== undefined && side(it.flagX) === w ? it.flagX : undefined) ?? [-13, 0, 13][i];
    const drive = it.kind === 'wall' ? PASSES.map((p, i) => choice(`Drive into pass ${letter(it, i)}`, '', () => { move(it.s); const q = r.reach(it, p); if (q.back) s -= 85; next(q); })) : it.kind === 'depot' ? [choice('Fetch the fuel', `+${COST.depot}% battery`, () => { move(it.s); next(r.reach(it, it.x)); }), choice('Drive past it', '', () => { move(it.s); next({ ok: true, say: 'On you go.' }); })] : names.map((w, i) => choice(`Drive on, ${w === 'middle' ? 'in the middle' : `on the ${w}`}`, '', () => { move(it.s); next(r.reach(it, aim(w, i))); }));
    const what = !r.aim() ? 'Where were you going?' : it.broken && !known ? 'Your flag stands at a hole' : known ? (it.two ? 'Two ice bridges ahead' : { crack: 'A crack ahead', wall: 'A wall of ice ahead', depot: 'A depot ahead' }[it.kind]) : it.kind === 'wall' ? 'Three passes in a wall of ice' : 'It’s dark ahead';
    const say = flagged ? `Your flag marks ${it.kind === 'wall' ? `pass ${letter(it, it.open)}` : `the ice bridge: ${side(it.x)}`}.` : it.broken && !known ? `It’s on the ${side(it.flagX) === 'middle' ? 'middle of the way' : side(it.flagX)}, but the bridge there has broken since.` : !known && r.aim() ? `None of your notes${back ? ' and no flag' : ''} says what comes next.` : null, mark = !back && crossed && st.flags.length < FLAGS && !st.flags.includes(crossed.id) ? choice(`Set a flag at the ${crossed.kind === 'wall' ? 'pass' : 'bridge'} behind you`, `${FLAGS - st.flags.length} left`, () => { const q = r.flag(crossed.s, crossed.kind === 'wall' ? PASSES[crossed.open] : crossed.x); play('tap'); step(q.say, true); }) : null;
    show(small(`${r.aim() ? `${km(s)} to ${back ? 'the base' : 'Station 4'}. ` : ''}Battery ${Math.round(st.battery)}%. For the way home you need ${Math.round(r.mark(s))}%.`), said ? h('p', { class: `s4-said ${ok ? 'ok' : ''}`, text: said }) : null, h('h2', { text: what }), low ? P(back ? '**The battery isn’t enough.** You drive slowly now, that saves some.' : '**The battery has reached the mark.** From here on, it isn’t enough for the way home.') : null, say ? P(say) : null, h('h3', { text: `Your context window: ${st.notes.length} of ${ROOM} notes` }), h('ol', { class: 's4-notes calm' }, notes(h, st, s, (i) => { const q = r.drop(i); play('tap'); step(`Dropped: ${q.text[0].toLowerCase()}.`, true, crossed); })), h('div', { class: 's4-pick' }, low && !back ? choice('Turn round', '', () => { r.turn(); end('home'); }) : null, mark, r.aim() ? [pulse, ...drive] : [ask]));
  }; step();
}
