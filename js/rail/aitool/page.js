// How APIs and MCP work, level 6: an AI writes text, and an app does what the text says. The tool really asks js/rail/railway.js; the AI's sentences are written by us.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { railway } from '../railway.js';
import { pic, at, text, note, arrow, phone, station, flow, words, sheet, opening, chips, listing, line, cinema } from '../kit.js';
import { stops } from '../scene.js';
import { signs } from './signs.js';

export const mast = '<path fill="#a85a3e" d="M-19 4H19V54H-19z"/><path fill="#8f4a35" d="M7 4H19V54H7z"/><path fill="#5b3a2c" d="M-28 0H28V5H-28z"/><path fill="#e8c496" d="M-25 -28H25V0H-25z"/><path fill="#33475c" d="M-21 -23h9v18h-9zM-10 -23h9v18h-9zM1 -23h9v18H1zM12 -23h9v18h-9z"/><path fill="#a5382a" d="M-33 -27L-19 -42H19L33 -27z"/>';
const CALL = '{ "tool": "get_train", "number": 2140 }';

export async function build(root) {
  root.append(top(), sheet(
    cinema('aitool', 'How an AI uses a tool', 39),
    words('tool', 'tool call', 'api'),
    block('The AI writes, and your app does the work', 'An AI can’t open a web page or press a button. It takes in text and writes text. So we agree on something: if it writes a [[tool call]], the app around it runs that tool and puts the result back into the conversation.', flow('What happens', [
      ['1. You ask something', pic('A question goes to the AI', at(62, 92, phone()) + arrow(108, 92, 70) + at(244, 94, mast) + note(144, 44, 'Is it late?', 106))], ['2. The AI writes a tool call', pic('The AI hands out a slip', at(72, 94, mast) + arrow(114, 112, 54) + note(226, 78, 'get_train 2140', 142, 'mono'))],
      ['3. Your app runs the tool', pic('The app asks the railway’s program', at(62, 92, phone()) + arrow(108, 92, 66) + at(246, 92, station) + note(144, 44, 'GET', 62, 'mono'))], ['4. The AI writes the answer', pic('The answer: 12 minutes late', at(72, 94, mast) + arrow(114, 112, 40) + note(236, 78, '12 minutes late', 136))],
    ])),
    block('What the AI knows about a tool', 'Three things, and all of them are text. The name, a description, and the values it needs. It never sees the code behind it.', listing(['{', '  "name": "get_train",', '  "description": "How late one train is, and its platform.",', '  "inputSchema": {', '    "type": "object",', '    "properties": { "number": { "type": "integer" } },', '    "required": ["number"]', '  }', '}'], 'A tool, as the AI sees it'), P('So the description isn’t decoration. The AI picks a tool by reading it. If two tools sound alike, it takes the wrong one.')),
    h('div', { class: 'block' }, signs()),
    block('Two things that can go wrong', null, h('ul', { class: 'rw-plain' }, h('li', {}, P('**It guesses instead of looking.** An AI can write a sentence that sounds right and is made up. Without a tool it can’t know how late a train is tonight. Good ones say so. You can’t count on it.')), h('li', {}, P('**It writes a wrong call.** A number that doesn’t exist, or a value in the wrong place. So the program checks every call, as if a stranger had sent it. And the error message goes back to the AI, which can try again.')))),
    block('Three quick questions', null, questions('aitool', [
      { q: 'Who really looks up the train?', a: 1, pic: pic('A phone and a signal tower', at(90, 92, phone()) + at(226, 94, mast)), o: ['The AI', 'The app, with the tool', 'Nobody'], why: 'The AI only writes what should be done. A normal program does it.' },
      { q: 'How does the AI know which tool fits?', a: 0, pic: pic('Three signs', note(160, 44, 'trains', 110) + note(160, 86, 'messages', 110) + note(160, 128, 'weather', 110)), o: ['It reads the descriptions', 'It looks at the code', 'It tries all of them'], why: 'Name, description and values are all it gets. So write them for a reader who knows nothing else.' },
      { q: 'The tool answers: “There is no train 2141.” What happens with that text?', a: 2, pic: pic('A slip that says 404', note(160, 84, '404', 90, 'mono')), o: ['It gets thrown away', 'The app stops', 'The AI gets it, and can react'], why: 'The AI can then ask you for the right number. A good error message is a help for the AI, too.' },
    ])),
    P('The tool on this page really asks the small railway program. The AI’s sentences are written by us, because no AI runs here.', 'source')));
}

/* one question, step by step: with a tool, or without one */
function top() {
  const land = stops([['The AI', 'tower'], ['Your app', 'small'], ['The program', 'big']]), log = h('ol', { class: 'rw-log', role: 'log' }), tool = [true]; let step = 0, busy = false, r = null;
  // the steps that are still to come stand there from the start, only paler
  const PLAN = [[['You', 'How late is the 21:40?'], ['The AI writes', '…'], ['The tool answers', '…'], ['The AI writes', '…']], [['You', 'How late is the 21:40?'], ['The AI writes', '…']]], row = (who, t, cls) => h('li', { class: cls }, h('b', { text: who }), h('span', { text: t })); let filled = 0;
  const add = (who, t, cls = '') => { const old = log.children[filled++]; if (old) old.replaceWith(row(who, t, cls)); else log.append(row(who, t, cls)); };
  const WITH = [
    ['Ask the AI', async () => { add('You', 'How late is the 21:40?', 'you'); await land.go(1, 0, 'How late is the 21:40?'); }],
    ['Next: the AI writes a call', async () => { await land.go(0, 1, 'get_train 2140'); add('The AI writes', CALL, 'mono'); }],
    ['Next: your app runs it', async () => { await land.go(1, 2, 'GET /trains/2140'); r = railway().call({ path: '/trains/2140' }); await land.go(2, 1, String(r.status), 'good'); add('The tool answers', line({ leaves: r.body.leaves, late: r.body.late, platform: r.body.platform }), 'mono'); }],
    ['Next: the AI answers you', async () => { await land.go(1, 0, `late: ${r.body.late}`, 'good'); await land.go(0, 1, `${r.body.late} minutes late`, 'good'); add('The AI writes', `The 21:40 is ${r.body.late} minutes late. It leaves from platform ${r.body.platform}.`, 'good'); play('good'); }],
  ], WITHOUT = [WITH[0], ['Next: the AI answers you', async () => { await land.go(0, 1, 'It’s on time', 'bad'); add('The AI writes', 'The 21:40 is on time.', 'bad'); add('But', 'It never saw a timetable. It made that up, and it sounds just as sure.', 'note'); play('bad'); }]];
  const reset = () => { step = 0; filled = 0; log.replaceChildren(...PLAN[tool[0] ? 0 : 1].map(([a, b]) => row(a, b, 'todo'))); land.quiet(); land.put(1, true); go.textContent = WITH[0][0]; }, steps = () => (tool[0] ? WITH : WITHOUT);
  const go = btn('', async () => { if (busy) return; if (step >= steps().length) return reset(); busy = true; go.disabled = true; await steps()[step][1](); step++; busy = false; go.disabled = false; go.textContent = steps()[step]?.[0] || 'Start again'; }, 'go');
  const tabs = chips('Does the AI have a tool?', ['With a tool', 'Without a tool'], 0, (i) => { if (busy) { tabs.all.forEach((b, j) => b.setAttribute('aria-pressed', String(j === (tool[0] ? 0 : 1)))); return; } tool[0] = !i; reset(); }); reset();
  return opening({ title: 'How an AI uses a tool', lede: 'Mira asks an AI if her train is late. The AI has never seen tonight’s timetable. It can only write text. How does it find out?', scene: land, desk: [tabs, log, h('div', { class: 'row' }, go)] });
}
