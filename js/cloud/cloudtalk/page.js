// How AWS, Azure and Google Cloud work, level 40: a practice interview. The final boss comes after it (js/cloud/boss.js).
import '../words.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import { opening, sheet, panel, real } from '../kit.js';
import bank from './questions.js';

const TIPS = [['Ask first, then design', '“How many users? What may it cost? May it be offline?” Good candidates don’t begin with the name of a service.'], ['Say the idea, then the name', '“I’d put a queue in between, on AWS that’s SQS.” So it doesn’t matter which cloud the company uses.'], ['Name the price', '“Two regions are safer, but cost twice as much.” Every decision has another side.']];
export function build(root) {
  const lamps = Array.from({ length: 8 }, () => h('i', {})), row = h('div', { class: 'cl-lamps', role: 'img', 'aria-label': 'Your right answers' }, lamps), told = (ok, k) => { if (ok === null) lamps.forEach((l) => { l.className = ''; }); else lamps[k].className = ok ? 'on' : 'off'; row.setAttribute('aria-label', `${lamps.filter((l) => l.className === 'on').length} right answers`); };
  root.append(opening({ id: 'cloudtalk', title: 'The interview', lede: 'Eight questions, from easy to hard, and new ones each time. The last one is about designing something, or you calculate. If one goes wrong, we show you which level to visit again.', side: panel('If you have to design something', '', h('ol', { class: 'cl-tips' }, TIPS.map(([a, b]) => h('li', {}, h('b', { text: a }), P(b))))) }),
    sheet(h('div', { class: 'block' }, row, interview({ bank, stations: STATIONS, course: 'cloud', id: 'cloudtalk', boss: 'cloud-boss', told })), real('The questions cover all 39 levels. The numbers in the questions where you calculate are new each time, and the prices are examples.')));
}
