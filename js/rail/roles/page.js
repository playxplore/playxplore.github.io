// How APIs and MCP work, level 8: host, client and server. The questions really run through small MCP servers (js/rail/mcp.js).
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { mcpServer, mcpClient } from '../mcp.js';
import { pic, at, text, note, arrow, station, picks, words, sheet, opening, table, wait, cinema } from '../kit.js';
import { mast } from '../aitool/page.js';
import { map, mapScene } from './map.js';
import { setup } from './setup.js';

const none = { type: 'object', properties: {}, required: [] }, SERVERS = [['Trains', false], ['Calendar', false], ['Files', true]];
const ASK = [
  ['How late is the 21:40?', 0, 'get_train', { number: 2140 }], ['What’s on tonight?', 1, 'list_events', {}], ['What do my notes say?', 2, 'read_notes', {}],
];
const made = () => [mcpServer({ name: 'trains' }), mcpServer({ name: 'calendar', tools: [{ name: 'list_events', description: 'What is on today.', inputSchema: none, run: () => ({ ok: '23:30, dinner with Jon in Norrholm.' }) }] }), mcpServer({ name: 'files', tools: [{ name: 'read_notes', description: 'Reads your notes.', inputSchema: none, run: () => ({ ok: 'Buy flowers. Seat by the window!' }) }] })];
const SAYS = {
  host: () => '**The host** is the app you use. The AI works here. It’s the only one that sees your whole conversation, and it decides what may be connected and asks you first.', client: (i) => `**Client ${i + 1}** is a part inside the app. It talks to one server only: ${SERVERS[i][0]}. Three servers, so three clients.`,
  server: (i) => [`**The trains server** runs far away, and many people use it. It sees the calls it gets, and nothing else.`, '**The calendar server** runs far away too. It knows nothing about your trains or your files.', '**The files server** runs on your own computer. That’s why it’s on this side of the river.'][i],
};

export async function build(root) {
  root.append(top(), sheet(
    cinema('roles', 'Host, client, server', 39),
    words('host', 'client', 'mcp server', 'stdio', 'streamable http'),
    block('Who is who?', null, h('div', { class: 'rw-three' }, picks([
      ['The host: your app', 'A chat app or a code editor with an AI in it. It’s in charge: it connects servers, asks you, and gives the AI what it needs.', pic('A signal tower with a sign: host', at(160, 100, mast, 1.05) + note(160, 30, 'Host', 74))],
      ['The client: its connection', 'You never see it. The app makes one for every server, and each carries messages back and forth for just that one.', pic('A track between two signs', '<path stroke="#1d2b3f" stroke-width="6" d="M54 92H266M54 108H266"/><path stroke="#6b4a36" stroke-width="7" d="M70 84v32M94 84v32M118 84v32M142 84v32M166 84v32M190 84v32M214 84v32M238 84v32"/>' + note(160, 52, 'Client', 84))],
      ['The server: the tools', 'A program that offers something: trains, a calendar, your files. It doesn’t need an AI of its own.', pic('A station with a sign: server', at(160, 104, station) + note(160, 30, 'Server', 84))],
    ])), P('People say “server” and think of a big computer far away. In MCP it only means: the program that offers the tools. It can run on your own laptop.')),
    h('div', { class: 'block' }, setup()),
    block('Here or far away', 'The messages are the same. Only the way they travel is different.', table('The two ways', ['', 'On your computer', 'Far away'], [
      ['Name', 'stdio', 'Streamable HTTP'], ['How', 'The app starts the server as a small program. They pass lines of text to each other.', 'The messages travel over the internet, like the requests in levels 1 to 5.'], ['Good for', 'Your own files, your own tests', 'Trains, calendars, everything that many people use'], ['Keys', 'Usually the app hands it over when it starts the server', 'You sign in, or a key travels in the header (level 4)'],
    ])),
    block('Why so many parts?', 'So that nobody knows too much. The trains server sees “train 2140”, and it doesn’t see your notes or what you talked about before. Only the host sees everything. That’s also why you should choose your host with care.'),
    block('Three quick questions', null, questions('roles', [
      { q: 'An app is connected to five servers. How many clients does it have?', a: 2, pic: pic('Five lines', [0, 1, 2, 3, 4].map((i) => `<path stroke="#1d2b3f" stroke-width="5" d="M70 ${30 + i * 27}H238"/><rect x="236" y="${19 + i * 27}" width="34" height="22" rx="3" fill="#b03a2b" stroke="#16130d" stroke-width="3"/>`).join('') + '<rect x="40" y="16" width="42" height="136" rx="4" fill="#f5c431" stroke="#16130d" stroke-width="4"/>'), o: ['One', 'Two', 'Five'], why: 'One for each server. That keeps the servers apart.' },
      { q: 'Who asks you: “May I send this message?”', a: 0, pic: pic('A question on a sign', note(160, 84, 'May I send this?', 156)), o: ['The host', 'The client', 'The server'], why: 'The host is the app in front of you, and it’s in charge of permission.' },
      { q: 'What does the calendar server learn when you ask about a train?', a: 1, pic: pic('A station that sees nothing', at(160, 96, station) + note(160, 26, '?', 44)), o: ['Your whole question', 'Nothing', 'The number of the train'], why: 'The call goes to the trains server only. The others don’t hear about it.' },
    ])),
    P('The three servers here are tiny programs in your browser. The parts and their names are the real ones from the MCP description.', 'source')));
}

function top() {
  const says = h('div', { class: 'rw-roles', role: 'status' }, P(SAYS.host()), P('Tap the other parts of the map too. Or ask something, and follow the train.', 'rw-dim')); let busy = false; const servers = made();
  const m = map(SERVERS, (kind, i) => { if (busy) return; m.quiet(); m.mark(kind, i); says.replaceChildren(P(SAYS[kind](i))); }), log = (who, t, cls = '') => says.append(h('p', { class: `st ${cls}` }, h('b', { text: who }), h('span', { text: t })));
  const go = async (k) => {
    if (busy) return; busy = true; asks.forEach((b, j) => b.setAttribute('aria-pressed', String(j === k))); const [q, i, tool, args] = ASK[k], values = Object.values(args).join(', '); says.replaceChildren(); m.quiet();
    m.mark('host', 0); log('Host', `The AI writes a call: ${tool}${values ? ` ${values}` : ''}`); await wait(900); m.mark('client', i); log(`Client ${i + 1}`, `takes it to ${SERVERS[i][0]}, and to nobody else`); await m.go(i, tool);
    m.mark('server', i); const { r } = mcpClient(servers[i]).ask('tools/call', { name: tool, arguments: args }), said = r.result.content[0].text; log('Server', said); await wait(700); await m.go(i, 'answer', true, 'good'); m.mark('host', 0); log('Host', 'The AI reads it and answers you. The other two servers noticed nothing.', 'good'); play('good'); busy = false;
  };
  const asks = ASK.map(([q], k) => h('button', { type: 'button', class: 'rw-piece', 'aria-pressed': 'false', text: q, onclick: () => go(k) }));
  m.mark('host', 0);
  return opening({ title: 'Host, client, server', lede: 'Three words that everybody mixes up. This map shows one AI app and the three servers it’s connected to.', scene: mapScene(m), desk: [h('b', { class: 'rw-ask-it', text: 'Ask the app something' }), h('div', { class: 'rw-chips' }, asks), says] });
}
