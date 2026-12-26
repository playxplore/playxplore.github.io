// Evals & error analysis: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { gate } from '../boss/gate.js';
import { top, sheet, source } from './parts.js';
export const ready = true;
export const opening = true;      // this page has its own title
// The race needs 3D. With reduced motion, or without 3D, the calm version with the eight stations opens (night.js)
const boss = () => { let ok = false; try { ok = !matchMedia('(prefers-reduced-motion: reduce)').matches && !!document.createElement('canvas').getContext('webgl2'); } catch { /* no 3D */ } return ok ? import('../evals/boss/race.js') : import('../evals/boss/night.js'); };      // written this way so that tools/loads.py doesn't load the game early
export const build = (root) => root.append(top('boss', { name: 'Race night', lede: 'A new helper wants to start tonight. In one hour the club opens, and the stands are already full. Drive from station to station, and decide if it’s good enough.', inside: gate({ course: 'evals', interview: 'paddock', id: 'paddock-boss', key: 'evals-boss', img: 'art/evals/s-boss.webp', text: 'Eight stations, one hour, and 30 messages that nobody has seen.', boss }) }), sheet(source('The race track was built in Blender.')));
