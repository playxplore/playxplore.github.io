// The background of the course selection page: sheets of paper with a jagged opening, one behind the other, light in front and deep behind, and a few small
// shapes that fly between them. The posters float in front of the opening. This file says where everything is, and paints it once without 3D graphics,
// so that it's there at once. js/home/stage.js draws the same shapes in depth: they move with the visitor's hand, and on the way in you fly through them.
const INK = '#14121c', TONES = ['#f1fbf3', '#c4f0df', '#86dccb', '#43bdb8', '#1f949d'], DEEP = '#136f80', EDGE = ['#8fd3c0', '#55b9a8', '#23938f', '#0f6e79', '#0b5566'];
const BRIGHT = ['#ffc83a', '#ff7dbd', '#ffffff', '#6a72ff', '#ff7434'], seed = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// the paper, from the back to the front: { hole: [[x, y] …], tone, edge, deep: how far behind the posters }
export function sheets(W, H) {
  const slim = W < H; const top = slim ? 84 : 26, cy = (H + top) / 2, ry = (H - top) / 2; return TONES.map((tone, k) => { const f = 1.1 - k * (slim ? 0.075 : 0.095), n = 15 + (k % 3) * 2, hole = Array.from({ length: n }, (_, i) => { const a = (i + (seed(k * 53 + i * 7) - 0.5) * 0.62) / n * Math.PI * 2 + k * 0.37, c = Math.cos(a), s = Math.sin(a), r = (Math.abs(c) ** 3 + Math.abs(s) ** 3) ** (-1 / 3) * f * (1 + (i % 2 ? 0.055 : -0.045) + (seed(k * 31 + i * 11) - 0.5) * 0.07); return [W / 2 + c * r * W / 2, cy + s * r * ry]; }); return { hole, tone, edge: EDGE[k], next: TONES[k + 1] || DEEP, f, deep: 1.6 + k * 1.5 }; }).reverse();
}
// small shapes round the posters: { x, y, r, deep, parts: [{ line, hole, color }] }, each part a polygon round 0
// long: how wide everything is, if the posters stand in a line that is wider than the window
export function bits(W, H, posters, long = W) {
  const u = Math.max(0.62, Math.min(1, W / 1300)), out = [], ring = (r, n = 22) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r]), free = (x, y, s) => x > s * 0.4 && x < long - s * 0.4 && y > s * 0.4 && y < H - s * 0.4 && !(y < 160 && x < 560) && !(y > H - 90 && x > long - 420) && posters.every((p) => Math.abs(x - p.x) > p.w / 2 + 26 * u + s || Math.abs(y - p.y) > p.h / 2 + 26 * u + s) && out.every((b) => Math.hypot(b.x - x, b.y - y) > (b.s + s) * 1.5);
  const make = [(s) => [[-s, s * 0.8], [s, s * 0.7], [0, -s]], (s) => [[-s * 0.8, -s * 0.8], [s * 0.8, -s * 0.8], [s * 0.8, s * 0.8], [-s * 0.8, s * 0.8]], (s) => { const a = s, b = s * 0.34; return [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]]; }, (s) => { const w = s * 0.3, p = [[-1.3, 0.5], [-0.65, -0.5], [0, 0.5], [0.65, -0.5], [1.3, 0.5]].map(([x, y]) => [x * s, y * s]); return [...p.map(([x, y]) => [x, y - w]), ...p.reverse().map(([x, y]) => [x, y + w])]; }, (s) => ring(s), (s) => [...ring(s, 28).slice(0, 15), [-s, -s * 0.16], [s, -s * 0.16]], (s) => Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? s * 0.42 : s * 1.1; return [Math.sin(i * 0.7854) * r, Math.cos(i * 0.7854) * r]; })];
  for (let i = 0; i < 260 * long / W && out.length < (W < 700 ? 9 : Math.round(20 * long / W)); i++) { const s = (13 + seed(i * 3) * 17) * u, x = seed(i * 7 + 1) * long, y = seed(i * 11 + 2) * H; if (!free(x, y, s)) continue; const n = out.length, line = make[n % 7](s), grown = 1 + 3.6 * u / s * 1.25, open = n % 7 === 4 ? ring(s * 0.45) : null; out.push({ x, y, s, r: seed(i * 5) * 6.28, deep: [-1.2, 0.6, 2.4][n % 3], v: (seed(i * 13) - 0.5) * 0.5, parts: [{ line: line.map(([a, b]) => [a * grown, b * grown]), hole: open && ring(s * 0.45 - 3.6 * u), color: INK }, { line, hole: open, color: BRIGHT[(n * 2 + (n >> 2)) % 5] }] }); }
  return out;
}

export function paint(canvas, W, H, posters, k = 1, long = W) {
  canvas.width = Math.round(W * k); canvas.height = Math.round(H * k); const g = canvas.getContext('2d'), way = (l) => { l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }; g.scale(k, k); g.fillStyle = DEEP; g.fillRect(0, 0, W, H); g.lineJoin = 'round';
  for (const { hole, tone, edge } of sheets(W, H)) { const all = (dx, dy) => { g.beginPath(); g.rect(-60, -60, W + 120, H + 120); way(hole.map(([x, y]) => [x + dx, y + dy])); }; g.fillStyle = edge; all(7, 10); g.fill('evenodd'); g.fillStyle = tone; all(0, 0); g.fill('evenodd'); }
  for (const b of bits(W, H, posters, long)) { g.save(); g.translate(b.x, b.y); g.rotate(b.r); for (const p of b.parts) { g.fillStyle = p.color; g.beginPath(); way(p.line); if (p.hole) way(p.hole); g.fill('evenodd'); } g.restore(); }
}

// keeps the background behind the page: root is the course selection
export function wall(root) {
  const canvas = document.createElement('canvas'); canvas.className = 'hm-wall'; canvas.setAttribute('aria-hidden', 'true'); root.prepend(canvas); let was = ''; const list = root.querySelector('.hm-list');
  const lay = () => { if (!root.isConnected || !root.getBoundingClientRect().width || document.querySelector('.hm-over')) return; const page = document.documentElement, r = root.getBoundingClientRect(), W = page.clientWidth, H = Math.max(innerHeight, Math.ceil(r.bottom + scrollY + 40)), posters = [...root.querySelectorAll('.hm-screen')].map((e) => { const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2 + list.scrollLeft, y: q.top + scrollY + q.height / 2, w: e.offsetWidth, h: e.offsetHeight }; }), key = [W, H, r.left, r.top + scrollY, ...posters.map((p) => [p.x, p.y, p.w])].join(); if (key === was) return; was = key; Object.assign(canvas.style, { left: `${-r.left}px`, top: `${-r.top - scrollY}px`, width: `${W}px`, height: `${H}px` }); paint(canvas, W, H, posters, Math.min(1.5, devicePixelRatio || 1), Math.max(W, list.scrollWidth)); };
  lay(); const see = new ResizeObserver(lay); see.observe(root); const off = () => { lay(); if (!root.isConnected) { see.disconnect(); removeEventListener('resize', off); } }; addEventListener('resize', off); return { lay };
}
