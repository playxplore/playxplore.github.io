// Twelve apps want something from one supplier, who is away for a while, and then serves four per half second. When does each of them try again? For level 12.
export const APPS = 12, SLOT = 0.5, SERVES = 4, TRIES = 6;
export const PLANS = {
  rush: { name: 'At once', pause: () => 0.1 },
  same: { name: 'Always 1 second', pause: () => 1 },
  double: { name: 'Doubling', pause: (n) => 0.5 * 2 ** (n - 1) },
  chance: { name: 'Doubling, with chance', pause: (n, luck) => 0.5 * 2 ** (n - 1) * (0.5 + luck) },
};
const dice = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
// all visits in order of time: { t, app, ok, n }. gaveUp: how many never got anything
export function crowd(plan, opens = 2, seed = 7) {
  const luck = dice(seed * 7919 + 13), next = Array.from({ length: APPS }, (_, app) => ({ app, t: 0, n: 1 })), visits = [], taken = {}; let gaveUp = 0;
  while (next.length) {
    next.sort((a, b) => a.t - b.t || a.app - b.app); const v = next.shift(), slot = Math.floor(v.t / SLOT + 1e-6), ok = v.t >= opens - 1e-6 && (taken[slot] || 0) < SERVES; if (ok) taken[slot] = (taken[slot] || 0) + 1;
    visits.push({ ...v, ok }); if (ok) continue; if (v.n >= TRIES) { gaveUp++; continue; } next.push({ app: v.app, n: v.n + 1, t: v.t + PLANS[plan].pause(v.n, luck()) });
  }
  return { visits, gaveUp, refused: visits.filter((v) => !v.ok).length, end: visits.filter((v) => v.ok).at(-1)?.t ?? null, last: visits.at(-1).t };
}
