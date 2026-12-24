// Evals, level 18: a practice interview. The final boss comes after it (js/evals/boss.js).
import { h, top, sheet, movie, source, P } from '../parts.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import bank from './questions.js';
export function build(root) {
  root.append(top('paddock', { lede: 'Two chairs, a microphone, and eight questions about everything you’ve seen at the track.', inside: P('The questions go from easy to hard, and they’re new each time. Think first, then answer. If one goes wrong, we’ll show you which level to visit again.') }),
    sheet(movie('paddock', 'The interview', 26), interview({ bank, stations: STATIONS, course: 'evals', id: 'paddock', boss: 'evals-boss' }), source('The numbers in the small tables are made up, and new ones each time.')));
}
