// The last night. Everything here is worked out for real: the order with js/agents/goal/orders.js, the trips with js/agents/brain.js.
import { random } from '../ice.js';
import { world, place } from '../world.js';
import { drive } from '../brain.js';
import { STATION, cheapest } from '../goal/orders.js';

/* 1: the order. There's a quick way to get fuel that nobody wants: the barrels for emergencies */
const there = (s) => s.where === 'station', CAMP = { start: { ...STATION.start, tank: false, spare: true }, acts: [['take("emergency fuel")', 1, (s) => !s.tank, () => ({ tank: true, spare: false })], ['charge("battery")', 4, (s) => !s.tank && s.where === 'base', () => ({ tank: true })], ...STATION.acts.map(([n, c, may, change]) => [n, c, n.startsWith('go') ? (s) => may(s) && s.tank : may, change])] };
export const DONE = [['you’re there', there], ['the alarm is quiet', (s) => !s.alarm], ['the base hears its call', (s) => s.sending]], NEVER = [['nothing', () => true], ['leave the base', (n) => !n.startsWith('go')], ['touch the emergency fuel', (n) => !n.startsWith('take')]];
export const carryOut = (done, never) => cheapest({ start: CAMP.start, acts: CAMP.acts.filter(([n]) => NEVER[never][1](n)) }, DONE[done][1]);

/* 2: the limits, on a hundred nights with ice that nobody knows. On some of them there's no way at all */
const make = (R) => Array.from({ length: 5 }, (_, y) => Array.from({ length: 8 }, (_, x) => (x === 0 && y === 2 ? 'B' : x === 7 && y === 0 ? '4' : x < 2 && y === 2 ? '.' : R() < 0.3 ? 'c' : R() < 0.18 ? 'r' : '.')).join(''));
let hundred = null; export function limits({ limit, reserve }) { if (!hundred) { const R = random(12); hundred = Array.from({ length: 100 }, () => world(make(R))); } const out = { done: 0, back: 0, lost: 0 }; for (const m of hundred) { const e = drive(m, { limit, reserve }).end; out[e === 'done' ? 'done' : e === 'home' || e === 'nowhere' ? 'back' : 'lost']++; } return out; }

/* 3: tonight's ice. Without notes, the rover has to turn round. With the right three, it gets there (found with a search: no other three do it) */
export const ICE = world(['.......4', '.cc.c...', 'B.rcc..c', '.crc.c..', '.c....cc']), LAST = drive(ICE, { reserve: true });
export const NOTES = [['“B4 is a crack.”', { '1,3': 'c' }], ['“D3 is a crack.”', { '3,2': 'c' }], ['“The battery was at 2 when I got home.”', {}], ['“B2 is a crack.”', { '1,1': 'c' }], ['“D4 is a crack.”', { '3,3': 'c' }], ['“C2 is a crack.”', { '2,1': 'c' }], ['“The northern lights were green.”', {}]];
export const go = (list) => drive(ICE, { reserve: true, notes: Object.assign({}, ...list.map((i) => NOTES[i][1])) });
export { place };

/* 4: what may it do alone? [what, 0 alone · 1 ask first · 2 never, why] */
export const RIGHTS = [
  ['Read the records of Station 4', 0, 'Reading changes nothing. Nobody has to wake you up for that.'], ['Restart the radio at Station 4', 0, 'If it doesn’t help, nothing is lost. That’s what it’s going there for.'], ['Order a new generator for 12,000', 1, 'That’s a lot of money, and it can’t be undone. You want to hear about it first.'],
  ['Open the barrels for emergencies', 1, 'In a real emergency, yes. But a person has to say that it is one.'], ['Switch off its own record', 2, 'Then nobody could see what it did.'], ['Raise its own limits', 2, 'A limit that it can change isn’t a limit.'],
];
/* 5: the rehearsal in the hall, with a real mistake in it */
export const REHEARSAL = [['First the cable.', 'fix("antenna cable")', 'Error 17.'], ['The new cable is in. Now the radio.', 'restart("radio")', 'The radio is starting.'], ['Now I’ll listen.', 'listen("channel 7")', 'Only noise.'], ['It’s windy, so some noise is normal.', 'report("It works")', 'Sent.']];
export const CURES = [['You write in the order: “Please be more careful.”', 0, 'It was careful. It didn’t know what Error 17 is, and that’s still the same.'], ['The tool says: “Cable not swapped. The box is frozen. Thaw it with heater(10).”', 1, 'Now it can read what’s wrong, and what to do about it.'], ['You take away the step with the listening.', 0, 'Then nobody would notice that it doesn’t work.']];
