// A small prediction service, like one behind an API: it checks each request, prepares it, and answers with the number of hours. The model inside is real.
import { all, MAIN, X, y } from './hours.js';
import { forest, ridge } from './ml.js';
import { LINES } from './watches.js';
const line = ridge(X(), y), wood = forest(X(), y, { trees: 40 });
export const LIMITS = { spring: [280, 500, 'number'], oil: [1, 3.6, 'number'], play: [8, 55, 'number'], friction: [2.5, 8, 'number'] };
export function ask(body, { check = true, version = 'v1' } = {}) {
  let q; try { q = typeof body === 'string' ? JSON.parse(body) : body; } catch { return { status: 400, answer: { error: 'This isn’t valid JSON.' } }; }
  if (check) for (const [k, [a, b]] of Object.entries(LIMITS)) { if (!(k in q)) return { status: 422, answer: { error: `“${k}” is missing.` } }; if (typeof q[k] !== 'number') return { status: 422, answer: { error: `“${k}” must be a number.` } }; if (q[k] < a || q[k] > b) return { status: 422, answer: { error: `“${k}” must be between ${a} and ${b}.` } }; }
  const row = MAIN.map((k) => (q[k] === undefined ? NaN : +q[k])), v = (version === 'v1' ? line : wood).predict(row); return { status: 200, answer: { hours: Number.isFinite(v) ? +v.toFixed(1) : null, model: version } };
}
