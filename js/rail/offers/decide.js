// The game of level 10: tool, resource or prompt? Then send the right message; js/rail/mcp.js answers.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, listing } from '../kit.js';
import { mcpServer, mcpClient, show } from '../mcp.js';

const KIND = ['Tool', 'Resource', 'Prompt'], A = ['a tool', 'a resource', 'a prompt'];
const SORT = [
  ['Send a message to somebody', 0, 'It does something in the world.'], ['The rules for travelling with a bike, as a text', 1, 'You read it, and nothing changes.'], ['“Write a complaint about train …”, chosen from a menu', 2, 'A ready-made text with a gap, and a person picks it.'], ['Book a seat', 0, 'Something changes: one seat less.'],
  ['The map of the station', 1, 'It’s there to be looked at.'], ['Look up how late a train is right now', 0, 'The AI decides in the middle of the talk that it needs this.'], ['“/weekly_report”, which you start every Friday', 2, 'You decide when. The text is always the same.'],
];
const WANT = [
  ['The AI wants to know how late the 21:40 is.', [['tools/list', {}], ['tools/call', { name: 'get_train', arguments: { number: 2140 } }], ['resources/read', { uri: 'rail://timetable/tonight' }]], 1, 'It runs a tool. In the timetable there’s only the planned time, and nothing about being late.'], ['The app wants to show tonight’s timetable next to the chat.', [['prompts/get', { name: 'plan_trip', arguments: { to: 'Norrholm' } }], ['resources/read', { uri: 'rail://timetable/tonight' }], ['tools/call', { name: 'send_message', arguments: { to: 'Mira', text: 'timetable' } }]], 1, 'The app reads a resource. Nothing is run, and nobody gets a message.'],
  ['Mira picks “plan_trip” from the menu.', [['prompts/get', { name: 'plan_trip', arguments: { to: 'Norrholm' } }], ['prompts/list', {}], ['tools/call', { name: 'plan_trip', arguments: { to: 'Norrholm' } }]], 0, 'The server fills in the gap and sends the finished text back.'],
];
export const decide = () => game({
  id: 'offers-decide', title: 'Who decides?', how: 'Sort seven things a server could offer. Then choose the message that gets the right one.',
  start(g) {
    const f = frame(g, 2), says = () => h('div', { class: 'rw-said', role: 'status' }); one(0);
    function one(i) { const [t, good, why] = SORT[i], said = says(); if (!i) f.part(1, 'What would you make of this: a tool, a resource or a prompt?'); f.tell(`Thing ${i + 1} of ${SORT.length}`); f.row(); f.show(h('p', { class: 'rw-wish' }, h('small', { text: 'A server wants to offer' }), h('b', { text: t })), f.ask(KIND.map((x, j) => [x, j === good]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : `Better ${A[good]}.`}** ${why}`)); f.next(i + 1 < SORT.length ? 'Next thing' : 'On to part 2', () => (i + 1 < SORT.length ? one(i + 1) : two(0))); }, 'three'), said); }
    function two(i) {
      const [t, opts, good, why] = WANT[i], said = says(), client = mcpClient(mcpServer()); let done = false; if (!i) f.part(2, `${t} Which message is right?`); else f.say(`${t} Which message is right?`); f.tell(`Wish ${i + 1} of ${WANT.length}`); f.row(); f.fresh();
      const all = opts.map(([m, p], j) => h('button', { type: 'button', class: 'rw-try', text: `${m}${p.name ? ` ${p.name}` : ''}`, onclick: (e) => { if (done) return; const { r } = client.ask(m, p); said.replaceChildren(P(`**${j === good ? 'That’s it.' : 'This is what you get:'}** ${j === good ? why : 'Not what was needed.'}`), listing(show(r, true), 'The answer')); if (j === good) { done = true; f.win(t); f.next(i + 1 < WANT.length ? 'Next wish' : 'See your result', () => (i + 1 < WANT.length ? two(i + 1) : end())); } else { f.lose(`${t} Try another message.`); e.currentTarget.disabled = true; } } }));
      f.show(h('div', { class: 'rw-tries' }, all), said);
    }
    const end = () => f.end(10, 'Clear who decides', 'Everything sorted', 'If it does something, it’s a tool. If it’s there to be read, it’s a resource. If a person picks it from a menu, it’s a prompt.');
  },
});
