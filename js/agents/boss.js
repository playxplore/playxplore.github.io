// How AI agents work, stop 14: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the rover/ folder.
import './words.js';
import { h } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet } from './kit.js';
import { scene } from './scene.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
export function build(root) {
  const boss = () => import('../agents/rover/game.js'), land = scene('night', [['outpost', 0.7, 0.3, 1.25], ['mast', 0.5, 0.2, 1], ['signpost', 0.34, 0.6, 1.2], ['drums', 0.88, 0.75, 1.1], ['rover', 0.14, 0.45, 1]]);      // written this way so that tools/loads.py doesn't load the game early
  const door = gate({ course: 'agents', interview: 'hired', id: 'station-boss', key: 'ice-boss', img: 'art/agents/station-4.webp', text: 'Drive there tonight. You are the agent.', boss });
  root.append(opening({ title: 'The final boss', lede: 'Station 4 has been silent since Tuesday, and tonight the weather is good enough to go there. Nobody from the base can come along. This time, you are the agent: you look, decide and drive, there and back.', scene: land }), sheet(h('div', { class: 'block' }, door)));
}
