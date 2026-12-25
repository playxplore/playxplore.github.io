// The game of level 6: who does what, describe the tools, then fill in calls. The tool is picked by match.js (it counts words), and the calls run against js/rail/railway.js.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, code, answer } from '../kit.js';
import { railway, CODES } from '../railway.js';
import { choose } from './match.js';

const WHO = [['Understands that “my train” means the 21:40', 0, 'The AI reads the conversation. That’s what it’s good at.'], ['Sends GET /trains/2140 to the railway', 1, 'The AI can’t send anything. It writes a call, and the app sends it.'], ['Writes { "tool": "get_train", "number": 2140 }', 0, 'It’s only text, so the AI can write it.'], ['Checks if this AI may use the tool at all', 1, 'Rules belong in a normal program. An AI can be talked into things.']];
export const TOOLS = [
  ['get_train', ['Does train things.', 'How late one train is, and which platform it leaves from.', 'Knows everything: trains, stations, times, messages.']],
  ['list_trains', ['Gets data.', 'How late trains are tonight.', 'Which trains go to a place tonight, and when they leave.']],
  ['send_message', ['Sends a short text to a person. Use it to tell or write somebody something.', 'Sends.', 'For trains that are late: a message.']],
];
export const ASKED = [['How late is the 21:40?', 0], ['Which platform does the 22:05 leave from?', 0], ['Which trains go to Norrholm tonight?', 1], ['Tell Mira: I’m on my way', 2], ['When do trains leave for Vesterby tonight?', 1], ['Write Jon a text: see you at ten', 2]];
const J = { 'Content-Type': 'application/json' }, VALUES = ['{ "number": 2230 }', '{ "to": "Vesterby" }', '{ "to": "Mira", "text": "Platform 3" }', '{ "number": "late" }'];
const CALLS = [['Is the 22:30 late?', 0, 0], ['Which trains go to Vesterby?', 1, 1], ['Tell Mira: platform 3', 2, 2]], NAMES = TOOLS.map(([n]) => n);
function run(tool, v) {      // what each tool does with the values it gets
  const rail = railway(); if (tool === 0) return v.number === undefined ? { status: 400, body: { error: 'number is missing' } } : rail.call({ path: `/trains/${v.number}` });
  if (tool === 1) return v.to === undefined ? { status: 400, body: { error: 'to is missing' } } : rail.call({ path: `/stations/${v.to}` }); return rail.call({ method: 'POST', path: '/messages', headers: J, body: JSON.stringify(v) });
}
export const signs = () => game({
  id: 'aitool-signs', title: 'Write the signs', how: 'Who does what? Then describe three tools so well that nobody mixes them up, and fill in the calls.',
  start(g) {
    const f = frame(g, 3); one(0);
    function one(i) {
      const [t, good, why] = WHO[i]; if (!i) f.part(1, 'Who does this: the AI or the app?'); f.tell(`Job ${i + 1} of ${WHO.length}`); f.row(); const said = h('div', { class: 'rw-said', role: 'status' });
      f.show(h('p', { class: 'rw-wish' }, h('small', { text: 'The job' }), h('b', { text: t })), f.ask(['The AI', 'The app'].map((x, j) => [x, j === good]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : `No, that’s ${good ? 'the app' : 'the AI'}.`}** ${why}`)); f.next(i + 1 < WHO.length ? 'Next job' : 'On to part 2', () => (i + 1 < WHO.length ? one(i + 1) : two())); }, 'half'), said);
    }
    function two() {
      f.part(2, 'Choose a description for each tool. Then six people ask something, and only your text decides who gets the question.'); const pick = [0, 0, 0], out = h('div', { class: 'rw-asked', role: 'status' }); let done = false, tries = 0;
      const cards = TOOLS.map(([name, list], t) => { const all = list.map((d, j) => h('button', { type: 'button', class: 'rw-desc', 'aria-pressed': String(!j), text: d, onclick: () => { if (done) return; pick[t] = j; all.forEach((b, k) => b.setAttribute('aria-pressed', String(k === j))); out.replaceChildren(); } })); return h('div', { class: 'rw-tool' }, code(name), all); });
      const go = btn('Let them ask', () => {
        const res = ASKED.map(([q, want]) => ({ q, want, ...choose(q, TOOLS.map(([, l], t) => l[pick[t]])) })), n = res.filter((r) => r.tool === r.want).length; tries++;
        out.replaceChildren(h('ul', {}, res.map((r) => h('li', { class: r.tool === r.want ? 'right' : 'wrong' }, h('span', { text: r.q }), h('b', { text: r.tool < 0 ? 'can’t decide' : NAMES[r.tool] })))));
        if (n === 6) { done = true; go.disabled = true; f.win('Six of six. Everybody lands in the right place.'); f.add(tries < 3 ? 2 : 1); f.next('On to part 3', () => three(0)); } else f.lose(`${n} of 6 landed in the right place. Which description is too short, too wide or simply wrong?`);
      }, 'go');
      f.fresh(); f.show(h('div', { class: 'rw-tools' }, cards), h('div', { class: 'row' }, go), out, P('In this game the words in your text are counted, and nothing more. A real AI understands far more. But it also has only your text to go by.', 'rw-small'));
    }
    function three(i) {
      const [q, tool, vals] = CALLS[i], pick = [null, null], said = h('div', { class: 'rw-said', role: 'status' }); if (!i) f.part(3, 'Be the AI. Write the call for this question.'); else f.say('And the call for this one?'); f.tell(`Call ${i + 1} of ${CALLS.length}`); f.row(); f.fresh(); let done = false;
      const rows = [NAMES, VALUES].map((list, r) => { const all = list.map((t, j) => h('button', { type: 'button', class: 'rw-piece', 'aria-pressed': 'false', text: t, onclick: () => { if (done) return; pick[r] = j; all.forEach((b, k) => b.setAttribute('aria-pressed', String(k === j))); go.disabled = pick.includes(null); } })); return h('div', { class: 'rw-pieces' }, h('span', { text: r ? 'Values' : 'Tool' }), h('div', {}, all)); });
      const go = btn('Run it', () => { const r = run(pick[0], JSON.parse(VALUES[pick[1]])), ok = pick[0] === tool && pick[1] === vals; said.replaceChildren(answer(r, CODES), P(ok ? 'The call fits, and the AI can answer now.' : r.status < 300 ? 'That worked, but it doesn’t answer the question.' : 'The program sends the error back. The AI reads it and tries again. So do you.')); if (ok) { done = true; go.disabled = true; f.win('That’s the call.'); f.next(i + 1 < CALLS.length ? 'Next question' : 'See your result', () => (i + 1 < CALLS.length ? three(i + 1) : end())); } else f.lose('Not quite. Read the answer.'); }, 'go'); go.disabled = true;
      f.show(h('p', { class: 'rw-wish' }, h('small', { text: 'Somebody asks' }), h('b', { text: q })), h('div', { class: 'rw-two' }, h('div', {}, rows, h('div', { class: 'row' }, go)), said));
    }
    const end = () => f.end(10, 'Clear signs, clear calls', 'The signs are up', 'This is tool calling: the AI picks a tool by its description, and your app runs it. Say what it does, when to use it, and nothing it doesn’t do.');
  },
});
