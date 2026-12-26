// The pinball table of "The night shift" without any picture: walls, flippers, lamps, plates and balls. table.js draws it, game.js says what the plates mean.
// x goes from -5 to 5, y from 0 (behind the flippers) to 19 (the arch at the top). The table leans, so everything rolls towards y = 0.
export const R = 0.31, WIDE = 5, TOP = 14, LEAN = 13.5, STEP = 1 / 480, FASTEST = 29;
export const FLIP = { x: 2.55, y: 2.75, long: 2.1, thick: 0.23, thin: 0.14, rest: -0.47, up: 0.7, fast: 16, back: 11 };
// the three places for plates: [x, y, angle]. Each one faces the flippers
export const SPOTS = [[-2.8, 11.3, 0.35], [0, 13.15, 0], [2.8, 11.3, -0.35]], PLATE = 1.24;
export const BELL = { x: 0, y: 16.35, r: 0.86 }, LAMPS = [{ x: -2.35, y: 15.1, r: 0.52 }, { x: 2.35, y: 15.1, r: 0.52 }];
export const SLING = [[-3.42, 6.75], [-3.42, 5.05], [-2.38, 4.3]], GUIDE = [[-4.27, 5.9], [-4.27, 4.12], [-2.66, 3.08]], LEDGE = [[-5, 9.5], [-4.3, 8.5], [-5, 7.9]];
const flat = (list) => list.map(([x, y]) => [-x, y]);

// every wall is a line from a to b. e: how much it throws back, kick: speed that it adds
const line = (a, b, o = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return { a, b, dx: dx / l, dy: dy / l, l, e: 0.42, kick: 0, r: 0.05, on: true, ...o }; };
const chain = (pts, o) => pts.slice(1).map((p, i) => line(pts[i], p, o));
export const ARCH = Array.from({ length: 41 }, (_, i) => { const a = Math.PI * (i / 40); return [Math.cos(a) * WIDE, TOP + Math.sin(a) * WIDE]; });

export function table({ post = false, saves = false, random = Math.random } = {}) {
  const walls = [line([-WIDE, -2], [-WIDE, TOP], { e: 0.35 }), line([WIDE, TOP], [WIDE, -2], { e: 0.35 }), ...chain(ARCH, { e: 0.3 })];
  for (const f of [(l) => l, flat]) { walls.push(...chain(f(GUIDE), { e: 0.25, r: 0.07 })); const s = f(SLING); walls.push(line(s[0], s[1], { e: 0.3, r: 0.1 }), line(s[1], s[2], { e: 0.3, r: 0.1 }), line(s[2], s[0], { e: 0.5, kick: 9, r: 0.12, sling: s[0][0] < 0 ? 0 : 1 })); }
  // ledges at both sides: a ball that runs down the wall is thrown back in
  for (const f of [(l) => l, flat]) walls.push(...chain(f(LEDGE), { e: 0.45, r: 0.06 }));
  // easy: a small gate in front of each outer lane leads the ball back in
  if (saves) walls.push(line([-WIDE, 6.9], [-4.27, 5.95], { e: 0.2 }), line([WIDE, 6.9], [4.27, 5.95], { e: 0.2 }));
  const rounds = [{ ...BELL, e: 0.55, kick: 5, bell: true, on: true }, ...LAMPS.map((l, i) => ({ ...l, e: 0.6, kick: 10, lamp: i, on: true }))]; if (post) rounds.push({ x: 0, y: 1.25, r: 0.17, e: 0.75, kick: 4, post: true, on: true });
  const plates = SPOTS.map(([x, y, a], i) => { const c = Math.cos(a) * PLATE, s = Math.sin(a) * PLATE; return line([x - c, y - s], [x + c, y + s], { i, on: false, e: 0.36, r: 0.13, plate: true }); });
  const flips = [-1, 1].map((s) => ({ s, x: s * FLIP.x, y: FLIP.y, a: FLIP.rest, w: 0, held: false })), balls = [], runner = { on: false, x: 0, y: 9.4, r: 0.62, v: 0 };
  const T = { walls, plates, rounds, flips, balls, runner, time: 0, hits: [] }; let rest = 0;

  const bounce = (b, nx, ny, e, kick, vx = 0, vy = 0) => { const rx = b.vx - vx, ry = b.vy - vy, n = rx * nx + ry * ny; if (n >= 0) return 0; const k = -n < 1.1 ? 0 : e; let jx = -(1 + k) * n; if (kick && -n > 1.2) jx += kick; b.vx += nx * jx; b.vy += ny * jx; const t = (b.vx - vx) * -ny + (b.vy - vy) * nx, f = Math.min(Math.abs(t), -n * 0.04) * Math.sign(t); b.vx += ny * f; b.vy -= nx * f; return -n; };
  // the nearest point of a line: is the ball touching it?
  const touch = (b, w, r) => { const px = b.x - w.a[0], py = b.y - w.a[1], k = Math.max(0, Math.min(w.l, px * w.dx + py * w.dy)), dx = px - w.dx * k, dy = py - w.dy * k, d2 = dx * dx + dy * dy; if (d2 >= r * r || d2 === 0) return null; const d = Math.sqrt(d2); return [dx / d, dy / d, r - d]; };
  const bat = (b, f, dream) => {
    const c = Math.cos(f.a) * -f.s, s = Math.sin(f.a), px = b.x - f.x, py = b.y - f.y, k = Math.max(0, Math.min(FLIP.long, px * c + py * s)), qx = c * k, qy = s * k, dx = px - qx, dy = py - qy, d = Math.hypot(dx, dy), r = R + FLIP.thick + (FLIP.thin - FLIP.thick) * k / FLIP.long; if (d >= r || !d) return;
    const nx = dx / d, ny = dy / d, w = f.w * -f.s; b.x += nx * (r - d); b.y += ny * (r - d); const hit = bounce(b, nx, ny, f.w > 0 ? 0.16 : 0.22, 0, -w * qy, w * qx); b.on = f.s; b.left = 0.05; if (f.w <= 0) b.shot = false; if (f.w > 5 && b.vy > 7) { if (!dream && !b.shot) T.hits.push({ kind: 'bat', s: f.s, ball: b }); b.shot = true; } };
  const say = (dream, hit) => { if (!dream) T.hits.push(hit); };
  function move(b, dt, dream) {
    b.vy -= LEAN * dt; const v = Math.hypot(b.vx, b.vy); if (v > FASTEST) { b.vx *= FASTEST / v; b.vy *= FASTEST / v; } const drag = 1 - 0.06 * dt; b.vx *= drag; b.vy *= drag; b.x += b.vx * dt; b.y += b.vy * dt; if (b.left > 0) b.left -= dt; else b.on = 0;
    for (const w of walls) { const t = touch(b, w, R + w.r); if (!t) continue; b.x += t[0] * t[2]; b.y += t[1] * t[2]; const n = bounce(b, t[0], t[1], w.e, w.kick); if (w.kick && n > 1.2) { b.shot = false; if (dream) b.lost = true; } if (w.kick && n > 1.2) say(dream, { kind: 'sling', i: w.sling, ball: b }); else if (n > 4) say(dream, { kind: 'wall', n, ball: b }); }
    for (const w of plates) { if (!w.on) continue; const t = touch(b, w, R + w.r); if (!t) continue; b.x += t[0] * t[2]; b.y += t[1] * t[2]; const n = bounce(b, t[0], t[1], w.e, 0), front = t[0] * w.dy - t[1] * w.dx > 0.3; if (dream) { if (front) b.found ??= { plate: w.i }; } else { T.hits.push({ kind: front && n > 1.5 && b.shot ? 'plate' : 'back', i: w.i, n, ball: b }); b.shot = false; } }
    for (const c of rounds) { if (!c.on) continue; const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy), r = R + c.r; if (d >= r || !d) continue; b.x += dx / d * (r - d); b.y += dy / d * (r - d); const n = bounce(b, dx / d, dy / d, c.e, c.kick); if (dream) { if (c.bell) b.found ??= { bell: true }; else b.lost = true; } else if (n > 0.8) { T.hits.push({ kind: c.bell ? 'bell' : c.post ? 'post' : 'lamp', i: c.lamp, n, ball: b }); b.shot = false; } }
    if (runner.on && !dream) { const dx = b.x - runner.x, dy = b.y - runner.y, d = Math.hypot(dx, dy), r = R + runner.r; if (d < r && d) { b.x += dx / d * (r - d); b.y += dy / d * (r - d); bounce(b, dx / d, dy / d, 0.5, 3); T.hits.push({ kind: 'runner', ball: b }); } }
  }
  const swing = (f, dt) => { const to = f.held ? FLIP.up : FLIP.rest, d = to - f.a; f.w = d > 0 ? FLIP.fast : d < 0 ? -FLIP.back : 0; const s = f.w * dt; if (Math.abs(s) >= Math.abs(d)) { f.a = to; f.w = 0; } else f.a += s; };

  // moves everything. What was touched stands in hits afterwards
  T.step = (dt) => {
    T.hits.length = 0; rest += dt; const h = STEP, n = Math.floor(rest / h); rest -= n * h;      // always the same small step, so that the line of light tells the truth
    for (let i = 0; i < n; i++) {
      T.time += h; for (const f of flips) swing(f, h); if (runner.on) runner.x += runner.v * h; for (const b of balls) { move(b, h); for (const f of flips) bat(b, f); }
      for (let p = 0; p < balls.length; p++) for (let q = p + 1; q < balls.length; q++) { const a = balls[p], b = balls[q], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= 2 * R || !d) continue; const nx = dx / d, ny = dy / d, o = (2 * R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const j = -0.9 * v; a.vx -= nx * j; a.vy -= ny * j; b.vx += nx * j; b.vy += ny * j; if (v < -3) T.hits.push({ kind: 'click', ball: a }); } }
    }
    for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; if (!Number.isFinite(b.x + b.y)) { b.x = 0; b.y = 9; b.vx = b.vy = 0; } if (b.y < -0.6) { balls.splice(i, 1); T.hits.push({ kind: 'lost', ball: b }); } else { const still = Math.hypot(b.vx, b.vy) < 0.25 && !b.on; b.still = still ? (b.still || 0) + dt : 0; if (b.still > 1.6) { b.vx = (random() - 0.5) * 8; b.vy = 6; b.still = 0; }
      // trembling in a corner counts as standing, too: after four seconds in one place above the flippers, it gets a real push
      if (b.y < 5 || !b.spot || Math.hypot(b.x - b.spot[0], b.y - b.spot[1]) > 0.7) b.spot = [b.x, b.y, T.time]; else if (T.time - b.spot[2] > 4) { b.vx = -Math.sign(b.x || 1) * 9; b.vy = 9; b.y += 0.7; b.spot = null; } } }
    return T.hits;
  };
  // a ball comes out of the lift, at the top on the right
  T.serve = (o = {}) => { const b = { x: 4.4, y: 15.6, vx: -5 - random() * 3, vy: 4 + random() * 2, on: 0, ...o }; balls.push(b); return b; };
  // where would this ball go if you pressed now? Gives points for the line of light, and what it hits first
  T.aim = (b, f, { most = 1.7, dt = STEP } = {}) => {
    const g = { x: b.x, y: b.y, vx: b.vx, vy: b.vy }, w = { ...f, held: true }, way = []; let gone = 0;
    for (let t = 0, i = 0; t < most; t += dt, i++) { swing(w, dt); move(g, dt, true); bat(g, w, true); if (g.y < 0.5 || g.lost) break; if (i % 10 === 0) way.push([g.x, g.y]); if (g.found) { way.push([g.x, g.y]); break; } if (g.vy < 0 && ++gone > 80) break; }
    return { way, found: g.found || null };
  };
  // which flipper the ball lies on, so that it can be aimed: null if on none
  T.ready = (b) => flips.find((f) => b.on === f.s && !f.held && f.a < FLIP.rest + 0.12 && Math.abs(b.x - f.x) < FLIP.long + 0.1 && (b.x - f.x) * -f.s > 0.15) || null;
  T.clear = (i) => balls.every((b) => { const w = plates[i]; return !touch(b, w, R + w.r + 0.25); });
  return T;
}
