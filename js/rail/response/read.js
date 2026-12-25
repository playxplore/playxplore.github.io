// The game of level 3: find values in an answer, decide whose turn it is, and tell the visitor of an app the truth.
import { h, P } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, json, code, kind } from '../kit.js';
import { CODES } from '../railway.js';

export const TRIP = { train: 2140, to: 'Norrholm', late: 12, food: false, stops: [{ name: 'Arvendal', at: '21:52' }, { name: 'Vesterby', at: '22:30' }, { name: 'Norrholm', at: '23:05' }] };
const FIND = [['How many minutes late is the train?', 'late'], ['When does it stop in Vesterby?', 'stops[1].at'], ['Can you buy food on this train?', 'food'], ['Where does it stop first?', 'stops[0].name']];
const TURNS = ['It worked', 'I change my request', 'I wait and try again'];
// [status, what was sent, whose turn, why]
const CASES = [
  [200, 'You asked for all trains.', 0, '2 means it worked.'], [404, 'You asked for /train/2140.', 1, 'The address is wrong: it’s /trains. Sending it again changes nothing.'], [503, 'You asked for all trains.', 2, 'It’s their problem, and it may be over in a minute.'], [201, 'You sent a message to Mira.', 0, '201 means: something new was made. Mira’s message.'],
  [400, 'You sent a message without text.', 1, 'The program can’t do anything with it. Add the text.'], [401, 'You sent a message without a key.', 1, 'Nobody knows who you are. You need a key, and level 4 is about that.'], [429, 'You asked 500 times in one minute.', 2, 'A 4, so it’s about you. But the request itself is fine: you’re just too fast. Slow down and try later.'], [500, 'You asked for one train.', 2, 'Their program broke. You can’t repair it from here.'],
];
const TRUTH = [
  [503, 'The railway’s computer doesn’t answer. What does your app show?', [['The 21:40 is on time', 0], ['We can’t reach the railway right now', 1], ['There are no trains today', 0]], 'No answer isn’t the same as good news. An honest app says that it doesn’t know.'],
  [200, 'The answer says "late": 0. What does your app show?', [['The train is on time', 1], ['The train is 0 minutes late', 0], ['Something went wrong', 0]], 'The number is fine for a program. People want to read it in words.'],
];
export const read = () => game({
  id: 'response-read', title: 'What came back?', how: 'Find the right value in an answer. Then decide what to do when a number comes back, and what your app should tell people.',
  start(g) {
    const f = frame(g, 3); one(0);
    function one(i) {
      const [q, path] = FIND[i]; if (!i) f.part(1, q); else f.say(q); f.tell(`Question ${i + 1} of ${FIND.length}`); f.row(); f.fresh(); let done = false; const said = h('div', { class: 'rw-said', role: 'status' }, P('Tap the value in the answer.', 'rw-dim'));
      const box = json(TRIP, (p, v, b) => { if (done) return; if (p === path) { done = true; b.classList.add('on'); f.win(q); said.replaceChildren(P('**That’s the one.** A program gets there like this:'), code(`answer.${p}`, 'big')); f.next(i + 1 < FIND.length ? 'Next question' : 'On to part 2', () => (i + 1 < FIND.length ? one(i + 1) : two(0))); } else { f.lose(q); b.classList.add('off'); said.replaceChildren(P(`**That’s ${p.replace(/\[\d\]/, '').replace('.', ', ')}.** Look at the names next to the values.`)); } });
      f.show(h('div', { class: 'rw-two' }, box, said));
    }
    function two(i) {
      const [status, what, good, why] = CASES[i]; if (!i) f.part(2, 'This number came back. What now?'); f.tell(`Answer ${i + 1} of ${CASES.length}`); f.row(); const said = h('div', { class: 'rw-said', role: 'status' });
      f.show(h('div', { class: 'rw-code-card' }, h('b', { text: String(status) }), h('div', {}, h('span', { text: CODES[status] }), P(what))), f.ask(TURNS.map((t, j) => [t, j === good]), (ok) => { f.stage.querySelector('.rw-code-card').classList.add(kind(status)); said.replaceChildren(P(`**${ok ? 'Right.' : 'Not quite.'}** ${why}`)); f.next(i + 1 < CASES.length ? 'Next answer' : 'On to part 3', () => (i + 1 < CASES.length ? two(i + 1) : three(0))); }, 'three'), said);
    }
    function three(i) {
      const [status, q, opts, why] = TRUTH[i]; if (!i) f.part(3, 'People don’t want to read numbers. What does your app tell them?'); f.tell(`Screen ${i + 1} of ${TRUTH.length}`); f.row(); const said = h('div', { class: 'rw-said', role: 'status' });
      f.show(h('div', { class: `rw-code-card ${kind(status)}` }, h('b', { text: String(status) }), h('div', {}, P(q))), f.ask(opts.map(([t, ok]) => [t, !!ok]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : 'Better not.'}** ${why}`)); f.next(i ? 'See your result' : 'Next screen', () => (i ? end() : three(1))); }, 'three'), said);
    }
    const end = () => f.end(14, 'You read answers like a program', 'Most answers make sense to you now', 'First the status code: 2xx worked, 4xx is a mistake on your side, 5xx one on theirs. Then the JSON: walk along the names until you reach the value you need.');
  },
});
