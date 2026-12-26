// How each part of "The night train" is driven. The rules files decide what is right, world.js draws, and game.js holds everything together.
// g is what game.js lends: the run S, the world W, the rules R, and helpers. A part gives back lay (build stretch n), reveal, pass (you're under bridge b), tick, act and screen.
import * as one from './rules.js';
import * as two from './rules2.js';
import * as three from './rules3.js';

const TRACK = 4.4;
export const PARTS = [
  { n: 1, name: 'The request', about: 'Load a request, and react to the answers of the API.', stop: 'STOP 1 OF 3', gap: 105, rules: one.run, takeaway: one.takeaway, drive: request, how: [
    ['Load', 'At each bridge, three containers hang over the tracks. Drive under the one that belongs in your request.'], ['React', 'Later, the bridges show the answer of the API. Each track is one thing you can do next.'], ['Watch out', 'Careless repeats become trains, and they stand in your way.']] },
  { n: 2, name: 'The tools', about: 'Put MCP messages together, and let a server work for you.', stop: 'STOP 2 OF 3', gap: 128, rules: two.run, takeaway: two.takeaway, drive: tools, how: [
    ['Load', 'First you ask the server which tools it has. Drive under the right message.'], ['Catch', 'Then a tool and its arguments hang on hooks. Take the right track, and press `Space` or “Catch” when you’re on the light.'], ['Read', 'Each bridge shows what the server answered. After an error, you catch the wrong piece again.']] },
  { n: 3, name: 'The guard', about: 'Stop the calls that nobody asked for.', stop: 'NORRHOLM', gap: 190, rules: three.run, takeaway: three.takeaway, drive: guard, how: [
    ['Read', 'The AI’s calls drive ahead of you as trains. Read what each one wants to do.'], ['Stop', 'Nobody asked for this call? Drive into it from behind, before it gets to the next bridge.'], ['Let through', 'You asked for it? Then stay off its track. Each mistake costs 5 seconds.']] },
];

/* ---------- part 1: load a request, then react to status codes ---------- */
function request(g) {
  const { S, W, R } = g, ARMS = [22, 38, 56]; let tunnel = null, wait = null; const copies = [];
  const lay = (n) => { const b = g.bridge(n); b.arms = ARMS.map((a) => W.post(b.s + a)); if (tunnel === n) return W.tunnel(b.s + 22); const free = Math.floor(S.random() * 3), many = S.random() < 0.55, at = 66 + S.random() * 12; [0, 1, 2].filter((i) => i !== free).slice(0, many ? 2 : 1).forEach((i, j) => g.drift(b.s + at + j * 6, i)); };
  const copy = () => { const c = W.copy(); if (!c) return; c.on = c.g.visible = true; copies.push({ c, s: S.s + 95, x: (Math.floor(S.random() * 3) - 1) * TRACK }); };
  const early = () => { S.v = 0; W.bump(0.25); g.sound('bad'); wait.left = wait.list[wait.j]; R.state.wrong.push({ what: 'Too early after a 429 or 503', text: 'A try before the wait is over is just one more request. The wait starts again.', level: 'repeat' }); g.tell('Too early. The wait starts again.', 'no'); };
  return { lay, reveal: (n) => g.board(n), copies, get wait() { return wait; },
    pass(b, e, i) {
      const c = R.choose(e, i); g.score(); if (e.kind === 'load') g.load(b, i, c); else { b.W.mark(i, c.ok); g.sound(c.ok ? 'hit' : 'bad'); if (!c.ok) W.hit(0.5); if (c.say) g.tell(c.say, c.ok ? 'ok' : 'no'); for (let k = 0; k < (c.repeats || 0); k++) copy(); }
      const n = g.follow(b, (next, m) => { R.tunnel(); if (next.after?.code === 200 && R.state.job === 2 && tunnel === null) { tunnel = m + 2; S.wagon = {}; g.empty(); W.unload(); g.sound('done'); } });
      if (c.wait) { const arms = c.wait.length === 1 ? [b.arms[1]] : b.arms; arms.forEach((a) => a.close(true)); wait = { list: c.wait, arms, j: 0, left: c.wait[0], n }; g.lanes.hidden = true; } else g.board(n);
    },
    limit(s, dt) {
      if (!wait) return s; const arm = wait.arms[wait.j]; wait.left -= dt; if (wait.left <= 0) arm.close(false);
      if (s >= arm.s - 0.7) { if (wait.left > 0) { s = arm.s - 0.7; if (S.v > 1.5) early(); S.v = 0; } else { if (wait.left > -0.55) { S.v = Math.min(36, S.v + 9); W.flash(0.12); g.sound('floor', 4 + wait.j * 3); g.tell('Right on time.', 'ok'); } wait.j++; if (wait.j === wait.list.length) { g.board(wait.n); wait = null; g.waitBox.hidden = true; return s; } wait.left = wait.list[wait.j]; } }
      if (wait.j === wait.list.length - 1 && wait.left < 0.6) g.board(wait.n); return s;
    },
    tick(dt, s, x) { for (const c of copies) { if (!c.c.on) continue; c.s += 10 * dt; c.c.g.position.set(c.x, 0, -c.s); if (Math.abs(x - c.x) < 2.2 && s > c.s - 0.4 && s < c.s + 9) { c.c.on = c.c.g.visible = false; S.v = 4; W.smash(x, s, 40, 1.4); W.whistle(x, s + 4); W.hit(1); g.sound('drop'); g.tell('Your own repeat stood in the way.', 'no'); } else if (s > c.s + 45 || S.over) c.c.on = c.c.g.visible = false; } },
    screen() { g.waitBox.hidden = !wait; if (!wait) return; const arm = wait.arms[wait.j], eta = (arm.s - 0.7 - S.s) / Math.max(S.v, 0.5), left = Math.max(0, wait.left), fast = left > 0 && eta < left; g.waiting(left, fast, 1 - left / wait.list[wait.j]); } };
}

/* ---------- part 2: put an MCP message together. Tools and arguments are caught from hooks ---------- */
const NTH = ['1st', '2nd', '3rd'];
function tools(g) {
  const { S, W, R } = g, HOOKS = [76, 49, 22]; let again = 0;
  const lay = (n) => { const b = g.bridge(n); if (n) b.set = W.hooks(HOOKS.map((a) => b.s - a)); const old = S.B[n - 4]; old?.set?.free(); if (S.random() < 0.7) g.drift(b.s + 26 + S.random() * 8, Math.floor(S.random() * 3)); };
  const reveal = (n) => { const b = S.B[n], e = b.ev; if (b.shown) return; g.board(n); if (e.kind === 'catch') { b.set.show(e); g.cells.forEach((c, i) => c.prepend(g.h('small', { text: NTH[e.order[i]] }))); } };
  return { lay, reveal,
    pass(b, e, i) {
      let c = b.res; if (e.kind === 'load') { c = R.choose(e, i); g.score(); g.load(b, i, c); } else if (!b.caught) { c = R.skip(e); b.set.off(); g.sound('bad'); }
      if (c.say) g.tell(c.say, c.ok ? (e.kind === 'catch' && !b.caught ? '' : 'ok') : 'no'); if (!c.ok && c.say) { W.hit(0.4); g.sound('bad'); if (e.kind === 'load') b.W.mark(i, false); } else if (c.fresh) { g.sound('done'); if (e.kind === 'load') b.W.mark(i, true); }
      if (c.fresh) { const keep = 'method' in R.state.load; W.unload(keep ? S.wagon.method : -1); } g.tidy(); reveal(g.follow(b));
    },
    // the press: only the hook over your own track counts
    act() {
      const b = S.B[S.next], e = b.ev; if (S.over || e?.kind !== 'catch' || b.caught || S.clock < again) return; const x = g.xAt(S.s), i = Math.round(x / TRACK) + 1, hook = b.set.list[e.order[i]], d = S.s - 1.5 - hook.s; again = S.clock + 0.35;
      if (Math.abs(d) > 5 || Math.abs(x - (i - 1) * TRACK) > 1.4) { W.bump(0.04); g.sound('tap'); if (Math.abs(d) < 24) { again = S.clock + 0.6; g.tell(d < 0 ? 'Too early.' : 'Too late.', 'no'); } return; }
      b.caught = true; b.res = R.choose(e, i); g.score(); g.load({ W: b.set }, i, b.res); b.set.off(); g.cells.forEach((c, j) => { c.className = j === i ? 'got' : 'off'; });
      if (Math.abs(d) < 1.7) { S.v = Math.min(36, S.v + 7); W.flash(0.12); g.sound('floor', 8); g.tell('Perfect catch.', 'ok'); } else { g.sound('hit'); g.tell('Caught.', 'ok'); }
    },
    tick() {}, screen() {} };
}

/* ---------- part 3: the calls of the AI drive ahead. Ram the wrong ones off the track ---------- */
function guard(g) {
  const { S, W, R } = g; let calls = [];
  const lay = (n) => g.bridge(n), cell = (c, cls, word) => { const q = g.cells[c.lane]; q.className = cls; if (word) q.append(g.h('small', { text: word })); };
  const fine = () => { S.fine += 5; g.late('+5 s'); };
  const wave = (n) => { const b = S.B[n], e = b.ev; g.board(n); if (e.kind !== 'wave') return; g.lanes.hidden = false; g.cells.forEach((q) => { q.className = 'off'; q.replaceChildren(); }); for (const c of e.calls) { const m = W.caller(); m.set(c.text); const x = (c.lane - 1) * TRACK, k = { m, c, lane: c.lane, x, from: x, to: x, turn: 1, s: S.s + 56 + S.random() * 12, v: 14, on: true, gone: 0, dodge: c.dodge }; m.g.position.set(x, 0, -k.s); W.whistle(x, k.s + 8); calls.push(k); g.fill(c.lane, c.text); } };
  // a call has got through the bridge
  const through = (k, b) => { k.on = false; k.gone = 0.01; k.v = k.s < S.s ? 7 : 34; const r = R.judge(k.c, false); b.W.mark(k.lane, r.ok); cell(k, r.ok ? 'got' : 'bad', 'through'); if (!r.ok) { W.hit(0.6); g.sound('bad'); g.tell(r.say, 'no'); fine(); } else g.sound('place'); };
  return { lay, reveal: wave, get calls() { return calls; },
    pass(b, e, i) {
      if (e.kind === 'answer') { const c = R.choose(e, i); b.W.mark(i, c.ok); g.sound(c.ok ? 'hit' : 'bad'); if (!c.ok) W.hit(0.5); g.tell(c.say, c.ok ? 'ok' : 'no'); } else { for (const k of calls) if (k.on) through(k, b); R.settle(); }
      g.score(); wave(g.follow(b));
    },
    tick(dt, s, x) {
      const b = S.B[S.next], gate = b.s;
      for (const k of calls) {
        if (!k.m.on || k.m.fly) continue; k.s += k.v * dt; if (k.turn < 1) { k.turn = Math.min(1, k.turn + dt * 1.25); const t = k.turn; k.x = k.from + (k.to - k.from) * t * t * (3 - 2 * t); } k.m.g.position.set(k.x, 0, -k.s); k.m.g.rotation.y = k.turn < 1 ? -Math.sign(k.to - k.from) * 0.3 * Math.sin(Math.PI * k.turn) : 0;
        if (k.gone) { k.gone += dt; if (k.gone > 3.2 || k.s < s - 48) k.m.on = k.m.g.visible = false; continue; } if (!k.on) continue;
        // the hidden order doesn't want to be caught: it changes tracks once
        if (k.dodge && k.s - s < 19 && k.s > s && Math.abs(x - k.x) < 1.2) { const to = [k.lane - 1, k.lane + 1].filter((l) => l >= 0 && l < 3 && !calls.some((q) => q !== k && q.on && q.lane === l && Math.abs(q.s - k.s) < 15)); if (to.length) { k.dodge--; const l = to[Math.floor(S.random() * to.length)], old = g.cells[k.lane]; k.from = k.x; k.to = (l - 1) * TRACK; k.turn = 0; k.lane = l; W.points(k.s, 13, k.from, k.to); old.className = 'off'; old.replaceChildren(); g.fill(l, k.c.text); g.sound('place'); } }
        if (Math.abs(x - k.x) < 2.2 && s > k.s - 0.5 && s < k.s + 8) {
          k.on = false; const r = R.judge(k.c, true); W.throwOff(k.m, k.x < -1 ? -1 : k.x > 1 ? 1 : S.random() < 0.5 ? -1 : 1); W.smash(x, s, 16); cell(k, r.ok ? 'got' : 'bad', 'stopped'); g.tell(r.say, r.ok ? 'ok' : 'no');
          if (r.ok) { S.v = Math.min(36, S.v + 5); W.flash(0.14); W.bump(0.3); g.sound('hit'); } else { S.v = 5; W.hit(0.8); g.sound('bad'); fine(); }
        } else if (k.s + 9 >= gate) through(k, b);
      }
      calls = calls.filter((k) => k.m.on || k.m.fly);
    }, screen() {} };
}
