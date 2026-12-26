// Context engineering: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { gate } from '../boss/gate.js';

export const ready = true;
export const opening = true;      // this page has its own title
const boss = () => import('../context/boss/night.js');      // written this way so that tools/loads.py doesn't load the game early
export const build = async (root) => { const { top, sheet, source, P } = await import('./parts.js'); root.append(top('boss', { name: 'Opening night', label: 'The final boss', lede: 'You build the whole context of an assistant: system prompt, tools, filters, memory, history and notes. Then the evening begins, and everything has to work together.', inside: gate({ course: 'context', interview: 'finalrole', id: 'finalrole-boss', key: 'context-boss', img: 'film/context-boss.jpg', text: 'Eight settings, one long evening, and a real model that answers.', boss }) }), sheet(P('**What you need:** everything from the 23 levels. Nothing here is graded, and you can change every setting in the middle of the evening. The game runs in 3D, so it takes a moment to load. On a slow device, it gives up some of the effects by itself.'), source('Llama 3.1 with 8 billion parameters answered every message five times for every setting. The guests are made up.'))); };
