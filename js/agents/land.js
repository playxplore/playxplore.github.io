// The landscape behind the course page: a marked route over the ice, from the base in the morning light to Station 4 at night. js/agents/route.js says where the levels are.
// It's drawn in slices, and only those near the screen exist, so a long page doesn't need much memory.
import { random, hex, mix, css, blend, clamp, smooth, noise, fade, poly, line, glow, snow, halo, aurora, stars, cast, rover, base, outpost, tent, flag, penguin, mast, sledge, drums, signpost, wall, tread, crack, grain, mountains } from './ice.js';

const SLICE = 700, n = noise(12), n2 = noise(47);
// the snow at each time of the day: from deep shadow to full light
const DAY = ['#8fb6da', '#c3dbec', '#eff5f8', '#ffffff'], DUSK = ['#6f7fbd', '#a7a9d6', '#dccfe2', '#fbe6df'], NIGHT = ['#0c1a3c', '#132a52', '#1d3f6d', '#2d5c8c'].map(hex);
const day = DAY.map(hex), dusk = DUSK.map(hex);

// plan: { W, H, deck: the horizon, way: points of the route, stops: [{ x, y, state, side, prop }], cracks: [y, y], edge: where the ice ends, k, phone, here }
export function land(box, plan) {
  const { W, H, deck, way, stops, cracks, edge, k, phone, here, station } = plan, dpr = Math.min(1.5, devicePixelRatio || 1);
  const t1 = (y) => smooth(cracks[0] - 240, cracks[0] + 60, y), t2 = (y) => smooth(cracks[1] - (phone ? 130 : 300), cracks[1] + (phone ? 60 : 90), y), tone = (y) => { const a = t1(y), b = t2(y); return day.map((c, i) => mix(mix(c, dusk[i], a), NIGHT[i], b)); };
  const size = (y) => (0.16 + 1.04 * smooth(deck, deck + 460, y)) * (phone ? 0.8 : 1), rim = (x) => edge + (phone ? 12 : 20) * (n(x / 130, 3) - 0.5) * 2 + 7 * (n(x / 24, 9) - 0.5);
  const mid = cracks.map((y, i) => (x) => y + (phone ? 10 : 22) * Math.sin(x / (phone ? 90 : 210) + i * 2.4) + 16 * (n2(x / 130, i * 7) - 0.5)), wide = cracks.map((y, i) => (x) => (phone ? 44 : 74) * (0.75 + 0.5 * n2(x / 170 + 9, i * 5 + 2)));

  /* everything that stands on the snow, from far to near: [y, how it's drawn] */
  const things = [], put = (x, y, w, h, s, key, draw, lit) => things.push([y, (g) => { const b = t2(y); if (b < 0.6) cast(g, x, y, w * s, h * s, (q, a, c) => draw(q, a, c, s), { a: 0.36 * (1 - b) * (1 - 0.35 * t1(y)), key: `${key}${s.toFixed(3)}` }); else for (const [dx, dy] of [[-1.3, -0.4], [1.3, -0.4], [0, -1.4]]) cast(g, x + dx, y + dy, w * s, h * s, (q, a, c) => draw(q, a, c, s), { a: 0.5, lean: 0, long: -1, key: `${key}${s.toFixed(3)}`, color: '#8fc3dd' }); draw(g, x, y, s, lit && b > 0.3); if (lit && b > 0.3) lit.forEach(([dx, dy, r]) => glow(g, x + dx * s, y + dy * s, r * s, 0.42)); }, h * s]);
  const KIND = {
    rover: [220, 90, (g, x, y, s, l) => rover(g, x, y, s, { lit: !!l }), []], tent: [110, 70, (g, x, y, s, l) => tent(g, x, y, s, !!l), []], mast: [60, 112, mast], sledge: [110, 50, sledge], drums: [90, 34, drums], signpost: [120, 98, signpost], wall: [160, 42, wall],
  };
  const add = (kind, x, y, s) => { const [w, h, draw, lit] = KIND[kind]; put(x, y, w, h, s, kind, draw, lit); };
  const birds = (x, y, many, seed) => { const R = random(seed); for (let i = 0; i < many; i++) { const X = x + (i - many / 2) * 25 * k + R() * 8, Y = y + R() * 26 * k, h = (27 + R() * 5) * k, side = R() > 0.5 ? 1 : -1; put(X, Y, 30, 34, h / 30, `bird${side}`, (g, a, b, s) => penguin(g, a, b, 30 * s, side)); } };
  stops.forEach((s) => { put(s.x + 26 * k * -s.side * (phone ? 0 : 1), s.y, 70, 70, (s.end ? 0 : 1) * (phone ? 0.62 : 0.94) || 0.001, `flag${s.state}`, (g, x, y, q) => flag(g, x, y, q, s.state === 'done' ? '#1f8a70' : s.state === 'now' ? '#e8481c' : '#2f66a3')); (phone ? [] : s.props || []).forEach(([kind, dx, dy, q = 1]) => (kind === 'birds' ? birds(s.far + dx, s.y + dy, q, s.y | 0) : add(kind, s.far + dx, s.y + dy, q))); });
  if (here) add('rover', here.x, here.y, here.s);
  things.sort((a, b) => a[0] - b[0]);

  const dark = (y) => 0.25 * t1(y) + 0.75 * t2(y);
  function sky(g, img) {
    g.fillStyle = fade(g, 0, deck + 10, [0, '#7fb4da'], [0.4, '#b4d5ea'], [0.75, '#e0eef4'], [1, '#fbf1e4']); g.fillRect(0, 0, W, deck + 40); const sx = W * (phone ? 0.76 : 0.83), sy = deck - (phone ? 176 : 0.98 * plan.peak), r = phone ? 66 : Math.min(150, W * 0.105); halo(g, sx, sy, r);
    if (img) { const s = plan.peak / 392; g.drawImage(img, W * (phone ? 0.5 : 0.63) - 1490 * s, deck - 430 * s, 2560 * s, 540 * s); if (W * (phone ? 0.5 : 0.63) + 1070 * s < W) g.drawImage(img, W * 0.63 + 1070 * s - 2, deck - 430 * s, 2560 * s, 540 * s); }
    g.fillStyle = fade(g, deck - 46, deck + 8, [0, 'rgba(236,244,248,0)'], [1, 'rgba(240,246,249,.96)']); g.fillRect(0, deck - 46, W, 60);
  }
  function sea(g) {      // the end of the ice, and the northern lights in the water
    const pts = []; for (let x = -4; x <= W + 4; x += 4) pts.push([x, rim(x)]); const wall0 = phone ? 46 : 82, low = edge + wall0;
    g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(W + 4, H + 4); g.lineTo(-4, H + 4); g.closePath(); g.clip(); g.fillStyle = fade(g, low - 30, H, [0, '#0a2744'], [0.4, '#071a35'], [1, '#040d20']); g.fillRect(0, edge - 40, W, H - edge + 44);
    aurora(g, { W, y: low - 20, h: (H - low) * 1.25, seed: 5, power: 1.25, flip: true }); const R = random(4); g.save(); g.globalCompositeOperation = 'lighter'; for (let y = low; y < H; y += 3 + (y - low) * 0.02) for (let i = 0; i < W / 130; i++) { const x = R() * W, w = 14 + R() * (30 + (y - low) * 0.5); g.fillStyle = `rgba(150,235,215,${0.03 + 0.07 * R()})`; g.fillRect(x, y, w, 1 + (y - low) * 0.004); } g.restore();
    for (let x = -4; x < W + 4; x += 3) { const y = rim(x), foot = low + 5 * (n(x / 30, 50) - 0.5), a = n(x / 11, 40), b = n(x / 46, 61), q = g.createLinearGradient(0, y, 0, foot); q.addColorStop(0, '#a9d3ec'); q.addColorStop(0.1, blend('#5c9cc9', '#76b6dc', a)); q.addColorStop(0.55, blend('#1f5687', '#3b80b2', a * 0.6 + b * 0.4)); q.addColorStop(1, blend('#0d2f58', '#1c5080', b)); g.fillStyle = q; g.fillRect(x, y, 3.6, foot - y); if (a > 0.66) { g.fillStyle = 'rgba(214,240,252,.16)'; g.fillRect(x, y, 1.6, (foot - y) * (0.4 + b * 0.5)); } g.fillStyle = `rgba(120,200,220,${0.12 + 0.16 * a})`; g.fillRect(x, foot, 3.6, 12 + 26 * b); }
    line(g, pts, '#cfe6f5', 3); for (const [x, y, w] of [[0.12, 0.42, 120], [0.3, 0.72, 190], [0.62, 0.5, 90], [0.83, 0.78, 210], [0.94, 0.4, 110], [0.5, 0.9, 150]]) { const X = x * W, Y = low + (H - low) * y, w2 = w * k * 0.5, top = [], bot = []; for (let i = 0; i <= 12; i++) { const a = i / 12, e = Math.sqrt(Math.sin(Math.PI * a)); top.push([X - w2 + 2 * w2 * a, Y - e * w2 * 0.16 * (0.8 + 0.5 * n(i, w))]); bot.push([X - w2 + 2 * w2 * a, Y + e * w2 * 0.17 * (0.8 + 0.5 * n(i, w + 4))]); } const under = bot.map(([a, b]) => [a, b + w2 * 0.13]); g.fillStyle = '#2b6a96'; poly(g, [...bot, ...under.reverse()]); g.fillStyle = '#8fb9d8'; poly(g, [...top, ...bot.reverse()]); }
    g.restore();
  }
  function paint(el, top) {
    const h = Math.min(SLICE, H - top), g = el.getContext('2d'), low = top + h; el.width = Math.ceil(W * dpr); el.height = Math.ceil(h * dpr); g.scale(dpr, dpr); g.translate(0, -top); g.beginPath(); g.rect(0, top, W, h); g.clip();
    if (top < deck) sky(g, plan.img);
    if (low > deck && top < edge + 30) { const y0 = Math.max(top, deck); snow(g, { y0, w: W, h: Math.min(low, edge + 30) - y0, size, tone, calm: (y) => 0.8 - 0.36 * t2(y) }); }
    if (top < deck) { g.fillStyle = fade(g, deck, deck + 40, [0, 'rgba(240,246,249,.96)'], [1, 'rgba(240,246,249,0)']); g.fillRect(0, deck, W, 40); }
    if (low > cracks[1]) { g.save(); g.globalCompositeOperation = 'lighter'; const R = random(21); for (let y = cracks[1] + 160; y < edge; y += 250) { const x = R() * W, r = 260 + R() * 260; g.save(); g.translate(x, y); g.scale(1.7, 0.42); glow(g, 0, 0, r, 0.2, R() > 0.3 ? '60,220,160' : '110,90,220'); g.restore(); } g.restore(); }
    cracks.forEach((y, i) => { if (y + 90 > top && y - 90 < low) crack(g, { x0: -20, x1: W + 20, mid: mid[i], wide: wide[i], night: i ? 0.62 : 0.1, seed: 5 + i }); });
    tread(g, way, { dark, y0: top, y1: low }); cracks.forEach((y, i) => { if (y + 130 > top && y - 130 < low) ladder(g, i); });
    if (low > edge - 40) sea(g);
    for (const [y, draw, tall] of things) if (y - tall - 20 < low && y + tall * 0.6 + 20 > top) draw(g); if (station && station.y - 170 * station.s < low && station.y + 40 > top) { for (const [dx, dy] of [[-1.3, -0.4], [1.3, -0.4], [0, -1.4]]) cast(g, station.x + dx, station.y + dy, 230 * station.s, 160 * station.s, (q, a, c) => outpost(q, a, c, station.s), { a: 0.5, lean: 0, long: -1, key: `st${station.s}`, color: '#8fc3dd' }); const w = outpost(g, station.x, station.y, station.s, { lit: true, on: station.on }); w.forEach(([x, y, r]) => glow(g, x, y, r * 3, 0.5)); if (station.on) glow(g, station.x + 70 * station.s, station.y - 141 * station.s, 40 * station.s, 0.9, '110,255,180'); }
    if (deck < low && deck + 90 > top) base(g, plan.base.x, plan.base.y, plan.base.s);
    grain(g, el.width, el.height, 6);
  }
  // two aluminium bridges lead over each crack, one for every track
  function ladder(g, i) { const p = way.reduce((a, b) => (Math.abs(b[1] - cracks[i]) < Math.abs(a[1] - cracks[i]) ? b : a)), x = p[0], m = mid[i](x), w = wide[i](x) / 2 + 13; for (const s of [-1, 1]) { const a = x + s * 11.4 * k - 7 * k, b = 14 * k; g.fillStyle = 'rgba(4,20,48,.45)'; g.fillRect(a - 5 * k, m - w + 14, b, w * 2 - 22); g.fillStyle = blend('#c9d6e2', '#7f97b4', i); g.fillRect(a, m - w, b, w * 2); g.fillStyle = blend('#73879d', '#3c5273', i); for (let y = m - w + 3; y < m + w - 2; y += 6) g.fillRect(a + 1.6, y, b - 3.2, 2); g.fillStyle = blend('#f4f8fb', '#a7bdd6', i); g.fillRect(a, m - w, 1.6, w * 2); g.fillRect(a + b - 1.6, m - w, 1.6, w * 2); } }

  const list = []; box.replaceChildren(...Array.from({ length: Math.ceil(H / SLICE) }, (_, i) => { const c = document.createElement('canvas'); c.style.cssText = `top:${i * SLICE}px;height:${Math.min(SLICE, H - i * SLICE)}px`; c.dataset.top = i * SLICE; list.push(c); return c; }));
  const off = new IntersectionObserver((es) => es.forEach((e) => { const c = e.target; if (e.isIntersecting && !c.dataset.on) { c.dataset.on = 1; paint(c, +c.dataset.top); } else if (!e.isIntersecting && c.dataset.on) { delete c.dataset.on; c.width = c.height = 1; } }), { rootMargin: '900px 0px' });
  mountains().then((img) => { if (!box.isConnected) return; plan.img = img; list.forEach((c) => off.observe(c)); }); return () => off.disconnect();
}
