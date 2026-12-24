// The picture at the top of a level: sky, mountains and the plain are the same everywhere, the time of day and the things on the ice are different in every level.
import { h, calm } from '../lib/ui.js';
import { random, hex, clamp, smooth, fade, glow, snow, halo, aurora, stars, cast, rover, base, outpost, tent, flag, penguin, mast, sledge, drums, signpost, wall, tread, grain, mountains } from './ice.js';

export const TIME = {
  day: { sky: ['#8dbfe0', '#bedbec', '#e4f0f5', '#fbf2e6'], snow: ['#8fb6da', '#c3dbec', '#eff5f8', '#ffffff'], mist: '240,246,249', sun: 1, tint: null },
  noon: { sky: ['#a4cfe8', '#cfe5f1', '#e9f3f7', '#f7f6ef'], snow: ['#93b9dc', '#c8deee', '#f1f7fa', '#ffffff'], mist: '241,247,250', sun: 0.8, tint: null },
  dusk: { sky: ['#a9b2de', '#d3c4e4', '#f1cfd4', '#fbdcc0'], snow: ['#6f7fbd', '#a7a9d6', '#dccfe2', '#fbe6df'], mist: '240,216,224', sun: 0, tint: ['#8a86c4', 0.42] },
  storm: { sky: ['#a9bccb', '#c3d1db', '#d5dfe6', '#e0e7ec'], snow: ['#90abc2', '#b9ccdb', '#dbe5ec', '#eef3f6'], mist: '218,228,235', sun: 0, tint: ['#c3d1db', 0.72] },
  night: { sky: ['#050c22', '#0a1a3c', '#0f2c54', '#1a4a6c'], snow: ['#0c1a3c', '#132a52', '#1d3f6d', '#2d5c8c'], mist: '30,72,110', sun: 0, tint: ['#0c1d40', 0.8], night: true },
};
export const DRAW = {
  rover: [220, 90, (g, x, y, s, l) => rover(g, x, y, s, { lit: l })], tent: [110, 70, tent], mast: [60, 112, mast], sledge: [110, 50, (g, x, y, s) => sledge(g, x, y, s)], drums: [90, 34, (g, x, y, s) => drums(g, x, y, s)], signpost: [120, 98, (g, x, y, s) => signpost(g, x, y, s)], wall: [160, 42, (g, x, y, s) => wall(g, x, y, s)], outpost: [230, 160, (g, x, y, s, l) => outpost(g, x, y, s, { lit: l })], base: [500, 130, base],
  flag: [70, 70, (g, x, y, s) => flag(g, x, y, s)], bird: [30, 34, (g, x, y, s) => penguin(g, x, y, 30 * s, -1)], birdr: [30, 34, (g, x, y, s) => penguin(g, x, y, 30 * s, 1)],
};
/* time: see TIME. things: [what, where across (0 left, 1 right), how far down on the plain (0 far, 1 near), size]. ride: draws the rover as an element of its own, which can move: { from, to, down, size }
   lit: names of the things whose lamps are on, although it's day */
export function scene(time, things = [], { ride = null, lit = [], paint = null } = {}) {
  const T = TIME[time], place = h('div', { class: 'ag-plain' }), el = h('canvas', { class: `ag-scene${T.night ? ' dark' : ''}`, 'aria-hidden': 'true' }); let old = '', shown = false, img = null, where = 0, way = null, going = 0; const cart = ride && h('div', { class: 'ag-rover', 'aria-hidden': 'true' }); if (cart) place.append(cart);
  const put = (t, left = false) => { where = t; if (way) cart.style.transform = `translate(${(way.a + (way.b - way.a) * t).toFixed(1)}px, 0) scaleX(${left ? -1 : 1})`; };
  const draw = () => {
    if (!place.isConnected) return shown && watch.disconnect(); shown = true; const W = document.documentElement.clientWidth, r = place.getBoundingClientRect(), top = r.top + scrollY, H = Math.round(top + r.height), size = `${W},${H},${Math.round(r.left)}`; if (!r.width || size === old) return; old = size;
    const phone = W < 700, k = phone ? 0.6 : 1, deck = Math.round(top + (phone ? 26 : 44)), dpr = Math.min(1.5, devicePixelRatio || 1), g = el.getContext('2d'); el.width = W * dpr; el.height = H * dpr; el.style.height = `${H}px`; g.scale(dpr, dpr);
    g.fillStyle = fade(g, 0, deck + 10, ...T.sky.map((c, i) => [[0, 0.42, 0.78, 1][i], c])); g.fillRect(0, 0, W, deck + 20); const intro = place.parentNode.querySelector('.ag-intro')?.getBoundingClientRect(), free = deck - (intro ? intro.bottom + scrollY : 0), high = clamp(free - 14, phone ? 110 : 190, phone ? 150 : 360), s = high / 392;
    if (T.night) { stars(g, W, 0, deck - 40, Math.round(W * deck / 5200)); aurora(g, { W, y: 0, h: deck - high * 0.1, seed: 3, power: 1.15 }); }
    if (T.sun) halo(g, W * (phone ? 0.8 : 0.36), deck - high * (phone ? 0.9 : 0.8), phone ? 52 : Math.min(120, high * 0.42), T.sun);
    if (img) { const back = document.createElement('canvas'), q = (back.width = W * dpr, back.height = (deck + 4) * dpr, back.getContext('2d')), x0 = W * (phone ? 0.42 : 0.3) - 960 * s; q.scale(dpr, dpr); for (let x = x0 > 0 ? x0 - 2560 * s + 2 : x0; x < W; x += 2560 * s - 2) q.drawImage(img, x, deck - 430 * s, 2560 * s, 540 * s); if (T.tint) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = T.tint[1]; q.fillStyle = T.tint[0]; q.fillRect(0, 0, W, deck + 4); } g.drawImage(back, 0, 0, W, deck + 4); }
    snow(g, { y0: deck, w: W, h: H - deck, size: (y) => (0.16 + 0.8 * smooth(deck, deck + 300, y)) * (phone ? 0.8 : 1), tone: () => T.snow.map(hex), calm: () => (T.night ? 0.5 : 0.85) }); g.fillStyle = fade(g, deck - 46 * k, deck + 34 * k, [0, `rgba(${T.mist},0)`], [0.56, `rgba(${T.mist},.95)`], [1, `rgba(${T.mist},0)`]); g.fillRect(0, deck - 46 * k, W, 80 * k);
    if (T.night) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [x, c] of [[0.2, '60,220,160'], [0.7, '60,220,160'], [0.95, '110,90,220']]) { g.save(); g.translate(W * x, deck + (H - deck) * 0.5); g.scale(2.4, 0.4); glow(g, 0, 0, 240, 0.2, c); g.restore(); } g.restore(); }
    const L = r.left, w = r.width, low = H - deck, at = (y) => deck + (0.12 + 0.76 * y) * low, far = (y) => 0.55 + 0.45 * y; if (ride) { const y = at(ride.down) - 6 * k, p = []; for (let x = -10; x < W + 10; x += 3) p.push([x, y + 3 * Math.sin(x / 130), k * 0.82 * far(ride.down)]); tread(g, p, { dark: () => (T.night ? 1 : time === 'dusk' ? 0.25 : 0) }); }
    for (const [what, x, y, size0 = 1] of [...things].sort((a, b) => a[2] - b[2])) {
      const [bw, bh, d] = DRAW[what], z = size0 * k * far(y), X = L + w * x, Y = at(y), on = T.night || lit.includes(what), key = `${what}${z.toFixed(3)}`; if (!T.night) cast(g, X, Y, bw * z, bh * z, (q, a, b) => d(q, a, b, z), { a: time === 'storm' ? 0.12 : 0.34, key }); else for (const [dx, dy] of [[-1.2, -0.4], [1.2, -0.4], [0, -1.3]]) cast(g, X + dx, Y + dy, bw * z, bh * z, (q, a, b) => d(q, a, b, z), { a: 0.5, lean: 0, long: -1, key, color: '#8fc3dd' });
      const panes = d(g, X, Y, z, on); if (on && Array.isArray(panes)) panes.forEach(([a, b, c]) => glow(g, a, b, c * 2.6, 0.4));
    }
    paint?.({ g, W, H, deck, phone, k, at: (x, y) => [L + w * x, at(y)] }); if (time === 'storm') { const R = random(6); for (let i = 0; i < W * H / 2600; i++) { const x = R() * W, y = deck * 0.35 + R() * (H - deck * 0.35), l = 8 + R() * 34; g.strokeStyle = `rgba(255,255,255,${0.16 + 0.5 * R()})`; g.lineWidth = 0.8 + R() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - l, y + l * 0.16); g.stroke(); } } grain(g, el.width, el.height, 6);
    if (ride) { const z = (ride.size || 1) * k * far(ride.down), cw = 330 * z, ch = 92 * z, c = h('canvas'), q = (c.width = cw * dpr, c.height = ch * dpr, c.getContext('2d')); c.style.cssText = `width:${cw}px;height:${ch}px`; q.scale(dpr, dpr); rover(q, 110 * z, 84 * z, z, { lit: T.night }); cart.replaceChildren(c); cart.style.top = `${at(ride.down) - top - 84 * z}px`; cart.style.transformOrigin = `${110 * z}px 50%`; way = { a: w * ride.from - 110 * z, b: w * ride.to - 110 * z }; put(where); }
  };
  const watch = new ResizeObserver(draw); watch.observe(place); watch.observe(document.documentElement); document.fonts?.ready.then(draw); mountains().then((i) => { img = i; old = ''; draw(); });
  // drives to t (0: where it starts, 1: the end)
  const ride2 = (t, ms = 1100) => new Promise((ok) => { const mine = ++going, a = where, left = t < a; if (calm() || !cart) { put(t, left); return ok(true); } const t0 = performance.now(), step = (now) => { if (mine !== going || !place.isConnected) return ok(false); const q = clamp((now - t0) / ms), e = q < 0.5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2; put(a + (t - a) * e, left); if (q < 1) requestAnimationFrame(step); else ok(true); }; requestAnimationFrame(step); });
  return { place, back: el, drive: ride2, put };
}
