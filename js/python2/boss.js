// Python, part 2, the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { h } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet, real } from './kit.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
const LAST = [['12:07:01', 'INFO invoice: open 1412'], ['12:07:04', 'ERROR home: no free connection'], ['12:07:07', 'ERROR search: no free connection'], ['', '…'], ['12:08:57', 'ERROR search: no free connection'], ['12:08:58', 'CRITICAL shop: stopped']];
export function build(root) {
  const place = h('div', { hidden: true }), rooms = () => import('../python2/boss/rooms.js');      // written this way so that tools/loads.py doesn't load the game early
  const boss = async () => { const { fight } = await rooms(); return { fight: async () => { fight(place); place.hidden = false; door.hidden = true; place.scrollIntoView({ block: 'start' }); } }; };
  const door = gate({ course: 'python2', interview: 'nexttalk', id: 'nexttalk-boss', key: 'python2-boss', img: 'film/python2-boss.jpg', text: 'Read the log, find the reason, and repair it. In six steps.', boss });
  root.append(opening({ title: 'The final boss', lede: 'A web shop worked well all morning. At 12:07, it stopped. All you have is its log, nearly 3,000 lines. Write the program that finds out why, and then repair the shop.', side: h('div', { class: 'py-tips py-goal' }, h('h2', { text: 'The end of the log' }), h('pre', { class: 'py-screen wl-last', tabindex: 0 }, LAST.flatMap(([a, b]) => [a ? `${a} ` : '', /^(ERROR|CRITICAL)/.test(b) ? h('b', { text: b }) : b, '\n']))) }),
    sheet(h('div', { class: 'block' }, door, place), real('The shop and its log are made up. But running out of connections because somebody never closes them is a real mistake, and a well-known one.')));
}
