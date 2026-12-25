// The game of level 9: answer messages as the server, put a conversation in order, and find the line that's wrong. What a wrong message gets back comes from js/rail/mcp.js.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, sorter, listing } from '../kit.js';
import { mcpServer, mcpClient, show } from '../mcp.js';

const COME = [
  [7, 'tools/list', {}, ['{ "id": 7, "result": { "tools": [ … ] } }', '{ "id": 1, "result": { "tools": [ … ] } }', '{ "id": 7, "result": "12 minutes late" }'], 0, 'The same number as the question, and the list it asked for.'],
  [8, 'tools/call', { name: 'get_train', arguments: { number: 2140 } }, ['{ "id": 8, "result": { "tools": [ … ] } }', '{ "id": 7, "result": "12 minutes late" }', '{ "id": 8, "result": "12 minutes late" }'], 2, 'It wants the tool to run, so it gets the result. And its number is 8.'],
  [9, 'tools/call', { name: 'get_train', arguments: { number: 9999 } }, ['{ "id": 9, "result": "On time" }', '{ "id": 9, "isError": true, "No train 9999. Try list_trains." }', 'No answer at all'], 1, 'Never make something up, and never stay silent. A clear error helps the AI.'],
  [10, 'tools/call', { name: 'fly', arguments: {} }, ['{ "id": 10, "error": "Unknown tool: fly" }', '{ "id": 10, "result": "OK" }', '{ "id": 10, "result": "12 minutes late" }'], 0, 'This tool doesn’t exist, so the message itself is wrong.'],
];
const TALK = ['Client: Which tools do you have?', 'Server: get_train, list_trains, send_message', 'The AI picks get_train and fills in 2140', 'Client: Please run get_train with 2140', 'Server: 12 minutes late', 'The AI writes: “Your train is 12 minutes late.”'];
// [what to look for, how the message is changed, the wrong line, why]
const WRONG = [
  ['The server says it doesn’t know what to do.', (m) => ({ ...m, method: 'tools/run' }), 'tools/run', 'It’s called tools/call. Every letter counts.'],
  ['The server says a value has the wrong kind.', (m) => ({ ...m, params: { ...m.params, arguments: { number: 'late' } } }), '"late"', 'The tool wants a number, such as 2140. This is a word.'],
  ['The server doesn’t know this tool.', (m) => ({ ...m, params: { ...m.params, name: 'getTrain' } }), 'getTrain', 'In the list it’s called get_train. A name must be the same, letter by letter.'],
];
export const serve = () => game({
  id: 'wire-serve', title: 'Be the server', how: 'Messages come in, and you answer them. Then put a whole conversation in order, and find three mistakes.',
  start(g) {
    const f = frame(g, 3), says = () => h('div', { class: 'rw-said', role: 'status' }); one(0);
    function one(i) { const [id, method, params, opts, good, why] = COME[i], said = says(); if (!i) f.part(1, 'You’re the server. How do you answer this message?'); f.tell(`Message ${i + 1} of ${COME.length}`); f.row();
      f.show(listing(show({ id, method, params }), 'A message for you'), f.ask(opts.map((t, j) => [t, j === good]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : 'Not quite.'}** ${why}`)); f.next(i + 1 < COME.length ? 'Next message' : 'On to part 2', () => (i + 1 < COME.length ? one(i + 1) : two())); }, 'mono'), said, P('The answers are shortened, so that you can read them quickly.', 'rw-small')); }
    function two() { f.part(2, 'Mira asks: “Is my train late?” What happens, step by step? Tap what comes first.'); f.fresh(); let slips = 0; f.show(sorter(TALK, shuffle([0, 1, 2, 3, 4, 5]), { wrong: () => { slips++; f.lose('Not yet. What has to be known before that?'); }, done: () => { f.win('That’s the whole conversation.'); if (slips < 2) f.add(1); f.next('On to part 3', () => three(0)); } })); }
    function three(i) {
      const [hint, change, bad, why] = WRONG[i], server = mcpServer(), m = change(mcpClient(server).message('tools/call', { name: 'get_train', arguments: { number: 2140 } })), said = says(); let done = false; if (!i) f.part(3, `${hint} Tap the line that’s wrong.`); else f.say(`${hint} Which line is wrong?`); f.tell(`Mistake ${i + 1} of ${WRONG.length}`); f.row(); f.fresh();
      const lines = show(m, true).map((t) => h('button', { type: 'button', class: 'ln', text: t, onclick: (e) => { if (done) return; const b = e.currentTarget; if (t.includes(bad)) { done = true; b.classList.add('on'); f.win('That’s the one.'); said.replaceChildren(P(why)); f.next(i + 1 < WRONG.length ? 'Next mistake' : 'See your result', () => (i + 1 < WRONG.length ? three(i + 1) : end())); } else { b.classList.add('off'); f.lose('This line is fine. Read the answer of the server again.'); } } })), r = server.send(m);
      f.show(h('div', { class: 'rw-two' }, h('figure', { class: 'rw-listing' }, h('figcaption', { text: 'The message' }), h('div', { class: 'lines' }, lines)), h('div', {}, listing(show(r, true), 'What comes back'), said)));
    }
    const end = () => f.end(9, 'You speak MCP', 'The messages got through', 'server/discover, tools/list, tools/call: that’s most of MCP. An answer has the same id as its request, exact names, and honest errors.');
  },
});
