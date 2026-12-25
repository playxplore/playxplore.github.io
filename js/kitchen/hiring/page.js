// Python & TypeScript basics, level 16: a practice interview. The final boss comes after it (js/kitchen/boss.js).
import '../words.js';
import { film } from '../theme.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import { title, sheet, movie } from '../level.js';
import { actor } from '../cast.js';
import bank from './questions.js';

export function build(root) {
  const cat = actor('cat', 'calm'), owl = actor('owl', 'look'), dog = actor('dog', 'happy');
  root.append(...film(['store', 'stall']), h('section', { class: 'kn-open' }, title('The interview', 'The kitchen is looking for somebody who keeps it running on a Saturday night. Eight questions, from easy to hard, and new ones each time.'),
    h('div', { class: 'kn-counter' }, h('div', { class: 'kn-jury' }, h('div', { class: 'kn-bubble' }, h('small', { text: 'The supplier' }), h('span', { text: 'So you want to work here? Then tell me what you do when it gets busy.' })), owl, cat, dog))),
  sheet(movie('kitchen-hiring', 'The interview', 30), interview({ bank, stations: STATIONS, course: 'kitchen', id: 'hiring', boss: 'kitchen-boss' }), P('The questions cover all fifteen levels. The numbers in the counting tasks are made up, and new ones each time. If one goes wrong, we show you which level to visit again. The three from the kitchen were painted with an AI, Nano Banana 3.', 'source')));
}
