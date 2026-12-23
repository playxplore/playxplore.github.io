// One monstera leaf, 480 long and 472 wide, drawn after the real plant: a heart, the same on both sides, with curved splits between its veins.
// It starts at 0,0 (its stalk) and grows to the right. It is drawn once and used by every level. Any size is fine, but always with one single scale(k),
// so it keeps its shape. Its colours are variables in css/learn.css.
const L = 480, W = 236, n1 = (v) => v.toFixed(1), P = ([x, y]) => `${n1(x)} ${n1(y)}`, line = (l) => l.map((p, i) => `${i ? 'L' : 'M'}${P(p)}`).join(''), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// one half of the edge, from the stalk around to the tip: how far along the leaf, and how far out
const HEART = [[0, 0], [-0.035, 0.06], [-0.095, 0.2], [-0.12, 0.42], [-0.075, 0.68], [0.045, 0.89], [0.2, 0.99], [0.36, 0.985], [0.52, 0.885], [0.67, 0.71], [0.8, 0.49], [0.9, 0.28], [0.965, 0.11], [1.03, 0]];
const SPLITS = [[-0.025, 0.42], [0.165, 0.47], [0.335, 0.49], [0.495, 0.48], [0.64, 0.49], [0.775, 0.48]], VEINS = [0.07, 0.25, 0.415, 0.568, 0.708, 0.85];      // where they meet the edge along the leaf, and how deep a split is
const EDGE = HEART.slice(1).flatMap((c, i) => { const b = HEART[i], a = HEART[i - 1] || b, d = HEART[i + 2] || c; return Array.from({ length: 24 }, (_, j) => { const t = j / 24; return [L, W].map((size, n) => size * 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)); }); }).concat([[L * 1.03, 0]]);
const back = EDGE.reduce((m, p, i) => (p[0] < EDGE[m][0] ? i : m), 0), edge = (t) => EDGE.find((p, i) => i >= back && p[0] >= t * L);

// A vein leaves the midrib and bends towards the tip. Splits and holes lie on the same kind of line, between two veins.
const vein = (end) => { const x = Math.max(4, end[0] - 0.13 * L); return [[x, 0], [x + (end[0] - x) * 0.3, end[1] * 0.62], end]; }, up = ([x, y]) => [x, -y];
const on = ([a, b, c], u, v = u) => [0, 1].map((n) => (1 - u) * (1 - v) * a[n] + ((1 - u) * v + u * (1 - v)) * b[n] + u * v * c[n]);      // a point on such a line. With two numbers: the handle of the curve between those points
const arc = (l, u, v) => `M${P(on(l, u))}Q${P(on(l, u, v))} ${P(on(l, v))}`, arcs = (ends, u, v, turn) => ends.map((e) => arc(turn ? vein(e).map(up) : vein(e), u, v)).join('');
// both sides of a split: from outside the edge to its round end, and out again
function split([t, deep], k) {
  const l = vein(edge(t)), side = (s) => Array.from({ length: 40 }, (_, j) => { const v = 1.15 * (j / 39) ** 1.5, u = 1 - deep + deep * v, p = on(l, u), q = on(l, u + 0.01), h = s * (8.6 - k * 0.55) * Math.sqrt(1 - Math.max(0, 1 - v / 0.14) ** 2) * (0.8 + 0.5 * v) / far(p, q); return [p[0] + h * (q[1] - p[1]), p[1] - h * (q[0] - p[0])]; });
  return [side(-1).reverse(), side(1)];
}
// where two lines cross, close to a point
const meet = (a, b, close) => { for (let i = 1; i < a.length; i++) if (far(a[i], close) < 40) for (let j = 1; j < b.length; j++) { const [p, q, r, s] = [a[i - 1], a[i], b[j - 1], b[j]], x = [q[0] - p[0], q[1] - p[1]], y = [s[0] - r[0], s[1] - r[1]], z = [r[0] - p[0], r[1] - p[1]], d = x[0] * y[1] - x[1] * y[0], m = (z[0] * y[1] - z[1] * y[0]) / d, n = (z[0] * x[1] - z[1] * x[0]) / d; if (m >= 0 && m <= 1 && n >= 0 && n <= 1) return [i, j, on([p, on([p, p, q], 0.5, 1), q], 0).map((v, w) => v + x[w] * m)]; } };
// a corner becomes round: it starts to turn r before the corner and ends r after it
const round = (l, c, r) => { const i = l.indexOf(c), walk = (s) => { let j = i, d = 0; while (d < r) { d += far(l[j], l[j + s]); j += s; } return j; }, a = walk(-1), b = walk(1); return [...l.slice(0, a), ...Array.from({ length: 11 }, (_, k) => on([l[a], c, l[b]], k / 10)), ...l.slice(b + 1)]; };
const HALF = (() => {
  const corners = [], cut = SPLITS.reduce((l, s, k) => { const [into, out] = split(s, k), [i, j, a] = meet(l, into, edge(s[0])), [i2, j2, b] = meet(l, out, edge(s[0])); corners.push([a, 21 - k * 1.6], [b, 21 - k * 1.6]); return [...l.slice(0, i), a, ...into.slice(j), ...out.slice(0, j2), b, ...l.slice(i2)]; }, EDGE);
  return corners.reduce((l, [c, r]) => round(l, c, r), cut);
})();
const ALL = `${line([...HALF.map(up), ...[...HALF].reverse()])}Z`, HOLES = SPLITS.slice(1, 5).map(([t], i) => { const l = vein(edge(t)), [x, y] = on(l, 0.225), q = on(l, 0.3), r = Math.atan2(q[1] - y, q[0] - x), a = 17 - i * 1.8, b = 7.6 - i * 0.7, c = [Math.cos(r) * a, Math.sin(r) * a], ring = `A${n1(a)} ${n1(b)} ${n1(r * 57.3)} 1 0 `; return `M${P([x - c[0], y - c[1]])}${ring}${P([x + c[0], y + c[1]])}${ring}${P([x - c[0], y - c[1]])}Z`; }).join('');
const lobe = EDGE[Math.round(back * 1.12)], veins = VEINS.map(edge), fine = VEINS.flatMap((t) => [edge(t - 0.045), edge(t + 0.04)]), lit = VEINS.slice(0, 5).map((t) => edge(t + 0.028));
export const monstera = () => `<svg width="0" height="0"><defs><g id="mo-leaf"><path class="mo-foot" d="${ALL}${HOLES}"/><path class="mo-ring" d="${ALL}"/><path class="mo-up" d="${line(HALF.map(up))}Z"/><path class="mo-down" d="${line(HALF)}Z${HOLES}"/>
  <path class="mo-lit" d="${arcs(lit, 0.68, 0.9, true)}"/><path class="mo-fine" d="${arcs(fine, 0, 0.94, true)}${arcs(fine, 0, 0.94)}"/><path class="mo-vein quiet" d="${arcs([lobe, ...veins], 0, 0.93, true)}"/><path class="mo-vein" d="${arcs([lobe, ...veins], 0, 0.93)}"/><path class="mo-shade" d="M0 2Q${L / 2} 15 ${n1(L * 0.98)} 0Z"/><path class="mo-rib" d="M-4 -5L${n1(L * 1.02)} -0.4V0.4L-4 5Z"/></g></defs></svg>`;
