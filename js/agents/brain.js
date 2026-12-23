// The agent of this course. A real one has a language model that writes the thoughts and picks the next step. This one follows a few simple rules instead,
// so that it runs in your browser and does the same thing every time. The circle around it is the real one: think, act, look at what came back.
import { DIRS, WHAT, place, trip, go, around, route, straight as toward } from './world.js';

const OPPOSITE = { north: 'south', south: 'north', east: 'west', west: 'east' };
/* one trip to `to` (Station 4, unless you say something else). settings:
   notes: what it already knows about the ice, {"x,y": kind} · memory: how many of its last looks it can still use (Infinity: all of them)
   limit: the most steps · same: give up after coming to the same place so many times · reserve: turn round when the battery only just reaches back home */
export function drive(map, { to = map.station, notes = {}, memory = Infinity, limit = 60, same = Infinity, reserve = false, battery } = {}) {
  const t = trip(map, battery ? { battery } : {}), steps = [], looks = [snap(t)], visits = {}; let goal = to, home = false, end = null;
  while (!end) {
    const here = `${t.x},${t.y}`; visits[here] = (visits[here] || 0) + 1;
    if (t.x === goal[0] && t.y === goal[1]) { end = home ? 'home' : 'done'; break; }
    if (steps.length >= limit) { end = 'limit'; break; } if (visits[here] > same) { end = 'stuck'; break; }
    const kept = Object.assign({}, notes, ...(memory === Infinity ? looks : looks.slice(-Math.max(1, memory)))), know = (x, y) => kept[`${x},${y}`] ?? null, sure = (x, y) => kept[`${x},${y}`] ?? 'c';      // the way home only leads over ice that it knows
    if (reserve && !home) { const back = route(map, [t.x, t.y], map.base, sure); if (back && t.battery - 2 < back.cost + (map.at(t.x, t.y) === 'r' ? 2 : 1)) { goal = map.base; home = true; } }
    const plan = route(map, [t.x, t.y], goal, home ? sure : know); if (!plan || !plan.way.length) { if (!plan) end = 'nowhere'; break; }
    const dir = plan.way[0], think = thought(t, dir, goal, map, home), see = go(t, dir); looks.push(snap(t));
    steps.push({ think, act: `go("${dir}")`, dir, see, x: t.x, y: t.y, battery: t.battery, good: t.over === 'there', bad: t.over === 'crack' || t.over === 'empty', seen: { ...t.seen } });
    if (t.over === 'crack' || t.over === 'empty') end = t.over;
  }
  return { steps, end, trip: t, used: steps.length, battery: t.battery };
}
const snap = (t) => { const a = around(t), o = { [`${t.x},${t.y}`]: t.map.at(t.x, t.y) }; for (const [d, [dx, dy]] of Object.entries(DIRS)) if (a[d] !== '#') o[`${t.x + dx},${t.y + dy}`] = a[d]; return o; };
function thought(t, dir, goal, map, home) {
  const a = around(t), want = toward([t.x, t.y], goal), name = home ? 'home' : goal === map.station ? 'Station 4' : WHAT[map.at(...goal)];
  if (home) return `The battery just about reaches home. I’m turning round and going ${dir}.`;
  if (a[want] === 'c' && dir !== want) return `${cap(name)} is to the ${want}, but there’s a crack. So I’m going ${dir}.`;
  if (a[want] === 'r' && dir !== want) return `There’s rough ice to the ${want}. Going ${dir} costs less.`;
  if (dir === want) return `${cap(name)} is to the ${want}, and the way is free. I’m going ${dir}.`;
  if (dir === OPPOSITE[want]) return `This way is blocked further on. I have to go back ${dir}.`;
  return `The way on looks better to the ${dir}.`;
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
// a list of steps that somebody wrote down beforehand. Nobody looks at what comes back
export function script(map, dirs) {
  const t = trip(map), steps = []; for (const dir of dirs) { const see = go(t, dir); steps.push({ think: null, act: `go("${dir}")`, dir, see, x: t.x, y: t.y, battery: t.battery, bad: t.over === 'crack' || t.over === 'empty', good: t.over === 'there', seen: { ...t.seen } }); if (t.over) break; }
  return { steps, end: t.over === 'there' ? 'done' : t.over || 'over', trip: t, battery: t.battery };
}
export const ENDS = { done: 'It got there.', crack: 'It’s stuck in a crack.', empty: 'The battery is empty, far from home.', limit: 'It used up all its steps.', stuck: 'It noticed that it was going in circles, and stopped.', home: 'It came back home in time.', nowhere: 'It found no way, and said so.' };
export { place };
