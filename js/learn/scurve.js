// Logistic regression with one measurement: the machine answers with a probability between 0 and 1. It learns with gradient descent, from real flowers.
import { drawn } from './kit.js';
import { mean } from './chance.js';

export const prob = ([w, b], x) => 1 / (1 + Math.exp(-(w * x + b)));
export const logloss = (m, pts) => mean(pts.map(([x, k]) => -Math.log(Math.max(1e-9, k ? prob(m, x) : 1 - prob(m, x)))));
export const border = ([w, b]) => -b / w;      // where the probability is one half
// every example pulls on the curve: hard when the machine was sure and wrong. Returns [w, b] after each step
export function train(pts, steps = 200, rate = 1.6) { const mx = mean(pts.map((p) => p[0])), s = Math.sqrt(mean(pts.map((p) => (p[0] - mx) ** 2))); let w = 0, b = 0; const way = []; for (let i = 0; i <= steps; i++) { way.push([w / s, b - w * mx / s]); let gw = 0, gb = 0; for (const [x, k] of pts) { const u = (x - mx) / s, e = 1 / (1 + Math.exp(-(w * u + b))) - k; gw += e * u; gb += e; } w -= rate * gw / pts.length; b -= rate * gb / pts.length; } return way; }

export function chart({ pts, x0, x1, name, sides, wide = false, label }) {
  const slim = innerWidth < 640, W = slim ? 350 : wide ? 800 : 620, H = slim ? 300 : wide ? 370 : 390, m = { l: slim ? 40 : 52, r: 14, t: 22, b: 48 }, X = (x) => m.l + (x - x0) / (x1 - x0) * (W - m.l - m.r), Y = (p) => H - m.b - 16 - p * (H - m.t - m.b - 32), seen = {}, ticks = []; for (let v = Math.ceil(x0 * 2) / 2; v <= x1; v += 0.5) ticks.push(v);
  const box = drawn('gh-plot', `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><path class="gh-grid" d="${[0, 0.5, 1].map((p) => `M${m.l} ${Y(p)}H${W - m.r}`).join('')}"/>${[0, 0.5, 1].map((p) => `<text class="gh-tick" x="${m.l - 7}" y="${Y(p) + 5}" text-anchor="end">${p * 100}%</text>`).join('')}${ticks.map((v) => `<text class="gh-tick" x="${X(v)}" y="${H - m.b + 18}" text-anchor="middle">${v}</text>`).join('')}
    <text class="gh-name" x="${W - m.r}" y="${H - 7}" text-anchor="end">${name}</text><g class="dots">${pts.map(([x, k]) => { const id = `${x}|${k}`, n = seen[id] = (seen[id] ?? -1) + 1; return `<circle class="gh-dot k${k + 1}" cx="${X(x).toFixed(1)}" cy="${(Y(k) + (k ? 1 : -1) * n * 7).toFixed(1)}" r="4.5"/>`; }).join('')}</g><path class="gh-curve"/><g class="over"></g><text class="gh-name" x="${m.l + 8}" y="${Y(1) - 14}">${sides[1]}</text><text class="gh-name" x="${W - m.r - 4}" y="${Y(0) - 10}" text-anchor="end">${sides[0]}</text></svg>`);
  const svg = box.firstChild, line = svg.querySelector('.gh-curve'), over = svg.querySelector('.over');
  return { box, svg, X, Y, over, dots: [...svg.querySelectorAll('.gh-dot')], draw(model) { line.setAttribute('d', Array.from({ length: 121 }, (_, i) => { const x = x0 + (x1 - x0) * i / 120; return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(prob(model, x)).toFixed(1)}`; }).join('')); }, mark(model, x) { const p = prob(model, x); over.innerHTML = `<path class="gh-old" d="M${X(x)} ${Y(0) + 16}V${Y(p)}H${m.l}"/><circle class="gh-now" cx="${X(x)}" cy="${Y(p)}" r="8"/>`; return p; } };
}
export const pairs = (flowers, c = 3) => flowers.filter((f) => f[4]).map((f) => [f[c], f[4] - 1]);      // versicolor is 0, virginica is 1
