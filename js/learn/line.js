// A machine that learns a straight line between two kinds (logistic regression), small enough to learn while you watch.
// Every example pushes the line a little: hard when the line is wrong about it, softly when it's right.
const M = [4.9, 1.68], S = [0.82, 0.42];      // the middle and the spread of the two petal measurements, so that both count the same

export const START = [0.2, -0.9, 0.1];      // the line of a machine that knows nothing yet
// pts: [x, y, 0 or 1]. from: the weights to go on from. Returns the weights after every step, so the page can show the way
export function learn(pts, from = START, steps = 240, rate = 0.9) {
  let w = [...from]; const way = [w];
  for (let i = 0; i < steps; i++) {
    const g = [w[0] * 0.004, w[1] * 0.004, 0];
    for (const [x, y, k] of pts) { const a = (x - M[0]) / S[0], b = (y - M[1]) / S[1], miss = 1 / (1 + Math.exp(-(w[0] * a + w[1] * b + w[2]))) - k; g[0] += miss * a / pts.length; g[1] += miss * b / pts.length; g[2] += miss / pts.length; }
    w = w.map((v, j) => v - rate * g[j]); way.push(w);
  }
  return way;
}
// the same line in centimetres: a*x + b*y + c > 0 means the second kind
export const inCm = ([a, b, c]) => [a / S[0], b / S[1], c - a * M[0] / S[0] - b * M[1] / S[1]];
export const through = ([x1, y1], [x2, y2]) => [y1 - y2, x2 - x1, x1 * y2 - x2 * y1];
export const says = ([a, b, c], [x, y]) => (a * x + b * y + c > 0 ? 1 : 0);
export const score = (l, pts) => pts.filter((p) => says(l, p) === p[2]).length;

// the best rule with one measurement: try every cut between two neighbouring values. vals: [value, 0 or 1]
export function cuts(vals) {
  const v = [...new Set(vals.map((p) => p[0]))].sort((a, b) => a - b);
  return v.slice(1).map((x, i) => { const at = (x + v[i]) / 2; return { at, right: vals.filter((p) => (p[0] > at ? 1 : 0) === p[1]).length }; });
}
