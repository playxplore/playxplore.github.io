// The game of Which kind do I need? Sort problems by the kind of learning, then ask one table three different questions, then find the job that needs no machine learning.
import { h, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame } from '../kit.js';

const KINDS = ['Classification', 'Regression', 'Clustering', 'Reinforcement', 'Self-supervised'];
export const CASES = [
  ['Ten thousand flats, each with its size and its price. How much will a new flat cost?', 1, 'The prices are the right answers, and they’re numbers.'],
  ['Photos of skin spots. A doctor has written “harmless” or “dangerous” next to each one.', 0, 'The doctor’s notes are the labels, and there are two names.'],
  ['A music service looks for groups of listeners with a similar taste. Nobody has named the groups.', 2, 'There are no answers, only listeners who are alike.'],
  ['A robot should learn to walk. It gets a point for every step, and loses some when it falls.', 3, 'It tries, and it gets points.'],
  ['A program reads millions of books. It covers the next word, guesses it, and looks.', 4, 'The covered word is the answer, and it was in the book already.'],
  ['Thousands of hours of speech, without any text. A program cuts out short pieces and guesses what was there.', 4, 'The cut-out piece is the answer. Nobody had to write anything down.'],
  ['The arrivals of the last two years. How many minutes late will this train be?', 1, 'Every old arrival comes with its delay, and a delay is a number.'],
  ['Old payments, and for each one it’s known whether it was fraud. Is the new one fraud?', 0, 'The old payments are labelled, and the answer is yes or no.'],
];
const ROWS = [['Size', 'Rooms', 'District', 'Price', 'Sold in 30 days'], ['64 m²', '2', 'North', '210,000', 'yes'], ['98 m²', '4', 'Centre', '455,000', 'no'], ['41 m²', '1', 'Centre', '248,000', 'yes'], ['120 m²', '5', 'North', '330,000', 'no']];
const ASKS = [['What should this new flat cost?', 3, 'Regression', 'The price is the label, and it’s a number.'], ['Will this new flat be sold within 30 days?', 4, 'Classification', 'The label is the last column: yes or no.'], ['Are there typical kinds of flats in our list?', -1, 'Clustering', 'No column holds the answer. You’re looking for groups.']];
const PLAIN = [['Which of these jobs needs no machine learning?', ['Work out the tax on a bill', 1], ['Find out who’s speaking', 0], ['Guess tomorrow’s orders', 0], 'The tax rate is written in the law. Just calculate it.'], ['And here?', ['Recognise handwriting', 0], ['Refuse a password that’s too short', 1], ['Find a similar song', 0], 'Counting characters is one line of code.']];
export const desk = () => game({
  id: 'whichkind-desk', title: 'What do we have to learn from?', how: 'Eight problems land on your desk: choose the kind of learning for each. Then ask the same table three different questions, and find the jobs that need no machine learning at all.',
  start(api) {
    const f = frame(api, 3), cases = shuffle(CASES); let hits = 0;
    const one = (n) => { const [text, way, why] = cases[n]; if (!n) f.part(1, ''); f.say(`Problem ${n + 1} of 8. Which kind of learning fits?`); f.tell(hits, 'right so far'); f.show(h('p', { class: 'gh-text-line', text })); f.ask(KINDS.map((w, i) => [w, i === way]), (ok) => { if (ok) { hits++; f.add(-1); } f.tell(hits, 'right so far'); f.say(`${ok ? 'Yes' : `It’s ${KINDS[way].toLowerCase()}`}. ${why}`); f.next(n < 7 ? 'Next problem' : 'One table, three questions', () => { if (n < 7) return one(n + 1); f.add(hits >= 7 ? 1 : hits >= 4 ? 0.5 : 0); return two(0); }); }); };
    const two = (n) => {
      const [q, col, kind, why] = ASKS[n]; if (!n) f.part(2, ''); f.say(`“${q}” Tap the column that holds the answers, or say that there’s none.`); let done = false, bad = false;
      const pick = (c) => { if (done) return; if (c !== col) { bad = true; f.wrong(); return f.say(col < 0 ? 'Look again: does any column say which type a flat is?' : 'That column is something you know about the flat. Which one is the answer to the question?'); } done = true; f.right(); if (!bad) f.add(1 / 3); all.forEach((b, i) => b.setAttribute('aria-pressed', String(i === c))); none.disabled = true; f.say(`${why} So it’s ${kind.toLowerCase()}. The question decides the kind, not the table.`); return f.next(n < 2 ? 'Next question' : 'Last part', () => (n < 2 ? two(n + 1) : three(0))); };
      const all = ROWS[0].map((t, c) => h('button', { type: 'button', class: 'gh-chip', 'aria-pressed': 'false', text: t, onclick: () => pick(c) })), none = h('button', { type: 'button', class: 'opt', text: 'No column holds the answer', onclick: () => pick(-1) });
      f.show(h('div', { class: 'gh-table gh-ask-table' }, h('table', {}, h('thead', {}, h('tr', {}, all.map((b) => h('th', { scope: 'col' }, b)))), h('tbody', {}, ROWS.slice(1).map((r) => h('tr', {}, r.map((t) => h('td', { text: t }))))))), none);
    };
    const three = (n) => { const [q, a, b, c, why] = PLAIN[n]; if (!n) f.part(3, ''); f.say(q); f.show(); f.ask(shuffle([a, b, c]), (ok) => { f.add(ok ? -0.5 : 0); f.say(`${ok ? 'Right' : 'No'}. ${why}`); f.next(n ? 'See the result' : 'Next', () => (n ? f.end(3, `${hits} of 8 problems right`, 'You ask the right question first', 'First ask what you have to learn from. With answers, it’s classification or regression. Without answers, it’s clustering. With a goal and rewards, it’s reinforcement learning. With a hidden part, it’s self-supervised. And if a simple rule works, use the rule.') : three(1))); }); };
    one(0);
  },
});
