// Python basics, level 16: a practice interview. The final boss comes after it (js/python/boss.js).
import '../words.js';
import { h, P } from '../../lib/ui.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import { opening, sheet, strip, T } from '../kit.js';
import bank from './questions.js';

const PAINTS = ['gold', 'red', 'turquoise', 'orange', 'blue', 'pink', 'green', 'purple'];
export function build(root) {
  // a small python above the questions gets one band for every answer: a colour if it was right, black if it wasn’t
  const skin = strip([], { label: 'A python without bands. Every right answer paints one' }); let bands = [];
  const told = async (ok, n) => { if (ok === null) { bands = []; await skin.home.shed(true); return; } bands.push([ok ? PAINTS[n] : 'black', 1.6]); await skin.home.band(bands, 420); skin.tell(bands); };
  root.append(opening({ title: 'The interview', light: 'night', lede: 'Eight questions about Python, from easy to hard, and new ones each time. For the last one, you write the code yourself. If one goes wrong, we show you which level to visit again.', side: h('div', { class: 'py-tips' }, h('h2', { text: 'In a real interview' }), h('ol', {}, [['Say what you think', 'Nobody can see into your head. Explain your way out loud, also while you’re writing code.'], ['Ask back', 'What if the list is empty? Good questions are part of a good answer.'], ['Say when you don’t know', 'And then say how you’d find out. That’s better than guessing.']].map(([a, b]) => h('li', {}, h('b', { text: a }), T(b))))) }),
    sheet(h('div', { class: 'block' }, skin, interview({ bank, stations: STATIONS, course: 'python', id: 'jobtalk', boss: 'python-boss', told })), P('The questions cover all 15 levels. The programs in them run in real Python, and so does the one that you write.', 'source')));
}
