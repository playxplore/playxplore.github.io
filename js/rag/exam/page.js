// RAG, station 12: a practice interview, and the gate to the final boss.
import '../words.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { gate } from '../../boss/gate.js';
import { STATIONS } from '../stations.js';
import bank from './questions.js';

export function build(root) {
  root.append(h('div', { class: 'opening' }, h('h1', { text: 'Your job on the island' }), P('Tindle Island is looking for someone to build its answering machine. Eight questions, from easy to hard, and new ones each time. If one goes wrong, we show you which island to visit again.', 'lede')),
    h('div', { class: 'block' }, interview({ bank, stations: STATIONS, course: 'rag', id: 'exam', boss: 'rag-boss' })),
    gate({ id: 'exam-boss', key: 'rag-boss', img: 'film/rag-boss.jpg', text: 'Build a RAG system for the whole island in one night.', boss: () => import('../boss/boss.js') }),
    P('The questions cover all eleven stations. The numbers in the counting tasks are made up, and new ones each time.', 'source'));
}
