// 150 flowers floating in space, by three of their measurements. What you see on the flat screen is the shadow: two numbers for each flower.
import { centred, total, along } from '../shadow.js';
import { drawn } from '../kit.js';

const COLS = [0, 2, 3], NAMES = ['sepal length', 'petal length', 'petal width'];
// turned(v): how much of the differences the picture keeps, in percent
export function cloud(flowers, { start = [0.3, 1.2], turned, wide = false }) {
  const pts = centred(flowers.map((f) => COLS.map((c) => f[c]))), all = total(pts), W = innerWidth < 640 ? 350 : wide ? 760 : 620, H = innerWidth < 640 ? 320 : 430, S = H / 7.4; let [yaw, tilt] = start, live = true, kept = 0;
  const box = drawn('gh-plot gh-cloud', `<svg viewBox="${-W / 2} ${-H / 2} ${W} ${H}" tabindex="0" role="application" aria-label="A cloud of 150 flowers. Turn it with the arrow keys."><g class="ax"></g><g class="pts"></g><g class="names"></g></svg>`), svg = box.firstChild, ax = svg.querySelector('.ax'), g = svg.querySelector('.pts'), names = svg.querySelector('.names');
  // the two directions of the screen, in the space of the measurements
  const sides = () => { const [cy, sy, ct, st] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tilt), Math.sin(tilt)]; return [[cy, sy, 0], [-sy * st, cy * st, ct], [sy * ct, -cy * ct, st]]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const draw = () => {
    const [r, u, d] = sides(); kept = (along(pts, r) + along(pts, u)) / all * 100;
    const tips = NAMES.map((n, i) => { const e = [0, 1, 2].map((j) => (i === j ? 1 : 0)), x = dot(e, r) * S * 2.6, y = -dot(e, u) * S * 2.6, l = Math.hypot(x, y); return [n, x, y, l]; }), side = W / 2 - 52;
    ax.innerHTML = tips.map(([, x, y]) => `<path class="gh-axis-line" d="M0 0L${x.toFixed(1)} ${y.toFixed(1)}"/>`).join(''); names.innerHTML = tips.map(([n, x, y, l]) => (l > S * 0.9 ? `<text class="gh-name gh-halo" x="${Math.max(-side, Math.min(side, x * 1.3)).toFixed(1)}" y="${(y * 1.18 + 5).toFixed(1)}" text-anchor="middle">${n}</text>` : '')).join('');
    g.innerHTML = pts.map((p, i) => [dot(p, d), p, flowers[i][4]]).sort((a, b) => a[0] - b[0]).map(([z, p, k]) => `<circle class="gh-ball k${k}" cx="${(dot(p, r) * S).toFixed(1)}" cy="${(-dot(p, u) * S).toFixed(1)}" r="${(6.2 + z * 0.7).toFixed(1)}"/>`).join(''); turned(kept);
  };
  const turn = (a, b) => { if (!live) return; yaw += a; tilt = Math.max(-1.57, Math.min(1.57, tilt + b)); draw(); }; let last = null;
  svg.addEventListener('pointerdown', (e) => { svg.setPointerCapture(e.pointerId); last = [e.clientX, e.clientY]; });
  svg.addEventListener('pointermove', (e) => { if (!last || !svg.hasPointerCapture(e.pointerId)) return; turn(-(e.clientX - last[0]) * 0.009, (e.clientY - last[1]) * 0.009); last = [e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => { last = null; });
  svg.addEventListener('keydown', (e) => { const d = { ArrowLeft: [0.06, 0], ArrowRight: [-0.06, 0], ArrowUp: [0, -0.06], ArrowDown: [0, 0.06] }[e.key]; if (d) { e.preventDefault(); turn(...d); } });
  draw(); return { box, get kept() { return kept; }, get turn() { return [yaw, tilt]; }, set: (t) => { [yaw, tilt] = t; draw(); }, stop: () => { live = false; } };
}
