// How much memory a training needs, worked out in a simple way. The weights, gradients and Adam are exact, the activations are a rough estimate
import { h } from '../../lib/ui.js';
export const gb = (x) => (x >= 10 ? `${Math.round(x)} GB` : `${x.toFixed(1)} GB`);
// p: billions of parameters. way: use, full, lora. bytes: for each gradient and for each of Adam's numbers. batch: texts at the same time, long: tokens in each
export function need({ p, way = 'full', bytes = 4, weight = 2, batch = 4, long = 1024, check = false }) {
  const t = way === 'full' ? p : way === 'lora' ? p * 0.006 : 0, one = 4.2 * (p / 7) ** 0.66 * long / 1024;
  return { w: p * weight + (way === 'lora' ? t * 4 : 0), g: t * bytes, o: t * bytes * 2, a: way === 'use' ? one * 0.12 : one * batch * (check ? 0.25 : 1) };
}
export const total = (n) => n.w + n.g + n.o + n.a;
const NAME = { w: 'Weights', g: 'Gradients', o: 'Adam: two numbers for each', a: 'Activations' };
export function stack() {
  const bar = h('div', { class: 'ft-stack', role: 'img' }), list = h('ul', { class: 'ft-memlist' }), sum = h('p', { class: 'ft-big', role: 'status' });
  return { el: h('div', {}, sum, bar, list), put(n, card) { const all = total(n), top = Math.max(all, card) * 1.04; bar.replaceChildren(...Object.keys(NAME).map((k) => h('i', { class: k, style: `width:${100 * n[k] / top}%` })), h('u', { style: `left:${100 * card / top}%` })); bar.setAttribute('aria-label', `${gb(all)} of ${card} GB`); sum.textContent = `${gb(all)} for a card with ${card} GB`; sum.classList.toggle('over', all > card); list.replaceChildren(...Object.entries(NAME).map(([k, t]) => h('li', { class: k }, h('i', { 'aria-hidden': 'true' }), t, h('b', { text: gb(n[k]) })))); return all <= card; } };
}
