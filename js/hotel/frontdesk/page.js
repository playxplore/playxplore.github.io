// SQL basics, level 17: a practice interview. The final boss comes after it (js/hotel/boss.js).
import { h, room, sheet, movie, actor, source, P } from '../parts.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import bank from './questions.js';

export function build(root) {
  const top = room({ place: 'office', name: 'The interview', who: 'odile-strict', lede: '“So you want to sit at my front desk at night. Alone, with 72 keys. Then show me that I can sleep in peace.”', inside: h('div', { class: 'hh-jury' }, h('p', { text: 'Madame Odile asks eight questions, from easy to hard, and new ones each time. Mr. Heron listens. If all eight are right, he gives you a key that he hasn’t used for a while: the one to suite 312.' }), actor('heron-read')) });
  root.append(top, sheet(movie('frontdesk', 'The interview', 30), interview({ bank, stations: STATIONS, course: 'sql', id: 'frontdesk', boss: 'hotel-boss' }), source('The small tables in the questions are made up too, and new ones each time. If an answer goes wrong, we show you which level to visit again.')));
}
