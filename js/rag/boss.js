// RAG, stop 13: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { h, P } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
export const ready = true;
export const opening = true;      // this page has its own title
const boss = () => import('../rag/boss/boss.js');      // written this way so that tools/loads.py doesn't load the game early
export const build = (root) => root.append(h('div', { class: 'opening' }, h('h1', { text: 'The final boss' }), P('It’s getting dark on Tindle Island, and everyone has questions. Build the answering machine in one night.', 'lede')),
  gate({ course: 'rag', interview: 'exam', id: 'exam-boss', key: 'rag-boss', img: 'film/rag-boss.jpg', text: 'Build a RAG system for the whole island in one night.', boss }));
