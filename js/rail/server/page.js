// How APIs and MCP work, level 11: a small MCP server in two languages. The code is server.py and server.ts next to this file.
// They were really run, and every answer here is what they said (recorded.js, made by tools/run_rail_servers.py).
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { pic, at, note, arrow, station, words, sheet, opening, chips, tapcode, listing, table, code, cinema } from '../kit.js';
import { mast } from '../aitool/page.js';
import { valley } from '../scene.js';
import { CODE, SAID, MADE_WITH } from './recorded.js';
import { own } from './own.js';

// the beginning of a line, and what the line means
const MEAN = {
  python: [['from mcp.server import', 'We take the official kit. It knows how MCP messages look, so we don’t have to.'], ['from mcp.server.mcpserver', 'And the kind of error that the AI gets to read.'], ['mcp = ', 'A new server. Its name is railway.'], ['late = ', 'Our data: the number of a train, and how many minutes it’s late. A real server would ask an API here.'], ['@mcp.tool', 'This line turns the function below into a tool. Without it, the server has no tools at all.'], ['def get_train', 'The name of the function becomes the name of the tool. “number: int” says: it needs a whole number. The kit tells that to the AI.'], ['    """', 'This text becomes the description. The AI chooses by it, so it matters more than any other line.'], ['    if number', 'Always check. The AI can send any number.'], ['        raise', 'An error in plain words. The AI reads it, and can try again.'], ['    return', 'The answer. It goes back to the AI as text.'], ['mcp.run', 'Start, and wait for messages. stdio means: from an app on the same computer.']],
  typescript: [['import { McpServer', 'We take the official kit. It knows how MCP messages look.'], ['import { serveStdio', 'And the part that talks with an app on the same computer.'], ['import { z', 'zod is a helper that describes what a value must look like.'], ['const late', 'Our data: the number of a train, and how many minutes it’s late.'], ['const say', 'A small helper, so that we don’t write the form of an answer twice.'], ['serveStdio(', 'Start, and wait for messages. For each app, a fresh server is made.'], ['  const server', 'A new server with a name and a version.'], ['  server.registerTool', 'Here’s our tool, and this is its name.'], ['    description', 'The AI chooses by this text, so it matters more than any other line.'], ['    inputSchema', 'It needs one value: a whole number.'], ['  }, async', 'What the tool does when somebody calls it.'], ['    if (', 'Always check, and answer with an error in plain words. The AI reads it, and can try again.'], ['    return say', 'The answer. It goes back to the AI as text.'], ['  return server', 'The finished server.']],
};
const LANG = ['python', 'typescript'], NAMES = ['Python', 'TypeScript'], FILES = ['server.py', 'server.ts'];
const lines = (l) => CODE[l].trimEnd().split('\n').map((t) => [t, MEAN[l].find(([k]) => t.startsWith(k))?.[1]]);

export async function build(root) {
  const show = h('div', { class: 'rw-swap' }), pick = (i) => show.replaceChildren(tapcode(lines(LANG[i]), FILES[i], i ? 8 : 9)); pick(0);
  root.append(top(), sheet(
    cinema('server', 'Build your own server', 37),
    words('sdk', 'mcp server', 'stdio'),
    block('The whole server', 'It has one tool. You write what the tool does, and a kit called an [[sdk|SDK]] does the rest: lists, messages, checks. Tap a line to see what it’s for.', chips('Language', NAMES, 0, pick), show, P('Both files do the same. Take the language you know. If you know none, Python is easier to read.')),
    h('div', { class: 'block' }, own()),
    block('Start it on your own computer', 'You need three things: the kit, the file, and an app that speaks MCP.', table('Three steps', ['Step', 'What you do'], [
      ['1. Get the kit', h('div', {}, code('pip install mcp'), h('br'), 'or, for TypeScript, ', code('npm install @modelcontextprotocol/server zod'))], ['2. Save the file', h('div', {}, 'For example as ', code('server.py'), '. Your app will start it, so you don’t have to.')], ['3. Tell your app', 'Most AI apps have a settings page or a file for MCP servers. There you say which program to start.'],
    ]), listing(['{', '  "mcpServers": {', '    "railway": {', '      "command": "python",', '      "args": ["/the/full/path/to/server.py"]', '    }', '  }', '}'], 'Many apps want it like this'), P('Then ask the app: “How late is train 2140?” It should ask you first if it may use get_train.')),
    block('Before others use it', null, h('ul', { class: 'rw-plain' }, h('li', {}, P('**Try it with wrong values.** No number, a word, a train that doesn’t exist. You’ve seen above what happens.')), h('li', {}, P('**Keep the key out of the code.** If your server needs a key for an API, it reads it from a setting (level 4).')), h('li', {}, P('**Offer few tools, and clear ones.** Three good ones beat thirty that sound alike.')))),
    block('Three quick questions', null, questions('server', [
      { q: 'What does the AI see of your Python function?', a: 1, pic: pic('A tower and a slip', at(76, 94, mast) + note(214, 84, 'get_train', 120, 'mono') + arrow(118, 118, 40, true)), o: ['All of the code', 'Its name, its description and its values', 'Nothing'], why: 'The kit makes a list entry from the function: name, text, values. The code stays with you.' },
      { q: 'The tool gets a train number that doesn’t exist. What’s the best answer?', a: 2, pic: pic('A slip that says 9999', note(160, 84, '9999', 90, 'mono')), o: ['Stay silent', '“0 minutes late”', 'An error in plain words'], why: 'With 0 minutes, the AI would say that a train is on time, and that train doesn’t even exist.' },
      { q: 'Who starts the server if it runs with stdio?', a: 0, pic: pic('A phone and a station', at(76, 94, mast) + arrow(122, 96, 60) + at(246, 94, station)), o: ['The app', 'The AI', 'The railway'], why: 'The app starts it as a small program on your computer, and talks to it directly.' },
    ])),
    P(`The code and the answers on this page are real. We ran both servers with ${MADE_WITH.python} and ${MADE_WITH.typescript}, and wrote down what they said.`, 'source')));
}

/* call the real servers: their answers were recorded */
function top() {
  const land = valley(['Your app', 'Your server'], { sky: 'dusk' }), CALLS = [['2140', '2140'], ['2230', '2230'], ['9999', '9999'], ['late', '"late"']]; let l = 0, busy = false;
  const out = h('div', { class: 'rw-ran', role: 'status' }), idle = () => say(0, 'This is how it answers 2140. Now try 9999, or a word.');
  const lang = chips('Language', NAMES, 0, (i) => { if (busy) { lang.all.forEach((b, j) => b.setAttribute('aria-pressed', String(j === l))); return; } l = i; idle(); });
  const say = (i, note) => { const [k] = CALLS[i], r = SAID[LANG[l]].calls[k]; out.replaceChildren(h('div', { class: `rw-http back ${r.isError ? 'you' : 'good'}` }, h('div', {}, h('b', { text: r.isError ? '"isError": true' : '"isError": false' })), h('div', { class: 'body pre', text: r.text })), P(note || (k === 'late' ? 'We never wrote this check. The kit saw that “late” isn’t a whole number, and stopped it.' : r.isError ? 'This is our own error. The AI can read it, and ask for the right number.' : 'That’s what the AI gets to read.'))); };
  const go = async (i) => { if (busy) return; busy = true; const [k, arg] = CALLS[i], r = SAID[LANG[l]].calls[k]; await land.carry(`get_train ${arg}`); await land.carry(r.isError ? 'error' : 'answer', true, r.isError ? 'bad' : 'good'); play(r.isError ? 'bad' : 'good'); say(i); busy = false; };
  idle(); return opening({ title: 'Build your own server', lede: 'Eleven lines that do something are enough for an MCP server. Here’s one that’s already running. Call its tool, and then look inside.', scene: land, desk: [lang, h('b', { class: 'rw-ask-it', text: 'Call get_train with …' }), h('div', { class: 'rw-tries' }, CALLS.map(([, a], i) => h('button', { type: 'button', class: 'rw-try', text: a, onclick: () => go(i) }))), h('div', { style: 'height:12px' }), out] });
}
