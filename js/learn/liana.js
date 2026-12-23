// The liana of this course, and what grows on it. The course page (js/learn/stem.js) and every lesson (js/learn/trail.js) use the same one.
import { blade } from './jungle.js';

// GPT-2 never breaks at its hyphen
export const whole = (t) => t.replaceAll('GPT-2', 'GPT\u20112');
export const P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
// how a liana hangs around cx: its x at the height y. by: how far it swings
export const swing = (cx, by) => (y) => cx + by * Math.sin(y / 97) + by * 0.4 * Math.sin(y / 43 + 1);
// small leaves that grow on the liana itself
// room: how far they may reach to the right
export const tuft = (x, y, i, k, room = 60) => [24, 200].map((turn, j) => `<g class="gh-tuft" transform="translate(${P(x, y + j * 24)}) rotate(${j || room >= 48 ? turn + (i * 37) % 30 - (i % 2 ? 0 : 20) : 58 + (i * 11) % 14}) scale(${room < 48 ? k * 0.8 : k})">${blade({ len: 44, up: 13, down: 12, bend: 4, veins: 5, rib: 2 })}</g>`).join('');
// one leaf of a level, without a twig
export const lone = (x, y, k, turn) => `<g class="gh-blade" style="transform-origin:${x.toFixed(1)}px ${y}px"><use href="#mo-leaf" transform="translate(${P(x, y)}) rotate(${turn}) scale(${k})"/></g>`;
// One leaf of a level on its twig. from: where the twig leaves the liana, 62 above the leaf's midrib at y. base: where the leaf begins. bloom: its flower, or its bud. A flower has a stem
export function onTwig({ from, y, base, k, bloom, open }) {
  const node = [base - 58, y + 8], stem = `M${P(...node)}V${y - 38}`, y1 = y - 62, twig = `M${P(from, y1)}C${P(from + 2, y - 14)} ${P(node[0] - 30, node[1] + 5)} ${P(...node)}S${P(base - 14, y + 1)} ${P(base + 4, y)}`;
  return `${lone(base, y, k, 0)}<path class="gh-twig edge" d="${twig}"/><path class="gh-twig" d="${twig}"/><path class="gh-twig sun" d="${twig}"/>${open ? `<path class="gh-twig edge" d="${stem}"/><path class="gh-twig" d="${stem}"/>` : ''}<g transform="translate(${P(node[0], open ? y - 38 : node[1])})">${bloom}</g>`;
}
