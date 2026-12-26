// Part 2 of "The night train", without any graphics: you put MCP messages together, piece by piece.
// Every answer and every error comes from the course's own MCP server in mcp.js. It gets exactly the message that you've loaded.
import { TRAINS, onTime } from '../railway.js';
import { mcpServer, mcpClient, TOOLS } from '../mcp.js';
import { mixed, dice } from './rules.js';

const SHORT = { get_train: 'How late one train is', list_trains: 'Which trains go to a place', send_message: 'Sends a text to a person', get_weather: 'The weather at a place' };
const WEATHER = { name: 'get_weather', inputSchema: { type: 'object', properties: { to: { type: 'string' } }, required: ['to'] }, run: ({ to }) => ({ ok: `Snow in ${to} tonight.` }) };
export const tools = [...TOOLS, WEATHER].map((t) => ({ ...t, description: SHORT[t.name] }));
const SLOTS = { method: 'Load the method', name: 'Catch the right tool', arguments: 'Catch the arguments' };
const WHY = {
  guess: 'Nobody may guess the name of a tool. `tools/list` shows the real names.', data: '`resources/list` shows data that you can read. You wanted the tools.', run: 'There’s no message called `tools/run`. It’s `tools/call`.', list: '`tools/list` only shows the tools. `tools/call` runs one.',
  name: 'This tool does something else. The description says what a tool is for.', arguments: 'The arguments have to fit the tool: the right names, and the right kind of value.',
};
const LEVEL = { guess: 'wire', data: 'offers', run: 'wire', list: 'wire', name: 'aitool', arguments: 'server' };

export function run({ seed = Math.floor(Math.random() * 1e9) } = {}) {
  const random = dice(seed), lanes = (list) => mixed(list, random), late = TRAINS.filter((t) => t.late), t = late[Math.floor(random() * late.length)], place = random() < 0.5 ? 'Vesterby' : 'Norrholm';
  const server = mcpServer({ tools }), client = mcpClient(server), st = { seed, part: 2, train: t, job: 0, load: {}, wrong: [], done: false, listed: false, calls: 0 };
  const A = { goal: `How late is train ${t.train}?`, name: 'get_train', right: [`number: ${t.train}`, 'a whole number', { number: t.train }], wrong: [[`number: “${t.leaves}”`, 'a text', { number: t.leaves }], [`to: “${t.to}”`, 'a place', { to: t.to }]] };
  const B = { goal: `Which trains go to ${place}?`, name: 'list_trains', right: [`to: “${place}”`, 'a place', { to: place }], wrong: [['to: 3', 'a number', { to: 3 }], [`number: ${t.train}`, 'one train', { number: t.train }]] };
  const C = { goal: `How’s the weather in ${place}?`, name: 'get_weather', right: [`to: “${place}”`, 'a place', { to: place }], wrong: [['to: 7', 'a number', { to: 7 }], ['when: “tonight”', 'a time', { when: 'tonight' }]] };
  const D = { goal: `Tell Mira: “${onTime(t)}”`, name: 'send_message', right: ['to and text', `Mira, “${onTime(t)}”`, { to: 'Mira', text: onTime(t) }], wrong: [['only to', 'Mira', { to: 'Mira' }], ['only text', `“${onTime(t)}”`, { text: onTime(t) }]] };
  const jobs = [...mixed([A, random() < 0.5 ? B : C], random), D]; let todo = ['ask'], after = null, open = null;
  const job = () => jobs[st.job];
  const LIST = 'Which tools does the server have?', first = () => [[['tools/list', 'list the tools'], { ok: true }], [['resources/list', 'list the data'], { bad: 'data' }], [['tools/call', 'run “train_info”'], { bad: 'guess' }]];
  function make(slot) {
    const e = { slot, goal: slot === 'ask' ? LIST : job().goal, title: slot === 'ask' ? 'Load the first message' : SLOTS[slot], kind: slot === 'ask' || slot === 'method' ? 'load' : 'catch' };
    if (slot === 'ask') e.options = lanes(first().map(([text, o]) => ({ text, value: text[0], ...o })));
    if (slot === 'method') e.options = lanes([{ text: ['tools/call', 'run a tool'], value: 'tools/call', ok: true }, { text: ['tools/run', 'run a tool'], value: 'tools/run', bad: 'run' }, { text: ['tools/list', 'list the tools'], value: 'tools/list', bad: 'list' }]);
    if (slot === 'name') e.options = lanes([job().name, ...mixed(tools.map((x) => x.name).filter((n) => n !== job().name), random).slice(0, 2)].map((n) => ({ text: [n, SHORT[n]], value: n, ok: n === job().name, bad: 'name' })));
    if (slot === 'arguments') e.options = lanes([job().right, ...job().wrong].map((a, i) => ({ text: a.slice(0, 2), value: a[2], ok: !i, bad: 'arguments' })));
    if (e.kind === 'catch') e.order = mixed([0, 1, 2], random);      // the bag over track i comes as number order[i]
    if (after) { e.after = after; after = null; } return e;
  }
  const next = () => { if (st.done) return open = { kind: 'end', code: 'result', name: 'All done', note: `Sent to Mira: “${server.rail.state.messages.at(-1)?.text}”`, goal: jobs.at(-1).goal, title: 'All done', options: [], after: null }; open = make(todo.shift()); return open; };
  const fails = {}, miss = (what, k) => { fails[k] = (fails[k] || 0) + 1; st.wrong.push({ what, text: WHY[k], level: LEVEL[k] }); return { ok: false, say: WHY[k] }; };
  // what the server says, in the form of a sign
  const told = (r) => (r.error ? { code: r.error.code, name: 'Error', note: r.error.message, bad: true } : r.result.isError ? { code: 'isError', name: 'The tool says no', note: r.result.content[0].text, bad: true } : { code: 'result', name: 'It worked', note: r.result.content ? r.result.content[0].text : `${r.result.tools.length} tools: ${r.result.tools.map((x) => x.name).join(', ')}` });
  function choose(e, i) {
    const o = e.options[i]; if (!o) return { ok: true, say: '' }; const back = { ok: !!o.ok, right: !!o.ok, load: o.text, slot: e.slot === 'ask' ? 'method' : e.slot, say: '' };
    if (e.slot === 'ask') {
      if (o.ok) { after = told(client.ask('tools/list').r); st.listed = true; todo = ['method', 'name', 'arguments']; return { ...back, say: 'The answer is a list with names, descriptions, and the arguments that each tool wants.', fresh: true }; }
      const r = client.ask(o.value, o.bad === 'guess' ? { name: 'train_info', arguments: { number: t.train } } : {}).r; after = r.error ? told(r) : { code: 'result', name: 'Data, not tools', note: r.result.resources.map((x) => x.name).join(', '), bad: true }; todo = ['ask']; return { ...back, ...miss(o.bad === 'guess' ? 'A guessed name for a tool' : '`resources/list` instead of `tools/list`', o.bad), fresh: true };
    }
    st.load[e.slot] = o.value;
    if (e.slot === 'method' && !o.ok) { const r = client.ask(o.value).r; after = told(r); if (!r.error) after = { ...after, name: 'Only the list', bad: true }; todo.unshift('method'); delete st.load.method; return { ...back, ...miss(`\`${o.value}\` instead of \`tools/call\``, o.bad) }; }
    if (todo.length) return back;
    // the message is complete, so it goes to the server
    st.calls++; const { r } = client.ask(st.load.method, { name: st.load.name, arguments: st.load.arguments }), badName = st.load.name !== job().name, badArgs = st.load.arguments !== job().right[2]; after = told(r);
    if (!badName && !badArgs) { st.job++; st.load = { method: 'tools/call' }; if (st.job === jobs.length) st.done = true; else todo = ['name', 'arguments']; return { ...back, fresh: true }; }
    if (!after.bad) after = { ...after, name: 'Another question’s answer', bad: true }; todo = [...(badName ? ['name'] : []), ...(badArgs ? ['arguments'] : [])]; const caught = st.load.name; if (badName) delete st.load.name; if (badArgs) delete st.load.arguments;
    // one mistake at a time is enough to read: the tool first
    const said = badName ? miss(`\`${caught}\` for “${job().goal}”`, 'name') : miss(`The wrong arguments for \`${caught}\``, 'arguments'); if (badName && badArgs) st.wrong.push({ what: `The wrong arguments for \`${job().name}\``, text: WHY.arguments, level: LEVEL.arguments }); return { ...back, ...said };
  }
  // you've caught nothing: the same step again, with the bags in a new order
  const skip = (e) => { todo.unshift(e.slot); return { ok: true, say: 'Nothing caught. The bags come round again.' }; };
  const progress = () => (st.listed ? 1 : 0) + (st.load.method === 'tools/call' ? 1 : 0) + st.job * 2 + (st.done ? 0 : (st.load.name === job().name ? 1 : 0) + (st.load.arguments === job().right[2] ? 1 : 0));
  const summary = () => ({ ok: true, title: 'The tools have worked for you', line: `Three jobs, and **${st.calls} calls** to the server. Mira got “${server.rail.state.messages.at(-1).text}”.` });
  return { state: st, next, choose, skip, progress, server, summary, steps: 8, tries: (e) => e.options.reduce((n, o) => Math.max(n, fails[o.bad] || 0), 0) };
}
export const takeaway = 'An app asks an MCP server with **tools/list** which tools it has. With **tools/call**, it runs one: with the **name** from the list, and **arguments** that fit the tool’s **input schema**. The AI picks a tool by its **description**.';
