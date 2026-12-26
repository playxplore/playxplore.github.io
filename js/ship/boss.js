// How to build and ship an AI app, the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the launch/ folder.
import './words.js';
import { h } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet, real } from './kit.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
export function build(root) {
  const boss = () => import('../ship/launch/game.js');      // written this way so that tools/loads.py doesn't load the game early
  const door = gate({ course: 'ship', interview: 'shiptalk', id: 'shiptalk-boss', key: 'ship-boss', img: 'art/ship/launch.webp', text: 'The doors of the hangar are open. Take the app into the air, and keep it there.', boss });
  root.append(opening({ title: 'The final boss', lede: 'It’s launch day. Your app goes online, thousands of people come at once, and things go wrong one after the other. You share out the visitors, read the log, and decide what to do.', photo: 'part-5' }), sheet(h('div', { class: 'block' }, door), real('The visitors, the log and the prices are made up. The problems and their solutions are the ones from this course, and they happen to real apps every day.')));
}
