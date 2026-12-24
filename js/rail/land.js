// The landscape behind the course page: one railway line from the mountains in the morning to the big station at night. js/rail/line.js says where the levels are.
// It is drawn in slices, and only those near the screen exist, so a long page doesn't need much memory.
import { random, hex, mix, css, blend, clamp, smooth, noise, layers, fade, poly, track, measured, viaduct, wallOf, truss, train, trainLength, pine, fir, oak, house, bushes, BUSH, SHADES, grain, clouds, mountains } from './paint.js';

const SLICE = 640, n = noise(11), n2 = noise(24);

// the whole way as points: along each run, then round the bend to the next one. runs: [{ y, right: does it go to the right, flat }]
export function way({ W, L, R, bend, runs, deck, k, last }) {
  const pts = []; let small = 0.3 * k + 0.08;
  for (let x = W + 80; x > L; x -= 3) pts.push([x, deck + 4, small]);
  let y = deck + 4;
  runs.forEach((r, i) => {
    const x = r.right ? L : R, side = r.right ? -1 : 1, down = r.y - y, steps = Math.ceil((down + bend) / 2.5);
    for (let j = 0; j <= steps; j++) { const t = j / steps * Math.PI; pts.push([x + side * bend * Math.sin(t), y + down * (1 - Math.cos(t)) / 2, small + (k - small) * smooth(0, 0.9, j / steps)]); }
    small = k; const to = r.right ? (i === runs.length - 1 ? last : R) : L, long = Math.abs(to - x); for (let j = 1; j <= long / 3; j++) { const t = j / (long / 3); pts.push([x + (to - x) * t, r.y + (r.drop || 0) * (t * t * (3 - 2 * t)), k]); }
    y = r.y + (r.drop || 0);
  });
  return measured(pts);
}

export function land(box, plan) {
  const { W, H, line, deck, x0, gorges, end, boards, parts, phone, here, k } = plan, dpr = Math.min(2, devicePixelRatio || 1);
  const first = plan.first, slope = (x) => (x < x0 ? deck - 38 * (1 - smooth(0, x0, x)) + 4 * (n(x / 20, 3) - 0.5) - 1 : deck + (first(x) - 56 * k - deck) * (0.5 - 0.5 * Math.cos(Math.PI * clamp((x - x0) / (phone ? 90 : 210)))) + 8 * (layers(n, x / 60, 24) - 0.5));

  /* where nothing may grow: on the line, in a gorge, behind a sign */
  const rows = new Map(); line.forEach((p, i) => { if (i % 4) return; const q = Math.floor(p[1] / 40); if (!rows.has(q)) rows.set(q, []); rows.get(q).push(p); });
  const free = (x, y, room) => { const q = Math.floor(y / 40); for (let i = q - 2; i <= q + 2; i++) for (const p of rows.get(i) || []) if (Math.abs(p[0] - x) < room * (0.35 + p[2]) && Math.abs(p[1] - y) < room * 0.62 * (0.35 + p[2])) return false; return true; };
  const inside = (x, y, m = 0) => gorges.some((q) => x > q.x0 - m && x < q.x1 + m && y > q.rim(x) - m && y < q.edge(x) + m);
  const behind = (x, y, m) => boards.some((b) => x > b.x - m && x < b.x + b.w + m && y > b.y - 4 && y < b.b + 16) || (y > end.y - end.high && Math.abs(x - end.x) < end.w / 2 + 14);
  const zone = (y) => (y < parts[1] ? 0 : y < parts[2] ? 1 : 2), dusk = (y) => smooth(H * 0.5, H * 0.93, y);

  /* open places in the tea: a village, a pond, another village. Each one lies beside the sign of a level, so only where there's room */
  const open = phone || W < 1000 ? [] : boards.slice(1, 4).map((b, i) => ({ x: b.x + b.w / 2 < W / 2 ? W * 0.68 : W * 0.29, y: (b.y + b.b) / 2 + 20, a: i === 1 ? 172 : 196, b: i === 1 ? 56 : 62, pond: i === 1, s: i })).filter((o) => o.y < parts[1] - 90);
  const rim = (o, w) => 1 + 0.26 * (layers(n, 3 + Math.cos(w) * 1.3 + o.s * 9, 3 + Math.sin(w) * 1.3) - 0.5) * 2, within = (o, x, y, m = 1) => { const u = (x - o.x) / o.a, v = (y - o.y) / o.b; return Math.hypot(u, v) < rim(o, Math.atan2(v, u)) * m; }, bare = (x, y) => open.some((o) => within(o, x, y));

  /* everything that grows or stands there, from far to near */
  const R = random(7), tea = [], tall = [], lights = [];
  const size = phone ? 0.72 : 1;
  for (let y = deck - 40, i = 0; y < parts[1] + 60; i++) { const far = smooth(deck - 40, deck + 420, y), w = (8 + 15 * far) * size; for (let x = -10 + (i % 2) * w * 0.5; x < W + 20; x += w * (0.86 + R() * 0.16)) { const yy = y + (18 * Math.sin(x / 230 + i * 0.045 + 1) + 16 * (layers(n, x / 140, i * 0.06 + 40, 3) - 0.5) * 2) * (0.4 + 0.6 * far); if (yy < slope(x) + 5 || n(x / 46 + i * 3.1, i * 0.31 + 7) < 0.2 || !free(x, yy, 46) || inside(x, yy, 6) || bare(x, yy - 4)) { R(); continue; } if (yy > parts[1] - 40 * R()) continue; tea.push([x, yy, w, Math.min(SHADES - 1, Math.floor((far * 0.8 + (R() - 0.5) * 0.2) * SHADES)), R() * BUSH | 0]); } y += w * 0.46; }
  tea.sort((a, b) => a[1] - b[1]);
  const stand = (what, x, y, h, more = 0) => tall.push({ what, x, y, h, more, s: R() * 1e6 | 0 });
  for (let x = 4; x < x0 - 18; x += 9 * size) if (n(x / 30, 33) > 0.42) stand('pine', x, slope(x) + 5, (22 + R() * 30) * size, R());
  for (let i = 0, many = (H - deck) * W / 9000; i < many; i++) {
    const x = R() * W, y = deck + 60 + R() * (H - deck - 90), z = zone(y), side = Math.abs(x - W / 2) / (W / 2), bunch = n(x / 150 + 9, y / 110 + 3), roll = R(), h = R();
    if (y < slope(x) + 26 || inside(x, y, 12) || behind(x, y, 16) || !free(x, y, 62 * (phone ? 0.8 : 1))) continue;
    if (z === 0 && side > 0.55 && roll < 0.16) stand('oak', x, y, (54 + h * 34) * size); else if (z === 1 && bunch > 0.5 - side * 0.12) stand('fir', x, y, (46 + h * 52) * size); else if (z === 1 && roll < 0.05) stand('oak', x, y, (44 + h * 26) * size);
    else if (z === 2 && bunch > 0.56 && roll < 0.5 && !tall.some((o) => o.what === 'house' && Math.abs(o.x - x) < 96 * size && Math.abs(o.y - y) < 54 * size)) stand('house', x, y, (0.95 + h * 0.3) * size); else if (z === 2 && bunch < 0.4 && roll < 0.55) stand(roll < 0.2 ? 'poplar' : 'oak', x, y, (40 + h * 28) * size);
  }
  { const V = random(31), put = (what, o, u, v, h) => tall.push({ what, x: o.x + u * o.a, y: o.y + v * o.b, h, more: V(), s: V() * 1e6 | 0 });
    for (let i = tall.length - 1; i >= 0; i--) if (open.some((o) => within(o, tall[i].x, tall[i].y, 1.15))) tall.splice(i, 1);
    for (const o of open) if (o.pond) { for (const [u, v, h] of [[-0.98, 0.1, 58], [-0.84, 0.5, 50], [0.92, -0.2, 60], [0.98, 0.3, 46]]) put('oak', o, u, v, h); } else for (const [what, u, v, h] of o.s ? [['house', -0.42, -0.1, 0.92], ['house', 0.12, -0.34, 0.84], ['oak', 0.5, -0.12, 62], ['house', 0.5, 0.42, 1], ['oak', -0.78, 0.2, 54], ['pine', 0.86, 0.1, 44]] : [['oak', -0.72, -0.12, 60], ['house', -0.32, -0.36, 0.84], ['house', 0.3, -0.24, 0.92], ['house', -0.06, 0.34, 1], ['pine', 0.7, 0.04, 50], ['pine', 0.8, 0.26, 40]]) put(what, o, u, v, h); }
  tall.sort((a, b) => a.y - b.y);

  /* the parts of the picture */
  const hills = (g, f, c, y0, y1, a = 0, b = W) => { g.beginPath(); g.moveTo(a, y1 + 80); for (let x = a; x <= b; x += 3) g.lineTo(x, f(x)); g.lineTo(b, y1 + 80); g.closePath(); g.fillStyle = fade(g, y0, y1, [0, c[0]], [1, c[1]]); g.fill(); };
  const mist = (g, y0, y1, c, a, x = 0, w = W, to = y1 + 90) => { g.fillStyle = fade(g, y0, y1, [0, css(hex(c), 0)], [1, css(hex(c), a)]); g.fillRect(x, y0, w, to - y0); };
  function sky(g, img) {
    g.fillStyle = fade(g, 0, deck + 50, [0, '#8fb9c4'], [0.3, '#c3d3c6'], [0.58, '#f4deb4'], [0.8, '#f8c892'], [1, '#f3b184']); g.fillRect(0, 0, W, deck + 300); clouds(g, W, 60, deck * 0.7);
    if (img) { const s = Math.max(W / 2339, plan.peak / 420); g.drawImage(img, W * (phone ? 0.62 : W < 1060 ? 0.8 : 0.67) - 1567 * s, deck - 430 * s, 2560 * s, 540 * s); }
    mist(g, deck - 140, deck + 50, '#f7d3a4', 0.86, 0, W, deck + 300);
    const u = phone ? 0.7 : 1, f1 = (x) => deck + (42 + 46 * Math.sin(x / 210 + 0.6) + 68 * (layers(n, x / 120, 4) - 0.5)) * u, f2 = (x) => deck + (118 + 38 * Math.sin(x / 170 + 2.4) + 60 * (layers(n, x / 90, 14) - 0.5)) * u, Q = random(5);
    hills(g, f1, ['#a9a58d', '#e2bf96'], deck - 20, deck + 150); for (let x = 0; x < W; x += 5) { const h = 8 + Q() * 9, j = Q() * 4; if (n(x / 60, 9) > 0.35) pine(g, x + j, f1(x) + 3, h, '#9a9c88', Q); }
    mist(g, deck + 30, deck + 170, '#f5cda0', 0.6);
    hills(g, f2, ['#6f8a7c', '#b9ae8c'], deck + 70, deck + 230); for (let x = 0; x < W; x += 6) { const h = 14 + Q() * 16, j = Q() * 5, c = blend('#5c7a70', '#769078', Q()); if (n(x / 50, 19) > 0.3) pine(g, x + j, f2(x) + 4, h * u, c, Q); }
    mist(g, deck + 120, deck + 250, '#e9c79a', 0.45);
    const foot = deck + 250; viaduct(g, { x0: x0 - 6, x1: W + 2, deck, foot, k: phone ? 0.72 : 1, step: phone ? 60 : 84 }); mist(g, deck + 120, deck + 246, '#f1d2a6', 0.9);
  }
  // the ground: tea, then meadows, then fields before the city
  function ground(g, y0, y1) {
    g.beginPath(); g.moveTo(-5, H + 5); for (let x = -5; x <= W + 5; x += 3) g.lineTo(x, slope(x)); g.lineTo(W + 5, H + 5); g.closePath(); const at = (y) => clamp((y - deck + 40) / (H - deck + 40));
    g.fillStyle = fade(g, deck - 40, H, [0, '#5d8465'], [at(deck + 260), '#3f6d56'], [at(parts[1] - 60), '#386450'], [at(parts[1] + 200), '#7c9c62'], [at(parts[2] - 260), '#86a266'], [at(parts[2] + 160), '#9aa365'], [1, '#8fa57c']); g.save(); g.fill(); g.clip();
    for (const o of open) if (o.y - o.b * 1.5 < y1 && o.y + o.b * 1.5 > y0) {
      const shape = (m, dy = 0) => { g.beginPath(); for (let j = 0; j < 90; j++) { const w = j / 90 * 2 * Math.PI, q = rim(o, w) * m; g.lineTo(o.x + Math.cos(w) * o.a * q, o.y + dy + Math.sin(w) * o.b * q); } g.closePath(); };
      shape(1.04, 5); g.fillStyle = '#2b5546'; g.fill(); shape(1.02); g.fillStyle = fade(g, o.y - o.b, o.y + o.b, [0, '#8fae69'], [1, '#7a9c5f']); g.fill();
      if (o.pond) { shape(0.8, 3); g.fillStyle = '#5b7d52'; g.fill(); shape(0.76, 4); g.fillStyle = fade(g, o.y - o.b, o.y + o.b, [0, '#b7d3c8'], [1, '#6a9ea6']); g.fill(); g.save(); g.clip(); const S = random(12); for (let j = 0; j < 22; j++) { g.fillStyle = '#f4f3dc5c'; g.fillRect(o.x + (S() - 0.5) * 1.5 * o.a, o.y + (S() - 0.4) * 1.3 * o.b, 14 + S() * 40, 1.6); } g.restore(); }
      else { const S = random(40 + o.s); g.strokeStyle = '#cdb98a'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(o.x - 0.5 * o.a, o.y + 0.08 * o.b); g.quadraticCurveTo(o.x, o.y + 0.3 * o.b, o.x + 0.36 * o.a, o.y + 0.02 * o.b); g.moveTo(o.x - 0.02 * o.a, o.y + 0.2 * o.b); g.quadraticCurveTo(o.x + 0.06 * o.a, o.y + 0.6 * o.b, o.x + 0.02 * o.a, o.y + 0.95 * o.b); g.stroke(); for (let j = 0; j < 60; j++) { const w = S() * 7, q = Math.sqrt(S()) * 0.86, x = o.x + Math.cos(w) * o.a * q, y = o.y + Math.sin(w) * o.b * q; g.strokeStyle = '#c9d08a88'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y - 6); g.stroke(); } }
    }
    const Q = random(17);      // soft folds in the land, and strips of fields further down
    for (let i = 0; i < 150; i++) { const y = parts[1] - 60 + Q() * (H - parts[1]), x = Q() * W, w = 120 + Q() * 300, z = zone(y), o = 0.1 + Q() * 0.12, up = Q() > 0.5; if (y < y0 - 90 || y > y1 + 90) continue; g.fillStyle = up ? `rgba(240,232,170,${o})` : `rgba(38,82,66,${o})`; g.beginPath(); g.ellipse(x, y, w, (z === 1 ? 26 : 16) + (x % 14), -0.05, 0, 7); g.fill(); }
    for (let i = 0; i < 26; i++) { const y = parts[2] + 60 + Q() * (H - parts[2] - 120), x = Q() * W, w = (130 + Q() * 150) * size, h = (44 + Q() * 34) * size, c = ['#c9ad55', '#8f9a4c', '#b98f4a', '#7d9152'][Q() * 4 | 0], s = 40 + Q() * 30; if (y < y0 - 90 || y > y1 + 90) continue; g.save(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y - 8); g.lineTo(x + w + s, y + h); g.lineTo(x + s, y + h + 10); g.closePath(); g.fillStyle = c; g.globalAlpha = 0.75; g.fill(); g.clip(); g.strokeStyle = '#3e4a2c44'; g.lineWidth = 2; for (let j = 0; j < w + s; j += 11) { g.beginPath(); g.moveTo(x + j - 10, y - 12); g.lineTo(x + j + s - 10, y + h + 12); g.stroke(); } g.restore(); }
    for (let i = 0; i < (H - parts[1]) * W / 2600; i++) { const x = Q() * W, y = parts[1] - 20 + Q() * (H - parts[1]), q = Q(); if (y < y0 - 14 || y > y1 + 14) continue; g.strokeStyle = q > 0.5 ? '#c9d08a88' : '#3f6b4c77'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y - 5, x + (q - 0.5) * 8, y - 8 - q * 5); g.stroke(); }
    g.restore();
  }
  function gorge(g, q) {
    const X = []; for (let x = q.x0; x <= q.x1; x += 3) X.push(x); const deep = q.edge((q.x0 + q.x1) / 2) + 40, late = q.steel;
    g.save(); g.beginPath(); X.forEach((x, i) => (i ? g.lineTo(x, q.rim(x)) : g.moveTo(x, q.rim(x)))); [...X].reverse().forEach((x) => g.lineTo(x, q.edge(x))); g.closePath(); g.clip();
    g.fillStyle = fade(g, q.deck - 100, deep, [0, late ? '#c79a7c' : '#d8bd90'], [0.5, late ? '#e6b48e' : '#efdcb2'], [1, late ? '#d99f86' : '#dfd6b0']); g.fillRect(q.x0, q.deck - 130, q.x1 - q.x0, deep - q.deck + 130);
    for (let x = q.x0; x < q.x1; x += 5) { const y = q.rim(x), h = 70 + 46 * n(x / 26, 60) + 22 * n(x / 7, 61); g.fillStyle = blend('#8a6a55', '#b68d69', n(x / 11, 62), 0.95); g.fillRect(x, y, 5.6, h); g.fillStyle = blend('#c9a27a', '#e2bf94', n(x / 9, 63), 0.6); g.fillRect(x, y, 5.6, h * 0.24); }
    mist(g, q.deck - 60, q.deck + 6, late ? '#e6b48e' : '#efdcb2', 0.9, q.x0, q.x1 - q.x0, deep);
    const f = (x) => q.deck + 84 + 26 * Math.sin(x / 90 + 1) + 40 * (layers(n, x / 70, 71) - 0.5), Q = random(8), water = q.deck + (phone ? 120 : 160);
    hills(g, f, late ? ['#8d8272', '#caa283'] : ['#7d9a7c', '#c4c39a'], q.deck + 50, deep, q.x0, q.x1); for (let x = q.x0; x < q.x1; x += 7) { const h = 12 + Q() * 15, j = Q() * 5; if (n(x / 50, 72) > 0.36) pine(g, x + j, f(x) + 4, h, late ? '#7a7466' : '#6b8c74', Q); }
    g.fillStyle = fade(g, water, deep, [0, late ? '#e9b795' : '#a9cbc6'], [1, late ? '#8c6f82' : '#5f94a0']); g.beginPath(); g.moveTo(q.x0, deep + 20); for (const x of X) g.lineTo(x, water + 7 * Math.sin(x / 60) + 8 * n(x / 40, 80)); g.lineTo(q.x1, deep + 20); g.fill();
    for (let i = 0; i < 70; i++) { const y = water + 12 + Q() * (deep - water), x = q.x0 + Q() * (q.x1 - q.x0), w = 14 + Q() * 44; g.fillStyle = late ? '#fbd9b055' : '#f4f3dc66'; g.fillRect(x, y, w, 1.6); }
    if (!late) viaduct(g, { x0: q.x0 - 60, x1: q.x1 + 60, deck: q.deck + 16 * k, foot: deep + 10, k: phone ? 0.9 : 1.35, step: phone ? 74 : 128, seed: 9 }); else (q.iron = truss(g, { x0: q.x0 + 4, x1: q.x1 - 4, deck: q.deck, foot: deep + 10, high: phone ? 50 : 74 })).behind();
    g.restore();
    if (!late) { g.fillStyle = '#d9b083'; g.fillRect(q.x0 - 16, q.deck - 24 * k, q.x1 - q.x0 + 32, 46 * k); g.fillStyle = '#f0cd9c'; g.fillRect(q.x0 - 16, q.deck - 27 * k, q.x1 - q.x0 + 32, 5 * k); g.fillStyle = '#e6bd8c'; g.fillRect(q.x0 - 16, q.deck + 19 * k, q.x1 - q.x0 + 32, 8 * k); g.fillStyle = '#b98f6b'; g.fillRect(q.x0 - 16, q.deck + 27 * k, q.x1 - q.x0 + 32, 4 * k); }
  }
  function town(g, glow) {      // the big station at the end of the line
    const s = end.w / 860, X = end.x, Y = end.y, B = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(X + x * s, Y - (y + h) * s, w * s, h * s); }, arch = (x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(X + x * s, Y - y * s); g.lineTo(X + x * s, Y - (y + h - w / 2) * s); g.arc(X + (x + w / 2) * s, Y - (y + h - w / 2) * s, w / 2 * s, Math.PI, 0); g.lineTo(X + (x + w) * s, Y - y * s); g.fill(); }, tri = (pts, c) => { g.fillStyle = c; poly(g, pts.map(([a, b]) => [X + a * s, Y - b * s])); };
    const panes = [], win = (x, y, w, h) => panes.push([x, y, w, h]);
    for (const m of [-1, 1]) { const f = (x, w) => (m < 0 ? -x - w : x); for (let i = 0; i < 6; i++) { win(f(140 + i * 38, 20), 16, 20, 44); win(f(142 + i * 38, 16), 76, 16, 26); } win(f(384, 30), 20, 30, 56); win(f(388, 22), 94, 22, 34); }
    for (const x of [-92, -62, 42, 72]) { win(x, 20, 20, 46); win(x, 90, 20, 40); }
    if (glow) { for (const [x, y, w, h] of panes) { arch(x, y, w, h, '#ffd27a'); arch(x + w * 0.1, y, w * 0.8, h * 0.6, '#ffe9ae'); g.strokeStyle = '#7b4a2e'; g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(X + (x + w / 2) * s, Y - y * s); g.lineTo(X + (x + w / 2) * s, Y - (y + h) * s); g.moveTo(X + x * s, Y - (y + h * 0.5) * s); g.lineTo(X + (x + w) * s, Y - (y + h * 0.5) * s); g.stroke(); }
      arch(-27, 0, 54, 92, '#ffcf72'); arch(-20, 0, 40, 70, '#fff0c0'); g.strokeStyle = '#6d3a28'; g.lineWidth = 2.4 * s; for (let a = 1; a < 6; a++) { g.beginPath(); g.moveTo(X, Y - 65 * s); g.lineTo(X - Math.cos(a * Math.PI / 6) * 27 * s, Y - (65 + Math.sin(a * Math.PI / 6) * 27) * s); g.stroke(); } g.beginPath(); g.moveTo(X - 27 * s, Y - 65 * s); g.lineTo(X + 27 * s, Y - 65 * s); g.stroke();
      g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(X, Y - 252 * s, 21 * s, 0, 7); g.fill(); g.strokeStyle = '#2a1c1c'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(X + Math.sin(a) * 17 * s, Y - 252 * s - Math.cos(a) * 17 * s); g.lineTo(X + Math.sin(a) * 19.5 * s, Y - 252 * s - Math.cos(a) * 19.5 * s); g.stroke(); }
      for (const [turn, l, w] of [[290, 10, 3], [240, 16, 2.2]]) { const a = turn * Math.PI / 180; g.lineWidth = w * s; g.beginPath(); g.moveTo(X, Y - 252 * s); g.lineTo(X + Math.sin(a) * l * s, Y - 252 * s - Math.cos(a) * l * s); g.stroke(); }      // twenty to ten
      return; }
    g.fillStyle = '#12202c55'; g.fillRect(X - 440 * s, Y - 2, 880 * s, 9 * s);
    for (const m of [-1, 1]) { g.fillStyle = '#7f9fa6'; g.beginPath(); g.ellipse(X + m * 250 * s, Y - 118 * s, 118 * s, 66 * s, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#4b5f6b'; g.lineWidth = 3 * s; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(X + (m * 250 + i * 26) * s, Y - 118 * s); g.lineTo(X + (m * 250 + i * 14) * s, Y - (118 + 66 * Math.sqrt(1 - (i * 14 / 118) ** 2)) * s); g.stroke(); } }      // the glass roofs over the tracks
    for (const m of [-1, 1]) { const f = (x, w) => (m < 0 ? -x - w : x); B(f(110, 264), 0, 264, 118, '#e0b98a'); B(f(110, 264), 64, 264, 7, '#a5463a'); B(f(106, 272), 114, 272, 9, '#f0cd9c'); B(f(110, 264), 0, 264, 9, '#8f6a58'); for (let i = 0; i < 6; i++) { arch(f(137 + i * 38, 26), 14, 26, 50, '#b98457'); arch(f(139 + i * 38, 22), 74, 22, 32, '#b98457'); }
      B(f(370, 58), 0, 58, 146, '#d8a778'); B(f(366, 66), 142, 66, 8, '#f0cd9c'); B(f(370, 58), 74, 58, 7, '#a5463a'); arch(f(380, 38), 16, 38, 64, '#b98457'); arch(f(385, 28), 90, 28, 40, '#b98457'); g.fillStyle = '#5f8a7c'; g.beginPath(); g.ellipse(X + (f(370, 58) + 29) * s, Y - 150 * s, 29 * s, 30 * s, 0, Math.PI, 0); g.fill(); g.fillStyle = '#88ad98'; g.beginPath(); g.ellipse(X + (f(370, 58) + 21) * s, Y - 152 * s, 8 * s, 20 * s, 0.2, Math.PI, 0); g.fill(); B(f(397, 4), 178, 4, 18, '#c79a43'); }
    B(-110, 0, 220, 164, '#e8c496'); B(-110, 0, 220, 9, '#8f6a58'); B(-110, 74, 220, 8, '#a5463a'); B(-116, 160, 232, 10, '#f0cd9c'); for (const x of [-96, -66, 38, 68]) { arch(x, 16, 28, 54, '#b98457'); arch(x, 86, 28, 48, '#b98457'); } arch(-36, 0, 72, 104, '#a5463a'); arch(-31, 0, 62, 98, '#f0cd9c'); arch(-27, 0, 54, 92, '#5b3a2c');
    tri([[-60, 170], [0, 200], [60, 170]], '#d8a778'); B(-34, 170, 68, 128, '#e0b98a'); B(-34, 170, 9, 128, '#f0cd9c'); B(25, 170, 9, 128, '#b98457'); B(-39, 214, 78, 6, '#a5463a'); B(-41, 292, 82, 8, '#f0cd9c'); g.fillStyle = '#6d2a25'; g.beginPath(); g.arc(X, Y - 252 * s, 25 * s, 0, 7); g.fill();
    tri([[-40, 300], [0, 372], [40, 300]], '#5f8a7c'); tri([[-40, 300], [0, 372], [-6, 300]], '#88ad98'); B(-1.6, 370, 3.2, 26, '#c79a43');
    B(-452, -26, 904, 26, '#cdb08a'); B(-452, -4, 904, 4, '#f3e2bd'); B(-452, -30, 904, 6, '#7d6666'); for (let x = -440; x < 450; x += 30) B(x, -22, 1.2, 18, '#a98d6c');      // the platform
    for (const x of [-400, -270, -150, 150, 270, 400]) { B(x - 1.6, -4, 3.2, 58, '#26323c'); lights.push([X + x * s, Y - 60 * s, 7 * s]); }
  }

  function buffer(g) { const [x, y] = line.at(-1); g.fillStyle = '#12202c55'; g.fillRect(x - 6, y + 14 * k, 26 * k, 5 * k); g.fillStyle = '#6d4a35'; g.fillRect(x + 2, y - 34 * k, 9 * k, 50 * k); g.fillStyle = '#b03a2b'; g.fillRect(x - 5 * k, y - 32 * k, 9 * k, 44 * k); g.fillStyle = '#fff8e6'; for (const q of [-24, -8, 6]) g.fillRect(x - 5 * k, y + q * k, 9 * k, 6 * k); }      // where the line ends
  const things = { pine: (g, o, R) => pine(g, o.x, o.y, o.h, blend('#2d5a4e', '#47745c', o.more), R), fir: (g, o, R) => fir(g, o.x, o.y, o.h, 0.2 + 0.6 * dusk(o.y), R), oak: (g, o, R) => oak(g, o.x, o.y, o.h, dusk(o.y), R), poplar: (g, o, R) => { g.fillStyle = '#2f5f4e'; g.beginPath(); g.ellipse(o.x, o.y - o.h * 0.6, o.h * 0.15, o.h * 0.6, 0, 0, 7); g.fill(); g.fillStyle = '#6d9563'; g.beginPath(); g.ellipse(o.x - o.h * 0.04, o.y - o.h * 0.64, o.h * 0.08, o.h * 0.5, 0, 0, 7); g.fill(); }, house: (g, o, R) => house(g, o.x - 30 * o.h, o.y, o.h, R, true) };
  function slice(c, y0, img) {
    const h = c.h, y1 = y0 + h, g = c.el.getContext('2d'), shown = []; lights.length = 0; c.el.width = Math.round(W * dpr); c.el.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, -y0 * dpr);
    if (y0 < deck + 300) sky(g, img); ground(g, y0, y1);
    const t = bushes(); for (const [x, y, w, q, i] of tea) if (y > y0 - 30 && y < y1 + 30) { const s = w * 1.33; g.drawImage(t, i * 64, q * 64, 64, 64, x - s / 2, y - s / 2, s, s); }
    for (const q of gorges) if (q.deck - 140 < y1 && q.deck + 420 > y0) gorge(g, q);
    track(g, line, y0, y1); if (end.y + 80 > y0) buffer(g); if (y0 < deck + 40) wallOf(g, x0 - 6, W, deck, phone ? 0.72 : 1);
    for (const q of gorges) if (q.iron && q.deck - 140 < y1 && q.deck + 60 > y0) q.iron.front();
    if (end.y - end.high < y1 && end.y + 40 > y0) town(g);
    if (here) { const o = { freight: phone ? 1 : 2, k: phone ? 1.05 : 1.75 }, l = trainLength(o); g.save(); g.translate(here.x, here.y); g.rotate(here.turn); if (here.right) g.scale(-1, 1); train(g, -l / 2, 1, o); steam(g, -l / 2 + 12 * o.k, -42 * o.k, o.k); g.restore(); }
    for (const o of tall) if (o.y > y0 - 6 && o.y - (o.what === 'house' ? 90 : o.h) < y1 + 20) { const w = things[o.what](g, o, random(o.s)); if (w?.length && dusk(o.y) > 0.25) shown.push(...w); }
    // the evening: the same land, darker and bluer. Then the lamps
    const night = (y) => css(mix([255, 255, 255], hex('#4f5da0'), dusk(y))); g.globalCompositeOperation = 'multiply'; g.fillStyle = fade(g, y0, y1, ...[0, 0.25, 0.5, 0.75, 1].map((a) => [a, night(y0 + h * a)])); g.fillRect(0, y0, W, h); g.globalCompositeOperation = 'source-over';
    for (const [x, y, w, d] of shown) { g.fillStyle = '#ffd27a'; g.fillRect(x, y, w, d); glow(g, x + w / 2, y + d / 2, 15 * size, 0.35); } if (end.y - end.high < y1 && end.y + 40 > y0) { town(g, true); for (const [x, y, r] of lights) { glow(g, x, y, r * 7, 0.6); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(x, y, r * 0.8, 0, 7); g.fill(); } glow(g, end.x, end.y - 30, end.w * 0.36, 0.2); }
    grain(g, c.el.width, c.el.height); c.on = true;
  }
  const glow = (g, x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,196,96,${a})`); q.addColorStop(1, 'rgba(255,196,96,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };

  const all = []; for (let y = 0; y < H; y += SLICE) { const h = Math.min(SLICE, H - y), el = document.createElement('canvas'); el.style.cssText = `top:${y}px;height:${h}px`; all.push({ el, y, h, on: false }); }
  const watch = new IntersectionObserver((es) => { for (const e of es) { const c = all.find((q) => q.el === e.target); c.near = e.isIntersecting; if (!c.near && c.on) { c.on = false; c.el.width = c.el.height = 0; } } mountains().then((img) => { for (const c of all) if (c.near && !c.on && c.el.isConnected) slice(c, c.y, img); }); }, { rootMargin: '700px 0px' });
  box.replaceChildren(...all.map((c) => c.el)); all.forEach((c) => watch.observe(c.el)); return () => watch.disconnect();
}
// steam, blown back over the train
export function steam(g, x, y, k, seed = 6) { const R = random(seed); for (let i = 0; i < 150; i++) { const t = i / 150; g.fillStyle = blend('#fff6e2', '#f2dcc0', t * 0.9, 0.2 * (1 - t) ** 0.8); g.beginPath(); g.arc(x + (t * 150 + (R() - 0.5) * 12) * k, y - (3 + 22 * t ** 0.55 + R() * 12 * t) * k, (3 + 15 * t ** 0.75 * (0.5 + R() * 0.7)) * k, 0, 7); g.fill(); } }
