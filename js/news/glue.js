// Pictures that are made while you watch: the picture is cut into scraps of paper, and they slide in one after another, turn, and settle, until the picture is there.
// The dark scraps come first and the light last, as if somebody laid the lamp on top. Afterwards it never stands quite still: now and then one scrap is lifted and laid back.
// Everything moves in an even rhythm, fifteen pictures a second, and on a clear curve. No trembling, and never the whole picture at once.
import { h, calm } from '../lib/ui.js';

const STEP = 1000 / 15, PAPER = '#f3ead4', DARK = '#0d0e14';
/* ---------- one clock for all pictures ---------- */
const busy = new Set(); let raf = 0, last = 0;
const clock = (t) => { raf = busy.size ? requestAnimationFrame(clock) : 0; if (t - last < STEP - 5) return; last = t; for (const f of [...busy]) f(); };
const run = (f) => { busy.add(f); if (!raf) raf = requestAnimationFrame(clock); }, rest = (f) => busy.delete(f);

/* ---------- the scissors ---------- */
const dice = (seed) => { let a = 7; for (const c of seed) a = (Math.imul(a, 31) + c.charCodeAt(0)) | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2, middle = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
// straight cuts until every scrap is small enough. Some are cut along their long side, and become strips like in a newspaper
function cut(W, H, size, r) {
  const done = [], todo = [[[0, 0], [W, 0], [W, H], [0, H]]];
  while (todo.length) {
    const p = todo.pop(), a = area(p); if (a < size * (0.62 + r() * 1.1) || p.length > 9) { done.push(p); continue; }
    // the direction in which the scrap is longest, measured along each of its sides
    let long = 0, dir = 0, best = 0; p.forEach((q, i) => { const n = p[(i + 1) % p.length], t = Math.atan2(n[1] - q[1], n[0] - q[0]), c = Math.cos(t), z = Math.sin(t), U = p.map((o) => o[0] * c + o[1] * z), V = p.map((o) => o[1] * c - o[0] * z), u = Math.max(...U) - Math.min(...U), v = Math.max(...V) - Math.min(...V), fits = a / (u * v); if (fits > best) { best = fits; long = Math.max(u, v); dir = u >= v ? t : t + Math.PI / 2; } });
    const slim = (long * long) / a, along = slim < 3.2 && r() < 0.42, t = dir + (along ? 0 : Math.PI / 2) + (r() - 0.5) * 0.42, [mx, my] = middle(p), off = (r() - 0.5) * long * (along ? 0.1 : 0.22), nx = -Math.sin(t), ny = Math.cos(t), side = ([x, y]) => (x - mx) * nx + (y - my) * ny - off, A = [], B = [];
    p.forEach((q, i) => { const n = p[(i + 1) % p.length], s = side(q), e = side(n); (s >= 0 ? A : B).push(q); if (s >= 0 !== e >= 0) { const k = s / (s - e), c = [q[0] + (n[0] - q[0]) * k, q[1] + (n[1] - q[1]) * k]; A.push(c); B.push(c); } });
    const bad = (q) => q.length < 3 || area(q) < size * 0.2; if ((bad(A) || bad(B)) && (p.tries = (p.tries || 0) + 1) < 6) todo.push(p); else if (bad(A) || bad(B)) done.push(p); else todo.push(A, B);
  }
  return done;
}
// the torn edge: every scrap is a little bigger than its place, so they overlap like real paper. Around the print you see the white of the paper, here more and there less
function torn(p, r) {
  const [mx, my] = middle(p), path = new Path2D(), rim = new Path2D(), lean = r() * 6.3; let first = true, far = 0, wob = 0;
  p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % p.length], long = Math.hypot(a - x, b - y), n = Math.max(1, Math.round(long / 6)); for (let k = 0; k < n; k++) { const q = k / n, px = x + (a - x) * q, py = y + (b - y) * q, d = Math.hypot(px - mx, py - my) || 1, ux = (px - mx) / d, uy = (py - my) / d; wob = wob * 0.55 + (r() - 0.5) * 1.5; const g = 2.4 + wob, e = g + 1.3 + r() * 1.3 + Math.max(0, Math.cos(Math.atan2(uy, ux) - lean)) * 3.4 + (r() < 0.12 ? 1.5 : 0); const to = first ? 'moveTo' : 'lineTo'; path[to](px + ux * g, py + uy * g); rim[to](px + ux * e, py + uy * e); far = Math.max(far, d + e); first = false; } });
  path.closePath(); rim.closePath(); return { path, rim, x: mx, y: my, far };
}

const smooth = (q) => q * q * (3 - 2 * q), out = (q) => 1 - (1 - q) ** 3, TAU = Math.PI * 2;
const all = new WeakMap();
// pictures are prepared one after another, so that the page never stumbles when a whole row comes into view
let queue = Promise.resolve(); const turn = () => { const mine = queue; queue = queue.then(() => new Promise((ok) => setTimeout(ok, 90))); return mine; };

// glue(img): hover: what the mouse has to touch. build: put it together when it comes into view. many: about how many scraps
export function glue(img, { hover = img, build = true, life = true, many = 62, most = 9000 } = {}) {
  const me = { wave() {}, stay() {} }; all.set(img, me); if (calm()) return me;
  const canvas = h('canvas', { class: 'nw-glue', 'aria-hidden': 'true' }), g = canvas.getContext('2d'), base = document.createElement('canvas'), b = base.getContext('2d');
  let bits = [], fly = [], k = 1, W = 0, H = 0, fill = null, seen = false, on = false, built = 0, left = 0, pause = 6, hot = false, dirty = null, waiting = 0; if (build) img.classList.add('nw-unglued');
  const r = dice(img.getAttribute('src'));

  /* the picture as it is shown (object-fit: cover), and its scraps */
  async function lay() {
    const w = img.offsetWidth, hh = img.offsetHeight; if (!w || !hh || (w === W && hh === H && bits.length)) return bits.length > 0; try { await img.decode(); await turn(); } catch { if (!img.naturalWidth) { img.classList.remove('nw-unglued'); return false; } } if (!img.isConnected) return false;
    W = w; H = hh; k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.3e6 / (W * H))); for (const c of [canvas, base]) { c.width = Math.round(W * k); c.height = Math.round(H * k); } const css = getComputedStyle(img), [ox, oy] = css.objectPosition.split(' ').map((x) => parseFloat(x) / 100), z = Math.max(W / img.naturalWidth, H / img.naturalHeight), sw = W / z, sh = H / z;
    const pic = document.createElement('canvas'); pic.width = canvas.width; pic.height = canvas.height; const p = pic.getContext('2d'); p.imageSmoothingQuality = 'high'; p.drawImage(img, (img.naturalWidth - sw) * ox, (img.naturalHeight - sh) * oy, sw, sh, 0, 0, pic.width, pic.height); fill = g.createPattern(pic, 'no-repeat'); fill.setTransform(new DOMMatrix([1 / k, 0, 0, 1 / k, 0, 0]));
    canvas.style.cssText = `left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${W}px;height:${H}px;z-index:${css.zIndex}`; if (!canvas.isConnected) img.after(canvas);
    // how light is every scrap? The dark ones are laid first
    const small = document.createElement('canvas'); small.width = 48; small.height = 32; const m = small.getContext('2d', { willReadFrequently: true }); m.drawImage(pic, 0, 0, 48, 32); const px = m.getImageData(0, 0, 48, 32).data, light = (x, y) => { const i = (Math.min(31, Math.max(0, Math.floor((y / H) * 32))) * 48 + Math.min(47, Math.max(0, Math.floor((x / W) * 48)))) * 4; return px[i] * 0.3 + px[i + 1] * 0.6 + px[i + 2] * 0.1; };
    bits = cut(W, H, Math.min(most, Math.max(620, (W * H) / many)), r).map((q) => torn(q, r)); for (const s of bits) s.light = light(s.x, s.y) / 255 + r() * 0.32; bits.sort((x, y) => x.light - y.light); fly = []; return true;
  }
  // one scrap, somewhere on its way. up: how high above the table (0 to 1)
  const draw = (c, s, dx, dy, turn, up) => {
    const big = 1 + up * 0.2, soft = 1 - ((1 - Math.min(1, up / 0.2)) * 7) / Math.max(20, s.far), set = (x, y, z = 1) => { const co = Math.cos(turn) * big * z, si = Math.sin(turn) * big * z; c.setTransform(k * co, k * si, -k * si, k * co, k * (s.x + dx + x - co * s.x + si * s.y), k * (s.y + dy + y - si * s.x - co * s.y)); };      // soft: the white edge comes out slowly when a scrap is lifted
    set(1 + up * 7, 1.5 + up * 15, up > 0.02 ? soft : 1); c.fillStyle = `rgba(0,0,0,${0.5 - up * 0.2})`; c.fill(up > 0.02 ? s.rim : s.path); if (up > 0.02) { set(0, 0, soft); c.fillStyle = PAPER; c.fill(s.rim); } set(0, 0); c.fillStyle = fill; c.fill(s.path);
  };
  const table = () => { b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.fillStyle = DARK; b.fillRect(0, 0, base.width, base.height); b.setTransform(k, 0, 0, k, 0, 0); b.globalAlpha = 0.13; b.fillStyle = fill; b.fillRect(0, 0, W, H); b.globalAlpha = 1; };
  const hole = (s) => { b.setTransform(k, 0, 0, k, 0, 0); b.fillStyle = DARK; b.fill(s.path); b.globalAlpha = 0.34; b.fillStyle = fill; b.fill(s.path); b.globalAlpha = 1; };
  const full = () => { table(); for (const s of bits) { s.away = false; draw(b, s, 0, 0, 0, 0); } };

  /* the ways a scrap can go. at(q) gives [x, y, angle, height], and q runs from 0 to 1 */
  const arrive = (s) => { const a = Math.atan2(s.y - H / 2, s.x - W / 2) + (r() - 0.5) * 1.5, d = Math.min(520, Math.max(W, H) * 0.62) + s.far, bend = (r() - 0.5) * d * 0.45, turn = (r() - 0.5) * 2.6, x = Math.cos(a) * d, y = Math.sin(a) * d; return (q) => { const e = out(Math.min(1, q / 0.8)), l = 1 - e, w = Math.sin(e * Math.PI) * bend; return [x * l - Math.sin(a) * w, y * l + Math.cos(a) * w, turn * l, q < 0.8 ? 0.25 + l * 0.75 : 0.25 * (1 - smooth((q - 0.8) / 0.2))]; }; };
  const open = (s, a, d) => { const x = Math.cos(a) * d, y = Math.sin(a) * d, turn = (r() - 0.5) * 1.3; return (q) => { const l = q < 0.3 ? out(q / 0.3) : 1 - smooth((q - 0.3) / 0.7); return [x * l, y * l, turn * l, l * 0.8]; }; };
  const lift = (s) => { const a = r() * TAU, d = 4 + r() * 5, turn = (r() < 0.5 ? -1 : 1) * (0.05 + r() * 0.09); return (q) => { const l = Math.sin(q * Math.PI) ** 1.3; return [Math.cos(a) * d * l, Math.sin(a) * d * l - 3 * l, turn * l, l * 0.42]; }; };
  const send = (s, way, wait, n, fresh = false) => { if (s.away) return; s.away = true; fly.push({ s, way, k: -Math.round(wait), n, fresh }); };

  const all_ = () => { fly = []; table(); built = 0; const long = Math.min(30, 12 + bits.length * 0.28); bits.forEach((s, i) => { s.away = false; send(s, arrive(s), (i / bits.length) ** 0.92 * long + r() * 2.5, 11 + Math.floor(r() * 4), true); }); dirty = null; };
  // it opens where the mouse is, and comes together again
  me.wave = (x = W * r(), y = H * r()) => { if (!on || !built || !bits.length || waiting > 0) return; const small = W < 260, far = Math.hypot(W, H); waiting = small ? 22 : 34; for (const s of bits) { const d = Math.hypot(s.x - x, s.y - y); send(s, open(s, Math.atan2(s.y - y, s.x - x) + (r() - 0.5) * 0.7, Math.min(120, W * 0.2) * (0.55 + r() * 0.7)), (d / far) * (small ? 7 : 15), (small ? 9 : 13) + Math.floor(r() * 4)); } };
  me.stay = (yes = true) => { hot = yes; };

  const box = (s, dx, dy, up) => { const f = s.far * (1.05 + up * 0.25) + 6, d = up * 17; return [s.x + dx - f, s.y + dy - f, s.x + dx + f + d * 0.5, s.y + dy + f + d]; }, join = (a, c) => (a ? [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])] : c);
  const frame = () => {
    if (!img.isConnected) return stop(true); if (waiting > 0) waiting--; if (built && (life || hot) && --pause < 0) { pause = hot ? 3 : 8 + Math.floor(r() * 5); const s = bits[Math.floor(r() * bits.length)]; if (s) send(s, lift(s), 0, 14 + Math.floor(r() * 5)); }
    if (!fly.length) return; let now = null; const move = [];
    for (const f of fly) { f.k++; if (f.k < 1) continue; if (f.k === 1 && !f.fresh) { hole(f.s); now = join(now, box(f.s, 0, 0, 0)); } const q = Math.min(1, f.k / f.n), p = f.way(q); if (q === 1) { draw(b, f.s, 0, 0, 0, 0); f.s.away = false; f.done = true; now = join(now, box(f.s, 0, 0, 0)); } else { move.push([f.s, p]); now = join(now, box(f.s, p[0], p[1], p[3])); } }
    fly = fly.filter((f) => !f.done); if (!built && !fly.length) { built = performance.now(); } const area_ = join(dirty || (built ? null : [0, 0, W, H]), now || [0, 0, 0, 0]); dirty = now; if (!area_) return;
    // only the part that has changed is drawn again
    const x = Math.max(0, Math.floor(area_[0] * k)), y = Math.max(0, Math.floor(area_[1] * k)), w = Math.min(canvas.width, Math.ceil(area_[2] * k)) - x, hh = Math.min(canvas.height, Math.ceil(area_[3] * k)) - y; if (w <= 0 || hh <= 0) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.drawImage(base, x, y, w, hh, x, y, w, hh); move.sort((a, c) => a[1][3] - c[1][3]); for (const [s, [dx, dy, t, up]] of move) draw(g, s, dx, dy, t, up); g.restore();
  };
  const go = async () => { if (on || !seen) return; on = true; if (!(await lay()) || !seen) { on = false; return; } const again = !build || (built && performance.now() - left < 12000); if (again) { built ||= 1; fly = []; full(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); } else all_(); canvas.hidden = false; run(frame); };
  // out of sight: it stops, and gives its memory back
  const stop = (gone) => { rest(frame); if (!on && !gone) return; on = false; left = performance.now(); if (!built) left = 0; for (const c of [canvas, base]) c.width = c.height = 1; bits = []; W = 0; if (gone) { eye.disconnect(); size.disconnect(); canvas.remove(); } };
  const eye = new IntersectionObserver((l) => { const e = l.at(-1); if (!img.isConnected) return stop(true); if (e.isIntersecting && e.intersectionRatio > 0.18) { seen = true; go(); } else if (!e.isIntersecting && seen) { seen = false; stop(); } }, { threshold: [0, 0.2] }); eye.observe(img);
  const size = new ResizeObserver(() => { if (!on || !W || (img.offsetWidth === W && img.offsetHeight === H)) return; const was = built; stop(); built = was; if (was) left = performance.now(); go(); }); size.observe(img);
  hover.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; hot = true; const a = canvas.getBoundingClientRect(); me.wave(e.clientX - a.left, e.clientY - a.top); }); hover.addEventListener('pointerleave', () => { hot = false; }); hover.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { hot = true; me.wave(W / 2, H / 2); } }); hover.addEventListener('focusout', () => { hot = false; });
  return me;
}
export const wave = (img, x, y) => all.get(img)?.wave(x, y);
