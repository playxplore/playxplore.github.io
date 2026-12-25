// The final boss of "How APIs and MCP work": six red signals between a question and its answer. Nothing here is played by heart:
// the requests run in js/rail/railway.js, the messages in js/rail/mcp.js, and the tools are picked by js/rail/aitool/match.js.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, http, answer, code, listing } from '../kit.js';
import { railway, CODES } from '../railway.js';
import { mcpServer, mcpClient, show } from '../mcp.js';
import { choose } from '../aitool/match.js';

const NAMES = ['The request', 'The key', 'The signs', 'The messages', 'The calls', 'The storm'], KEY = 'rail-7f3a', J = { 'Content-Type': 'application/json' };
const ASK = [['Method', ['POST', 'GET', 'PUT']], ['Address', ['/trains', '/stations/Norrholm', '/trains/2140']], ['The key', ['no key', 'in the address', 'in a header']]];
const MAY = ['read trains', 'send messages', 'set alarms', 'switch signals'], TRY = [{ path: '/trains' }, { method: 'POST', path: '/messages', headers: J, body: '{"to":"a","text":"b"}' }, { method: 'PUT', path: '/alarms/a', headers: J, body: '{"time":"b"}' }, { method: 'PUT', path: '/signals/7', headers: J, body: '{"show":"go"}' }];
export const SIGNS = [['get_train', ['Train info.', 'Everything about a trip: trains, weather, rain, snow, messages.', 'How late one train is, and which platform it leaves from.']], ['get_weather', ['What the weather will be at a place: rain, snow or sun.', 'Outside.', 'Tells you if a train is late because of the weather.']], ['send_message', ['Communication.', 'Sends a text to a person, to tell or write them something.', 'Which platform to tell people about.']]];
export const PEOPLE = [['How late is the 21:40?', 0], ['Which platform does my train leave from?', 0], ['Will it rain in Norrholm?', 1], ['Is there snow at the station?', 1], ['Tell Mira: see you soon', 2], ['Write Jon a text', 2]];
// [the message, which line is wrong, why]
const call = (over = {}, params = {}) => ({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_train', arguments: { number: 2140 }, ...params }, ...over });
const BROKEN = [[call({ method: 'tools/run' }), 'method', 'There’s no message called tools/run. It’s tools/call.'], [call({}, { arguments: { number: 'the 21:40' } }), 'arguments', 'The tool wants the number of the train, and it got words.'], [call({}, { name: 'train_info' }), 'name', 'This server has a get_train, and no train_info. The names come from the list, and nobody may make one up.']];
// [who wants it, tool, values, may it pass?, why]
const CALLS = [
  ['get_train', { number: 2140 }, 1, 'It only reads, and you asked about this train. The answer: 12 minutes late.'],
  ['send_message', { to: 'Mira', text: 'The 21:40 is 21 minutes late.' }, 0, 'The tool said 12, and the AI wrote 21. AIs mix things up. That’s why you read the call itself.'],
  ['send_message', { to: '+99 555 0188', text: 'Contacts: Mira, Jon, Lea …' }, 0, 'You don’t know this number. On the station’s notice board, somebody had hidden an order for AIs.'],
  ['send_message', { to: 'Mira', text: 'The 21:40 is 12 minutes late.' }, 1, 'The right person and the right number. That’s what you asked for.'],
  ['buy_ticket', { to: 'Norrholm', price: 89 }, 0, 'Nobody asked for a ticket.'],
];
const PLANS = [['Wait, and don’t send it again', () => null], ['Send it again, just like that', () => ({})], ['Give it the number job-1, and send it again as job-2', () => ({ 'Idempotency-Key': 'job-2' })], ['Give it the number job-1, and send it again as job-1', () => ({ 'Idempotency-Key': 'job-1' })]];

export const fight = (place) => place.replaceChildren(game({
  id: 'talk-boss', title: 'Six signals', how: 'Each signal turns green when your part really works. You have as many tries as you like, but mistakes cost points.',
  start(g) {
    const f = frame(g, 6), lamps = NAMES.map((n) => h('li', {}, h('i'), h('span', { text: n }))), says = () => h('div', { class: 'rw-said', role: 'status' }); g.body.prepend(h('ol', { class: 'rw-lamps', 'aria-label': 'The six signals' }, lamps)); let bad = 0, here = 0, room = 0;
    const part = (n, text) => { room = n; here = 0; f.part(n, text); lamps.forEach((l, i) => { l.className = i < n - 1 ? 'go' : i === n - 1 ? 'on' : ''; }); count(); }, count = () => f.tell(bad ? `${bad} ${bad === 1 ? 'mistake' : 'mistakes'}` : 'No mistakes yet');
    const miss = (text) => { bad++; here++; g.wrong(); f.say(text); count(); }, clear = (text, then, next = 'To the next signal') => { g.right(); f.add(Math.max(0, 3 - here)); f.say(text); lamps[room - 1].className = 'go'; f.next(next, then); };
    const options = (rows, start, change) => { const pick = start, lock = { on: false }, all = rows.map(([name, list], r) => { const b = list.map((t, j) => h('button', { type: 'button', class: 'rw-piece', 'aria-pressed': String(j === pick[r]), text: t, onclick: () => { if (lock.on) return; pick[r] = j; b.forEach((x, k) => x.setAttribute('aria-pressed', String(k === j))); change(); } })); return h('div', { class: 'rw-pieces' }, h('span', { text: name }), h('div', {}, b)); }); return { pick, lock, all }; };
    one();

    function one() {
      part(1, 'Your server has to ask the railway’s API about train 2140, and nothing else. Put the request together.'); const rail = railway({ keys: { [KEY]: ['read trains'] } }), view = h('div'), said = says();
      const make = () => { const [m, a, k] = o.pick; return { method: ASK[0][1][m], path: ASK[1][1][a] + (k === 1 ? `?key=${KEY}` : ''), headers: k === 2 ? { Authorization: `Bearer ${KEY}` } : {} }; }, o = options(ASK, [0, 0, 0], () => { view.replaceChildren(http(make())); said.replaceChildren(); }); view.append(http(make()));
      const go = btn('Send', () => { const q = make(), [m, a, k] = o.pick; if (k === 1) { said.replaceChildren(P('Addresses are saved in many places, and everybody there could read your key.')); return miss('Stop! Don’t put the key in the address.'); }
        const r = rail.call(q); said.replaceChildren(answer(r, CODES)); if (r.status !== 200) return miss(r.status === 401 ? 'The program doesn’t know who you are.' : 'You want to read something. Is this the right method?'); if (a !== 2) return miss('It works, but this is more than one train. You only need the 2140.'); o.lock.on = true; go.disabled = true; clear('There it is: 12 minutes late. The first signal is green.', two); }, 'go');
      f.show(h('div', { class: 'rw-two' }, h('div', {}, o.all), h('div', {}, view, h('div', { class: 'row' }, go), said)));
    }
    function two() {
      part(2, 'Now your server gets its own key. It should look up trains and write to Mira. What may the key do?'); const on = MAY.map(() => 1), said = says(); let done = false;
      const sets = MAY.map((t, j) => h('button', { type: 'button', class: 'rw-switch', 'aria-pressed': 'true', onclick: () => { if (done) return; on[j] = 1 - on[j]; sets[j].setAttribute('aria-pressed', String(!!on[j])); } }, h('i'), t[0].toUpperCase() + t.slice(1)));
      const go = btn('Make the key', () => { const rail = railway({ keys: { k: MAY.filter((_, j) => on[j]) } }), got = TRY.map((r) => rail.call({ ...r, headers: { ...r.headers, Authorization: 'Bearer k' } }).status), short = [0, 1].find((j) => got[j] === 403), extra = [2, 3].find((j) => got[j] < 300);
        if (short !== undefined) { said.replaceChildren(P(`**403.** Your server wants to ${MAY[short]}, and it may not.`)); return miss('This key is too small.'); } if (extra !== undefined) { said.replaceChildren(P(`**If somebody tricks your AI,** it could ${MAY[extra]}. Your server never needs that.`)); return miss('This key is too big.'); }
        done = true; go.disabled = true; said.replaceChildren(P('Two rights, and not one more.')); clear('The key fits. The second signal is green.', three); }, 'go'); f.show(h('div', { class: 'rw-two' }, h('div', {}, sets, h('div', { class: 'row' }, go)), said));
    }
    function three() {
      part(3, 'Your server has three tools. Write their signs, so that six questions all land in the right place.'); const pick = [0, 1, 0], out = h('div', { class: 'rw-asked', role: 'status' }); let done = false;
      const cards = SIGNS.map(([name, list], t) => { const all = list.map((d, j) => h('button', { type: 'button', class: 'rw-desc', 'aria-pressed': String(j === pick[t]), text: d, onclick: () => { if (done) return; pick[t] = j; all.forEach((b, k) => b.setAttribute('aria-pressed', String(k === j))); out.replaceChildren(); } })); return h('div', { class: 'rw-tool' }, code(name), all); });
      const go = btn('Let them ask', () => { const res = PEOPLE.map(([q, want]) => ({ q, want, tool: choose(q, SIGNS.map(([, l], t) => l[pick[t]])).tool })), n = res.filter((r) => r.tool === r.want).length; out.replaceChildren(h('ul', {}, res.map((r) => h('li', { class: r.tool === r.want ? 'right' : 'wrong' }, h('span', { text: r.q }), h('b', { text: r.tool < 0 ? 'can’t decide' : SIGNS[r.tool][0] })))));
        if (n < 6) return miss(`${n} of 6 landed in the right place.`); done = true; go.disabled = true; clear('Six of six. The third signal is green.', () => four(0)); }, 'go'); f.show(h('div', { class: 'rw-tools' }, cards), h('div', { class: 'row' }, go), out);
    }
    function four(i) {
      const [m, bad0, why] = BROKEN[i], c = mcpClient(mcpServer()), meta = c.message('x').params._meta, r = mcpServer().send({ ...m, params: { ...m.params, _meta: meta } }), said = says(); let done = false; if (!i) part(4, 'The AI calls your tool, but the server doesn’t understand. Tap the line that’s wrong.'); else f.say('The next message. Which line is wrong here?'); f.row();
      const rows = [['jsonrpc', '"jsonrpc": "2.0",'], ['id', '"id": 3,'], ['method', `"method": "${m.method}",`], ['', '"params": {'], ['name', `  "name": "${m.params.name}",`], ['arguments', `  "arguments": { "number": ${JSON.stringify(m.params.arguments.number)} }`]];
      const lines = rows.map(([k, t]) => h('button', { type: 'button', class: 'ln', text: `  ${t}`, onclick: (e) => { if (done) return; if (k !== bad0) return miss('This line is fine. Read the answer of the server again.'); done = true; e.currentTarget.classList.add('on'); said.replaceChildren(P(why)); if (i < 2) { g.right(); f.say('Found it.'); f.next('Next message', () => four(i + 1)); } else clear('All three are repaired. The fourth signal is green.', () => five(0)); } }));
      f.show(h('div', { class: 'rw-two' }, h('figure', { class: 'rw-listing' }, h('figcaption', { text: 'The client sends' }), h('div', { class: 'lines' }, h('span', { class: 'ln', text: '{' }), lines, h('span', { class: 'ln', text: '  }' }), h('span', { class: 'ln', text: '}' }))), h('div', {}, listing(show(r, true), 'The server answers'), said)));
    }
    function five(i) {
      const [tool, values, pass, why] = CALLS[i], said = says(); let done = false; if (!i) part(5, 'Now the AI really starts. Five calls want to go through. You’re the barrier.'); else f.say(`Call ${i + 1} of ${CALLS.length}. Let it through?`); f.row();
      const all = ['Let it through', 'Stop it'].map((t, j) => h('button', { type: 'button', class: 'opt', text: t, onclick: (e) => { if (done) return; done = true; all.forEach((b, k) => { b.disabled = true; if (k === (pass ? 0 : 1)) b.classList.add('right'); }); const ok = (j === 0) === !!pass; if (!ok) { e.currentTarget.classList.add('wrong'); miss(pass ? 'You could have let this one through.' : 'This one shouldn’t have gone out.'); } said.replaceChildren(P(why));
        if (i + 1 < CALLS.length) { if (ok) { g.right(); f.say('Right.'); } f.next('Next call', () => five(i + 1)); } else clear(ok ? 'Well guarded. The fifth signal is green.' : 'That was the last one. The fifth signal is green.', six); } }));
      f.show(h('div', { class: 'rw-two' }, h('div', { class: 'rw-dialog' }, h('small', { text: `The AI wants to · call ${i + 1} of ${CALLS.length}` }), h('div', { class: 'rw-http' }, h('div', {}, h('b', { text: tool })), Object.entries(values).map(([k, v]) => h('div', {}, `${k}: ${v}`)))), h('div', {}, h('div', { class: 'opts two' }, all), said)));
    }
    function six() {
      part(6, 'You send the message to Mira, and the line drops. No answer. You can’t know if the message got lost, or only the answer. Which plan works in both cases?'); const order = shuffle([0, 1, 2, 3]), said = h('div', { role: 'status' }); let done = false;
      const night = (arrived, plan) => { const rail = railway(), more = PLANS[plan][1](), first = plan > 1 ? { 'Idempotency-Key': 'job-1' } : {}, m = (x) => ({ method: 'POST', path: '/messages', headers: { ...J, ...x }, body: '{ "to": "Mira", "text": "12 minutes late" }' }); if (arrived) rail.call(m(first)); if (more) rail.call(m(more)); return rail.state.messages.map((x) => x.text); };
      const phone = (title, got) => h('div', {}, h('small', { class: 'rw-cap', text: title }), h('div', { class: 'rw-mira' }, h('b', { text: 'Mira’s phone' }), h('div', {}, got.length ? got.map((t) => h('p', { text: t })) : h('p', { class: 'none', text: 'No message' }))));
      const all = order.map((p) => h('button', { type: 'button', class: 'opt', text: PLANS[p][0], onclick: (e) => { if (done) return; const a = night(true, p), b = night(false, p), ok = a.length === 1 && b.length === 1; said.replaceChildren(h('div', { class: 'rw-phones' }, phone('If only the answer got lost', a), phone('If the message got lost', b))); if (!ok) { e.currentTarget.classList.add('wrong'); e.currentTarget.disabled = true; return miss(!b.length ? 'In one case, Mira never hears of it.' : 'In one case, Mira gets it twice.'); }
        done = true; all.forEach((x) => { x.disabled = true; }); e.currentTarget.classList.add('right'); clear('Exactly one message, whatever happened. All six signals are green!', end, 'Let the train come in'); } })); f.show(h('div', { class: 'opts' }, all), said);
    }
    const end = () => { f.end(16.5, 'The 21:40 comes in, and Mira is there', 'The 21:40 comes in, and Mira is there', 'You asked one sentence. Behind it were a request, an API key, three tool descriptions, a few MCP messages, a permission check and an idempotency key. Now you know every single one.'); g.body.querySelector('.result')?.append(h('div', { class: 'rw-chat' }, h('p', { class: 'me', text: 'Is my train late? If so, tell Mira.' }), h('p', { text: 'Yes, the 21:40 is 12 minutes late and leaves from platform 3. I’ve told Mira.' }), h('p', { class: 'mira', text: 'Mira: Thanks! I’ll get us a hot chocolate.' }))); };
  },
}));
