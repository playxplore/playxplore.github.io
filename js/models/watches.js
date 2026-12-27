// The made-up watch company: every number of the course "Machine learning, part 2" comes from here. The rules are written down in this file, so everybody can check them.
// The same seed always gives the same table. Nothing in here is a real measurement, and the pages say so.
export function dice(seed = 1) { let a = seed >>> 0 || 1; const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; u.normal = (m = 0, s = 1) => m + s * Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); u.pick = (l) => l[Math.floor(u() * l.length)]; u.mix = (l) => { const b = [...l]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }; return u; }
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), round = (x, n = 1) => +x.toFixed(n);

export const LINES = ['Classic', 'Diver', 'Slim'];      // the three kinds of watches
// One watch from the workshop: how it was built, and how many hours it ran after it was fully wound (the power reserve).
// A longer spring helps. For the oil and for the play of the gears, there's a best value in the middle. The strap and the weekday have nothing to do with it
export function built(n = 240, seed = 3, { supplier = 0, noise = 1.5 } = {}) {
  const u = dice(seed);
  return Array.from({ length: n }, () => {
    const line = u.pick([0, 0, 0, 1, 1, 2]), spring = Math.round(clamp(u.normal([400, 440, 330][line], 22), 280, 500)), oil = round(clamp(u.normal(2 + supplier * 0.45, 0.28), 1, 3.6), 2), play = Math.round(clamp(u.normal(30, 7), 8, 55)), friction = round(clamp(u.normal(5, 0.9), 2.5, 8)), strap = Math.round(u.normal(195, 12)), day = Math.floor(u() * 7);
    const truth = 44 + (spring - 400) * 0.075 - 13 * (oil - 2) ** 2 - 0.028 * (play - 30) ** 2 - 1.5 * (friction - 5) + [0, -1.5, 1.5][line];
    return { line, spring, oil, play, friction, strap, day, hours: round(clamp(truth + u.normal(0, noise), 8, 70)) };
  });
}
// One watch at the final check. About 1 of 25 comes back from the customer with a fault. Such watches are often a little faster, louder and weaker, but not always
export function checks(n = 1000, seed = 8, rate = 0.04) { const u = dice(seed); return Array.from({ length: n }, () => { const back = u() < rate ? 1 : 0; return { rate: round(clamp(u.normal(back ? 7.8 : 3, back ? 4 : 3.2), -12, 30)), swing: Math.round(clamp(u.normal(back ? 272 : 290, 12), 220, 330)), noise: round(clamp(u.normal(back ? 5.0 : 3.2, back ? 1.8 : 1.2), 0, 16)), back }; }); }
// Orders on each day: a slow trend, a strong week, and few on Sundays. day 0 is a Monday
export const WEEK = [0.92, 0.94, 0.98, 1.02, 1.22, 1.38, 0.62], DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export function orders(days = 140, seed = 4) { const u = dice(seed); return Array.from({ length: days }, (_, d) => Math.round((210 + 0.55 * d) * WEEK[d % 7] + u.normal(0, 9))); }
// Points from 1 to 5 that customers gave six watches. Everybody has a hidden taste, sporty or classic. null: never tried
export const WATCHES = ['Reef 200', 'Rally', 'Pilot', 'Railway', 'Moonphase', 'Dress 36'], SPORTY = [1, 0.95, 0.65, 0.35, 0.05, 0];
export function tastes(n = 40, seed = 6, known = 0.6) { const u = dice(seed); return Array.from({ length: n }, () => { const t = u() < 0.5 ? u() * 0.35 : 0.65 + u() * 0.35, mild = u.normal(0, 0.35), all = SPORTY.map((f) => clamp(Math.round(4.9 - 4 * Math.abs(f - t) + mild + u.normal(0, 0.35)), 1, 5)); return { all, seen: all.map((v) => (u() < known ? v : null)) }; }); }
// The lathe that cuts the gears, one reading a minute: power and temperature. odd: at which minutes something is wrong
export function readings(n = 120, seed = 9, odd = {}) { const u = dice(seed); return Array.from({ length: n }, (_, i) => { const o = odd[i] || [0, 0], power = round(clamp(60 + 14 * Math.sin(i / 9) + u.normal(0, 2), 20, 100) + o[1]); return { power, temp: round(20 + (power - o[1]) * 0.6 + u.normal(0, 1.3) + o[0]), odd: !!odd[i] }; }); }
// Customers who want to pay in instalments. region 0 and 1 pay back equally well, but people in region 1 have been customers for a shorter time, because the shop there is new.
// said: what the clerk decided in the past. The clerk was careful with new customers, and so refused many in region 1 who would have paid
export function buyers(n = 600, seed = 12) { const u = dice(seed), v = dice(seed + 1); return Array.from({ length: n }, () => { const region = u() < 0.3 ? 1 : 0, income = round(clamp(u.normal(3.1, 0.8), 1, 6.5)), debts = round(clamp(u.normal(1.2, 0.7), 0, 4)), years = round(clamp(region ? u.normal(1, 0.6) : u.normal(6, 2.4), 0, 15)); return { region, income, debts, years, paid: u() < 1 / (1 + Math.exp(-(1.5 + 1.5 * (income - 3.1) - 1.7 * (debts - 1.2)))) ? 1 : 0, said: v() < 1 / (1 + Math.exp(-(0.9 + 1.5 * (income - 3.1) - 1.7 * (debts - 1.2) + 0.75 * (years - 4)))) ? 1 : 0 }; }); }
