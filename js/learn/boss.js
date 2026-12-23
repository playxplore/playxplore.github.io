// How supervised and unsupervised learning work, stop 13: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { h, P } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { canopy } from './trail.js';
export const ready = true;
export const opening = true;      // this page has its own title
export function build(root) {
  const place = h('div', { class: 'gh-sheet', hidden: true }), rooms = () => import('../learn/boss/rooms.js');      // written this way so that tools/loads.py doesn't load the game early
  const boss = async () => { const { fight } = await rooms(); return { fight: async () => { await fight(place); place.hidden = false; door.hidden = true; place.scrollIntoView({ block: 'start' }); } }; };
  const door = gate({ course: 'learning', interview: 'viva', id: 'viva-boss', key: 'learn-boss', img: 'film/learn-boss.svg', text: 'Six rooms, six problems, and only you know which machine fits.', boss });
  root.append(h('div', { class: 'gh-intro' }, canopy(), h('h1', { text: 'The final boss' }), P('It’s Monday morning, and everything in the treetop lab has gone wrong at once. Go from room to room, choose the right machine, and train it.', 'lede')), door, place);
}
