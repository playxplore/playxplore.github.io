// A trace as a waterfall. spans: [name, begins, takes, kind, inside?]. In seconds
import { h } from '../../lib/ui.js';
export function fall(spans, { first = null, long = 0 } = {}) {
  const end = Math.max(long, ...spans.map((s) => s[1] + s[2])), pc = (x) => `${(100 * x) / end}%`, top = Math.max(...spans.filter((s) => !s[4]).map((s) => s[2]));
  return h('div', { class: 'sh-fall no-voice', role: 'img', 'aria-label': spans.map((s) => `${s[0]}: from ${s[1].toFixed(2)}, for ${s[2].toFixed(2)} seconds`).join('; ') }, h('ol', {}, spans.map(([n, a, t, k = '', inside]) => h('li', { class: `${inside ? 'in' : ''} ${t === top ? 'is-long' : ''}` }, h('span', { text: n }), h('i', {}, h('u', { class: k, style: `left:${pc(a)};width:max(3px, ${pc(t)})` }), first !== null && h('s', { style: `left:${pc(first)}` })), h('b', { text: t >= 0.095 ? `${t.toFixed(1)} s` : `${Math.round(t * 1000)} ms` })))));
}
