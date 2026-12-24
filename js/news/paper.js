// The paper of the newspaper house: headline strips, stamps, and scraps that fly up.
import { h, calm } from '../lib/ui.js';

// A headline strip. red: white on red, else red on white. Every strip lies a little crooked, but always the same way
export const strip = (text, red = false, tag = 'span') => { let n = 7; for (const c of text) n = (n * 31 + c.charCodeAt(0)) % 997; return h(tag, { class: `nw-strip ${red ? 'red' : ''}`, style: `--tilt:${((n % 37) / 10 - 1.8).toFixed(1)}deg;--n:${text.length}`, text }); };

// Scraps fly up from a place in the window, twelve pictures a second, like stop motion
let canvas = null, loose = [], raf = 0, last = 0, sheet = null;
const frame = (t) => {
  raf = requestAnimationFrame(frame); if (t - last < 80) return; const dt = Math.min(0.12, (t - last) / 1000 || 0.08); last = t; const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  loose = loose.filter((p) => { p.age += dt; p.vy += 560 * dt; p.vx *= 0.94; p.vy = Math.min(p.vy, 150 + 60 * Math.sin(p.age * 5 + p.k)); p.x += (p.vx + Math.sin(p.age * 4 + p.k) * 60) * dt; p.y += p.vy * dt; p.a += p.va * dt; if (p.y > H + 80 || p.age > 5) return false; const z = p.s * (0.35 + 0.65 * Math.abs(Math.cos(p.age * p.flip + p.k))); g.save(); g.globalAlpha = Math.min(1, (5 - p.age) * 1.5); g.translate(p.x, p.y); g.rotate(p.a); g.shadowColor = '#0008'; g.shadowBlur = 6 * dpr; g.shadowOffsetY = 4 * dpr; g.drawImage(sheet, (p.n % 8) * 128, (p.n >> 3) * 128, 128, 128, -p.s / 2, -z / 2, p.s, z); g.restore(); return true; });
  if (!loose.length) { cancelAnimationFrame(raf); raf = 0; canvas.remove(); }
};
export function flutter(x, y, n = 12, power = 1) {
  if (calm()) return; if (!sheet) { sheet = new Image(); sheet.src = 'art/news/scraps.webp'; } canvas ||= h('canvas', { class: 'nw-wind', 'aria-hidden': 'true' });
  const go = () => { if (!sheet.naturalWidth) return; for (let i = 0; i < n && loose.length < 90; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = (190 + Math.random() * 330) * power; loose.push({ x: x + (Math.random() - 0.5) * 40, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6.3, va: (Math.random() - 0.5) * 7, s: 30 + Math.random() * 38, n: Math.floor(Math.random() * 32), k: Math.random() * 6.3, flip: 2 + Math.random() * 4, age: 0 }); } if (!canvas.isConnected) document.body.append(canvas); if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  if (sheet.complete) go(); else sheet.addEventListener('load', go, { once: true });
}
export const flutterAt = (el, n, power) => { const r = el.getBoundingClientRect(); flutter(r.left + r.width / 2, r.top + r.height / 2, n, power); };
