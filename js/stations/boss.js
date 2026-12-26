// Stop 13: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js).
import { h, P } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
// the space shooter needs 3D graphics. Without them, or for somebody who wants less motion, there's the calm version: build a Transformer part by part
const flat = () => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return true; try { return !document.createElement('canvas').getContext('webgl2'); } catch { return true; } };
const boss = () => (flat() ? import('../boss/boss.js') : import('../transformer/space/game.js'));      // written this way so that tools/loads.py doesn't load the game early
export const ready = true;
export const opening = true;      // this page has its own title
export const build = (root) => root.append(h('section', { class: 'first-guess' }, h('div', { class: 'lab wide' }, h('div', {}, h('h1', { text: 'The final boss' }), P('A machine under the moon wants to speak, but nobody has ever trained it. Fly there with everything you’ve learned.')))), gate({ boss, img: 'art/moon/boss-space.webp', text: 'Three rounds in space: break words into tokens, aim your attention, and bring the loss down.' }));
