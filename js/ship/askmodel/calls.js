// The calls to the model during one request, drawn on a line of time, and what the user got in the end. r: the answer of ask(), with r.calls
import { h } from '../../lib/ui.js';
import { badge, json } from '../kit.js';
const NAME = { done: 'answer', TimeoutError: 'too slow', CancelledError: 'stopped: too slow', stopped: 'stopped: too slow', ConnectionError: 'can’t be reached', 504: 'no answer' };
export function calls(r) {
  const s = (ms) => `${(ms / 1000).toFixed(1)} s`, zero = r.calls[0]?.at || 0, long = Math.max(r.ms, 5000), pc = (ms) => `${Math.min(100, (ms / long) * 100)}%`;
  return h('div', {}, h('div', { class: 'sh-calls', role: 'img', 'aria-label': r.calls.map((c, i) => `Call ${i + 1} to the ${c.model} model: ${NAME[c.is] || c.is}, after ${s(c.ms)}`).join('. ') },
    r.calls.slice(0, 10).map((c, i) => { const from = (c.at - zero) * 1000, end = from + (c.ms || 0), late = end / long > 0.6, good = c.is === 'done', t = `${NAME[c.is] || c.is}, ${s(c.ms)}`; return h('div', { class: good ? '' : 'bad' }, h('span', { text: r.calls.some((x) => x.model !== 'large') ? c.model : `Call ${i + 1}` }), h('i', {}, h('u', { style: `left:${pc(from)};width:calc(${pc(end)} - ${pc(from)})` }), h('b', { class: late && (end - from) / long > 0.4 ? 'in' : '', style: `left:${pc(end)}${late && (end - from) / long <= 0.4 ? ';translate:-100% 0;padding:0 34px 0 0' : ''}`, text: t }))); })),
  h('p', { class: 'sh-end' }, 'The user gets this after ', h('b', { text: s(r.ms) }), ':'), h('pre', { class: 'sh-raw' }, badge(r.status), '\n', ...json(r.body)));
}
