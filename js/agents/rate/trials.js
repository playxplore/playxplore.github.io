// Testing two agents, really: every trip is driven by js/agents/brain.js on a new map of the ice. All maps have a way through that a full battery is enough for.
import { random } from '../ice.js';
import { world, route } from '../world.js';
import { drive } from '../brain.js';

export const AGENTS = { A: { memory: 4 }, B: { memory: 2 } };      // how many of its last looks each one can still use
const make = (R) => Array.from({ length: 5 }, (_, y) => Array.from({ length: 8 }, (_, x) => (x === 0 && y === 2 ? 'B' : x === 7 && y === 0 ? '4' : x < 2 && y === 2 ? '.' : R() < 0.24 ? 'c' : R() < 0.18 ? 'r' : '.')).join(''));
export function nights(n, seed) { const R = random(seed), out = []; while (out.length < n) { const w = world(make(R)), way = route(w, w.base, w.station, (x, y) => w.at(x, y)); if (way && way.cost <= 16) out.push(w); } return out; }
const count = (agent, maps) => maps.filter((m) => drive(m, AGENTS[agent]).end === 'done').length;
// how many of n trips arrive. same: both agents get the very same nights, otherwise each one has its own
export const test = (n, seed, same = false) => ({ A: count('A', nights(n, seed)), B: count('B', nights(n, same ? seed : seed + 5000)) });
