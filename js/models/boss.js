// Machine learning, part 2, the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the order/ folder
import './words.js';
import { h } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet, real, bench, T } from './kit.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
const NEED = [['Threshold', 'The model gives a score. You decide from where on a watch is checked.'], ['Capacity', 'The mechanic has three places. More alarms than that help nobody.'], ['Anomalies', 'Two needles on the lathe belong together. Until they don’t.'], ['Drift', 'In the last round, the data changes, and the old model doesn’t know it.']];
export function build(root) {
  const boss = () => import('../models/order/game.js');      // written this way so that tools/loads.py doesn't load the game early
  const door = gate({ course: 'models', interview: 'mltalk', id: 'mltalk-boss', key: 'models-boss', img: 'art/models/order.webp', text: 'A hotel has ordered watches for tonight. Bring them out in time, and keep the costs low.', boss });
  root.append(opening({ title: 'The final boss', lede: 'One big order, one day, and all of your models at work. The scores come from a real model. The threshold, the lathe and the next training are in your hands.', desk: h('div', { class: 'wm-bench wm-tips' }, h('h2', { text: 'What you’ll need' }), h('ol', {}, NEED.map(([a, b]) => h('li', {}, h('b', { text: a }), T(b))))) }), sheet(h('div', { class: 'block' }, door), real('Both models in this game are real logistic regressions. So that you don’t have to wait, the second one was trained when the game loaded, on 1,800 watches, half of them divers. The watches and the costs are made up.')));
}
