// Python basics, the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { h } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet, real } from './kit.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
export function build(root) {
  const place = h('div', { hidden: true }), rooms = () => import('../python/boss/rooms.js');      // written this way so that tools/loads.py doesn't load the game early
  const boss = async () => { const { fight } = await rooms(); return { fight: async () => { fight(place); place.hidden = false; door.hidden = true; place.scrollIntoView({ block: 'start' }); } }; };
  const door = gate({ course: 'python', interview: 'jobtalk', id: 'jobtalk-boss', key: 'python-boss', img: 'film/python-boss.jpg', text: 'Write one real program, in six steps. At the end, it’s yours.', boss });
  root.append(opening({ title: 'The final boss', light: 'morning', lede: 'One program that needs everything you’ve learned. It reads a month of expenses from a file, and it tells you where the money went. You write it in six steps, and at the end you can take it home.', side: h('div', { class: 'py-tips py-goal' }, h('h2', { text: 'What it will do' }), h('pre', { class: 'py-screen', tabindex: 0 }, ...[['What next? ', 'report'], ['home: 872 (61 %)\nfood: 337 (23 %)\ntravel: 127 (9 %)\nfun: 76 (5 %)\nhealth: 27 (2 %)'], ['What next? ', 'quit'], ['Bye!']].flatMap(([a, b]) => [a, b ? h('b', { text: b }) : '', '\n']))) }),
    sheet(h('div', { class: 'block' }, door, place), real('The expenses are made up.')));
}
