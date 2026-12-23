// (701: out of 3,000 draws, one that stays close to the calculated numbers.) A hundred rovers, each with the same number of steps. Every step works out with the chance p. Really drawn by lot, always from the same numbers, so a slider only changes what it should.
import { random } from '../ice.js';
export const MOST = 40, CAUGHT = 0.8;      // a check after each step finds and mends four out of five mistakes
const R = random(701), LOTS = Array.from({ length: 100 }, () => Array.from({ length: MOST }, () => [R(), R()]));
export const run = (p, n, check) => LOTS.map((row) => { const i = row.slice(0, n).findIndex(([a, b]) => a >= p && !(check && b < CAUGHT)); return i < 0 ? null : i; });      // the step at which each one went wrong, or null
export const chance = (p, n, check) => (check ? p + (1 - p) * CAUGHT : p) ** n;
