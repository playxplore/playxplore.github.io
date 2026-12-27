// The lathe that cuts the gears. Power and temperature rise together. What's normal is learned from 200 readings without any fault.
import { readings } from './watches.js';
import { mean, spread } from './ml.js';
export const calmDay = readings(200, 21), M = { px: mean(calmDay.map((r) => r.power)), tx: mean(calmDay.map((r) => r.temp)), ps: spread(calmDay.map((r) => r.power)), ts: spread(calmDay.map((r) => r.temp)) };
export const zp = (r) => (r.power - M.px) / M.ps, zt = (r) => (r.temp - M.tx) / M.ts, rel = mean(calmDay.map((r) => zp(r) * zt(r)));
// each value alone, or both together (the Mahalanobis distance: how unusual is the pair?)
export const alone = (r) => Math.max(Math.abs(zp(r)), Math.abs(zt(r))), both = (r) => Math.sqrt((zp(r) ** 2 - 2 * rel * zp(r) * zt(r) + zt(r) ** 2) / (1 - rel * rel));
export const ODD = { 30: [9, 0], 62: [0, -28], 85: [11, 0], 104: [0, 20] };
