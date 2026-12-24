// Ten nights, ten different ways over the ice. On some of them Station 4 can't be reached at all. The rovers forget what they saw more than four steps ago, so some of them go in circles.
import { random } from '../ice.js';
import { world } from '../world.js';
import { drive } from '../brain.js';

const make = (seed) => { const R = random(seed); return Array.from({ length: 5 }, (_, y) => Array.from({ length: 8 }, (_, x) => (x === 0 && y === 2 ? 'B' : x === 7 && y === 0 ? '4' : x < 2 && y === 2 ? '.' : R() < 0.3 ? 'c' : R() < 0.18 ? 'r' : '.')).join('')); };
export const NIGHTS = [4, 9, 15, 5, 24, 3, 18, 1, 233, 8].map((s) => world(make(s)));
export const send = ({ limit, same, reserve }) => NIGHTS.map((map) => { const r = drive(map, { memory: 4, limit, same, reserve }); return { map, ...r, kind: r.end === 'done' ? 'done' : r.end === 'empty' || r.end === 'crack' ? 'lost' : 'told' }; });
export const SAYS = { done: 'Got there', limit: 'Out of steps', stuck: 'Going in circles', home: 'Back home', nowhere: 'No way through', empty: 'Battery empty' };
