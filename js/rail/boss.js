// How APIs and MCP work, stop 14: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { h } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet } from './kit.js';
import { valley } from './scene.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
export function build(root) {
  const game = () => import('../rail/train/game.js'), land = valley(['Your app', 'Norrholm'], { sky: 'night' });      // written this way so that tools/loads.py doesn't load the game early
  const door = gate({ course: 'apis', interview: 'talk', id: 'talk-boss', key: 'rail-boss', img: 'art/rail/night-train.webp', text: 'Three drives through the night. You’re the request, you’re the client, and at the end you’re the guard.', boss: game });
  root.append(opening({ title: 'The night train', lede: 'You ask your AI app: “Is my train late? If so, tell Mira.” Now drive everything that has to happen for it.', scene: land }), sheet(h('div', { class: 'block' }, door)));
}
