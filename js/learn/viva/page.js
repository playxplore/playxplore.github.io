// How supervised and unsupervised learning work, level 12: a practice interview. The final boss comes after it (js/learn/boss.js).
import '../words.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import bank from './questions.js';
import { canopy } from '../trail.js';

export function build(root) {
  root.append(h('div', { class: 'gh-intro' }, canopy(), h('h1', { text: 'The interview' }), P('The treetop lab is looking for someone who trains its machines. Eight questions, from easy to hard, and new ones each time. If one goes wrong, we show you which level to visit again.', 'lede')),
    h('div', { class: 'gh-sheet' }, interview({ bank, stations: STATIONS, course: 'learning', id: 'viva', boss: 'learn-boss' }), P('The questions cover all eleven levels. The numbers in the counting tasks are made up, and new ones each time.', 'source')));
}
