// Data collection and preparation, the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the flood/ folder.
import './words.js';
import { h } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet, real } from './kit.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
export function build(root) {
  const boss = () => import('../rain/flood/game.js');      // written this way so that tools/loads.py doesn't load the game early
  const door = gate({ course: 'data', interview: 'datatalk', id: 'datatalk-boss', key: 'data-boss', img: 'art/rain/flood.webp', text: 'The bike is ready, and the first rows are already falling. Bring a clean table to the end of the street.', boss });
  root.append(opening({ title: 'The final boss', lede: 'Raw data floods the city. Ride through the rows that are right, repair what can be repaired, and get out of the way of the rest. At the end, a price model learns from your table.', photo: 'level' }), sheet(h('div', { class: 'block' }, door), real('The bikes and their prices are made up. The mistakes in them are the ones from this course, and they are in real data every day.')));
}
