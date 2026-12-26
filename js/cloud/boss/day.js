// The busiest day, for the final boss: 288 steps of 5 minutes. Nothing is played by heart, everything follows from the settings
export const EACH = 20, PRICE = 0.1, DB = 0.5;                       // requests a second for one server, dollars an hour for a server and for a database
const smooth = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export const load = (i) => { const h = i / 12, day = 300 + 900 * smooth(6, 9, h) - 700 * smooth(21, 24, h), sale = 4800 * smooth(12, 12.2, h) * (1 - 0.55 * smooth(14, 16, h)) * (1 - smooth(20, 22, h)); return Math.round((day + sale + 60 * Math.sin(i * 1.7)) / 10); };
export const FAIL = 13 * 12;                                            // at 13:00, zone a is gone, until the evening
// zones 1–3, min and max servers, over: percent of the processor at which more servers come, ready: servers that are started for 11:45, standby: a second database in another zone
export function day({ zones, min, max, over, ready, standby }) {
  let on = Math.max(min, 1), coming = 0, asked = 0, ok = 0, cost = 0; const out = [], most = Math.max(max, 1);
  for (let i = 0; i < 288; i++) {
    on = Math.min(most, on + coming); coming = 0; const need = load(i);
    if (i === FAIL) on = Math.floor(on * (zones - 1) / zones);
    const dead = zones === 1 && i >= FAIL && i < FAIL + 36, db = i < FAIL ? 1 : standby ? (i === FAIL ? 0.7 : 1) : i < FAIL + 24 ? 0 : 1, can = dead ? 0 : on * EACH * db, served = Math.min(need, can), busy = on ? need / (on * EACH) : 1;
    asked += need; ok += served; cost += on * PRICE / 12 + (standby ? 2 : 1) * DB / 12; out.push({ need, can, served, on });
    if (dead) { on = 0; continue; }
    const least = i >= 141 && i < 168 ? Math.max(min, ready) : min, want = Math.min(most, Math.max(least, Math.ceil(need / (EACH * over / 100))));
    if (busy * 100 > over || on < least) coming = Math.min(Math.max(want - on, 0), Math.max(4, Math.ceil(on * 0.5))); else if (want < on) on = Math.max(want, on - 2);
  }
  return { part: ok / asked, lost: Math.round((asked - ok) * 300), cost, out, worst: out.reduce((a, x) => Math.min(a, x.need ? x.served / x.need : 1), 1) };
}
