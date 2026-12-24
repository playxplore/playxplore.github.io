// How APIs and MCP work, level 10: tools, resources and prompts, and who decides about each of them. The messages run through js/rail/mcp.js.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { mcpServer, mcpClient } from '../mcp.js';
import { pic, at, note, phone, picks, words, sheet, opening, table, code, cinema } from '../kit.js';
import { mast } from '../aitool/page.js';
import { stops } from '../scene.js';
import { decide } from './decide.js';

const leaflet = '<g transform="rotate(-5)"><rect x="-38" y="-48" width="76" height="98" fill="#fffaf0" stroke="#1d2b3f" stroke-width="4"/><rect x="-38" y="-48" width="76" height="22" fill="#b03a2b"/><path stroke="#1d2b3f" stroke-width="4" d="M-26 -10H26M-26 6H26M-26 22H12"/></g>', person = '<circle cy="-26" r="17" fill="#c98a62"/><path fill="#33261f" d="M-18 -28C-18 -48 18 -48 18 -28C10 -36 -8 -36 -18 -28z"/><path fill="#b03a2b" d="M-32 40C-32 4 -16 -6 0 -6S32 4 32 40z"/>';
const DO = [
  ['Type: “Is my 21:40 late?”', 0, 'tools/call', { name: 'get_train', arguments: { number: 2140 } }, 'The AI decided.', 'You only asked. The AI read the descriptions and chose the tool get_train by itself.', (r) => r.content[0].text], ['Press “+ Add the timetable”', 1, 'resources/read', { uri: 'rail://timetable/tonight' }, 'The app decided.', 'The app offers this button, reads the timetable, and lays it next to your chat. Nothing was run.', (r) => r.contents[0].text],
  ['Choose “/plan_trip”', 2, 'prompts/get', { name: 'plan_trip', arguments: { to: 'Norrholm' } }, 'You decided.', 'You picked a ready-made text from a menu. It goes to the AI as if you had typed it.', (r) => r.messages[0].content.text],
];

export async function build(root) {
  root.append(top(), sheet(
    cinema('offers', 'Tools, resources, prompts', 40),
    words('tool', 'mcp resource', 'mcp prompt'),
    block('Three offers, three who decide', null, h('div', { class: 'rw-three' }, picks([
      ['Tools: the AI decides', 'Something it can do: look up a train, send a message. The AI picks it, and the app may ask you first.', pic('A signal tower', at(160, 100, mast, 1.05) + note(160, 30, 'get_train', 112, 'mono'))], ['Resources: the app decides', 'Something to read: a file, a timetable. The app chooses what the AI gets to see, often after your click.', pic('A leaflet and a phone', at(110, 88, leaflet) + at(222, 88, phone()))], ['Prompts: you decide', 'A ready-made text for a job that comes up often. You pick it from a menu.', pic('A person and a menu', at(100, 104, person) + note(222, 80, '/plan_trip', 118, 'mono'))],
    ]))),
    h('div', { class: 'block' }, decide()),
    block('Side by side', null, table('Tools, resources and prompts', ['', 'Tools', 'Resources', 'Prompts'], [['Who decides', 'The AI', 'The app', 'You'], ['What it is', 'Something it can do', 'Something to read', 'A ready-made text'], ['See what’s there', code('tools/list'), code('resources/list'), code('prompts/list')], ['Use one', code('tools/call'), code('resources/read'), code('prompts/get')]]), P('Most servers only offer tools, and not every app can use the other two. If you build a server, start with tools.')),
    block('Why does it matter who decides?', 'Because a tool can change something. If an AI reads the wrong timetable, you get a wrong answer. If it runs the wrong tool, a message goes out that nobody can take back. So things that change something are tools, with a clear name, and the app can stop them. Level 12 is about that.'),
    block('Three quick questions', null, questions('offers', [
      { q: 'A server offers “tonight’s timetable” to read. What is that?', a: 1, pic: pic('A leaflet', at(160, 88, leaflet, 1.1)), o: ['A tool', 'A resource', 'A prompt'], why: 'You read it, and nothing happens in the world. That’s a resource.' },
      { q: 'Who chooses a tool in the middle of a conversation?', a: 0, pic: pic('A signal tower', at(160, 92, mast, 1.1)), o: ['The AI', 'The server', 'The railway'], why: 'The AI reads the descriptions and picks one. The app can still say no.' },
      { q: 'You need the same long instruction every Monday. What helps?', a: 2, pic: pic('A menu', note(160, 84, '/monday_report', 150, 'mono')), o: ['A tool', 'A resource', 'A prompt'], why: 'A ready-made text that you pick from a menu, with one or two gaps to fill in.' },
    ])),
    P('In MCP’s own words: tools are model-controlled, resources are application-driven, prompts are user-controlled.', 'source')));
}

/* one small chat app: three ways to use the same server */
function top() {
  const land = stops([['Tools', 'tower'], ['Resources', 'small'], ['Prompts', 'big']]), client = mcpClient(mcpServer()), out = h('div', { class: 'rw-offer', role: 'status' }); let at0 = 0, busy = false;
  const go = async (i) => { if (busy) return; busy = true; all.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); const [, stop, method] = DO[i]; if (at0 !== stop) await land.go(at0, stop, method); else land.put(stop, false); at0 = stop; land.mark(stop); play('good'); tell(i); busy = false; };
  const tell = (i) => { const [, , method, params, who, says, read] = DO[i], { r } = client.ask(method, params); out.replaceChildren(h('b', { class: 'who', text: who }), P(says), h('div', { class: 'rw-http' }, h('div', {}, h('b', { text: method })), h('div', { class: 'body', text: read(r.result) }))); };
  const all = DO.map(([t], i) => h('button', { type: 'button', class: 'rw-choice', 'aria-pressed': 'false', text: t, onclick: () => go(i) })); all[0].setAttribute('aria-pressed', 'true'); land.put(0, false); land.mark(0); tell(0);
  return opening({ title: 'Tools, resources, prompts', lede: 'A server can offer three kinds of things. The big difference is who decides: the AI, the app, or you.', scene: land, desk: [h('b', { class: 'rw-ask-it', text: 'You’re in a chat app. What do you do?' }), h('div', { class: 'rw-choices' }, all), out] });
}
