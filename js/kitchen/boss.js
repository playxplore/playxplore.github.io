// Python & TypeScript basics, stop 17: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { h, P } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { film } from './theme.js';
import { title } from './level.js';
export const ready = true;
export const opening = true;      // this page has its own title
const boss = () => import('../kitchen/boss/night.js');      // written this way so that tools/loads.py doesn't load the game early
export const build = (root) => root.append(...film(['store']), h('section', { class: 'kn-open' }, title('The final boss', 'It’s Saturday night, and the kitchen is full. Everything you’ve learned in sixteen levels goes wrong tonight.'),
  gate({ course: 'kitchen', interview: 'hiring', id: 'hiring-boss', key: 'kitchen-boss', img: 'film/kitchen-boss.jpg', text: 'Seven hours, seven disasters, one cook. Can you save the evening?', boss })), P('The pictures were painted with an AI, Nano Banana 3.', 'kn-fine'));
