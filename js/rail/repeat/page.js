// How APIs and MCP work, level 5: reading, adding, setting. What happens if you send it twice? The state is kept by js/rail/railway.js.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { railway } from '../railway.js';
import { pic, at, text, note, arrow, phone, words, sheet, opening, chips, http, table, code, wait, cinema } from '../kit.js';
import { valley } from '../scene.js';
import { drops } from './drops.js';

const J = { 'Content-Type': 'application/json' }, KINDS = [
  ['Read', { path: '/trains/2140' }, 'Same answer, and nothing has changed. You can read as often as you like.'],
  ['Add', { method: 'POST', path: '/messages', headers: J, body: '{ "to": "Mira", "text": "Your train is late" }' }, 'Now Mira has it twice. The first one had arrived. Only the answer got lost, and your app couldn’t know that.'],
  ['Set', { method: 'PUT', path: '/alarms/Mira', headers: J, body: '{ "time": "21:50" }' }, 'The alarm is at 21:50, the same as before. Setting it twice doesn’t make two alarms.'],
];
const bubble = (x, y, s) => at(x, y, `<path fill="#fffaf0" stroke="#1d2b3f" stroke-width="3" d="M-56 -15h112v30h-92l-12 11v-11h-8z"/>${text(0, 5, s)}`);

export async function build(root) {
  root.append(top(), sheet(
    cinema('change', 'Read or change?', 38),
    words('method', 'idempotent', 'order number'),
    block('Would twice do any harm?', 'Lines drop, computers restart, answers get lost. Then a program has to decide: send it again, or not? The [[method]] tells you what to expect.', table('What happens if you send it twice', ['Method', 'What it does', 'Sent twice'], [
      [code('GET'), 'Reads something', 'No harm. Nothing changes.'], [code('PUT'), 'Sets something to a value', 'No harm. The second time sets the same value.'], [code('DELETE'), 'Removes something', 'No harm. It’s already gone, so you may get a 404.'], [code('POST'), 'Adds something new', 'Careful! You may get two of them.'],
    ]), P('Experts call the harmless ones [[idempotent]]. The methods are a promise, and a good API keeps it. If you’re not sure, read its description.')),
    h('div', { class: 'block' }, drops()),
    block('Give the job a number', 'Sometimes you have to send a POST again, for example when somebody pays. Then your app makes up an [[order number]] and sends it along. If the same number comes a second time, the program knows: I’ve already done this. It sends the old answer, and does nothing new.', h('div', { class: 'rw-narrow' }, http({ method: 'POST', path: '/messages', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'job-71' }, body: '{ "to": "Mira", "text": "Your train is late" }' })), P('Not every program understands such a number. Its description tells you.')),
    block('And the AI?', 'An AI that uses tools tries again when something goes wrong. For reading, that’s great. For sending, buying or deleting, it can go badly wrong. So it helps to know which of your tools only read, and which ones change something. You’ll need that in level 12.'),
    block('Three quick questions', null, questions('repeat', [
      { q: 'You ask for the timetable, and no answer comes. What now?', a: 0, pic: pic('A phone asks for the trains', at(70, 88, phone()) + note(212, 66, 'GET /trains', 130, 'mono') + arrow(122, 104, 150)), o: ['Just ask again', 'Never ask again', 'Call the railway'], why: 'Reading changes nothing, so a second time does no harm.' },
      { q: 'You buy a ticket with POST, and no answer comes. What now?', a: 2, pic: pic('Two tickets', [[118, 72, -8], [196, 92, 6]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-54" y="-27" width="108" height="54" rx="4" fill="#f5c431" stroke="#16130d" stroke-width="4"/><path stroke="#16130d" stroke-width="3" stroke-dasharray="5 5" d="M26 -27V27"/>${text(-14, 6, '18.50')}</g>`).join('')), o: ['Buy again at once', 'Buy three, to be safe', 'Look first if you already have one'], why: 'Maybe the ticket is bought, and only the answer got lost. Buying again could give you two.' },
      { q: 'What does an order number do?', a: 1, pic: pic('Two messages with the same number', bubble(108, 54, 'job-71') + bubble(212, 104, 'job-71')), o: ['It makes the request faster', 'It shows that the second request is the same job', 'It’s the number of your train'], why: 'The program has seen this number before, so it doesn’t do the job twice.' },
    ])),
    P('The messages and the alarm exist only on this page. Mira is made up, like the trains.', 'source')));
}

/* the line drops on the way back. Your app doesn't know if it worked, but you can see Mira's phone */
function top() {
  const land = valley(['Your app', 'The program'], { sky: 'storm' }), says = h('div', { class: 'rw-dropsays', role: 'status' }), view = h('div'), screen = h('div', { class: 'rw-mira' }); let what = 1, rail = railway(), sent = 0, busy = false;
  const show = () => { const { messages, alarms } = rail.state; screen.replaceChildren(h('b', { text: 'Mira’s phone' }), h('div', {}, messages.length || alarms.Mira ? [messages.map((m) => h('p', { text: m.text })), alarms.Mira ? h('p', { class: 'alarm', text: `Alarm: ${alarms.Mira}` }) : null] : h('span', { text: 'Nothing new' }))); };
  const reset = () => { rail = railway(); sent = 0; go.textContent = 'Send'; view.replaceChildren(http(KINDS[what][1])); says.replaceChildren(P('Send it, and see what comes back.', 'rw-dim')); show(); };
  const go = btn('Send', async () => {
    if (busy) return; if (sent > 1) reset(); busy = true; go.disabled = true; const [, req, end] = KINDS[what], label = `${req.method || 'GET'} ${req.path}`; sent++; says.replaceChildren(P('On its way …', 'rw-dim')); await land.carry(label); const r = rail.call(req); show(); await wait(250);
    if (sent === 1) { await land.carry(String(r.status), true, 'good', 0.45); land.lose(); await wait(500); play('bad'); says.replaceChildren(P(`**No answer came back.** Did it work? Your app doesn’t know.${what === 1 ? ' Look at Mira’s phone: you can see more than your app.' : ''}`)); go.textContent = 'Send it again'; }
    else { await land.carry(String(r.status), true, 'good'); play(what === 1 ? 'bad' : 'good'); says.replaceChildren(P(`**${what === 1 ? 'Oh no.' : 'All fine.'}** ${end}`)); go.textContent = 'Start again'; } busy = false; go.disabled = false;
  }, 'go');
  const tabs = chips('What you send', KINDS.map(([t]) => t), 1, (i) => { if (busy) { tabs.all.forEach((b, j) => b.setAttribute('aria-pressed', String(j === what))); return; } what = i; reset(); }); reset();
  return opening({ title: 'Read or change?', lede: 'There’s a storm, and the line drops. You sent something, but no answer comes back. Do you send it again?', scene: land, desk: [tabs, view, h('div', { class: 'rw-droprow' }, h('div', {}, go, says), screen)] });
}
