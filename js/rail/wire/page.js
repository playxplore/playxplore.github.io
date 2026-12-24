// How APIs and MCP work, level 9: the real messages of MCP, version 2026-07-28. They are made and answered by js/rail/mcp.js while you look.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { mcpServer, mcpClient, show, VERSION } from '../mcp.js';
import { pic, at, note, arrow, station, words, sheet, opening, chips, tapcode, table, code, cinema } from '../kit.js';
import { mast } from '../aitool/page.js';
import { valley } from '../scene.js';
import { serve } from './serve.js';

const ASK = [['What can you do?', 'server/discover', {}, 'The server names its versions, and what it offers: tools, resources, prompts.'], ['Which tools do you have?', 'tools/list', {}, 'Three tools. The app puts these descriptions in front of the AI.'], ['Run this one', 'tools/call', { name: 'get_train', arguments: { number: 2140 } }, 'The AI has chosen the tool and the number. The answer goes back to the AI.']];
const MEAN = [['"jsonrpc"', 'The name of the form. It always says 2.0.'], ['"id"', 'The number of this message. The answer carries the same number, so nobody mixes them up.'], ['"method"', 'What should happen. Here: run a tool.'], ['"params": {', 'Now come the details.'], ['"name": "get_train"', 'Which tool. The name must be written exactly as in the list.'], ['"arguments"', 'The values that the tool needs. The AI has filled them in.'], ['"_meta"', 'Notes about the message itself, like the headers in level 2.'], ['protocolVersion', `Which version of MCP this app speaks. Versions are named after a date. This one: ${VERSION}.`], ['clientInfo', 'Who is asking: the name of the app.'], ['clientCapabilities', 'What the app itself can do for the server, such as asking the person something. Here it’s empty.']];

export async function build(root) {
  const { m } = mcpClient(mcpServer()).ask('tools/call', { name: 'get_train', arguments: { number: 2140 } }), lines = show(m).map((t) => [t, MEAN.find(([k]) => t.includes(k))?.[1]]);
  root.append(top(), sheet(
    cinema('wire', 'What they say to each other', 36),
    words('json-rpc', 'stateless', 'tool call'),
    block('One message, line by line', 'Every message has the same form, called [[json-rpc|JSON-RPC]]. Tap a line to see what it’s for.', tapcode(lines, 'Please run this tool', 3)),
    h('div', { class: 'block' }, serve()),
    block('Two ways to say “that didn’t work”', null, table('Two kinds of errors', ['', 'The message is wrong', 'The tool couldn’t do it'], [
      ['Example', 'There’s no tool with this name', 'There’s no train 9999'], ['Looks like', code('"error": { "code": -32602 }'), code('"result": { "isError": true }')], ['Who reads it', 'Mostly the people who built the app', 'The AI. It can correct itself and try again.'],
    ]), P('So a good server writes errors that help: “There is no train 9999. Try list_trains.” The AI knows at once what to do next.')),
    block('Nobody has to remember anything', 'Every message carries its version and its notes. So the server can answer it without knowing what came before. That’s called [[stateless]]. If a thousand people ask, any of ten computers can answer any of them.', P('Older versions worked differently: until 2025, the two had to greet each other first, with a message called initialize. You’ll still meet servers that do it that way.')),
    block('Three quick questions', null, questions('wire', [
      { q: 'What is the id good for?', a: 1, pic: pic('Two slips with the number 7', note(96, 66, 'id: 7', 90, 'mono') + arrow(150, 86, 40) + note(236, 104, 'id: 7', 90, 'mono')), o: ['It’s a password', 'It shows which answer belongs to which question', 'It counts the tools'], why: 'Several messages may be on their way at once. With the number, every answer finds its question.' },
      { q: 'Which message lets a tool run?', a: 2, pic: pic('A tower and a station', at(76, 94, mast) + arrow(122, 96, 60) + at(246, 94, station)), o: ['server/discover', 'tools/list', 'tools/call'], why: 'The first two only ask what’s there. With tools/call something happens.' },
      { q: 'The tool says: “There is no train 9999.” Who should read that?', a: 0, pic: pic('A slip that says error', note(160, 84, '“isError”: true', 150, 'mono')), o: ['The AI', 'Nobody', 'Only the server'], why: 'The AI can fix it: look at the list and try the right number.' },
    ])),
    h('p', { class: 'source' }, 'The messages follow the ', h('a', { href: 'https://modelcontextprotocol.io/specification/2026-07-28', target: '_blank', rel: 'noopener', text: 'official description of MCP' }), `, version ${VERSION}. The server is a small program in your browser.`)));
}

/* three messages go over the bridge, and you can read each one, and its answer */
function top() {
  const land = valley(['Client', 'Server']), server = mcpServer(), client = mcpClient(server), view = h('div', { class: 'rw-msg', tabindex: 0 }), says = P('', 'rw-msgsays'); let what = 0, now = null, part = 0, full = false, busy = false;
  const draw = () => { const x = now?.[part]; view.replaceChildren(h('pre', {}, h('code', { text: show(x, !full).join('\n') }))); tabs.all.forEach((b, i) => { b.setAttribute('aria-pressed', String(i === part)); b.disabled = !now[i]; }); };
  const tabs = chips('Which one do you want to read?', ['Message', 'Answer'], 0, (i) => { part = i; draw(); }, 'small'), all = h('button', { type: 'button', class: 'rw-piece plain', 'aria-pressed': 'false', text: 'Show all of it', onclick: () => { full = !full; all.setAttribute('aria-pressed', String(full)); draw(); } }); tabs.append(all);
  const set = (i) => { what = i; now = [client.message(ASK[i][1], ASK[i][2]), null]; part = 0; says.textContent = 'Read it, then send it.'; draw(); };
  const go = btn('Send it', async () => { if (busy) return; busy = true; go.disabled = true; part = 0; const i = what; if (now[1]) now = [client.message(ASK[i][1], ASK[i][2]), null]; draw(); await land.carry(ASK[i][1]); const r = server.send(now[0]); await land.carry('answer', true, 'good'); now[1] = r; part = 1; draw(); says.textContent = ASK[i][3]; play('good'); busy = false; go.disabled = false; }, 'go');
  const pick = chips('What does the client say?', ASK.map(([t]) => t), 0, (i) => { if (busy) { pick.all.forEach((b, j) => b.setAttribute('aria-pressed', String(j === what))); return; } set(i); }); set(0);
  return opening({ title: 'What they say to each other', lede: 'Client and server send each other short messages. Most of the time it’s one of these three. Send them, and read what comes back.', scene: land, cls: 'wide', desk: [pick, tabs, view, h('div', { class: 'rw-msgrow' }, go, says)] });
}
