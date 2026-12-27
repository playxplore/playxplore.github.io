// A machine that looks for one kind of flower (virginica), and the four things that can happen: found, false alarm, missed, rightly left out. For the level Precision and recall.
import { h } from '../lib/ui.js';
import { train, prob } from './scurve.js';
import { dice, mixed } from './chance.js';

// it only sees the sepal length, so it makes real mistakes. It learns from one half and is tested on the other
export function trial(flowers, seed = 7) { const all = mixed(flowers.filter((f) => f[4]), dice(seed)), of = (f) => [f[0], f[4] - 1], model = train(all.slice(0, 50).map(of)).at(-1); return all.slice(50).map((f) => ({ f, p: prob(model, f[0]), yes: f[4] === 2 })); }
export const MACHINES = [['Careful', 0.72], ['Balanced', 0.5], ['Generous', 0.28]];      // from which probability on it says “virginica”
export const BOXES = [['tp', 'True positives', 'It said virginica, and that’s right'], ['fp', 'False positives', 'It said virginica, but that’s wrong'], ['fn', 'False negatives', 'It missed a virginica'], ['tn', 'True negatives', 'Rightly left out']];
export const boxOf = (said, yes) => (said ? (yes ? 'tp' : 'fp') : yes ? 'fn' : 'tn');
export function count(test, cut) { const c = { tp: 0, fp: 0, fn: 0, tn: 0 }; for (const t of test) c[boxOf(t.p >= cut, t.yes)]++; return c; }
export const precision = (c) => c.tp / (c.tp + c.fp), recall = (c) => c.tp / (c.tp + c.fn), f1 = (c) => 2 * c.tp / (2 * c.tp + c.fp + c.fn), right = (c) => (c.tp + c.tn) / (c.tp + c.fp + c.fn + c.tn);
export const pc = (v) => `${Math.round(v * 100)}%`;
// the confusion matrix. pick: a function makes every box a button
export function confusion(c, pick) { const cells = Object.fromEntries(BOXES.map(([k, name, text]) => [k, h(pick ? 'button' : 'div', { class: `gh-box ${k}`, ...(pick ? { type: 'button', 'aria-pressed': 'false', onclick: () => pick(k) } : {}) }, h('b', { text: String(c[k]) }), h('span', { text: name }), h('small', { text }))])); return Object.assign(h('div', { class: 'gh-confusion', role: 'group', 'aria-label': 'Confusion matrix' }, Object.values(cells)), { cells }); }
