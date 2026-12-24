// How AI agents work, level 13: a practice interview. The final boss comes after it (js/agents/boss.js).
import '../words.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import { opening, sheet } from '../kit.js';
import { scene } from '../scene.js';
import bank from './questions.js';

export function build(root) {
  root.append(opening({ title: 'The interview', lede: 'The base is looking for someone who builds and looks after its agents. Eight questions, from easy to hard, and new ones each time. If one goes wrong, we show you which level to visit again.', scene: scene('night', [['base', 0.5, 0.2, 1.15], ['tent', 0.2, 0.5, 1.15], ['rover', 0.78, 0.55, 1], ['flag', 0.64, 0.7, 1.1], ['sledge', 0.36, 0.78, 1.1]]) }),
    sheet(h('div', { class: 'block' }, interview({ bank, stations: STATIONS, course: 'agents', id: 'hired', boss: 'ice-boss' })), P('The questions cover all twelve levels. The numbers in the counting tasks are new each time.', 'source')));
}
