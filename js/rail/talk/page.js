// How APIs and MCP work, level 13: a practice interview. The final boss comes after it (js/rail/boss.js).
import '../words.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import { opening, sheet } from '../kit.js';
import { valley } from '../scene.js';
import bank from './questions.js';

export function build(root) {
  root.append(opening({ title: 'The interview', lede: 'The railway is looking for someone who connects its programs. Eight questions, from easy to hard, and new ones each time. If one goes wrong, we show you which level to visit again.', scene: valley(['You', 'The office'], { sky: 'night' }) }),
    sheet(h('div', { class: 'block' }, interview({ bank, stations: STATIONS, course: 'apis', id: 'talk', boss: 'rail-boss' })), P('The questions cover all twelve levels. The numbers in the counting tasks are new each time.', 'source')));
}
