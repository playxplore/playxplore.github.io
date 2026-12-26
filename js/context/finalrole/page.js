// Context engineering, level 24: a practice interview. The final boss comes after it (js/context/boss.js).
import { h, P, top, sheet, movie, block, source } from '../parts.js';
import { interview } from '../../lib/interview.js';
import { STATIONS } from '../stations.js';
import bank from './questions.js';
export function build(root) {
  root.append(top('finalrole', { lede: 'Eight questions like in a real job interview, from easy to hard. They’re new every time. If one goes wrong, we show you which level to visit again.', inside: [h('div', { class: 'ce-ivpic' }, h('img', { src: 'film/context-finalrole.jpg', alt: '', width: 1280, height: 720 })), h('div', { class: 'ce-panel' }, h('p', { class: 'ce-lead', text: 'One good order for almost any answer:' }), h('ol', { class: 'ce-ivsteps' }, ['Say in one sentence what it is.', 'Say which problem it solves.', 'Give an example, with a number if you have one.', 'Say what it costs, or when you wouldn’t do it.'].map((t) => h('li', { text: t }))))] }),
    sheet(movie('finalrole', 'The interview', 45), interview({ bank, stations: STATIONS, course: 'context', id: 'finalrole', boss: 'context-boss' }),
      block('The big question', ['Interviews often end with a larger task. Say your answer out loud first, then open ours: **“Design the context for a support assistant that works with the same customer for weeks.”**'], h('details', { class: 'ce-big' }, h('summary', { text: 'Show a good answer' }), h('ol', {}, [
        '**System prompt:** short and stable. Role, a few rules with reasons, and what to do if something is missing.',
        '**Tools:** only the ones that this job needs, with clear names. Results are short, and long ones come in pages.',
        '**Knowledge:** nothing is loaded in advance. A search with hard filters, so that only valid versions for this customer get in, and few passages.',
        '**Memory:** a few lasting facts about the customer, with date and source. They can be corrected and deleted, and customers are strictly kept apart.',
        '**Conversation:** the last messages word for word, older tool results cleared, and a compaction well before the window is full. Open tasks are saved outside.',
        '**Order:** stable parts first because of the cache, the question last.',
        '**Safety:** text from customers is data. Refunds and deletions are checked in code or by a person.',
        '**Proof:** a fixed test set. Each part has to show that it helps, and after a change of model, I measure again.',
      ].map((t) => { const li = h('li'); li.append(...P(t).childNodes); return li; })))),
      source('The practice questions were written by Claude.')));
}
