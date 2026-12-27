// Level 24: a practice interview. The final boss comes after it (js/tune/boss.js)
import '../words.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import { opening, sheet, T } from '../kit.js';
import bank from './questions.js';

const TIPS = [['Begin with the problem', '“One in ten tickets had the wrong form” is better than “I used LoRA”.'], ['Say why a prompt wasn’t enough', 'That’s the first thing people want to know. If it was enough, say so, too.'], ['Give a number, and what you compared it with', '“97 of 100, my best prompt had 90” can be believed. “Much better” can’t.']];
export function build(root) {
  const lamps = Array.from({ length: 8 }, () => h('i', {})), row = h('div', { class: 'ft-lamps', role: 'img', 'aria-label': 'Your right answers' }, lamps), told = (ok, n) => { if (ok === null) lamps.forEach((l) => { l.className = ''; }); else lamps[n].className = ok ? 'yes' : 'no'; };
  root.append(opening({ title: 'The interview', lede: 'Eight questions about fine-tuning, from easy to hard, and new ones each time. If one goes wrong, we show you which level to visit again.', desk: h('div', { class: 'ft-bench ft-tips' }, h('h2', { text: 'If they ask “What have you fine-tuned?”' }), h('ol', {}, TIPS.map(([a, b]) => h('li', {}, h('b', { text: a }), T(b))))) }),
    sheet(h('div', { class: 'block' }, row, interview({ bank, stations: STATIONS, course: 'tune', id: 'fttalk', boss: 'tune-boss', told })), P('The questions cover all 23 levels. The stories in the last question are examples: in a real interview, tell only what you’ve really done.', 'source')));
}
