// The computed pictures of "Python, part 2" (tools/light/make.py makes them), one for big windows and one for phones
import { h } from '../lib/ui.js';
const SIZE = { 'head-wide': [2400, 1300], 'head-tall': [780, 1600], 'rim-wide': [2700, 1350], 'rim-tall': [780, 1240] };
export const PHONE = '(max-width: 819px)', ART = (name) => new URL(`../../art/python2/${name}.webp`, import.meta.url).href;
export function picture(cls, wide, tall, lazy = false) {
  const [w, high] = SIZE[wide] || [], [W, High] = SIZE[tall] || [];
  return h('picture', { class: cls, 'aria-hidden': 'true' }, h('source', { media: PHONE, srcset: ART(tall), width: W, height: High }), h('img', { src: ART(wide), alt: '', loading: lazy ? 'lazy' : null, decoding: 'async', width: w, height: high }));
}
