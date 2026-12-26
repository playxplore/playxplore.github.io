// A valley: across is one number of the machine, up is its error. A ball stands where the machine is now, and rolls down in steps. Gradient descent, drawn.
// f: the error at x. The slope is measured, so any curve works
import { drawn } from './kit.js';

export const slope = (f, x, d = 1e-4) => (f(x + d) - f(x - d)) / (2 * d);
export const step = (f, x, rate) => x - rate * slope(f, x);
export function valley({ f, x0, x1, top, label, names, fog = false, wide = false }) {
  const slim = innerWidth < 640, W = slim ? 350 : wide ? 800 : 620, H = slim ? 300 : wide ? 380 : 400, m = { l: 26, r: 14, t: 18, b: 40 }, X = (x) => m.l + (x - x0) / (x1 - x0) * (W - m.l - m.r), Y = (y) => H - m.b - Math.min(1.08, Math.max(0, y / top)) * (H - m.t - m.b);
  const pts = Array.from({ length: 161 }, (_, i) => x0 + (x1 - x0) * i / 160), d = pts.map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`).join(''), id = `v${Math.random().toString(36).slice(2, 8)}`;
  const box = drawn('gh-plot', `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><clipPath id="${id}"><rect x="${m.l}" y="0" width="${W - m.l - m.r}" height="${H - m.b}"/></clipPath>
    <g clip-path="url(#${id})"><path class="gh-hill" d="${d}V${H - m.b}H${m.l}Z"/><path class="gh-ridge" d="${d}"/></g><path class="gh-axis-line" d="M${m.l} ${m.t}V${H - m.b}H${W - m.r}"/><g class="gone" clip-path="url(#${id})"></g><path class="lean gh-cut"/><circle class="ball gh-now" r="11"/>
    <text class="gh-name" x="${W - m.r}" y="${H - 12}" text-anchor="end">${names[0]}</text><text class="gh-name" x="${m.l + 8}" y="${m.t + 10}">${names[1]}</text></svg>`);
  const svg = box.firstChild, ball = svg.querySelector('.ball'), lean = svg.querySelector('.lean'), gone = svg.querySelector('.gone'); let way = []; box.classList.toggle('gh-fog', fog);
  const draw = () => { const x = way.at(-1), px = X(x), py = Y(f(x)), s = -slope(f, x) * (H - m.t - m.b) / top / ((W - m.l - m.r) / (x1 - x0)), l = 46 / Math.hypot(1, s); ball.setAttribute('cx', px.toFixed(1)); ball.setAttribute('cy', (py - 9).toFixed(1)); lean.setAttribute('d', `M${(px - l).toFixed(1)} ${(py - s * l).toFixed(1)}L${(px + l).toFixed(1)} ${(py + s * l).toFixed(1)}`); gone.innerHTML = way.slice(0, -1).map((v, i) => `<path class="gh-old" d="M${X(v).toFixed(1)} ${Y(f(v)).toFixed(1)}L${X(way[i + 1]).toFixed(1)} ${Y(f(way[i + 1])).toFixed(1)}"/><circle class="gh-stopper" cx="${X(v).toFixed(1)}" cy="${Y(f(v)).toFixed(1)}" r="5"/>`).join(''); };
  return { box, svg, get x() { return way.at(-1); }, get steps() { return way.length - 1; }, start(x) { way = [x]; draw(); }, go(x) { way.push(Math.max(x0 - 0.5 * (x1 - x0), Math.min(x1 + 0.5 * (x1 - x0), x))); draw(); return way.at(-1); }, clear: (v) => box.classList.toggle('gh-fog', !v), inside: () => way.at(-1) >= x0 && way.at(-1) <= x1, X, Y };
}
