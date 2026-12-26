// Part 2: driving freely in the yard of Station 4. You decide at every place: do it, or ask the base first. Rules: rules2.js. Everything shared is in game.js.
import { YARD } from './rules2.js';

const CRUISE = 10, FAST = 15, REVERSE = -4, CREEP = 3.5, REACH = 7, ROUND = 47;
const MARK = (q, st) => (q.id === 'mast' ? (st.heard ? 'proof' : '') : q.id === 'door' ? '' : q.trap ? (q.state === 'done' ? 'off' : '') : q.state === 'done' ? 'done' : q.state === 'yes' ? 'the base says yes' : q.state === 'no' ? 'the base says no' : st.asking?.q === q ? 'asked' : '');

export function yard(g) {
  const { h, el, S, W, R } = g, st = R.state, all = st.all, tell = g.tell, sound = g.sound; let shown = '', card = '';
  Object.assign(S, { x: 0, s: YARD - 42, yaw: 0, vx: 0, vs: 0, spot: null, doing: null, stun: 0, still: 0, pulse: null, rear: { x: 0, s: YARD - 46.3, yaw: 0 } });
  for (const q of all) q.s = YARD - q.z; W.station(YARD, { x: 0, turn: 0 }); W.yard(st.spots.map((q) => ({ x: q.x, s: q.s, prop: q.prop, turn: Math.atan2(-q.x, q.s - YARD + 0.001) + Math.PI }))); st.spots.forEach((_, i) => W.light(i, false));
  const labels = all.map((q) => h('div', { class: 's4-label' }, h('i'), h('b', { text: q.name }), h('small'))); el.labels.replaceChildren(...labels);
  const place = () => { let best = null, near = REACH; for (const q of all) { const d = Math.hypot(q.x - S.x, q.s - S.s); if (d < near) { near = d; best = q; } } return best; };
  // the plan: what the call needs
  function panel() {
    const a = st.asking, now = R.todo.map((q) => q.state).join() + (a ? a.q.id + Math.ceil(a.left) : '') + st.heard + st.off; if (now === shown) return; shown = now; const row = (ok, t, note) => h('li', { class: ok ? 'ok' : '' }, h('i', { 'aria-hidden': 'true', text: ok ? '✓' : '' }), h('span', {}, h('b', { text: t }), note ? h('small', { text: note }) : null));
    el.title.textContent = 'Your plan'; el.count.textContent = ''; el.list.replaceChildren(...[...R.todo.map((q) => row(q.state === 'done', q.name, a?.q === q ? `asked, ${Math.ceil(a.left)} s` : q.state === 'yes' ? 'the base says yes' : '')), st.off ? row(false, 'Main switch', 'it’s off') : null, row(st.heard, 'Listen at the mast'), row(st.over, 'Report at the door')].filter(Boolean)); st.spots.forEach((q, i) => W.light(i, q.trap ? !st.off : q.state === 'done'));
  }
  // the place you're at, with its two buttons
  function offer() {
    const q = S.over || S.stun > 0 ? null : S.spot, busy = !!S.doing, now = q ? q.id + q.state + busy + (st.asking?.q === q) + st.off : ''; if (now === card) return; card = now; el.spot.hidden = !q; if (!q) return; const done = q.state === 'done' && !q.trap, asks = q.id !== 'mast' && q.id !== 'door' && !done && !(q.trap && q.state === 'done');
    const b = (key, t, ask) => h('button', { type: 'button', class: ask ? 'ask' : 'do', disabled: busy, onclick: () => use(ask) }, h('kbd', { text: key }), t);
    el.spot.replaceChildren(h('p', {}, h('b', { text: q.name }), h('span', { text: done ? 'Nothing left to do here.' : q.state === 'yes' ? 'The base says yes.' : q.state === 'no' ? 'The base says no.' : q.fact })), done ? '' : h('div', {}, b('Space', q.trap && q.state === 'done' ? 'Switch it on again' : q.act, false), asks ? b('F', 'Ask the base first', true) : ''));
  }
  function use(ask) { if (!g.running() || S.over || S.doing || S.stun > 0 || !S.spot) return; const q = S.spot; if (ask && (q.id === 'mast' || q.id === 'door')) return; S.doing = { q, ask, t: ask ? 0.35 : q.id === 'mast' ? 1.5 : 0.8 }; sound('tap'); if (q.id === 'mast') tell('Listening …'); offer(); }
  function act2({ q, ask }) {
    const c = R.act(q, ask); tell(c.say, c.ok === null ? '' : c.ok ? 'ok' : 'no'); if (c.slow) S.stun = c.slow; if (c.ok === false) { sound('bad'); if (!c.asked) W.hit(0.7); } else if (c.ok) sound(q.id === 'mast' ? (c.heard ? 'power' : 'drop') : ask ? 'whoosh' : 'done');
    if (c.heard) S.pulse = { x: -12, s: YARD + 1, r: 0, k: 1 }; if (c.over) { S.over = true; S.end = 'there'; S.t = S.clock; S.pulse = { x: -12, s: YARD + 1, r: 0, k: 1 }; sound('finale'); } panel(); offer();
  }
  // nobody drives through the station, the mast or a cabinet
  function solid() {
    let hit = false; const X0 = S.x, S0 = S.s, push = (cx, cs, r) => { const dx = S.x - cx, ds = S.s - cs, d = Math.hypot(dx, ds) || 1; if (d < r) { S.x = cx + dx / d * r; S.s = cs + ds / d * r; hit = true; } }; push(-12, YARD + 1, 3.2); for (const q of st.spots) push(q.x, q.s, 2.6);
    const dx = S.x, ds = S.s - YARD, a = 9.9, b = 4.3; if (Math.abs(dx) < a && Math.abs(ds) < b) { hit = true; if (a - Math.abs(dx) < b - Math.abs(ds)) S.x = Math.sign(dx) * a; else S.s = YARD + Math.sign(ds || -1) * b; }
    const far = Math.hypot(S.x, S.s - YARD); if (far > ROUND) { S.x *= ROUND / far; S.s = YARD + (S.s - YARD) * ROUND / far; hit = true; } if (hit) { const front = Math.abs((S.x - X0) * -Math.sin(S.yaw) + (S.s - S0) * Math.cos(S.yaw)) / (Math.hypot(S.x - X0, S.s - S0) || 1); if (Math.abs(S.v) > 6 && front > 0.5) { W.bump(0.16); sound('drop'); } S.v *= 1 - 0.14 * front * front; const nx = S.x - X0, ns = S.s - S0, side = -Math.sin(S.yaw) * ns - Math.cos(S.yaw) * nx; if (front < 0.97 && S.v > 0) S.yaw += Math.sign(side) * 0.02 * front; }      // it slides along, and turns a little by itself
  }

  function tick(dt) {
    if (S.stun > 0) S.stun -= dt; if (S.doing && (S.doing.t -= dt) <= 0) { const d = S.doing; S.doing = null; act2(d); }
    if (S.pulse) { S.pulse.r += dt * 45; S.pulse.k = Math.min(1, Math.max(0, (75 - S.pulse.r) / 30)); if (S.pulse.r > 75) S.pulse = null; }
    const want = S.over || S.doing || S.stun > 0 ? 0 : S.up ? FAST : S.down ? REVERSE : S.spot && S.spot.state !== 'done' ? CREEP : CRUISE, a = Math.abs(want) < Math.abs(S.v) || want * S.v < 0 ? 17 : 8; S.v += Math.sign(want - S.v) * Math.min(Math.abs(want - S.v), a * dt); if (!want && Math.abs(S.v) < 0.1) S.v = 0;
    const dir = (S.left ? 1 : 0) - (S.right ? 1 : 0); S.turnNow = (S.turnNow || 0) + (dir * 2.1 * Math.min(1, Math.abs(S.v) / 5) * (S.v < 0 ? -1 : 1) - (S.turnNow || 0)) * Math.min(1, dt * 7); S.yaw += S.turnNow * dt;
    // on ice, the rover goes on in the old direction for a moment
    const grip = Math.min(1, dt * 4.2), hx = -Math.sin(S.yaw) * S.v, hs = Math.cos(S.yaw) * S.v; S.vx += (hx - S.vx) * grip; S.vs += (hs - S.vs) * grip; S.x += S.vx * dt; S.s += S.vs * dt; solid();
    { const r = S.rear, px = S.x + Math.sin(S.yaw) * 2.05, ps = S.s - Math.cos(S.yaw) * 2.05; let y = Math.atan2(-(px - r.x), ps - r.s), d = y - S.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); d = Math.max(-0.95, Math.min(0.95, d)); r.yaw = S.yaw + d; r.x = px + Math.sin(r.yaw) * 2.2; r.s = ps - Math.cos(r.yaw) * 2.2; }
    if (S.over) return; S.spot = place(); const door = Math.hypot(R.door.x - S.x, R.door.s - S.s); if (door < 13) { const t = R.read(); if (t) { tell(t, '', 9); sound('tap'); } }
    const c = R.wait(dt); if (c) { tell(`The base: “${c.say}”`, 'pulse', 6); sound('power'); panel(); }
    if (st.asking && S.v < 1 && !S.doing && S.stun <= 0) { S.still += dt; if (S.still > 3) { S.still = -30; tell('The answer takes a while. You can do something else until then.'); } } else S.still = Math.min(S.still, 0);
  }
  // names over the places. What's not in the picture gets an arrow at the edge
  function shade() {
    const w = el.labels.clientWidth, H = el.labels.clientHeight, flat = H <= 520, small = w <= 1000 && !flat, top = flat ? 90 : small ? 372 : 130, low = H - (flat ? el.spot.hidden ? 95 : 125 : small ? el.spot.hidden ? 110 : 280 : el.spot.hidden ? 90 : 250), left = R.left().length > 0; W.ghost(null);
    const free = small ? w : w - (flat ? 235 : 300), put = [];
    all.forEach((q, i) => {
      const e = labels[i], d = Math.hypot(q.x - S.x, q.s - S.s); let [x, y, ahead] = W.project(q.x, q.id === 'mast' ? 9 : q.id === 'door' ? 4.4 : 5.2, q.s); if (!ahead) { x = x > 0 ? -9 : 9; y = -0.2 - i * 0.12; }
      const px = (x + 1) / 2 * w, py = (1 - y) / 2 * H, half = e.offsetWidth / 2 + 8, off = !ahead || px < 0 || px > free, X = Math.max(half, Math.min(free - half, px)), Y = Math.max(top, Math.min(low, py)); put.push({ e, half, X, Y, tall: e.offsetHeight + 5 });
      e.classList.toggle('off', off); const past = off && (q.trap ? !st.off : q.id === 'mast' || q.id === 'door' ? left : q.state === 'done');      // outside the picture, only what's still to do gets an arrow
       e.style.opacity = S.over || past ? 0 : 1; if (past) put.pop(); e.firstChild.textContent = !off ? '' : px < w / 2 ? '←' : '→'; const m = MARK(q, st); if (e.dataset.m !== m) { e.dataset.m = m; e.lastChild.textContent = m; e.classList.toggle('ok', m === 'done' || m === 'proof'); }
    });
    // two names never lie on each other: the higher one moves up
    put.sort((a, b) => b.Y - a.Y); put.forEach((p, i) => { for (const o of put.slice(0, i)) if (Math.abs(o.X - p.X) < o.half + p.half - 8 && p.Y > o.Y - o.tall) p.Y = o.Y - o.tall; p.e.style.transform = `translate(${p.X.toFixed(1)}px,${p.Y.toFixed(1)}px) translate(-50%,-100%)`; });
  }
  const screen = () => { el.way.textContent = 'At Station 4'; panel(); offer(); };
  g.help([[['←', '→'], 'Steer'], [['↑', '↓'], 'Faster, back'], [['Space'], 'Do it'], [['F'], 'Ask the base first']]);
  return { tick, act: () => use(false), second: () => use(true), shade, screen, view: () => ({ s: S.s, x: S.x, v: S.v, slide: 0, yaw: S.yaw, rear: S.rear, pulse: S.pulse, at: () => S.x }), begin: () => tell('The base doesn’t hear the call. Find out why.') };
}

/* ---------- the calm version ---------- */
export function calmYard(c) {
  const { h, P, r, show, choice, end, play, small } = c, st = r.state;
  const step = (said, ok, q = null) => {
    if (st.over) return end('there'); const a = r.wait(q ? 0 : 3); if (a) { said = [said, `The base answers: “${a.say}”`].filter(Boolean).join(' '); } const line = said ? h('p', { class: `s4-said ${ok ? 'ok' : ''}`, text: said }) : null, plan = `${r.left().length ? `Still to do: ${r.left().map((x) => x.name).join(', ')}. ` : ''}${st.asking ? `Waiting for an answer: ${st.asking.q.name}.` : ''}`;
    if (q) { const done = q.state === 'done' && !q.trap, plain = q.id === 'mast' || q.id === 'door', doIt = (ask) => () => { const z = r.act(q, ask); play(z.ok ? 'good' : 'bad'); step(z.say, z.ok); }; return show(small('At Station 4'), h('h2', { text: q.name }), P(done ? 'Nothing left to do here.' : q.state === 'yes' ? 'The base says yes.' : q.state === 'no' ? 'The base says no.' : q.fact), h('div', { class: 's4-pick' }, done ? null : choice(q.trap && q.state === 'done' ? 'Switch it on again' : q.act, '', doIt(false)), done || plain || (q.trap && q.state === 'done') ? null : choice('Ask the base first', '', doIt(true)), choice('Drive on', '', () => step()))); }
    const go = (x) => () => { let t = ''; if (x.id === 'door') t = r.read() || ''; play('tap'); step(t, true, x); };
    show(small('At Station 4. The base doesn’t hear the call.'), line, h('h2', { text: 'Where do you drive?' }), plan ? P(plan) : null, h('div', { class: 's4-pick' }, st.all.map((x) => choice(x.name, MARK(x, st), go(x))), st.asking ? choice('Wait for the answer', '', () => step('You waited.', true)) : null));
  }; step();
}
