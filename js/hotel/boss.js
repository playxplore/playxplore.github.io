// SQL basics: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { gate } from '../boss/gate.js';
import { room, sheet, movie, source } from './parts.js';
export const ready = true;
export const opening = true;      // this page has its own title
// the pinball table needs 3D graphics. Without them, or for somebody who wants less motion, there's the same case step by step
const flat = () => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return true; try { return !document.createElement('canvas').getContext('webgl2'); } catch { return true; } };
const boss = () => (flat() ? import('../hotel/boss/night.js') : import('../hotel/pinball/game.js'));      // written this way so that tools/loads.py doesn't load the game early
export const build = (root) => root.append(room({ place: 'hall', name: 'The case of suite 312', who: 'heron-key', lede: '“Tonight you’re alone at the desk. A key is missing, and the manager wakes up at half past midnight. The books know everything. Ask them.”', inside: gate({ course: 'sql', interview: 'frontdesk', id: 'frontdesk-boss', key: 'hotel-boss', img: 'art/hotel/suite.webp', text: 'Three rounds at the pinball table. You shoot the missing pieces into real queries. Who has the key to 312, and why?', boss }) }),
  sheet(source('The rooms and the animals were painted with an AI, Nano Banana.')));
