// Pairs of answers for the reward model, and a picture of what it has learned
import { h } from '../../lib/ui.js';
import { PAIR } from '../recipes.js';
import { rewardModel } from '../feedback.js';
export { rewardModel, PAIR };
export const M = (item, problem) => ({ item, problem }), nice = (t) => t.replace(/ ([.,!:])/g, '$1');
// [message, a good answer, a worse one, why]
export const PAIRS = [
  ['my lamp is broken', PAIR.good(M('lamp')), PAIR.bad(M('lamp')), 'One of them helps, the other one says that the customer is wrong.'],
  ['the ring is too small', PAIR.good(M('ring')), 'it is small .', 'The short one is true, but it doesn’t help.'],
  ['my bag is late', PAIR.good(M('bag')), 'sorry .', 'Being sorry alone isn’t an answer.'],
  ['this vase is the wrong one', PAIR.good(M('vase')), 'the vase is wrong .', 'It only repeats what the customer wrote.'],
  ['the mug has a crack', PAIR.good(M('mug')), PAIR.bad(M('mug')), 'The customer has seen the crack. Don’t tell them that it isn’t there.'],
  ['my clock does not work', PAIR.good(M('clock')), 'what now ?', 'A question back doesn’t help here.'],
];
export function tasteView(R) { const top = Math.max(0.01, ...R.words.map(([, v]) => Math.abs(v))), show = [...R.words.slice(0, 6), ...R.words.slice(-4)], len = R.length; return h('ul', { class: 'ft-taste' }, [...show, ['(length)', len]].map(([k, v]) => h('li', { class: v < 0 ? 'no' : '' }, k === '(length)' ? 'length' : k, h('span', { 'aria-hidden': 'true' }, h('i', { style: v < 0 ? `right:50%;width:${50 * Math.min(1, -v / top)}%` : `left:50%;width:${50 * Math.min(1, v / top)}%` })), h('b', { text: `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}` })))); }
