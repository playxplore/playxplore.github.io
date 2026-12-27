// Level 34: a practice interview. The final boss comes after it (js/rain/boss.js)
import '../words.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import { opening, sheet, T, h, P } from '../kit.js';
import bank from './questions.js';

const TIPS = [['Begin with the question', '“We wanted to tell sellers a fair price” is better than “I used pandas”. First why, then how.'], ['Show how you found it', '“I drew the column, and one bar stood alone.” That tells more than a list of tools.'], ['Give a number', 'Before and after, on data that the model had never seen.']];
export function build(root) {
  const lamps = Array.from({ length: 8 }, () => h('i', {})), row = h('div', { class: 'rn-lamps', role: 'img', 'aria-label': 'Your right answers' }, lamps), told = (ok, n) => { if (ok === null) lamps.forEach((l) => { l.className = ''; }); else lamps[n].className = ok ? 'yes' : 'no'; };
  root.append(opening({ title: 'The interview', lede: 'Eight questions about the whole way from the first question to the finished data set, from easy to hard, and new ones each time. If one goes wrong, we show you which level to visit again.', desk: h('div', { class: 'rn-tips' }, h('h2', { text: 'If they ask about a messy data set' }), h('ol', {}, TIPS.map(([a, b]) => h('li', {}, h('b', { text: a }), T(b))))) }),
    sheet(h('div', { class: 'block' }, row, interview({ bank, stations: STATIONS, course: 'data', id: 'datatalk', boss: 'data-boss', told })), P('The questions cover all 33 levels. Where a program is shown, real pandas has given the answer. The stories in the last question are examples: in a real interview, tell only what you’ve really done.', 'source')));
}
