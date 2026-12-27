// Who may pay in instalments? 900 made-up customers of two shops. Both groups pay back equally well, but the clerk used to refuse new customers, and in the new shop, nearly everybody is new.
import { buyers } from './watches.js';
import { split, take, logistic, mean } from './ml.js';
const all = buyers(900, 12), [a, b] = split(900, 0.45, 2), test = take(all, b), made = {};
export const FIELDS = [['income', 'Income'], ['debts', 'Debts'], ['years', 'Years as a customer'], ['region', 'Shop']], SHOPS = ['Old shop', 'New shop'];
const model = (keys, label) => made[`${keys}/${label}`] ||= logistic(take(all, a).map((r) => keys.map((k) => r[k])), take(all, a).map((r) => r[label]));
// the numbers for each shop: how many get a yes, and how many of those who would pay back get one
export const groups = (keys, label, cuts = [0.5, 0.5]) => { const m = model(keys, label); return [0, 1].map((g) => { const r = test.filter((v) => v.region === g), yes = (v) => m.prob(keys.map((k) => v[k])) >= cuts[g], good = r.filter((v) => v.paid), late = r.filter((v) => !v.paid); return { n: r.length, paid: mean(r.map((v) => v.paid)), yes: r.filter(yes).length / r.length, good: good.filter(yes).length / good.length, late: late.filter(yes).length / late.length }; }); };
export const overall = (keys, label) => { const m = model(keys, label); return mean(test.map((v) => +((m.prob(keys.map((k) => v[k])) >= 0.5) === !!v[label]))); };
