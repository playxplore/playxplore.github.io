// Level 24: a practice interview. The final boss comes after it (js/ship/boss.js)
import '../words.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import { opening, sheet, T } from '../kit.js';
import bank from './questions.js';

const TIPS = [['Begin with the user', '“People waited eight seconds” is better than “I used Redis”. First the problem, then the tool.'], ['Give a number', 'How many, how long, how much? One real number makes a whole answer believable.'], ['Name the price', 'Every decision costs something. Whoever says it unasked has really built something.']];
export function build(root) {
  const lamps = Array.from({ length: 8 }, () => h('i', {})), row = h('div', { class: 'sh-lamps', role: 'img', 'aria-label': 'Your right answers' }, lamps), told = (ok, n) => { if (ok === null) lamps.forEach((l) => { l.className = ''; }); else lamps[n].className = ok ? 'yes' : 'no'; };
  root.append(opening({ title: 'The interview', lede: 'Eight questions about the whole way from the first line of code to the running app, from easy to hard, and new ones each time. If one goes wrong, we show you which level to visit again.', photo: 'part-5', desk: h('div', { class: 'sh-desk sh-tips' }, h('h2', { text: 'If they ask “What have you built?”' }), h('ol', {}, TIPS.map(([a, b]) => h('li', {}, h('b', { text: a }), T(b))))) }),
    sheet(h('div', { class: 'block' }, row, interview({ bank, stations: STATIONS, course: 'ship', id: 'shiptalk', boss: 'ship-boss', told })), P('The questions cover all 23 levels. Where a program is shown, we sent the request to real FastAPI. The stories in the last question are examples: in a real interview, tell only what you’ve really done.', 'source')));
}
