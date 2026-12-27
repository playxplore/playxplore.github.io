// How fine-tuning works, the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the storm/ folder
import './words.js';
import { h } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
import { opening, sheet, real, T } from './kit.js';
export const ready = true;
const own = true; export { own as opening };      // this page has its own title
const NEED = [['Data', 'Slips fly in on the wind. Only the right ones may become training data.'], ['Old skills', 'Some old examples have to stay in, or the model forgets.'], ['Learning rate', 'The storm pushes it up. Your hand is on it.'], ['Checkpoint', 'If the model breaks, you need a copy from before.']];
export function build(root) {
  const boss = () => import('../tune/storm/game.js');      // written this way so that tools/loads.py doesn't load the game early
  const door = gate({ course: 'tune', interview: 'fttalk', id: 'fttalk-boss', key: 'tune-boss', img: 'art/tune/storm.webp', text: 'The storm is coming. Bring a real training through it, from the first slip to the big test.', boss });
  root.append(opening({ title: 'The final boss', lede: 'A storm comes up in the middle of a training. You decide what gets into the data, you hold the learning rate, and at the end, your model takes a real test.', desk: h('div', { class: 'ft-bench ft-tips' }, h('h2', { text: 'What you’ll need' }), h('ol', {}, NEED.map(([a, b]) => h('li', {}, h('b', { text: a }), T(b))))) }), sheet(h('div', { class: 'block' }, door), real('The training in this game is real: what you let through is what the tiny model learns, and the test at the end uses 100 messages that it has never seen. The messages and the private texts are made up.')));
}
