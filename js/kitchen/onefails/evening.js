// The game of level 14: what can you still serve, does it belong together or not, what does the program print, and how do you treat the results?
import { h } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { code, language, onLanguage, tabs } from '../code.js';
import { rounds, order, variants, sorter, several } from '../level.js';
import { pic, at, pot, bowl } from '../draw.js';

const PLAN = 'Aiko: 1 second\nBen: 2 seconds, and burns\nChen: 3 seconds';
const LINES = { all: { py: 'bowls = await asyncio.gather(aiko(), ben(), chen())', ts: 'const bowls = await Promise.all([aiko(), ben(), chen()]);' }, keep: { py: 'results = await asyncio.gather(\n    aiko(), ben(), chen(), return_exceptions=True)', ts: 'const results = await Promise.allSettled([aiko(), ben(), chen()]);' }, group: { py: 'async with asyncio.TaskGroup() as group:\n    for cook in (aiko, ben, chen):\n        group.create_task(cook())', ts: 'try {\n  await Promise.all([aiko(signal), ben(signal), chen(signal)]);\n} catch (error) {\n  stop.abort();\n  throw error;\n}' } };
const shown = (m) => () => { const place = h('div', { class: 'kn-one-code' }), put = () => place.replaceChildren(code(LINES[m][language()])), bar = h('div', { class: 'kn-bar-top' }, tabs()); put(); onLanguage(bar, put); return [bar, h('p', { class: 'kn-shown no-voice kn-plan', text: PLAN }), place]; };
const CARDS = [
  ['Book a flight and a hotel for one trip', true, 'A hotel without a flight is no trip. If one fails, take the other one back.'], ['Take money from one account and put it into another', true, 'Half of it would be a disaster. Both, or neither.'], ['Read the password and the settings before the app starts', true, 'Without one of the two, the app can’t start anyway.'], ['Ask three rooms for a key to the same door: door, code and alarm', true, 'You only get in with all three.'],
  ['The weather for nine cities', false, 'Eight cities are still useful. Just say which one is missing.'], ['Small pictures for a gallery', false, 'One empty frame is better than no gallery.'], ['Translate the menu into five languages', false, 'Four menus are ready to print. The fifth one comes later.'], ['Send a newsletter to a hundred guests', false, 'One wrong address mustn’t stop the other ninety-nine.'],
];
const TREAT = {
  py: [['good = [r for r in results if not isinstance(r, Exception)]\nbad = [r for r in results if isinstance(r, Exception)]\nserve(good)\nfor error in bad:\n    report(error)', 1], ['good = [r for r in results if not isinstance(r, Exception)]\nserve(good)', 0, 'The good ones get served, but the errors vanish without a word. You know that from level 11.'], ['for r in results:\n    serve(r)', 0, 'With return_exceptions, the errors are in the list, too. Here, a guest gets an error in the bowl.']],
  ts: [['const good = results.filter((r) => r.status === "fulfilled");\nconst bad = results.filter((r) => r.status === "rejected");\nserve(good.map((r) => r.value));\nfor (const r of bad) report(r.reason);', 1], ['const good = results.filter((r) => r.status === "fulfilled");\nserve(good.map((r) => r.value));', 0, 'The good ones get served, but the errors vanish without a word. You know that from level 11.'], ['for (const r of results) serve(r);', 0, 'allSettled gives you a note about each result, not the bowl itself. And the errors are in the list, too.']],
};
export const evening = (data) => game({
  id: 'onefails-evening', title: 'Save the evening', how: 'One of several tasks fails: a dish burns. Find out which results you can still use, and decide when it’s better to stop everything.',
  start(api) {
    const r = rounds(api, 4);
    r.part(1, ''); several(r, [
      [shown('keep'), 'Three bowls are cooking, and Ben’s burns. This program waits for the results. What do you know after three seconds?', [['Aiko’s and Chen’s bowls are ready, and Ben’s has burnt', 1], ['Only that something has burnt', 0], ['Nothing, the program has crashed', 0]], 'Everybody gets to finish. Then there’s one result for each: a bowl or an error.'],
      [shown('all'), 'The same evening, another program. What do you get from this line?', [['Aiko’s bowl, because it was ready before', 0], ['Aiko’s and Chen’s bowls', 0], ['Ben’s error, and no bowl at all', 1]], 'The error jumps out after two seconds. Even Aiko’s bowl, which was ready, is lost.'],
      [shown('group'), 'And now this one. What happens to Chen’s ramen, which needs three seconds?', [['It gets finished and served', 0], ['It gets stopped after two seconds', 1], ['It cooks on, and nobody picks it up', 0]], 'As soon as Ben’s pot burns, everything that’s still running gets stopped. No gas is wasted.'],
    ], 'Together or alone?', () => two());
    const two = () => { r.part(2, 'One part fails. Is the rest still worth something, or does it only make sense together?'); sorter(r, CARDS, [['All or nothing', pic('', at(112, 104, pot({ hot: false }), 1), at(212, 104, pot({ hot: false }), 1))], ['Keep the rest', pic('', at(112, 104, bowl, 1), at(212, 104, bowl, 1))]], (got) => { r.add(got >= 7 ? 3 : got >= 5 ? 2 : 1); three(); }, 'Read a program'); };
    const three = () => { r.part(3, 'This program keeps the rest. What does it print? Tap the lines from first to last.'); const put = () => { const run = data.runs[`onefails-keep.${language()}`]; r.row(); r.show(h('div', { class: 'kn-bar-top' }, tabs()), h('div', { class: 'kn-guess' }, code(run.code), order(run.out.map((x) => x[1]), { right: r.right, wrong: r.wrong, done: (bad) => { r.add(bad === 0 ? 2 : bad < 3 ? 1 : 0); r.say('Right. First, everybody finishes. Then the results come in the order in which you asked for them, and Ben’s error has its place in between.'); r.next('One last thing', four); } }))); onLanguage(r.stage.firstChild, put); }; put(); };
    const four = () => { r.part(4, 'You’ve got a list of results, some good and some bad. Which program treats it best?'); variants(r, TREAT, { yes: 'Yes. The good ones go to the guests, and every error gets reported.', next: 'See the result', after: () => r.end(10, 'The evening is saved', 'Most guests are happy', 'If every part is useful on its own, keep the rest and report what’s missing. If it only makes sense together, stop the others at once. But decide it yourself, and don’t leave it to chance.') }); };
  },
});
