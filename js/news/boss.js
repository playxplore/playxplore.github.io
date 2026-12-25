// LangChain & LangGraph: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { gate } from '../boss/gate.js';

export const ready = true;
export const opening = true;      // this page has its own title
const boss = () => import('../news/boss/night.js');      // written this way so that tools/loads.py doesn't load the game early
export const build = async (root) => { const { top, sheet, source } = await import('./parts.js'); root.append(top('boss', { name: 'Build the whole app', title: ['Build the', 'whole app'], lede: 'Now you build a whole app. Eight tasks, one for each big idea of this course: tools, state, edges, parallel steps, loops, checkpoints, approval, memory and streaming. In the end, the real LangGraph runs what you’ve built.', who: ['bold', 'Mrs. Bold'], quote: 'At five, the paper lies on every doorstep. With or without a sun.', inside: gate({ course: 'langgraph', interview: 'presscard', id: 'presscard-boss', key: 'news-boss', img: 'art/news/boss.webp', text: 'Eight tasks, and a real LangGraph that runs everything you build.', boss }) }), sheet(source('LangGraph runs in your browser here. The headline drafts are real answers of Llama 3.1 8B.'))); };
