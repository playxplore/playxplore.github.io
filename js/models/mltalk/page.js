// Machine learning, part 2: a practice interview. The final boss comes after it (js/models/boss.js)
import '../words.js';
import { h } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import { opening, sheet, real, block, T } from '../kit.js';
import bank from './questions.js';
const TIPS = [['Start with the problem and the baseline', '“The average was off by 2.9 hours” makes every later number understandable.'], ['Say how you measured', 'Which split, which metric, and why. That’s what experienced people listen for.'], ['Say what went wrong', 'A leak, a wrong metric, drift. And what you do since then.']];
export function build(root) {
  const lamps = Array.from({ length: 8 }, () => h('i', {})), row = h('div', { class: 'wm-lamps', role: 'img', 'aria-label': 'Your right answers' }, lamps), told = (ok, n) => { if (ok === null) lamps.forEach((l) => { l.className = ''; }); else lamps[n].className = ok ? 'yes' : 'no'; };
  root.append(opening({ title: 'The interview', lede: 'Eight questions about machine learning in real projects, from easy to hard, and new ones each time. If one goes wrong, we show you which level to visit again.', desk: h('div', { class: 'wm-bench wm-tips' }, h('h2', { text: 'If they ask “Tell me about a project”' }), h('ol', {}, TIPS.map(([a, b]) => h('li', {}, h('b', { text: a }), T(b))))) }),
    sheet(h('div', { class: 'block' }, row, interview({ bank, stations: STATIONS, course: 'models', id: 'mltalk', boss: 'models-boss', told })), real('The questions cover all 19 levels. The stories in the last question are examples: in a real interview, tell only what you’ve really done.')));
}
