// Python, part 2, level 18: a practice interview. The final boss comes after it (js/python2/boss.js).
import '../words.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import { opening, sheet, lamps, T } from '../kit.js';
import bank from './questions.js';

const TIPS = [['Begin with the simple way', 'Say how it would work, even if it’s slow. Then make it better.'], ['Name the price', '“This is O(n), but it needs a set in the memory.” Sentences like that show that you’ve built things before.'], ['Test it out loud', 'Go through your code with a small example. And don’t forget the empty list.']];
export function build(root) {
  // eight lamps above the questions: every right answer lights one
  const row = lamps(8, 'Your right answers'), told = (ok, n) => { if (ok === null) row.out(); else if (ok) row.light(n); };
  root.append(opening({ title: 'The interview', lede: 'Eight questions about the second half of Python, from easy to hard, and new ones each time. For the last one, you write the code yourself. If one goes wrong, we show you which level to visit again.', side: h('div', { class: 'py-tips' }, h('h2', { text: 'If you have to write code' }), h('ol', {}, TIPS.map(([a, b]) => h('li', {}, h('b', { text: a }), T(b))))) }),
    sheet(h('div', { class: 'block' }, row, interview({ bank, stations: STATIONS, course: 'python2', id: 'nexttalk', boss: 'python2-boss', told })), P('The questions cover all 17 levels. The programs in them were run in real Python, and so is the one that you write.', 'source')));
}
