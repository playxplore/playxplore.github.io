// Stop 13: the final boss, on its own page. Shut until the interview went perfectly (js/boss/gate.js).
import { h, P } from '../lib/ui.js';
import { gate } from '../boss/gate.js';
export const ready = true;
export const opening = true;      // this page has its own title
export const build = (root) => root.append(h('section', { class: 'first-guess' }, h('div', { class: 'lab wide' }, h('div', {}, h('h1', { text: 'The final boss' }), P('Everything you learned, in one big puzzle: build a working Transformer.')))), gate());
