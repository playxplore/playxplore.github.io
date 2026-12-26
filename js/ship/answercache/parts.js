// The cache of the provider: it only helps with the beginning of a prompt, up to the first thing that has changed
import { h } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { T } from '../kit.js';
const P = { rules: ['Your rules', 900], doc: ['The lease', 2600], old: ['The chat so far', 700], ask: ['The new question', 40], time: ['The time: 14:03:27', 12] }, NEW = new Set(['ask', 'time']);
const WAYS = [['The time first', ['time', 'rules', 'doc', 'old', 'ask'], 'The first line is different each time. So nothing after it counts as known, and you pay the full price for everything.'], ['The question first', ['ask', 'rules', 'doc', 'old', 'time'], 'It’s the same mistake: something new stands at the very beginning.'], ['The new things last', ['rules', 'doc', 'old', 'time', 'ask'], 'Rules, lease and chat stand there exactly as before. The provider still has them, and you only pay the full price for the last bit.']];
export function order() {
  const bar = h('div', { class: 'sh-prompt no-voice' }), n = h('b', {}), says = h('div', { class: 'sh-says', 'aria-live': 'polite' }), picks = WAYS.map(([t], i) => h('button', { type: 'button', class: 'sh-pick', text: t, onclick: () => { play('tap'); go(i); } }));
  function go(i) { picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); const [, list, text] = WAYS[i], cut = list.findIndex((x) => NEW.has(x)), all = list.reduce((a, x) => a + P[x][1], 0), kept = list.slice(0, cut).reduce((a, x) => a + P[x][1], 0); bar.replaceChildren(...list.map((x, k) => h('p', { class: k < cut ? 'ok' : 'no', style: `flex-grow:${Math.sqrt(P[x][1])}` }, h('span', { text: P[x][0] }), h('small', { text: `${P[x][1].toLocaleString('en-US')} tokens${k < cut ? ', known' : ''}` })))); n.textContent = `${kept.toLocaleString('en-US')} of ${all.toLocaleString('en-US')}`; n.className = kept ? 'fine' : 'bad'; says.replaceChildren(T(text)); }
  go(0); return h('div', {}, h('div', { class: 'sh-picks', role: 'group', 'aria-label': 'The order of the prompt' }, picks), bar, h('p', { class: 'sh-left' }, 'Tokens that the provider still knows: ', n), says);
}
