// A short straight with one lane for every car. How far a car gets is what the page has counted, so nothing here is made up by the drawing.
import { h, calm } from '../lib/ui.js';
import { car, cars } from './ring.js';
// list: [colour, name]. go(i, 0 to 1): send a car to this place. text(i, what stands behind it)
export function heat(list, { high = 66, ease = 3.4, finish = true, night = 0 } = {}) {
  const view = h('canvas', { class: 'ev-heat', 'aria-hidden': 'true', style: `height:${list.length * high + 28}px` }), names = h('ul', { class: 'ev-lanes no-voice', style: `--high:${high}px` }, list.map(([c, name]) => h('li', {}, h('b', { text: name }), h('span', { text: '' })))), root = h('div', { class: 'ev-race' }, view, names), S = list.map(() => ({ p: 0, to: 0, v: 0, gone: false })); let raf = 0, last = 0;
  const draw = () => {
    const W = view.clientWidth, H = view.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!W) return; if (view.width !== Math.round(W * k)) { view.width = Math.round(W * k); view.height = Math.round(H * k); } const g = view.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    g.fillStyle = '#26262e'; g.beginPath(); g.roundRect(0, 6, W, H - 12, 10); g.fill(); for (const y of [0, H - 12]) for (let x = 0; x < W; x += 34) { g.fillStyle = (x / 34) % 2 ? '#fbf4e4' : '#d3281f'; g.fillRect(x, y, Math.min(34, W - x), 12); }
    const x0 = high * 0.62, x1 = W - high * (finish ? 1.55 : 0.7); if (finish) for (let i = 0; i < 2; i++) for (let y = 12, j = 0; y < H - 12; y += 9, j++) { g.fillStyle = (i + j) % 2 ? '#f8efd9' : '#141418'; g.fillRect(x1 + high * 0.62 + i * 9, y, 9, Math.min(9, H - 12 - y)); }
    list.forEach(([c], i) => { const y = 14 + (i + 0.5) * high; g.strokeStyle = '#d9a04a88'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y + high * 0.12); g.lineTo(W, y + high * 0.12); g.stroke(); if (i) { g.strokeStyle = '#ffffff1c'; g.setLineDash([14, 14]); g.beginPath(); g.moveTo(0, y - high / 2); g.lineTo(W, y - high / 2); g.stroke(); g.setLineDash([]); } const s = S[i]; if (!s.gone) car(g, c, x0 + (x1 - x0) * s.p, y, 0, high * 0.8, { dark: night, tilt: s.v * 0.02 }); });
  };
  const loop = (now) => { raf = 0; if (!root.isConnected) return; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; let busy = false; for (const s of S) { const d = s.to - s.p; if (calm() || Math.abs(d) < 0.0006) { s.p = s.to; s.v = 0; } else { const n = d * (1 - Math.exp(-dt * (s.ease || ease))); s.p += n; s.v = n / dt; busy = true; } } draw(); if (busy) raf = requestAnimationFrame(loop); }, wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  cars(list.map((x) => x[0]), night > 0.98 ? ['night'] : ['dusk', 'night']).then(wake); new ResizeObserver(wake).observe(view);
  root.go = (i, p, e) => { S[i].to = Math.max(0, Math.min(1, p)); S[i].ease = e; wake(); }; root.set = (i, p) => { S[i].to = S[i].p = p; wake(); }; root.text = (i, t) => { names.children[i].lastChild.textContent = t; }; root.at = (i) => S[i].p; root.reset = () => S.forEach((s) => { s.p = s.to = 0; }) || wake(); return root;
}
