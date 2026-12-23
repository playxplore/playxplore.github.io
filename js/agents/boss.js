// How AI agents work, stop 14: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { h } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet } from './kit.js';
import { scene } from './scene.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
export function build(root) {
  const place = h('div', { hidden: true }), rooms = () => import('../agents/boss/rooms.js'), land = scene('night', [['outpost', 0.7, 0.3, 1.25], ['mast', 0.5, 0.2, 1], ['signpost', 0.34, 0.6, 1.2], ['drums', 0.88, 0.75, 1.1], ['rover', 0.14, 0.45, 1]]);      // written this way so that tools/loads.py doesn't load the game early
  const boss = async () => { const { fight } = await rooms(); return { fight: async () => { fight(place); place.hidden = false; door.hidden = true; place.scrollIntoView({ block: 'start' }); } }; };
  const door = gate({ course: 'agents', interview: 'hired', id: 'station-boss', key: 'ice-boss', img: 'film/ice-boss.jpg', text: 'Station 4 is silent. Set up the agent that goes there tonight.', boss });
  root.append(opening({ title: 'The final boss', lede: 'Station 4 has been silent since Tuesday, and tonight the weather is good enough to go there. Nobody from the base can come along. You set up the agent, piece by piece. Then it drives off into the night, with exactly what you gave it.', scene: land }), sheet(h('div', { class: 'block' }, door, place)));
}
