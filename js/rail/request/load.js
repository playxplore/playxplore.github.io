// The game of level 2: load the train, get a message through to Mira, and find the wrong part. The answers come from js/rail/railway.js.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, code, http, answer, PARTS } from '../kit.js';
import { railway, CODES } from '../railway.js';
import { strip } from '../scene.js';

const PIECES = [['/trains/2140', 1, 'It says what you ask about.'], ['Content-Type: application/json', 2, 'A note about the load: a name, a colon, a value.'], ['POST', 0, 'It says what you want to do.'], ['{ "to": "Mira" }', 3, 'That’s data. It’s what you hand over.'], ['Accept: application/json', 2, 'A note: please answer in JSON.'], ['GET', 0, 'It says what you want: give me something.']];
const J = 'application/json', ROWS = [['Method', ['GET', 'POST', 'DELETE']], ['Address', ['/trains', '/mira', '/messages']], ['Header', ['no header', 'Content-Type: text/plain', `Content-Type: ${J}`]], ['Body', ['Tell Mira it’s late!', '{ "to": "Mira" }', '{ "to": "Mira", "text": "12 minutes late" }']]];
const BROKEN = [
  [{ method: 'GET', path: '/train/2140', headers: { Accept: J } }, 1, 'One letter is missing: /trains, not /train. A program doesn’t guess.'],
  [{ method: 'POST', path: '/messages', headers: { 'Content-Type': J }, body: '{ "to": "Mira" }' }, 3, 'The load has no text in it.'],
  [{ method: 'POST', path: '/trains/2140', headers: { Accept: J } }, 0, 'You only want to read about this train. That’s a GET.'],
];
export const load = () => game({
  id: 'request-load', title: 'Load the train', how: 'Put every piece where it belongs. Then get a message through to Mira, and find out what’s wrong with three broken requests.',
  start(g) {
    const f = frame(g, 3); one(0);
    function one(i) {
      const [piece, good, why] = PIECES[i]; if (!i) f.part(1, 'Which part of a request is this?'); f.tell(`Piece ${i + 1} of ${PIECES.length}`); f.row(); const said = h('div', { class: 'rw-said', role: 'status' });
      f.show(h('div', { class: 'rw-slip' }, h('small', { text: 'This piece' }), code(piece)), f.ask(PARTS.map((p, j) => [p, j === good]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : `No, it’s the ${PARTS[good].toLowerCase()}.`}** ${why}`)); f.next(i + 1 < PIECES.length ? 'Next piece' : 'On to part 2', () => (i + 1 < PIECES.length ? one(i + 1) : two())); }, 'four'), said);
    }
    function two() {
      f.part(2, 'Tell Mira that her train is 12 minutes late. If something is wrong, the program says what.'); const pick = [0, 0, 0, 0], land = strip(['Your app', 'Messages']), said = h('div', { class: 'rw-said', role: 'status' }), view = h('div'), rail = railway(); let sends = 0, busy = false, done = false;
      const make = () => ({ method: ROWS[0][1][pick[0]], path: ROWS[1][1][pick[1]], headers: pick[2] ? { 'Content-Type': ROWS[2][1][pick[2]].slice(14) } : {}, body: ROWS[3][1][pick[3]] }), show = () => view.replaceChildren(http(make()));
      const rows = ROWS.map(([name, list], r) => { const all = list.map((t, j) => h('button', { type: 'button', class: 'rw-piece', 'aria-pressed': String(!j), text: t, onclick: () => { if (busy || done) return; pick[r] = j; all.forEach((b, k) => b.setAttribute('aria-pressed', String(k === j))); show(); } })); return h('div', { class: 'rw-pieces' }, h('span', { text: name }), h('div', {}, all)); });
      const go = btn('Send', async () => {
        if (busy || done) return; busy = true; go.disabled = true; sends++; said.replaceChildren(); const q = make(), r = rail.call(q); await land.carry(`${q.method} ${q.path}`); await land.carry(String(r.status), true, r.status === 201 ? 'good' : 'bad'); busy = false; go.disabled = false; if (!said.isConnected) return; said.replaceChildren(answer(r, CODES));
        if (r.status === 201) { done = true; go.disabled = true; f.add(sends < 6 ? 4 : sends < 9 ? 3 : 2); g.right(); f.say('It arrived! Mira can read it now.'); f.next('On to part 3', () => three(0)); } else { g.wrong(); f.say(r.status === 200 ? 'It worked, but this only asks for trains. Mira still knows nothing.' : 'Not yet. Read what the program says, then change that part.'); }
      }, 'go');
      show(); f.show(land.place, h('div', { class: 'rw-two' }, h('div', {}, rows), h('div', {}, view, h('div', { class: 'row' }, go), said)));
    }
    function three(i) {
      const [req, bad, why] = BROKEN[i], r = railway().call(req); if (!i) f.part(3, 'Something is wrong here. Tap the part that has to change.'); else f.say('And here? Tap the part that has to change.'); f.tell(`Request ${i + 1} of ${BROKEN.length}`); f.row(); f.fresh(); let done = false;
      const said = h('div', { class: 'rw-said', role: 'status' }), box = h('div', { class: 'rw-two' }, h('div', {}, h('small', { class: 'rw-cap', text: 'Your request' }), http(req, { pick: (p) => { if (done) return; if (p === bad) { done = true; f.win('Found it.'); box.querySelectorAll(`.p${bad}`).forEach((b) => b.classList.add('on')); said.replaceChildren(P(why)); f.next(i + 1 < BROKEN.length ? 'Next request' : 'See your result', () => (i + 1 < BROKEN.length ? three(i + 1) : end())); } else f.lose('That part is fine. Read the answer again.'); } })), h('div', {}, h('small', { class: 'rw-cap', text: 'The answer' }), answer(r, CODES)));
      f.show(box, said);
    }
    const end = () => f.end(13, 'Everything arrived', 'The message got through', 'Method, address, headers, body: every request in the world has this form. If one part is wrong, the answer usually tells you which.');
  },
});
