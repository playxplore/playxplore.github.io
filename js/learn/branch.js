// A decision tree: it asks one question after another, and each question splits a group in two.
export const counts = (g) => [0, 1, 2].map((k) => g.filter((f) => f[4] === k).length);
export const most = (g) => { const c = counts(g); return c.indexOf(Math.max(...c)); };
export const mixedUp = (g) => (g.length ? g.length - Math.max(...counts(g)) : 0);                     // flowers that aren't of the group's main kind
const gini = (g) => (g.length ? g.length * (1 - counts(g).reduce((s, n) => s + (n / g.length) ** 2, 0)) : 0);
export const split = (g, c, at) => [g.filter((f) => f[c] <= at), g.filter((f) => f[c] > at)];
// the question that leaves the least mixture: every cut of every measurement is tried
export function best(g) {
  let top = null;
  for (let c = 0; c < 4; c++) { const v = [...new Set(g.map((f) => f[c]))].sort((a, b) => a - b); for (let i = 1; i < v.length; i++) { const at = +((v[i] + v[i - 1]) / 2).toFixed(2), left = split(g, c, at).reduce((s, x) => s + gini(x), 0); if (!top || left < top.left - 1e-9) top = { c, at, left }; } }
  return top;
}
// grow a tree with a number of questions, always at the most mixed group. A leaf is { g }, a question { g, c, at, no, yes }
export function grow(g, questions) {
  const root = { g }, leaves = [root];
  for (let q = 0; q < questions; q++) { leaves.sort((a, b) => gini(b.g) - gini(a.g)); const l = leaves.shift(), b = l && gini(l.g) > 0 && best(l.g); if (!b) { if (l) leaves.push(l); break; } const [no, yes] = split(l.g, b.c, b.at); Object.assign(l, { c: b.c, at: b.at, no: { g: no }, yes: { g: yes } }); leaves.push(l.no, l.yes); }
  return root;
}
export const leavesOf = (t) => (t.no ? [...leavesOf(t.no), ...leavesOf(t.yes)] : [t]);
export const rightIn = (t) => leavesOf(t).reduce((s, l) => s + Math.max(0, ...counts(l.g)), 0);
