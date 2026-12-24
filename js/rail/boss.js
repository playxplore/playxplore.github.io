// How APIs and MCP work, stop 14: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { h } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet } from './kit.js';
import { valley } from './scene.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
export function build(root) {
  const place = h('div', { hidden: true }), rooms = () => import('../rail/boss/rooms.js'), land = valley(['Your app', 'Norrholm'], { sky: 'night' });      // written this way so that tools/loads.py doesn't load the game early
  const boss = async () => { const { fight } = await rooms(); return { fight: async () => { fight(place); place.hidden = false; door.hidden = true; place.scrollIntoView({ block: 'start' }); } }; };
  const door = gate({ course: 'apis', interview: 'talk', id: 'talk-boss', key: 'rail-boss', img: 'film/rail-boss.jpg', text: 'Six signals are red, and only you can turn them green.', boss });
  root.append(opening({ title: 'The final boss', lede: 'It’s 21:28. You ask your new AI app: “Is my train late? If so, tell Mira.” But nothing is connected yet. Six signals are red. Turn them green, one after the other, before the 21:40 comes in.', scene: land }), sheet(h('div', { class: 'block' }, door, place)));
}
