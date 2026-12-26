// Evals & error analysis: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js). The game is in the boss/ folder.
import './words.js';
import { gate } from '../boss/gate.js';
import { top, sheet, source } from './parts.js';
export const ready = true;
export const opening = true;      // this page has its own title
// The race needs 3D. With reduced motion, or without 3D, the calm version with the eight stations opens (night.js)
const boss = () => { let ok = false; try { ok = !matchMedia('(prefers-reduced-motion: reduce)').matches && !!document.createElement('canvas').getContext('webgl2'); } catch { /* no 3D */ } return ok ? import('../evals/boss/race.js') : import('../evals/boss/night.js'); };      // written this way so that tools/loads.py doesn't load the game early
// while people read this page, the race track already comes into the browser's memory
const early = () => { if (navigator.connection?.saveData) return; try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch { return; } setTimeout(async () => { if (!location.hash.startsWith('#evals/boss')) return; try { const { FILES } = await import('../evals/boss/ring3d.js'); for (const f of FILES) await fetch(f, { priority: 'low' }).then((r) => r.arrayBuffer()); import('../evals/boss/race.js'); } catch { /* then it loads at the start */ } }, 900); };
export const build = (root) => { early(); return build0(root); }, build0 = (root) => root.append(top('boss', { name: 'Race night', lede: 'A new helper wants to start tonight. The stands are already full, and everybody says: “It feels better now.” Race for the evidence, and beat the best time.', inside: gate({ course: 'evals', interview: 'paddock', id: 'paddock-boss', key: 'evals-boss', img: 'art/evals/s-boss.webp', text: 'Four rounds on the race track, and a black car that only trusts its feeling.', boss }) }), sheet(source('The race track was built in Blender.')));
