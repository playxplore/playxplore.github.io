// A piece of desert behind a page: the ground, the wide picture, dry grass, shadows, and the python on top. It's cut into slices, and only slices near the window are kept.
import { studio, ground, shadow, body, tongue, skin, PAINT } from './snake.js';
import { rng, dune, EYE, clamp } from './noise.js';

const still = matchMedia('(prefers-reduced-motion: reduce)'), pictures = {};
export const picture = (name) => (pictures[name] ||= (() => { const i = new Image(); i.src = new URL(`../../art/python/${name}.webp`, import.meta.url).href; i.done = i.decode().then(() => true, () => false); return i; })());
// the same colours as in tools/make_desert.mjs. air: how the light colours the python, glow: what the sand throws back at it
export const LIGHTS = {
  morning: { top: '#55b4bd' }, noon: { top: '#4a9fd8', sand: ['#9c4634', '#e07f42', '#ffc482', '#fff0c8'], haze: '#f6ddb2', glow: [240, 140, 76] },
  evening: { top: '#8f7cb4', sand: ['#5b2350', '#bd4a42', '#f79256', '#ffcb86'], haze: '#f6b27c', air: [1, 0.86, 0.84], glow: [220, 84, 60] },
  night: { top: '#0f1235', sand: ['#1b1238', '#3c2c62', '#6f6296', '#b3a8cc'], haze: '#5f5488', air: [0.68, 0.68, 0.94], glow: [92, 74, 150] },
};
const WIDE = 2560, HIGH = 930, HZ = 396;      // the size of the picture on the page, and where its horizon is
export const nice = () => { const d = devicePixelRatio || 1; return d < 1.5 ? 1.6 : Math.min(2, d); };

/* dry grass, bigger the nearer it is. where(x, y): is this place free? */
export function grass({ W, H, mid, horizon, zoom = 1, seed = 12, many = 1 }, free) {
  const r = rng(seed), out = []; for (let i = 0; i < 90 * many; i++) { const z = 1.05 + 9 * r() ** 1.7, x = (r() * 2.7 - 1.35) * z * Math.max(1, W / 1280), X = mid + ((x * EYE) / z - 80) * zoom, Y = horizon + (EYE * (1 - dune(x, z)) / z) * zoom; if (X > -20 && X < W + 20 && Y < H && free(X, Y)) out.push([X, Y, 26 / z ** 0.8 * zoom, r()]); }
  for (let y = horizon + 560 * zoom; y < H - 40; y += 90 * zoom / many) { const X = r() * W, Y = y + r() * 60; if (free(X, Y)) out.push([X, Y, (20 + 12 * r()) * zoom, r()]); } return out.sort((a, b) => a[1] - b[1]);
}
function tuft(g, X, Y, s, seed) { const r = rng(seed * 1e6 | 0); g.fillStyle = 'rgba(84,22,52,.34)'; g.beginPath(); g.ellipse(X + s * 0.55, Y + s * 0.04, s * 0.95, s * 0.2, 0.1, 0, 7); g.fill(); g.lineCap = 'round'; for (let k = 0; k < 26; k++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.5, l = s * (0.55 + 0.5 * r()), q = (r() - 0.5) * s * 0.35; g.strokeStyle = ['#7d6a34', '#a8923f', '#d3bb5c', '#efdc8c'][Math.min(3, (k / 26 * 4) | 0)]; g.lineWidth = Math.max(0.6, s * 0.035); g.beginPath(); g.moveTo(X + q, Y); g.quadraticCurveTo(X + q + Math.cos(a) * l * 0.45, Y + Math.sin(a) * l * 0.7, X + q + Math.cos(a) * l, Y + Math.sin(a) * l * 0.86); g.stroke(); } }

// opt: { W, H, mid, horizon, zoom, picture, snakes, tufts, look (colours of the sand), tall (height of a slice), flat: [where the first band begins, how wide 1 is] for the colour fields without WebGL }
export function stage(host, opt) {
  const { W, H, mid, horizon, zoom = 1, snakes = [], tufts = [], light = opt.picture || 'morning', look = LIGHTS[light], tall = 760 } = opt, dpr = nice(), slices = [], art = opt.picture && picture(opt.picture); host.replaceChildren(); for (const p of snakes) { p.air = look.air; p.glow = look.glow; } let raf = 0, off = false, licks = [], over = null;
  if (!studio()) { host.classList.add('py-plain'); if (art) { art.className = 'py-still'; host.append(art); } const bar = document.createElement('div'); bar.className = 'py-flat'; host.append(bar); const show = () => { const s = snakes[0]?.skin.now; if (opt.flat) bar.style.cssText = `left:${opt.flat[0]}px;right:auto;width:${(s?.list || []).reduce((a, [, w]) => a + w, 0) * opt.flat[1]}px`; bar.replaceChildren(...(s?.list || []).map(([n, w]) => { const i = document.createElement('i'); i.style.cssText = `background:${PAINT[n][0]};flex:${w} 0 0`; return i; })); }; show(); return { paint: async (p, next) => { p.skin.now = next; show(); }, stop() {}, redraw: show, plain: true, snakes }; }
  const make = (i, cls) => { const c = document.createElement('canvas'), h = Math.min(tall, H - i * tall); c.className = cls; c.width = c.height = 0; c.style.cssText = `top:${i * tall}px;height:${h}px`; host.append(c); return c; };
  const low = [], high = []; for (let i = 0; i * tall < H; i++) low.push(make(i, 'py-low')); for (let i = 0; i * tall < H; i++) high.push(make(i, 'py-high'));
  low.forEach((c, i) => slices.push({ low: c, high: high[i], view: { x: 0, y: i * tall, w: W, h: Math.min(tall, H - i * tall), dpr }, live: false }));
  // the tongue has a small canvas of its own, behind the head
  const mouths = snakes.map((p) => { if (p.head.none || p.head.shut) return null; const c = document.createElement('canvas'), k = p.size, v = { x: p.head.x - (p.m > 0 ? 84 : 30) * k, y: p.head.y - 34 * k, w: 114 * k, h: 90 * k, dpr }; c.width = Math.ceil(v.w * dpr); c.height = Math.ceil(v.h * dpr); c.style.cssText = `left:${v.x}px;top:${v.y}px;width:${v.w}px;height:${v.h}px`; high[0].before(c); return (out) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); tongue(g, p, v, out); }; });
  const size = (c, v) => { const w = Math.round(v.w * dpr), h = Math.round(v.h * dpr); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } };
  const drawLow = (s) => {
    const v = s.view, g = s.low.getContext('2d'), q = 1 / zoom; size(s.low, v); g.setTransform(1, 0, 0, 1, 0, 0);
    ground(g, { x: v.x * q, y: v.y * q, w: v.w * q, h: v.h * q, dpr: v.dpr * zoom }, { mid: mid * q, horizon: horizon * q, ...look });
    if (art?.complete && art.naturalWidth) {      // the picture runs out softly into the drawn sand
      const top = horizon - HZ * zoom, w = WIDE * zoom, h = HIGH * zoom, x = mid - w / 2, k = art.naturalWidth / w; if (top > v.y) { g.setTransform(dpr, 0, 0, dpr, -v.x * dpr, -v.y * dpr); g.fillStyle = look.top || '#55b4bd'; g.fillRect(0, v.y, W, Math.min(v.h, top - v.y + 1)); }      // sky above the picture, on every slice that has some
      if (top < v.y + v.h && top + h > v.y) { g.setTransform(dpr, 0, 0, dpr, -v.x * dpr, -v.y * dpr); const F = 150 * zoom, solid = h - F, put = (y, high) => { for (const X of [x, ...(x + w < W ? [x + w] : []), ...(x > 0 ? [x - w] : [])]) { g.save(); if (X !== x) { g.translate(2 * X + w, 0); g.scale(-1, 1); } g.drawImage(art, 0, y * k, art.naturalWidth, high * k, X, top + y, w, high); g.restore(); } };      // on very wide screens it goes on at both sides, mirrored
        put(0, solid); for (let j = 0; j < 50; j++) { g.globalAlpha = 1 - (j + 1) / 51; put(solid + F * j / 50, F / 50); } g.globalAlpha = 1; }
    }
    g.setTransform(dpr, 0, 0, dpr, -v.x * dpr, -v.y * dpr); for (const [x, y, z, r] of tufts) if (y > v.y - 10 && y - 40 < v.y + v.h) tuft(g, x, y, z, r); opt.extra?.(g, v); g.setTransform(1, 0, 0, 1, 0, 0);
    for (const p of snakes) { shadow(g, p, v, opt.sun ? { sun: opt.sun } : {}); }
  };
  const drawHigh = (s) => { const g = s.high.getContext('2d'); size(s.high, s.view); for (const p of snakes) body(g, p, s.view); };      // one python for each stage: body() clears its canvas first
  const draw = (s) => { if (off) return; drawLow(s); drawHigh(s); s.live = true; }, drop = (s) => { s.live = false; s.low.width = s.high.width = s.low.height = s.high.height = 0; };
  const eye = new IntersectionObserver((list) => { for (const e of list) { const s = slices.find((x) => x.low === e.target); s.seen = e.isIntersecting; if (e.isIntersecting && !s.live) draw(s); else if (!e.isIntersecting && s.live) drop(s); } }, { rootMargin: '70% 0px' }); for (const s of slices) eye.observe(s.low);
  art?.done.then(() => { for (const s of slices) if (s.live) drawLow(s); });
  const seen = (s) => { const b = s.low.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };
  const lost = () => { if (host.isConnected) for (const s of slices) if (s.live) draw(s); }; addEventListener('python-lost', lost);
  // paints a new skin from the head to the tail. next: { list, over }. to: how far (in bands), so that single bands can come one after the other
  const paint = (p, next, { ms = 1500, start = -130, to = null, keep = false } = {}) => new Promise((ok) => {
    cancelAnimationFrame(raf); over?.(); over = ok; if (!keep) p.skin.old = p.skin.now; p.skin.now = next; const end = to ?? p.long + 200, from = performance.now(); if (still.matches || !slices.some((s) => s.live && seen(s))) { p.skin.front = end; p.skin.shine = 0; for (const s of slices) if (s.live) drawHigh(s); return ok(); }
    const step = (now) => { if (off) return ok(); const t = clamp((now - from) / ms); p.skin.front = start + (end - start) * t; p.skin.shine = t < 1 ? 0.75 : 0; for (const s of slices) if (s.live && (t === 1 || seen(s))) drawHigh(s); if (t < 1) raf = requestAnimationFrame(step); else ok(); }; raf = requestAnimationFrame(step);
  });
  // a python tastes the air now and then
  const lick = async (p, mouth) => { const s = slices.find((x) => p.head.y >= x.view.y && p.head.y < x.view.y + x.view.h); if (off || !s?.live || !seen(s) || still.matches) return; const a = performance.now(); await new Promise((ok) => { const f = (now) => { if (off) return ok(); const t = (now - a) / 900; mouth(t >= 1 ? 0 : Math.min(1, Math.sin(clamp(t) * Math.PI) * 1.35) * (0.86 + 0.14 * Math.sin(t * 38))); if (t < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); };
  snakes.forEach((p, i) => { const m = mouths[i]; if (!m) return; if (still.matches) m(1); licks.push(setTimeout(() => lick(p, m), 1100), setInterval(() => (host.isConnected ? lick(p, m) : stop()), 5200)); });
  function stop() { off = true; eye.disconnect(); cancelAnimationFrame(raf); removeEventListener('python-lost', lost); licks.forEach((x) => { clearTimeout(x); clearInterval(x); }); }
  return { paint, stop, redraw: () => { for (const s of slices) if (s.live) drawHigh(s); }, slices, snakes };
}
export { skin };
