// "The big order", the final boss of "Machine learning, part 2": the watches, the two models that score them, and the costs. Everything is calculated here, nothing is staged.
// In round 3, divers join in: they're louder and swing less, and that's normal for them. The first model has never seen one. That's data drift.
import { checks as readings, dice } from '../watches.js';
import { logistic, mean } from '../ml.js';
export const COST = { missed: 80, gear: 100, stop: 30, train: 40 }, QUEUE = 3, WORK = 5.6, TRAVEL = 6.4, TRAIN = 5;
// a faulty watch in this game shows it a little more clearly than in level 5
const checks = (...a) => readings(...a).map((w) => (w.back ? { ...w, noise: +(w.noise + 1.4).toFixed(1), swing: w.swing - 9 } : w));
const diver = (w) => ({ ...w, noise: +(w.noise + 3.6).toFixed(1), swing: Math.round(w.swing - 20), line: 1 }), plain = (w) => ({ ...w, line: 0 }), row = (w) => [w.rate, w.swing, w.noise, w.line];
const fit = (l) => { const m = logistic(l.map(row), l.map((w) => w.back), { weight: 6 }); return (w) => m.prob(row(w)); };
// the first model knows only the plain watches. The second one was trained again, with divers
export const old = fit(checks(1500, 81, 0.1).map(plain)), fresh = fit([...checks(900, 82, 0.1).map(plain), ...checks(900, 83, 0.1).map(diver)]);
export const usual = mean(checks(1500, 81, 0.1).map((w) => w.noise));
// one round: the watches with the second at which each one comes onto the belt. Phases with much and with little work take turns
const PLAN = [{ n: 16, bad: 5, from: 99 }, { n: 17, bad: 5, from: 99 }, { n: 27, bad: 8, from: 5 }];
export function deck(round, seed = Math.floor(Math.random() * 1e6)) {
  const u = dice(seed), { n, bad, from } = PLAN[round], pool = checks(700, seed + 1, 0.3), good = pool.filter((w) => !w.back), ill = pool.filter((w) => w.back), marks = u.mix(Array.from({ length: n - 1 }, (_, i) => +(i < bad))); let t = 0.3;
  return [0, ...marks].map((b, i) => { const w = b ? ill.pop() : good.pop(), out = (i >= from && u() < 0.65 ? diver : plain)({ ...w, id: i }); out.at = t; t += Math.floor(i / 4) % 2 ? 1.15 : 2.35; return out; });
}
// the same day without a model: the mechanic just takes the next watch whenever the bench has room
export function without(list) { let cost = 0; const busy = []; for (const w of list) { const t = w.at + TRAVEL; while (busy.length && busy[0] <= t) busy.shift(); if (busy.length < QUEUE) busy.push((busy.at(-1) || t) + WORK); else if (w.back) cost += COST.missed; } return cost; }
