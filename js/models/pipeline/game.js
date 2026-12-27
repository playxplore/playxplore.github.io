// The game of Pipelines and data leakage: find the guilty step, build a clean pipeline, and throw out the columns from the future.
import { h, game, frame, checks, wait } from '../kit.js';
const CASES = [
  { what: 'The model predicts returns, and gets 99%.', steps: [['Load 10,000 sold watches', 0, 'Loading data isn’t a leak.'], ['Split into training and test', 0, 'The split comes early. That’s right.'], ['Add the column “refund paid”', 1, 'The refund is paid after the watch came back. The column nearly is the answer.'], ['Train a forest', 0, 'The training itself is fine. Look at what goes in.']] },
  { what: 'The scores fall from 88% to 71% in real use.', steps: [['Load the table', 0, 'Nothing is learned here yet.'], ['Fill empty cells with the mean of all rows', 1, 'This mean contains the test rows. It’s learned before the split.'], ['Split into training and test', 0, 'The split is right, but it’s too late for the step before it.'], ['Train and test', 0, 'Look at what happened before the split.']] },
  { what: 'Rare faults: recall is 97% in the test, and 40% in the shop.', steps: [['Load the table', 0, 'That’s only loading.'], ['Copy the faulty rows ten times', 1, 'The copies land in the training and in the test. The model has already seen the test rows.'], ['Mix all rows and split', 0, 'Mixing is fine. But what is being mixed here?'], ['Train with class weights', 0, 'Class weights are a good idea for rare cases.']] },
];
const STEPS = ['Split into training and test', 'Scale with the training part', 'Choose columns with the training part', 'Train the model', 'Measure on the test part'];
const COLUMNS = [['Length of the spring', 1], ['Noise at the final check', 1], ['Calls to the service', 0], ['Kind of the watch', 1], ['Date of the repair', 0], ['Stars in the review', 0]];
export const leaks = () => game({
  id: 'pipeline-leaks', title: 'Find the leak', how: 'Three projects look too good. Tap the step where something leaks. Then build a clean pipeline yourself, and check the columns.',
  start(api) {
    const f = frame(api, 3);
    const one = (k = 0) => { if (!k) f.part(1, ''); f.say(''); f.stage.replaceChildren(); f.buttons(); f.task(`Project ${k + 1} of 3. ${CASES[k].what} Tap the step with the leak.`); const list = CASES[k].steps, all = list.map(([t, bad, why], i) => h('button', { type: 'button', class: 'wm-step', onclick: (e) => { const b = e.currentTarget; if (!bad) { b.classList.add('wrong'); b.disabled = true; return f.lose(why); } all.forEach((q) => { q.disabled = true; }); b.classList.add('right'); if (k < 2) { f.right(); f.say(why, 'yes'); f.next('Next project', () => one(k + 1)); } else { f.win(why); f.next('Build a clean one', two); } } }, h('i', { 'aria-hidden': 'true', text: String(i + 1) }), t)); f.stage.append(h('div', { class: 'wm-steps' }, all)); };
    const two = () => {
      f.part(2, 'Tap the five steps in the right order.'); const order = [3, 1, 4, 0, 2]; let at = 0; const done = h('div', { class: 'wm-steps' }), all = order.map((i) => h('button', { type: 'button', class: 'wm-step', onclick: (e) => { if (i !== at) return f.lose([ 'Nothing may learn before the split.', 'First bring the columns to the same scale.', 'The model comes after the preparation.', 'Now the prepared data can go into the model.', 'Measuring comes last.'][at]); e.currentTarget.remove(); at++; done.append(h('p', { class: 'wm-step right' }, h('i', { 'aria-hidden': 'true', text: String(at) }), STEPS[i])); f.right(); if (at === 5) { f.win('Split first. After that, every step learns from the training part only. The pipeline does the three steps in the middle for you.'); f.next('Check the columns', three); } } }, STEPS[i]));
      f.show(done, h('div', { class: 'wm-steps' }, all));
    };
    const three = () => {
      f.part(3, 'You predict on the day of the sale whether a watch comes back. Which columns may stay?'); const pick = checks('Keep these columns', COLUMNS.map((c) => c[0]), COLUMNS.map((_, i) => i), () => {}); f.show(pick);
      f.next('Check', () => { const bad = COLUMNS.findIndex(([, ok], i) => pick.have.has(i) !== !!ok); if (bad >= 0) return f.lose(COLUMNS[bad][1] ? `“${COLUMNS[bad][0]}” is known on the day of the sale. You can keep it.` : `“${COLUMNS[bad][0]}”: does anybody know that on the day of the sale?`); pick.lock(true); f.win('Three columns stay. The other three are only known after the watch came back.'); f.next('See the result', () => f.end('No more leaks', 'Data leakage means that the model learns something it won’t have later. Split first, put every step that learns into a pipeline, and use only columns that are known at the moment of the prediction.')); });
    };
    one();
  },
});
