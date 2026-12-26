// Bikes whose kilometres are missing for one of three reasons. No picture in here, so it can be tested without a browser. js/rain/missing/game.js puts it on the page
// make(why, seed) → { why, key, group, list, says }. why: 'chance' (nothing to do with the bike), 'column' (it depends on another column), 'itself' (it depends on the missing number)
export const KEYS = { type: ['city', 'touring', 'race', 'e-bike'], town: ['Porto', 'Ghent', 'Turin', 'Delft'], age: ['1–2 years', '3–4 years', '5–7 years', '8+ years'] };
export const NAMES = { type: 'type', town: 'city', age: 'age' };
const PUSH = { type: [0.4, 0.95, 1.15, 1.65], town: [0.5, 0.95, 1.1, 1.6], age: [0.4, 0.85, 1.2, 1.7] };
const SAYS = { type: { city: 'City bikes mostly have no counter.', 'e-bike': 'The new form had no field for the kilometres of e-bikes.' }, town: { Porto: 'The computer in Porto lost this column when it sent the data.', Delft: 'The computer in Delft lost this column when it sent the data.' }, age: { '1–2 years': 'For nearly new bikes, the form didn’t ask for the kilometres.', '8+ years': 'Old bikes mostly have no counter.' } };
export const dice = (seed) => { let s = (seed * 48271 + 12345) % 2147483647 || 7; return (a = 1, b = 0) => { s = (s * 16807) % 2147483647; return b + (s / 2147483647) * (a - b); }; };
export const mean = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1);
export const median = (l) => { const s = [...l].sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
const off = (x, truth) => Math.abs(x - truth) / truth;
export const LIMIT = 0.05;      // a repair is good if the average of the table is at most 5% off

// what a repair makes of the list: the new values, without a word about right or wrong
export function repair(list, how, key) {
  const known = list.filter((b) => !b.gap || b.told), all = median(known.map((b) => b.km));
  if (how === 'drop') return known.map((b) => b.km);
  const by = new Map(); if (how === 'group') for (const v of KEYS[key]) by.set(v, median(known.filter((b) => b[key] === v).map((b) => b.km)));
  return list.map((b) => (!b.gap || b.told ? b.km : how === 'group' ? by.get(b[key]) || all : all));
}
const once = (why, seed, wish) => {
  const r = dice(seed), list = []; let i = 0; for (const type of KEYS.type) for (const a of KEYS.age) for (const town of KEYS.town) for (let n = 0; n < 2; n++) { if (n && (KEYS.type.indexOf(type) + KEYS.age.indexOf(a) + KEYS.town.indexOf(town)) % 2) continue; const luck = Math.exp((r() + r() + r() - 1.5) * (why === 'itself' ? 0.98 : 0.52)); list.push({ id: 1000 + ((i * 37 + seed) % 96), type, town, age: a, luck, usual: 0, km: 0, gap: false }); i++; }
  for (const b of list) { b.usual = Math.round(420 * PUSH.type[KEYS.type.indexOf(b.type)] * PUSH.town[KEYS.town.indexOf(b.town)] * PUSH.age[KEYS.age.indexOf(b.age)] * 10) / 10 * 10; b.km = Math.max(100, Math.round(b.usual * b.luck / 10) * 10); b.usual = Math.round(b.usual / 100) * 100; }
  list.sort((a, b) => a.id - b.id); let key = null, group = null;
  if (why === 'chance') { const l = [...list].sort(() => r() - 0.5).slice(0, 24); l.forEach((b) => { b.gap = true; }); }
  else if (why === 'column') { key = wish; group = KEYS[key][r() < 0.5 ? 0 : 3]; const inside = list.filter((b) => b[key] === group).sort(() => r() - 0.5).slice(0, 20), outside = list.filter((b) => b[key] !== group).sort(() => r() - 0.5).slice(0, 6); [...inside, ...outside].forEach((b) => { b.gap = true; }); }
  else [...list].sort((a, b) => b.luck - a.luck).slice(0, 24).forEach((b) => { b.gap = true; });
  return { why, key, group, list, says: why === 'column' ? SAYS[key][group] : why === 'chance' ? 'The website lost some numbers by pure chance, like letters that never arrive.' : 'People who had ridden a lot left the field empty. They were afraid of a lower price.' };
};
// The visitor may call four sellers, and every call puts a true number into the table. So a set of bikes is only good if the right repair stays right, and the wrong ones stay wrong, whoever gets called
export const CALLS = 4;
function sure(s, test, r) {
  const gaps = s.list.filter((b) => b.gap); let ok = test(); const sets = [...(s.key ? [gaps.filter((b) => b[s.key] === s.group), gaps.filter((b) => b[s.key] !== s.group)] : []), ...Array.from({ length: 14 }, () => [...gaps].sort(() => r() - 0.5))];
  for (const [i, l] of sets.entries()) { if (!ok) break; for (const n of i < 2 && s.key ? [CALLS] : [1, 3, CALLS]) { l.slice(0, n).forEach((b) => { b.told = true; }); ok &&= test(); gaps.forEach((b) => { delete b.told; }); } }
  return ok;
}
// only data sets that really show their reason: the gaps lie evenly, or clearly in one group, and the wrong repairs really go wrong
export function make(why, seed = 1 + Math.floor(Math.random() * 1e6)) {
  const keys = Object.keys(KEYS), wish = keys[seed % 3], r = dice(seed + 5); let spare = null;
  for (let n = 0; n < 4000; n++) {
    const s = once(why, seed + n * 101, wish), truth = mean(s.list.map((b) => b.km)), score = (how, k) => off(mean(repair(s.list, how, k)), truth), even = Object.entries(KEYS).every(([k, vs]) => k === s.key || vs.every((v) => { const m = s.list.filter((b) => b[k] === v && b.gap).length; return m >= 3 && m <= 10; }));
    if (!even || s.list.length !== 96) continue; s.truth = truth; spare ||= s; const wrong = LIMIT + 0.004;
    if (why === 'chance' ? score('drop') < 0.02 && sure(s, () => score('drop') < LIMIT - 0.005, r)
      : why === 'column' ? score('group', s.key) < 0.03 && score('drop') > 0.075 && sure(s, () => score('group', s.key) < LIMIT - 0.003 && score('drop') > wrong && score('all') > wrong && keys.every((k) => k === s.key || score('group', k) > wrong), r)
        : score('drop') > 0.12 && sure(s, () => score('drop') > wrong && score('all') > wrong && keys.every((k) => score('group', k) > wrong), r)) return s;
  }
  return spare;
}
