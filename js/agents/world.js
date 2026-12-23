// The ice between the base and Station 4, as a small world that a program can really act in. Nothing on the pages about a trip is written by hand: it's played here.
// A map is a few lines of text: B base, 4 Station 4, d a depot with fuel, . snow, r rough ice (costs double), c a crack
export const DIRS = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };
export const place = (x, y) => `${'ABCDEFGHIJ'[x]}${y + 1}`;
export const WHAT = { '.': 'snow', B: 'the base', 4: 'Station 4', d: 'the depot', r: 'rough ice', c: 'a crack', '#': 'the end of the map' };
export const MAPS = {
  first: ['..r...4', '.c.c.r.', 'B..c...', '.r.c.c.', '......r'],
  wide: ['...c...4', '.r.c.cc.', 'B..c....', '..rccc.d', '......r.'],
  pocket: ['........', '.cccc.r.', 'B...c..4', '.cccc...', '...r..d.'],
};
export function world(rows) {
  const w = rows[0].length, high = rows.length, at = (x, y) => (x < 0 || y < 0 || x >= w || y >= high ? '#' : rows[y][x]), find = (k) => { for (let y = 0; y < high; y++) { const x = rows[y].indexOf(k); if (x >= 0) return [x, y]; } return null; };
  return { rows, w, h: high, at, base: find('B'), station: find('4'), depot: find('d') };
}
export const FULL = 20;
// one trip. seen: what the rover has found out about each place. over: how it ended, if it did
export function trip(map, { battery = FULL } = {}) {
  const [x, y] = map.base, t = { map, x, y, battery, moves: 0, path: [[x, y]], seen: {}, over: null };
  look(t); return t;
}
export function look(t) { const out = {}; t.seen[`${t.x},${t.y}`] = t.map.at(t.x, t.y); for (const [d, [dx, dy]] of Object.entries(DIRS)) { const k = t.map.at(t.x + dx, t.y + dy); out[d] = k; if (k !== '#') t.seen[`${t.x + dx},${t.y + dy}`] = k; } return out; }
export const around = (t) => Object.fromEntries(Object.entries(DIRS).map(([d, [dx, dy]]) => [d, t.map.at(t.x + dx, t.y + dy)]));
// one move. Returns what the rover sees afterwards
export function go(t, dir) {
  const [dx, dy] = DIRS[dir], k = t.map.at(t.x + dx, t.y + dy); if (t.over) return ''; t.moves++;
  if (k === '#') return 'That’s the end of the map. I haven’t moved.';
  t.x += dx; t.y += dy; t.path.push([t.x, t.y]); t.battery -= k === 'r' ? 2 : 1;
  if (k === 'c') { t.over = 'crack'; return 'The snow gives way. The rover is stuck in a crack.'; }
  look(t); if (k === 'd') t.battery = FULL; if (k === '4') t.over = 'there'; else if (t.battery <= 0) { t.battery = 0; if (k !== 'B') t.over = 'empty'; }
  return t.over === 'empty' ? 'The battery is empty.' : `${place(t.x, t.y)}: ${WHAT[k]}. Battery ${t.battery}${k === 'd' ? ', full again' : ''}.`;
}
// the shortest way that looks possible. know(x, y): what somebody believes is there, or null. Rough ice costs 2. Two ways that cost the same: the straighter one wins
export const straight = ([x, y], [a, b]) => (Math.abs(a - x) >= Math.abs(b - y) && a !== x ? (a > x ? 'east' : 'west') : b > y ? 'south' : 'north');
export function route(map, from, to, know) {
  const key = (x, y) => y * map.w + x, cost = new Map([[key(...to), 0]]), open = [[0, ...to]], enter = (x, y) => (know(x, y) === 'r' ? 2 : 1);
  while (open.length) { open.sort((a, b) => a[0] - b[0]); const [c, x, y] = open.shift(); if (c > cost.get(key(x, y))) continue; const q = c + enter(x, y); for (const [dx, dy] of Object.values(DIRS)) { const X = x - dx, Y = y - dy; if (map.at(X, Y) === '#' || know(X, Y) === 'c' || q >= (cost.get(key(X, Y)) ?? 1e9)) continue; cost.set(key(X, Y), q); open.push([q, X, Y]); } }
  if (!cost.has(key(...from))) return null; const way = []; let [x, y] = from;
  while (x !== to[0] || y !== to[1]) { const want = straight([x, y], to), next = Object.keys(DIRS).map((d) => { const X = x + DIRS[d][0], Y = y + DIRS[d][1], c = map.at(X, Y) === '#' ? undefined : cost.get(key(X, Y)); return [c === undefined ? 1e9 : c + enter(X, Y) - (d === want ? 0.1 : 0), d, X, Y]; }).sort((a, b) => a[0] - b[0])[0]; way.push(next[1]); [, , x, y] = next; }
  return { way, cost: cost.get(key(...from)) };
}
