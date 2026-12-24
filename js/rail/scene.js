// The picture at the top of a level: sky, mountains and hills are the same everywhere (vista), what stands in front of them is different in every level.
// valley: two stations on both sides of a bridge, and a small train that carries what one says to the other. strip: a small version for the games.
import { h, calm } from '../lib/ui.js';
import { random, noise, layers, clamp, smooth, blend, css, hex, fade, poly, track, measured, viaduct, wallOf, train, trainLength, pine, oak, bushes, BUSH, SHADES, grain, clouds, mountains } from './paint.js';

const n = noise(53);
// a station house. big: with a tower and a clock
export function house(g, x, y, k, big) {
  const B = (a, b, w, d, c) => { g.fillStyle = c; g.fillRect(x + a * k, y - (b + d) * k, w * k, d * k); }, T = (pts, c) => { g.fillStyle = c; poly(g, pts.map(([a, b]) => [x + a * k, y - b * k])); };
  const pane = (a, b, w, d) => { B(a - 2, b - 2, w + 4, d + 4, '#b98457'); B(a, b, w, d, '#33475c'); B(a, b + d * 0.55, w, d * 0.45, '#5d7d90'); B(a + w / 2 - 0.8, b, 1.6, d, '#f0cd9c'); };
  const wing = (a, w, d) => { B(a, 0, w, d, '#e8c496'); B(a, 0, w, 7, '#8f6a58'); B(a, d - 5, w, 5, '#f0cd9c'); T([[a - 6, d], [a + 8, d + 24], [a + w - 8, d + 24], [a + w + 6, d]], '#a5382a'); T([[a - 6, d], [a + w + 6, d], [a + w + 5, d + 3], [a - 5, d + 3]], '#7d281e'); T([[a + 8, d + 24], [a + 11, d + 27], [a + w - 11, d + 27], [a + w - 8, d + 24]], '#c25241'); };
  if (big) {
    wing(-104, 208, 46); for (const a of [-92, -68, 52, 76]) pane(a, 14, 13, 20); B(-34, 0, 68, 62, '#edcb9e'); B(-34, 58, 68, 6, '#f0cd9c'); T([[-40, 64], [-24, 84], [24, 84], [40, 64]], '#a5382a'); pane(-24, 14, 11, 20); pane(13, 14, 11, 20); B(-9, 0, 18, 30, '#5b3a2c'); B(-7, 0, 14, 27, '#7a4a35');
    B(-15, 80, 30, 34, '#e8c496'); B(6, 80, 9, 34, '#cfa274'); B(-18, 112, 36, 5, '#f0cd9c'); T([[-19, 117], [0, 146], [19, 117]], '#5f8a7c'); T([[-19, 117], [0, 146], [-4, 117]], '#88ad98'); B(-0.8, 144, 1.6, 12, '#c79a43');
    g.fillStyle = '#6d2a25'; g.beginPath(); g.arc(x, y - 97 * k, 11.5 * k, 0, 7); g.fill(); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(x, y - 97 * k, 9.5 * k, 0, 7); g.fill(); g.strokeStyle = '#2a1c1c'; g.lineCap = 'round'; for (const [turn, l, w] of [[290, 5, 1.8], [240, 7.6, 1.3]]) { const a = turn * Math.PI / 180; g.lineWidth = w * k; g.beginPath(); g.moveTo(x, y - 97 * k); g.lineTo(x + Math.sin(a) * l * k, y - 97 * k - Math.cos(a) * l * k); g.stroke(); }
  } else { wing(-50, 100, 40); pane(-38, 13, 13, 17); pane(25, 13, 13, 17); B(-9, 0, 18, 28, '#5b3a2c'); B(-7, 0, 14, 25, '#7a4a35'); B(26, 60, 9, 16, '#8a5a48'); B(24, 74, 13, 4, '#6d4638'); }
}

// the time of day: the colours of the sky, and what the land in front is multiplied with
export const SKY = {
  morning: [['#8fb9c4', '#c3d3c6', '#f4deb4', '#f8c892', '#f3b184']], day: [['#6fa9c4', '#a9cfd2', '#dfe3c8', '#f3e2b8', '#ecd0a0']],
  storm: [['#8c9fa8', '#a3b1b0', '#bfc2b2', '#cfc3a3', '#bfa284'], '#a9b4c2'], dusk: [['#3d4877', '#574f80', '#70547d', '#b87579', '#e8956f'], '#bda0b8'], night: [['#141c3a', '#232e55', '#3d4675', '#6a5f86', '#8a6d84'], '#6f77ab'],
};
const n2 = (x) => n(x / 60, 3);
/* paint(c): draws what stands in front. c: the measures and helpers of this picture. place: the element that keeps the room free */
export function vista(paint, { sky = 'morning', deckAt = [134, 186], cls = '', peak = [0.6, 0.34], after } = {}) {
  const place = h('div', { class: `rw-valley ${cls}` }), el = h('canvas', { class: `rw-scene ${sky === 'night' || sky === 'dusk' ? 'dark' : ''}`, 'aria-hidden': 'true' }); let old = '', shown = false, img = null;
  const draw = () => {
    if (!place.isConnected) return shown && watch.disconnect(); shown = true; const W = document.documentElement.clientWidth, r = place.getBoundingClientRect(), top = r.top + scrollY, H = Math.round(top + r.height), size = `${W},${H},${Math.round(r.left)}`; if (!r.width || size === old) return; old = size;
    const phone = W < 700, k = phone ? 0.62 : 1, deck = top + deckAt[phone ? 0 : 1], L = r.left, R = r.right, dpr = Math.min(2, devicePixelRatio || 1), g = el.getContext('2d'), u = phone ? 0.6 : 1, Q = random(5), [cols, shade] = SKY[sky];
    el.width = W * dpr; el.height = H * dpr; el.style.height = `${H}px`; g.scale(dpr, dpr); g.fillStyle = fade(g, 0, deck + 30, ...cols.map((c, i) => [[0, 0.3, 0.6, 0.82, 1][i], c])); g.fillRect(0, 0, W, H); if (sky === 'night') for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,243,207,${0.3 + Q() * 0.6})`; g.fillRect(Q() * W, Q() * deck * 0.6, 1.5, 1.5); } else { g.globalAlpha = sky === 'dusk' ? 0.3 : 1; clouds(g, W, 50, deck * 0.7); g.globalAlpha = 1; }      // pale words stand on the evening sky
    const hill = (f, c, y0, y1) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 3) g.lineTo(x, f(x)); g.lineTo(W, H); g.closePath(); g.fillStyle = fade(g, y0, y1, [0, c[0]], [1, c[1]]); g.fill(); }, haze = cols[3], mist = (y0, y1, c, a) => { g.fillStyle = fade(g, y0, y1, [0, css(hex(c), 0)], [1, css(hex(c), a)]); g.fillRect(0, y0, W, H - y0); };
    if (img) { const intro = place.parentNode.querySelector('.rw-intro > :last-child')?.getBoundingClientRect(), high = clamp(deck - 34 - (intro ? intro.bottom + scrollY : 0), phone ? 120 : 200, phone ? 170 : 330), s = Math.max(W / 2339, high / 420), px = W * peak[phone ? 0 : 1], turn = W > 1500; g.save(); if (shade) g.globalAlpha = 0.86; if (turn) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(img, Math.max(W - 2560 * s, Math.min(0, (turn ? W * 0.6 : px) - 1567 * s)), deck - 20 - 430 * s, 2560 * s, 540 * s); g.restore(); }      // on a wide screen the other way round: the peak stays free of the card
    const wood = (f, step, a0, a1, c0, c1, gate, seed, down) => { for (let x = 0; x < W; x += step) { const a = a0 + Q() * a1; if (n(x / 50, seed) > gate) pine(g, x, f(x) + down, a * u, c1 ? blend(c0, c1, Q()) : c0, Q); } }, f0 = (x) => deck + (2 + 18 * Math.sin(x / 260 + 2) + 50 * (layers(n, x / 150, 2) - 0.5)) * u, f1 = (x) => deck + (18 + 26 * Math.sin(x / 190) + 60 * (layers(n, x / 100, 5) - 0.5)) * u, f2 = (x) => deck + (74 + 20 * Math.sin(x / 150 + 1) + 46 * (layers(n, x / 80, 9) - 0.5)) * u;
    mist(deck - 130 * u, deck + 30, haze, 0.8); hill(f0, ['#a9a58d', '#e2bf96'], deck - 50, deck + 60); wood(f0, 5, 10, 11, '#a8a791', null, 0.42, 3, 2); mist(deck - 20, deck + 70, haze, 0.6); hill(f1, ['#8d9f8a', '#c9b792'], deck - 20, deck + 110); wood(f1, 6, 11, 12, '#75907f', '#8ba186', 0.36, 11, 3); mist(deck + 30, deck + 130, haze, 0.5); hill(f2, ['#5f8271', '#9fa983'], deck + 50, deck + 160); wood(f2, 7, 16, 16, '#4c7466', '#658a72', 0.36, 21, 4);
    const c = { g, W, H, top, L, R, phone, k, u, deck, dpr, Q, mist, place, lights: [] }; paint(c);
    if (shade) { g.globalCompositeOperation = 'multiply'; g.fillStyle = fade(g, 0, deck + 20, [0, '#ffffff'], [0.55, '#ffffff'], [1, shade]); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; for (const [x, y, s] of c.lights) { const q = g.createRadialGradient(x, y, 0, x, y, s * 5); q.addColorStop(0, 'rgba(255,205,110,.6)'); q.addColorStop(1, 'rgba(255,205,110,0)'); g.fillStyle = q; g.fillRect(x - s * 5, y - s * 5, s * 10, s * 10); g.fillStyle = '#ffe2a0'; g.fillRect(x - s / 2, y - s / 2, s, s * 1.2); } }
    grain(g, el.width, el.height); after?.(c);
  };
  const watch = new ResizeObserver(draw); watch.observe(place); watch.observe(document.documentElement); document.fonts?.ready.then(draw); mountains().then((i) => { img = i; old = ''; draw(); });
  return { place, back: el };
}
// green ground with bushes, below the curve land(x)
export function field({ g, W, H, deck, phone, u, Q }, land) {
  g.save(); g.beginPath(); g.moveTo(0, H + 2); for (let x = 0; x <= W; x += 2) g.lineTo(x, land(x)); g.lineTo(W, H + 2); g.closePath(); g.fillStyle = fade(g, deck, H, [0, '#6c946a'], [1, '#3a6852']); g.fill(); g.clip();
  const t = bushes(); let i = 0; for (let y = deck + 14 * u; y < H + 16; i++) { const far = smooth(deck, H, y), w = (13 + 7 * far) * (phone ? 0.7 : 1); for (let x = -10 + (i % 2) * w / 2; x < W + 10; x += w * (0.88 + Q() * 0.14)) { const yy = y + 5 * Math.sin(x / 80); if (yy < land(x) + 7 || n(x / 40, i * 0.3 + 60) < 0.24) { Q(); continue; } const s = w * 1.33; g.drawImage(t, (Q() * BUSH | 0) * 64, Math.min(SHADES - 1, Math.floor((0.12 + far * 0.55 + Q() * 0.16) * SHADES)) * 64, 64, 64, x - s / 2, yy - s / 2, s, s); } y += w * 0.46; }
  g.restore();
}
export const rails = (g, W, y, size) => { const line = []; for (let x = -10; x < W + 12; x += 3) line.push([x, y, size]); track(g, measured(line)); };
// a train that can move, as an element of its own. o: see train() in paint.js
export function engine(o, dpr = Math.min(2, devicePixelRatio || 1)) { const long = trainLength(o) + 8, tall = 50 * o.k, c = h('canvas'), g = (c.width = long * dpr, c.height = tall * dpr, c.getContext('2d')); c.style.cssText = `width:${long}px;height:${tall}px`; g.scale(dpr, dpr); train(g, 5 * Math.min(1.4, o.k), tall - 2, o); return { el: c, long, tall }; }
// moves something for ms: fn gets 0 to 1. Ends with false if something else started, or the page is gone
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
export const glide = (ms, fn, alive) => new Promise((ok) => { if (calm()) { fn(1); return ok(true); } const t0 = performance.now(), step = (now) => { if (!alive()) return ok(false); const t = clamp((now - t0) / ms); fn(ease(t)); if (t < 1) requestAnimationFrame(step); else ok(true); }; requestAnimationFrame(step); });
// the small train between two stations, with its label. place: where it runs. get(): { left, W, from, to, long }
export function runner(place, cart, load, get, ms) {
  let pos = 0, way = false, going = 0;
  const put = (t, back) => { pos = t; way = back; const q = get(); if (!q) return; const x = q.from + (q.to - q.from) * t; cart.style.transform = `translate(${(x - q.long / 2).toFixed(1)}px, 0) scaleX(${back ? 1 : -1})`; const w = load.offsetWidth, lo = 8 - q.left, hi = q.W - 8 - q.left - w; load.style.transform = `translate(${clamp(x - w / 2, lo, hi).toFixed(1)}px, 0)`; };
  return { put, again: () => put(pos, way),
    // carries a text over, or back. until: how far it gets (1: all the way)
    carry(text, back = false, cls = '', until = 1, since = 0) { const mine = ++going, a = back ? 1 - since : since, b = back ? 1 - until : until; cart.classList.remove('gone'); load.textContent = text; load.className = `rw-load on ${cls}`; put(a, back); return glide(ms * Math.abs(b - a), (t) => put(a + (b - a) * t, back), () => mine === going && place.isConnected); },
    lose() { cart.classList.add('gone'); load.classList.add('gone'); } };
}
export function valley(names, opts = {}) {
  const signs = names.map((t) => h('b', { class: 'rw-name', text: t })), cart = h('div', { class: 'rw-cart', 'aria-hidden': 'true' }), load = h('span', { class: 'rw-load', 'aria-hidden': 'true' }); let q = null, run = null;
  const at = ({ phone, L, R }) => { const xs = phone ? [L + 40, R - 58] : [L + 96, R - 128]; return [xs, xs[0] + (phone ? 50 : 104), xs[1] - (phone ? 78 : 142)]; };
  const v = vista((c) => {
    const { g, W, H, L, R, phone, k, u, deck, mist, Q } = c, [xs, xl, xr] = at(c), foot = H - (phone ? 14 : 26);
    viaduct(g, { x0: xl - 30, x1: xr + 30, deck, foot: H, k: phone ? 0.62 : 0.9, step: phone ? 54 : 78 }); mist(foot - 60 * u, H, '#e9c79a', 0.5);
    const cliff = (x) => (x < W / 2 ? deck + 3 + (H - deck) * smooth(xl - 14, xl + (phone ? 34 : 74), x) ** 0.8 + 6 * (n(x / 9, 4) - 0.5) * smooth(xl - 14, xl, x) : deck + 3 + (H - deck) * smooth(xr + 14, xr - (phone ? 34 : 74), x) ** 0.8 + 6 * (n(x / 9, 6) - 0.5) * smooth(xr + 14, xr, x)), low = (x) => foot + 8 * Math.sin(x / 90) + 10 * (layers(n, x / 60, 30) - 0.5);
    field(c, (x) => Math.min(cliff(x), low(x))); house(g, xs[0], deck - 3 * k, phone ? 0.66 : 1.1, false); house(g, xs[1], deck - 3 * k, phone ? 0.52 : 1.02, true);
    if (!phone) { for (const [x, a] of [[L - 40, 54], [L - 66, 40], [R + 22, 60], [R + 50, 44], [L + 18, 36]]) if (x > 4 && x < W - 4) pine(g, x, deck - 2, a, '#2d5a4e', Q); if (W > 1300) oak(g, L - 120, deck, 62, 0.2, Q); }
    rails(g, W, deck + 3 * k, 0.36 * k + 0.05); wallOf(g, xl - 24, xr + 24, deck + 5 * k, 0.8 * k); const w = (x, y, s) => c.lights.push([x, deck - y, s]); for (const a of [-32, 32]) w(xs[0] + a * (phone ? 0.66 : 1.1), phone ? 15 : 26, phone ? 5 : 9); for (const a of [-86, -62, 58, 82]) w(xs[1] + a * (phone ? 0.52 : 1.02), phone ? 13 : 26, phone ? 4 : 8);
  }, { ...opts, after(c) {
    const { phone, deck, top, L, R, W, dpr } = c, [xs] = at(c), e = engine({ freight: 1, k: phone ? 0.62 : 0.95 }, dpr); cart.replaceChildren(e.el); cart.style.cssText = `width:${e.long}px;top:${deck - top - e.tall + 1}px`;
    signs.forEach((s, i) => { s.style.left = `${phone ? (i ? R - L - 48 : 42) : xs[i] - L}px`; s.style.top = `${deck - top + (phone ? 30 : 42)}px`; }); load.style.top = `${deck - top - e.tall - (phone ? 34 : 42)}px`; q = { W, left: L, long: e.long, from: xs[0] - L + (phone ? 34 : 70), to: xs[1] - L - (phone ? 40 : 96) }; run.again();
  } });
  v.place.append(...signs, cart, load); run = runner(v.place, cart, load, () => q, 1250); return { ...v, ...run };
}
// a signal tower: the upper room is all glass
export function tower(g, x, y, k) {
  const B = (a, b, w, d, c) => { g.fillStyle = c; g.fillRect(x + a * k, y - (b + d) * k, w * k, d * k); }, T = (pts, c) => { g.fillStyle = c; poly(g, pts.map(([a, b]) => [x + a * k, y - b * k])); };
  B(-22, 0, 44, 58, '#a85a3e'); B(-22, 0, 44, 8, '#6f4434'); B(8, 8, 14, 50, '#8f4a35'); for (let i = 0; i < 7; i++) B(-22, 14 + i * 7, 44, 1, '#8f4a3566'); B(-6, 0, 13, 24, '#5b3a2c'); B(-4.5, 0, 10, 22, '#1f4d5c');
  B(-32, 56, 64, 5, '#5b3a2c'); B(-29, 61, 58, 30, '#e8c496'); for (let i = 0; i < 5; i++) { B(-26 + i * 10.6, 65, 9, 21, '#33475c'); B(-26 + i * 10.6, 65, 9, 9, '#5d7d90'); } B(-29, 61, 58, 3, '#b98457'); T([[-38, 91], [-22, 108], [22, 108], [38, 91]], '#a5382a'); B(-38, 89, 76, 3, '#7d281e'); B(-1, 106, 2, 16, '#33322c'); T([[1, 122], [13, 118], [1, 114]], '#f5c431');
}
// several stops on one flat line, and a train that carries something from one to the next. stops: [name, how it looks]
export function stops(list, opts = {}) {
  const signs = list.map(([t]) => h('b', { class: 'rw-name', text: t })), cart = h('div', { class: 'rw-cart', 'aria-hidden': 'true' }), load = h('span', { class: 'rw-load', 'aria-hidden': 'true' }), last = list.length - 1; let q = null, pos = 0, way = false, going = 0;
  const xAt = ({ L, R, phone }, i) => { const a = phone ? 46 : 110; return L + a + (R - L - 2 * a) * i / last; };
  const put = (x, back) => { pos = x; way = back; if (!q) return; const i = Math.min(last - 1, Math.floor(x)), px = q.xs[i] + (q.xs[i + 1] - q.xs[i]) * (x - i), w = load.offsetWidth; cart.style.transform = `translate(${(px - q.long / 2).toFixed(1)}px, 0) scaleX(${back ? 1 : -1})`; load.style.transform = `translate(${clamp(px - w / 2, 8 - q.left, q.W - 8 - q.left - w).toFixed(1)}px, 0)`; };
  const v = vista((c) => {
    const { g, W, phone, k, deck, L, R, Q } = c; field(c, () => deck - 2);
    list.forEach(([, look], i) => { const x = xAt(c, i); if (look === 'tower') { tower(g, x, deck - 3 * k, phone ? 0.74 : 1.2); for (let j = 0; j < 5; j++) c.lights.push([x + (-21.5 + j * 10.6) * (phone ? 0.74 : 1.2), deck - (phone ? 56 : 92), phone ? 5 : 9]); } else if (look === 'big') { house(g, x, deck - 3 * k, phone ? 0.46 : 0.96, true); for (const a of [-86, -62, 58, 82]) c.lights.push([x + a * (phone ? 0.46 : 0.96), deck - (phone ? 11 : 24), phone ? 4 : 8]); } else { house(g, x, deck - 3 * k, phone ? 0.68 : 1.1, false); for (const a of [-32, 32]) c.lights.push([x + a * (phone ? 0.68 : 1.1), deck - (phone ? 15 : 26), phone ? 5 : 9]); } });
    if (!phone) for (let i = 0; i < last; i++) for (const [d, a] of [[0.4, 40], [0.47, 58], [0.62, 36]]) pine(g, xAt(c, i + d), deck - 2, a, '#2d5a4e', Q); if (W > 1300) oak(g, L - 110, deck, 62, 0.2, Q);
    rails(g, W, deck + 3 * k, 0.36 * k + 0.05); opts.more?.(c, xAt);
  }, { ...opts, after(c) {
    const { phone, deck, top, L, W, dpr } = c, e = engine({ freight: 1, k: phone ? 0.52 : 0.95 }, dpr); cart.replaceChildren(e.el); cart.style.cssText = `width:${e.long}px;top:${deck - top - e.tall + 1}px`; load.style.top = `${deck - top - e.tall - (phone ? 34 : 42)}px`;
    signs.forEach((s, i) => { s.style.left = `${xAt(c, i) - L}px`; s.style.top = `${deck - top + (phone ? 28 : 42)}px`; }); q = { W, left: L, long: e.long, xs: list.map((_, i) => xAt(c, i) - L) }; put(pos, way);
  } });
  v.place.append(...signs, cart, load);
  return { ...v, signs, put, mark: (i) => signs.forEach((s, j) => s.classList.toggle('on', i === j)),
    go(a, b, text, cls = '') { const mine = ++going, back = b < a; load.textContent = text; load.className = `rw-load on ${cls}`; put(a, back); return glide(700 * Math.abs(b - a) + 350, (t) => put(a + (b - a) * t, back), () => mine === going && v.place.isConnected); }, quiet() { load.className = 'rw-load'; } };
}
// a small landscape for the games: a flat line between two stations
export function strip(names) {
  const el = h('canvas', { 'aria-hidden': 'true' }), cart = h('div', { class: 'rw-cart', 'aria-hidden': 'true' }), load = h('span', { class: 'rw-load', 'aria-hidden': 'true' }), place = h('div', { class: 'rw-strip' }, el, names.map((t, i) => h('b', { class: i ? 'to' : '', text: t })), cart, load); let q = null, old = 0;
  const draw = () => {
    if (!place.isConnected) return; const W = place.clientWidth, H = place.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), g = el.getContext('2d'), Q = random(9), deck = H - 40, k = 0.62; if (!W || W === old) return; old = W; el.width = W * dpr; el.height = H * dpr; g.scale(dpr, dpr);
    g.fillStyle = fade(g, 0, deck, [0, '#8fb9c4'], [0.5, '#f4deb4'], [1, '#f8c892']); g.fillRect(0, 0, W, H); const f = (x, a, s) => deck - a + 16 * Math.sin(x / 90 + s) + 26 * (layers(n, x / 70, s) - 0.5);
    for (const [a, s, c, t] of [[30, 2, '#a9b8b4', 0], [14, 7, '#8d9f8a', 1]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 3) g.lineTo(x, f(x, a, s)); g.lineTo(W, H); g.fill(); if (t) for (let x = 0; x < W; x += 6) if (n2(x) > 0.45) pine(g, x, f(x, a, s) + 3, 9 + Q() * 9, '#75907f', Q); }
    g.fillStyle = fade(g, deck, H, [0, '#5f8a62'], [1, '#3f6d56']); g.fillRect(0, deck, W, H - deck); house(g, 48, deck - 2, 0.62, false); house(g, W - 74, deck - 2, 0.56, true); rails(g, W, deck + 3, 0.28); grain(g, el.width, el.height);
    const e = engine({ freight: 1, k }, dpr); cart.replaceChildren(e.el); cart.style.cssText = `width:${e.long}px;top:${deck - e.tall + 2}px`; load.style.top = `${deck - e.tall - 32}px`; q = { W, left: 0, long: e.long, from: 78, to: W - 96 }; run.again();
  };
  const run = runner(place, cart, load, () => q, 900), watch = new ResizeObserver(draw); watch.observe(place); return { place, ...run };
}
