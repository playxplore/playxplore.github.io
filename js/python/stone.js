// Flat sandstones: the levels on the course page, and signs in the levels. Drawn once for the size they have on the page.
import { rng, n2, fbm, mix, hex, css } from './noise.js';
const EDGE = 30;      // room around the stone for its shadow
export function stone(c, w, h, seed = 1, { dpr = Math.min(2, Math.max(1.5, devicePixelRatio || 1)), deep = 15, light = '#ffe3b3', dark = '#f3b97f' } = {}) {
  c.width = Math.round((w + 2 * EDGE) * dpr); c.height = Math.round((h + deep + 2 * EDGE) * dpr); c.style.cssText = `left:${-EDGE}px;top:${-EDGE}px;width:${w + 2 * EDGE}px;height:${h + deep + 2 * EDGE}px`;
  const g = c.getContext('2d'), r = rng(40 + seed), q = Math.min(1, 150 / h), p = []; g.scale(dpr, dpr); g.translate(EDGE, EDGE);
  for (let k = 0; k < 96; k++) { const a = k / 96 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), f = 0.978 + 0.05 * q * (fbm(n2, 3 + seed * 9 + x * 1.7, 5 + y * 1.7, 3) - 0.5) * 2; p.push([w / 2 + Math.sign(x) * Math.abs(x) ** (0.34 + 0.1 * q) * w / 2 * f, h / 2 + Math.sign(y) * Math.abs(y) ** 0.42 * h / 2 * f]); }
  const path = (dx = 0, dy = 0) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.closePath(); };
  g.save(); g.shadowColor = 'rgba(70,12,42,.62)'; g.shadowBlur = 16 * dpr; g.shadowOffsetX = 12 * dpr; g.shadowOffsetY = 9 * dpr; g.fillStyle = '#7c2f41'; path(0, deep); g.fill(); g.restore();
  for (let k = deep; k > 0; k--) { g.fillStyle = css(mix(hex('#cd7651'), hex('#7c2f41'), k / deep)); path(k * 0.16, k); g.fill(); }
  const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, light); f.addColorStop(1, dark); g.fillStyle = f; path(); g.fill(); g.save(); path(); g.clip();
  for (let k = 0; k < w * h / 80; k++) { const z = 0.5 + 1.4 * r() ** 3; g.fillStyle = r() < 0.55 ? 'rgba(168,84,58,.2)' : 'rgba(255,246,220,.45)'; g.beginPath(); g.ellipse(r() * w, r() * h, z * 1.5, z, r() * 3, 0, 7); g.fill(); }
  // soft layers in the stone, and a chip or two at the edge
  for (let k = 0; k < 4; k++) { const y = h * (0.1 + 0.85 * r()), b = (r() - 0.5) * 18; g.strokeStyle = 'rgba(190,104,66,.13)'; g.lineWidth = 3 + 9 * r(); g.beginPath(); g.moveTo(-9, y); g.bezierCurveTo(w * 0.3, y + b, w * 0.7, y - b, w + 9, y + b * 0.6); g.stroke(); }
  g.lineWidth = 5; g.strokeStyle = 'rgba(255,248,226,.9)'; path(1.5, 2); g.stroke(); g.strokeStyle = 'rgba(190,100,66,.34)'; path(-1.5, -2.5); g.globalCompositeOperation = 'source-atop'; g.stroke(); g.restore(); return c;
}
