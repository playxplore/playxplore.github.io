// LangChain & LangGraph, level 22: a practice interview. The final boss comes after it (js/news/boss.js).
import { top, sheet, movie, source, T } from '../parts.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import raw from './questions.js';
// the interview shows plain text, so the marks for code are taken out
const flat = (q) => ({ ...q, ...(q.make ? { make: () => flat(q.make()) } : {}), ...Object.fromEntries(['q', 'why', 'rule'].filter((k) => q[k]).map((k) => [k, q[k].replaceAll('`', '')])), ...(q.o ? { o: q.o.map((x) => x.replaceAll('`', '')) } : {}) }), bank = raw.map(flat);
export function build(root) {
  root.append(top('presscard', { title: ['The', 'interview'], lede: 'Eight questions like in a real job interview, from easy to hard. They’re new every time. If one goes wrong, we show you which level to visit again.', who: ['bold', 'Mrs. Bold'], quote: 'Tell me what happens when your app crashes in step four.', inside: T('Think first, then answer. If one goes wrong, we’ll show you which level to visit again.', 'nw-ivlead') }),
    sheet(movie('presscard', 41), interview({ bank, stations: STATIONS, course: 'langgraph', id: 'presscard', boss: 'news-boss' }), source('')));
}
