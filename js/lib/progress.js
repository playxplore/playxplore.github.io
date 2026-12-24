// What the visitor has finished. Lives only in their own browser.
const KEY = 'edulater-transformer-v1';      // the first name of this site. If this changes, everybody loses their progress
const BOSSES_OPEN = true;      // for now every final boss is open, so that Raunak can try them. false: a perfect interview opens it
const EMPTY = () => ({ seen: {}, beads: {}, qa: {}, open: {} });
let mem = EMPTY();
try { mem = { ...mem, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* private mode: keep it in memory */ }
const subs = [];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* ignore */ } subs.forEach((f) => f(mem)); };
export const progress = {
  get: () => mem,
  see(id) { mem.seen[id] = 1; save(); },
  bead(id, n) { mem.beads[id] = Math.max(mem.beads[id] || 0, n); save(); },
  bossOpen: (key) => BOSSES_OPEN || !!mem.open?.[key],
  unlock(id) { mem.open[id] = 1; save(); },      // something that opens later, such as the final boss
  answer(key, right) { if (!(key in mem.qa)) { mem.qa[key] = right ? 1 : 0; save(); } },
  reset() { mem = EMPTY(); save(); },
  onChange: (f) => subs.push(f),
};
