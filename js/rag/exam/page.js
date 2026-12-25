// RAG, station 12: a practice interview. The final boss comes after it (js/rag/boss.js).
import '../words.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import bank from './questions.js';

export function build(root) {
  root.append(h('div', { class: 'opening' }, h('h1', { text: 'The interview: your job on the island' }), P('Tindle Island is looking for someone to build its answering machine. Eight questions, from easy to hard, and new ones each time. If one goes wrong, we show you which island to visit again.', 'lede')),
    h('div', { class: 'block' }, interview({ bank, stations: STATIONS, course: 'rag', id: 'exam', boss: 'rag-boss' })),
    P('The questions cover all eleven stations. The numbers in the counting tasks are made up, and new ones each time.', 'source'));
}
