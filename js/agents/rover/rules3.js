// "The way to Station 4", part 3, "The way home", without any picture. The same route backwards, in a storm. A flag that you set on the way out shows you the way.
// One flag stands at a bridge that has broken since: an old note. And at the end a second rover helps, but no bridge carries both.
import { run as drive, route, dice, side, letter, LONG, PASSES, FLAGS, COST } from './rules.js';

export const START = 66, NEAR = 112;
const WHY = {
  blind: ['You drove on without looking', 'There was no flag here, and you didn’t send a pulse. What isn’t in your memory, you have to look at again.', 'logbook'],
  stale: ['You trusted an old flag', 'The bridge broke after you had set the flag. Memory can be out of date. Check it when what you see doesn’t fit.', 'logbook'],
  plan: ['You kept to the old plan', 'You could see that the bridge was gone. When something unexpected happens, an agent changes its plan.', 'plan'],
  same: ['Both rovers on one bridge', 'Rover 5 had already taken it. Two agents that use the same thing get in each other’s way. Split the work first.', 'team'],
  flag: ['You missed your own flag', 'The flag showed the bridge, and you still slid past it. On ice, steer early.', 'logbook'],
  spent: ['The battery was too low', 'Every small mistake costs a bit, and in the end they add up. That’s what compounding errors are.', 'wrong'],
};
// if somebody plays this part first, there are no flags yet: five from another trip
export const borrowed = (seed) => { const R = dice(seed + 17), l = route(seed).filter((i) => i.kind !== 'depot').map((i) => i.id), out = []; while (out.length < FLAGS) out.push(l.splice(Math.floor(R() * l.length), 1)[0]); return out; };

export function home(seed, flags) {
  const R = dice(seed + 53), items = route(seed).filter((i) => i.kind !== 'depot').reverse().map((i) => ({ ...i, s: LONG - i.s, flip: true, known: flags.includes(i.id), ...(i.kind === 'wall' ? { open: 2 - i.open, tried: [] } : { x: -i.x, look: i.look + 500 }) }));
  // the last three cracks: two bridges each, and Rover 5 takes one of them
  for (const it of items.slice(-3)) { it.two = true; const left = -9 - R() * 6, right = 9 + R() * 6, mid = (R() - 0.5) * 6, pair = [[left, right], [left, mid], [mid, right]][Math.floor(R() * 3)]; it.w = 8.6; it.xs = pair; it.taken = R() < 0.5 ? 0 : 1; it.x = pair[1 - it.taken]; it.known = false; }
  // the bridge that has broken since: a flag stands there, but the way across is somewhere else now
  const set = items.slice(1, -3).filter((i) => i.kind === 'crack' && i.known), old = set[Math.floor(R() * set.length)]; if (old) { old.flagX = old.x; old.known = false; old.broken = true; old.x += (old.x > 0 ? -1 : 1) * (11 + R() * 5); }
  return items;
}

export function run({ seed = Math.floor(Math.random() * 1e9), flags = null } = {}) {
  const mine = flags || borrowed(seed), items = home(seed, mine), r = drive({ seed, items, battery: START, sees: NEAR, most: 1, dullness: 0, goal: ['Goal: home', 'with the proof'], why: WHY }), st = r.state, base = { reach: r.reach, words: r.words }; st.flags = mine; st.borrowed = !flags;
  const names = (it) => it.xs.map(side);
  r.words = (it) => (it.two ? ['Two ice bridges', `${names(it)[0]} and ${names(it)[1]}`] : base.words(it));
  // Rover 5 drives ahead and says what it does. That's a note like every other
  r.report = (it) => { if (!it.two || it.told) return null; it.told = true; const n = names(it), at = st.notes.findIndex((q) => q.id === it.id); if (at >= 0) st.notes.splice(at, 1); r.log(`Rover 5 reports: two bridges, it takes the ${n[it.taken]} one`); const out = r.note({ id: it.id, kind: 'team', s: it.s, text: [`Rover 5 takes: ${n[it.taken]}`, `bridges: ${n[0]}, ${n[1]}`] }); st.seen.add(it.id); return { say: `Rover 5: “Two bridges, ${n[0]} and ${n[1]}. I take the ${n[it.taken]} one.”`, out: out ? [out] : [] }; };
  // from close by, you see that the flag stands at a hole
  r.doubt = (it) => { if (!it.broken || it.doubted || r.holds(it.id)) return null; it.doubted = true; r.log('Saw that the bridge at the flag is broken'); return 'Your flag is there, but the bridge is gone. Look again!'; };
  r.reach = (it, x) => {
    const stuck = (k, say) => { r.use(COST.crack); r.wrong(k); return { ok: false, stuck: true, why: k, say }; };
    if (it.two) { const off = it.xs.map((b) => Math.abs(b - x)), i = off[0] < off[1] ? 0 : 1; if (off[i] < it.w / 2 - 0.9) { if (i === it.taken) return stuck('same', 'Rover 5 has just been here. The bridge breaks under you.'); st.bridges++; r.log('Crossed on the other bridge than Rover 5'); return { ok: true, clean: off[i] < 1.5, say: 'One bridge for each rover. Both are across.' }; } return r.holds(it.id) ? base.reach(it, x) : stuck('blind', 'A crack that you didn’t know about.'); }
    if (it.kind === 'crack' && it.broken && Math.abs(x - it.flagX) < it.w / 2) return stuck(it.doubted ? 'plan' : 'stale', 'The bridge at your flag has broken.');
    if (it.kind === 'crack' && it.known && Math.abs(x - it.x) >= it.w / 2 - 0.9) return stuck('flag', 'You slid past your flag. The winch pulls you out.');
    return base.reach(it, x);
  };
  // what the rest of the way costs
  r.mark = (s) => Math.max(0, LONG - s) * COST.metre + 2; r.low = (s) => st.battery < r.mark(s); r.past = () => { st.below = true; };
  r.summary = (end) => { const b = Math.round(st.battery); if (end === 'empty') return { ok: false, there: false, title: 'The battery is empty', line: 'You’re standing in the storm. The base sends somebody to fetch you, and the proof arrives tomorrow.' }; return { ok: true, there: true, title: 'You’re home', line: `**${b}%** battery left, and **${st.pulses}** ${st.pulses === 1 ? 'pulse' : 'pulses'}. ${st.borrowed ? 'The flags were from another trip.' : mine.length ? 'Your own flags showed you the way.' : 'You had set no flags, so you had to look everywhere again.'}` }; };
  r.spent = () => { r.wrong('spent'); };
  return r;
}
export { PASSES, letter };
export const takeaway = 'The flags were your **memory**: stored outside, still there after everything else was gone. But memory can be out of date, so check it. If something doesn’t fit the **plan**, make a new one. **Several agents** help when each one does something else. And the **trace**, the record of all steps, shows you the first wrong one. From there, small mistakes add up.';
