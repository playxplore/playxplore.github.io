// The game of level 5: choose the method, decide what to do when the line drops, and give jobs a number. What happens to Mira is worked out by js/rail/railway.js.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, http, code } from '../kit.js';
import { railway } from '../railway.js';
import { strip } from '../scene.js';

const J = { 'Content-Type': 'application/json' }, M = ['GET', 'POST', 'PUT', 'DELETE'], msg = (text, more) => ({ method: 'POST', path: '/messages', headers: { ...J, ...more }, body: `{ "to": "Mira", "text": "${text}" }` });
const WISHES = [['How late is the 21:40?', 0, 'You only want to read.'], ['Mira’s alarm should be at 21:50.', 2, 'The alarm gets a value. It doesn’t matter what was there before.'], ['Send Mira a new message.', 1, 'Something new is added.'], ['Take message 3 away again.', 3, 'Something is removed.']];
// [request, may you send it again at once?, what happens]
const DROPS = [
  [{ path: '/trains/2140' }, 1, () => 'You read the same thing twice. Nothing changed.'], [msg('Your train is late'), 0, (s) => `If you send it again, Mira gets ${s.messages.length} messages. Look first if it arrived.`], [{ method: 'PUT', path: '/alarms/Mira', headers: J, body: '{ "time": "21:50" }' }, 1, (s) => `The alarm is at ${s.alarms.Mira}, once or twice.`],
  [msg('I bought you a ticket'), 0, (s) => `It says so ${s.messages.length} times now, and Mira thinks you bought two. Look first.`], [msg('Platform 4!', { 'Idempotency-Key': 'job-88' }), 1, (s) => `It has an order number. So Mira gets ${s.messages.length} message, no matter how often you send it.`], [{ method: 'DELETE', path: '/messages/1' }, 1, () => 'The second time says 404, because it’s already gone. That’s what you wanted.'],
];
export const drops = () => game({
  id: 'repeat-drops', title: 'The line drops', how: 'Choose the right method. Then the line drops, again and again: what may you send a second time?',
  start(g) {
    const f = frame(g, 3); one(0);
    function one(i) {
      const [wish, good, why] = WISHES[i]; if (!i) f.part(1, 'Which method fits?'); f.tell(`Wish ${i + 1} of ${WISHES.length}`); f.row(); const said = h('div', { class: 'rw-said', role: 'status' });
      f.show(h('p', { class: 'rw-wish' }, h('small', { text: 'You want' }), h('b', { text: wish })), f.ask(M.map((t, j) => [t, j === good]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : `Not quite: ${M[good]}.`}** ${why}`)); f.next(i + 1 < WISHES.length ? 'Next wish' : 'On to part 2', () => (i + 1 < WISHES.length ? one(i + 1) : two(0))); }, 'four'), said);
    }
    function two(i) {
      const [req, again, tell] = DROPS[i], land = strip(['Your app', 'The program']), rail = railway(); if (!i) f.part(2, 'You sent this, and the line dropped. No answer. What do you do?'); f.tell(`Storm ${i + 1} of ${DROPS.length}`); f.row();
      const said = h('div', { class: 'rw-said', role: 'status' }), label = `${req.method || 'GET'} ${req.path}`; if (req.method === 'DELETE') rail.call(msg('x'));
      f.show(land.place, h('div', { class: 'rw-two' }, http(req), h('div', {}, f.ask([['Send it again at once', !!again], ['Look first if it arrived', !again]], (ok) => { rail.call(req); rail.call(req); said.replaceChildren(P(`**${ok ? 'Right.' : again ? 'You could, but you don’t have to.' : 'Careful!'}** ${tell(rail.state)}`)); f.next(i + 1 < DROPS.length ? 'Next storm' : 'On to part 3', () => (i + 1 < DROPS.length ? two(i + 1) : three())); }, 'two'), said)));
      (async () => { await land.carry(label); if (await land.carry('…', true, '', 0.5)) land.lose(); })();
    }
    function three() {
      f.part(3, 'Give every job a number, so that Mira gets each message exactly once.'); f.fresh(); const pick = [71, null, null], said = h('div', { class: 'rw-said', role: 'status' }), rows = [['“Your train is late”', 'No answer comes back.'], ['“Your train is late”', 'You send the same message again.'], ['“Platform 4 now”', 'Something new has happened.']]; let done = false;
      const line = ([t, why], i) => { const all = i ? [71, 72].map((n) => h('button', { type: 'button', class: 'rw-piece', 'aria-pressed': 'false', text: `job-${n}`, onclick: () => { if (done) return; pick[i] = n; all.forEach((b, j) => b.setAttribute('aria-pressed', String(71 + j === n))); go.disabled = pick.includes(null); } })) : [code('job-71')]; return h('li', {}, h('div', {}, h('b', { text: t }), h('span', { text: why })), h('div', { class: 'rw-tries' }, all)); };
      const go = btn('Send all three', () => { const rail = railway(); pick.forEach((n, i) => rail.call(msg(rows[i][0].slice(1, -1), { 'Idempotency-Key': `job-${n}` }))); const got = rail.state.messages.map((m) => m.text), ok = pick[1] === 71 && pick[2] === 72;
        said.replaceChildren(h('div', { class: 'rw-mira' }, h('b', { text: 'Mira’s phone' }), h('div', {}, got.map((t) => h('p', { text: t })))), P(ok ? 'The same job keeps its number, and a new job gets a new one.' : pick[2] === 71 ? 'The platform message is missing. It had the number of an old job, so the program thought: I’ve already done this.' : 'She has the same message twice. The second one had a new number, so the program took it for a new job.'));
        if (ok) { done = true; go.disabled = true; f.win('Each message once. Perfect.'); f.add(1); f.next('See your result', end); } else f.lose('Look at Mira’s phone. Something isn’t right.'); }, 'go'); go.disabled = true;
      f.show(h('div', { class: 'rw-two' }, h('div', {}, h('ol', { class: 'rw-jobs' }, rows.map(line)), h('div', { class: 'row' }, go)), said));
    }
    const end = () => f.end(12, 'No storm can confuse you', 'Mira got the most important ones', 'GET, PUT and DELETE are meant to be idempotent, so you can send them again. POST isn’t, unless it carries an idempotency key. Before you send again, ask: what if the first one did arrive?');
  },
});
