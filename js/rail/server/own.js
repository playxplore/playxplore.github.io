// The game of level 11: the lines of the server in order, what breaks when one is missing, and a tool of your own.
// What happens with a missing line was tried out with mcp 2.4.1 for Python. The own tool really runs in js/rail/mcp.js.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, sorter, listing } from '../kit.js';
import { mcpServer, mcpClient, show } from '../mcp.js';
import { TRAINS } from '../railway.js';

const LINES = ['from mcp.server import MCPServer', 'mcp = MCPServer("railway")', '@mcp.tool()', 'def get_train(number: int) -> str:', '    """How late one train is tonight."""', '    return f"Train {number} is {late[number]} minutes late."', 'mcp.run(transport="stdio")'];
const GONE = [
  ['@mcp.tool()', ['The server doesn’t start', 'The server starts, but its list of tools is empty', 'Nothing changes'], 1, 'Then it’s a normal function, and nobody outside hears of it.'], ['"""How late one train is tonight."""', ['The tool runs, but its description is empty', 'The tool gives wrong answers', 'The kit writes a description itself'], 0, 'The AI only sees the name get_train and has to guess what it’s good for.'],
  [': int', ['The server doesn’t start', 'The tool is gone', 'The AI is told that the number is a text'], 2, 'The kit can’t know better. So always say what kind of value you want.'], ['mcp.run(transport="stdio")', ['It answers more slowly', 'The program ends at once, and nobody gets an answer', 'It runs, but only once'], 1, 'Everything is prepared, but nobody is listening.'],
];
const PARTS = [['Name', ['tool1', 'get_platform', 'platform of the train']], ['Description', ['Platform.', 'Everything about trains.', 'Which platform a train leaves from tonight.']], ['It needs', ['number: str', 'number: int']]];
export const own = () => game({
  id: 'server-own', title: 'Write your own', how: 'Put the lines of the server in order. Find out what breaks without them. Then build a tool of your own and call it.',
  start(g) {
    const f = frame(g, 3), says = () => h('div', { class: 'rw-said', role: 'status' }); one();
    function one() { f.part(1, 'Put the server together. Which line comes next?'); f.fresh(); let slips = 0; f.show(sorter(LINES, shuffle([0, 1, 2, 3, 4, 5, 6]), { cls: 'code', wrong: (want) => { slips++; f.lose(want.startsWith('from') ? 'First you need the kit.' : want.startsWith('mcp =') ? 'First there has to be a server.' : want.startsWith('@') ? 'First say that the next function is a tool.' : want.startsWith('def') ? 'Now comes the function itself.' : want.includes('"""') ? 'The description stands right below the name.' : 'First the function has to be finished.'); }, done: () => { f.win('That’s a server. (The list with the delays is left out here.)'); f.add(slips < 2 ? 2 : slips < 5 ? 1 : 0); f.next('On to part 2', () => two(0)); } })); }
    function two(i) { const [gone, opts, good, why] = GONE[i], said = says(); if (!i) f.part(2, 'Somebody has deleted something. What happens now?'); f.tell(`Mistake ${i + 1} of ${GONE.length}`); f.row();
      f.show(h('figure', { class: 'rw-listing' }, h('figcaption', { text: 'server.py' }), h('div', { class: 'lines' }, LINES.map((t) => (t.includes(gone) ? h('span', { class: 'ln' }, t.slice(0, t.indexOf(gone)), h('del', { text: gone }), t.slice(t.indexOf(gone) + gone.length)) : h('span', { class: 'ln', text: t }))))), f.ask(opts.map((t, j) => [t, j === good]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : 'Not quite.'}** ${why} We tried it out.`)); f.next(i + 1 < GONE.length ? 'Next mistake' : 'On to part 3', () => (i + 1 < GONE.length ? two(i + 1) : three())); }, 'three'), said); }
    function three() {
      f.part(3, 'Now your own: a tool that says which platform a train leaves from. Choose its three parts, and call it with 2140.'); f.tell(''); f.fresh(); const pick = [0, 0, 0], said = says(), view = h('div'); let done = false;
      const code = () => { const n = PARTS[0][1][pick[0]]; view.replaceChildren(listing(['@mcp.tool()', `def ${n}(${PARTS[2][1][pick[2]]}) -> str:`, `    """${PARTS[1][1][pick[1]]}"""`, '    return f"Platform {platform[number]}"'], 'Your tool')); };
      const rows = PARTS.map(([name, list], r) => { const all = list.map((t, j) => h('button', { type: 'button', class: 'rw-piece', 'aria-pressed': String(!j), text: t, onclick: () => { if (done) return; pick[r] = j; all.forEach((b, k) => b.setAttribute('aria-pressed', String(k === j))); code(); said.replaceChildren(); } })); return h('div', { class: 'rw-pieces' }, h('span', { text: name }), h('div', {}, all)); });
      const go = btn('Call it with 2140', () => {
        const [n, d, v] = PARTS.map(([, l], r) => l[pick[r]]); if (n.includes(' ')) { said.replaceChildren(P('**It doesn’t even start.** A function can’t have spaces in its name. In MCP, a tool shouldn’t either.')); return f.lose('Python stops at the name.'); }
        const int = v.endsWith('int'), tool = { name: n, description: d, inputSchema: { type: 'object', properties: { number: { type: int ? 'integer' : 'string' } }, required: ['number'] }, run: ({ number }) => { const t = TRAINS.find((x) => x.train === number); return t ? { ok: `Platform ${t.platform}` } : { bad: `There is no train ${number}.` }; } };
        const { r } = mcpClient(mcpServer({ tools: [tool] })).ask('tools/call', { name: n, arguments: { number: int ? 2140 : '2140' } }), text = r.result.content[0].text, back = listing([`"text": "${text}"`, `"isError": ${r.result.isError}`], 'What comes back');
        if (!int) { said.replaceChildren(back, P('Your list has the number 2140, and the AI sent the text “2140”. For a program that’s not the same.')); return f.lose('It runs, but it finds nothing.'); }
        if (n === 'tool1') { said.replaceChildren(back, P('It works. But next to twenty other tools, what would an AI do with the name tool1?')); return f.lose('The answer is right. The name says nothing.'); }
        if (d !== PARTS[1][1][2]) { said.replaceChildren(back, P(d.startsWith('Every') ? 'It promises too much. The AI will ask it about delays and prices too.' : 'Platform of what, and when? Write it for somebody who knows nothing.')); return f.lose('The answer is right. The description isn’t good yet.'); }
        done = true; go.disabled = true; said.replaceChildren(back, P('Clear name, clear description, right kind of value. An AI can work with that.')); f.win('Your own tool works.'); f.add(1); f.next('See your result', end);
      }, 'go'); code(); f.row(); f.show(h('div', { class: 'rw-two' }, h('div', {}, rows, h('div', { class: 'row' }, go)), h('div', {}, view, said)));
    }
    const end = () => f.end(9, 'You’ve built a server', 'Your server is running', 'A function, a good description, the right kind of values, honest errors. The kit does the rest.');
  },
});
