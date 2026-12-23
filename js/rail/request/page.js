// How APIs and MCP work, level 2: what a request is made of. The requests are answered by js/rail/railway.js.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { railway, CODES } from '../railway.js';
import { pic, at, note, arrow, phone, flow, words, sheet, opening, chips, http, answer, anatomy, listing, PARTS, cinema } from '../kit.js';
import { vista, field, rails, engine } from '../scene.js';
import { load } from './load.js';

const JSONS = { 'Content-Type': 'application/json' };
export const ASK = { method: 'GET', path: '/trains/2140', headers: { Accept: 'application/json' } }, TELL = { method: 'POST', path: '/messages', headers: JSONS, body: '{ "to": "Mira", "text": "The 21:40 is 12 minutes late." }' };
const SAYS = [
  [['It says what you want. GET means “give me”.', 'It says what you want. POST means “here is something new”.']], [['It says what it’s about. Here: train number 2140.', 'It says where it goes. Here: to the place for messages.']],
  [['Short notes for the program. This one says: please answer in JSON.', 'Short notes for the program. This one says: my load is written in JSON.']], [['A GET has no body. It only asks for something, so there’s nothing to carry.', 'The load. It’s what you hand over: who gets the message, and what it says.']],
].map(([x]) => x);

export async function build(root) {
  root.append(top(), sheet(
    cinema('request', 'A request, piece by piece', 38),
    words('method', 'address', 'header', 'body'),
    block('It’s only text', 'A request looks technical, but it’s a few lines of text in a fixed order. First what you want and where, then the notes, then the load.', flow('The three parts of a request', [
      ['First line: method and address', pic('A slip with the first line of a request', at(160, 84, slip(0)))], ['Then the headers, one on each line', pic('A slip with its headers marked', at(160, 84, slip(1)))], ['An empty line, then the body', pic('A slip with its body marked', at(160, 84, slip(2)))],
    ])),
    h('div', { class: 'block' }, load()),
    block('An address, taken apart', 'In a real program you write the whole address. It has up to four parts.', anatomy('The parts of an address', [
      ['https://', 'How', 'The language both sides speak. The s means that nobody on the way can read along.'], ['api.railway.example', 'Which computer', 'The name of the computer that should get the request.'], ['/trains', 'What', 'The thing you’re asking about.'], ['?to=Norrholm', 'Extra wishes', 'After the question mark: only the trains to Norrholm, please.'],
    ])),
    block('In a real program', 'You don’t have to write the text by hand. Every programming language has a tool that does it. This is JavaScript, and it asks for our train:', listing(["const answer = await fetch('https://api.railway.example/trains/2140');", 'const train = await answer.json();', 'console.log(train.late);      // 12'], 'JavaScript'), P('No method is written there, because fetch uses GET unless you say something else.')),
    block('Three quick questions', null, questions('request', [
      { q: 'You want to send Mira a message. Where does the text go?', a: 2, pic: pic('A phone and a message', at(70, 88, phone()) + note(212, 66, '“12 minutes late”', 156) + arrow(122, 104, 150)), o: ['Into the method', 'Into the address', 'Into the body'], why: 'The body is the load. The address only says where the load goes.' },
      { q: 'What does GET mean?', a: 0, pic: pic('A sign that says GET', note(160, 84, 'GET /trains', 130, 'mono')), o: ['Give me something', 'Take this', 'Delete this'], why: 'GET only asks. That’s why it has no body.' },
      { q: 'Which part is a note such as “the load is JSON”?', a: 1, pic: pic('A slip with its headers marked', at(160, 84, slip(1))), o: ['The address', 'A header', 'The method'], why: 'Headers are notes about the request. The program reads them before it opens the load.' },
    ])),
    P('The names ending in .example can’t belong to anybody: they’re reserved for explanations like this one. The small railway program in this level runs in your browser.', 'source')));
}
function slip(on) { const row = (y, w, x = -58, c = '#1d2b3f') => `<rect x="${x}" y="${y}" width="${w}" height="6" rx="1" fill="${c}"/>`, mark = [[-52, 22], [-24, 34], [20, 32]][on]; return `<rect x="-72" y="-62" width="144" height="124" fill="#fffaf0" stroke="#1d2b3f" stroke-width="4"/><rect x="-66" y="${mark[0]}" width="132" height="${mark[1]}" fill="#f5c431"/>${row(-44, 30)}${row(-44, 74, -20)}${row(-18, 92)}${row(-3, 70)}${row(27, 104)}${row(40, 62)}`; }

/* the request as a freight train: tap a part */
function top() {
  let what = 0, on = 0; const train = h('div', { class: 'rw-big' }), view = h('div'), says = h('div', { class: 'rw-part-says', role: 'status' }), out = h('div', { class: 'rw-out', role: 'status' });
  const signs = PARTS.map((name, i) => h('button', { type: 'button', class: 'rw-part', onclick: () => { on = i; show(); } }, h('i', { text: String(i + 1) }), name));
  const show = () => { const r = [ASK, TELL][what]; view.replaceChildren(http(r, { on })); says.replaceChildren(P(`**${PARTS[on]}.** ${SAYS[on][what]}`)); signs.forEach((s, i) => { s.setAttribute('aria-pressed', String(i === on)); s.classList.toggle('none', i === 3 && !what); }); };
  let last = null; const put = (c) => {
    last = c; const { phone: slim, deck, top: t, L, R, dpr } = c, k = Math.min(3, (R - L - (slim ? 0 : 60)) / 280), e = engine({ freight: what ? 3 : 2, k, loads: ['sign', 'papers', 'crates'] }, dpr), x0 = Math.max(0, (R - L - 280 * k) / 2), mid = [56, 142, 196, 250];
    train.replaceChildren(e.el); train.style.cssText = `left:${x0}px;top:${deck - t - e.tall + 2}px;width:${e.long}px`; signs.forEach((s, i) => { s.style.left = `${x0 + (mid[i] + 4) * k}px`; s.style.top = `${deck - t + (slim ? 20 + (i % 2) * 48 : 30)}px`; });
  };
  const scene = vista((c) => { field(c, () => c.deck - 1); rails(c.g, c.W, c.deck + 4, c.phone ? 0.42 : 0.7); }, { sky: 'day', cls: 'freight', deckAt: [140, 206], after: put }); scene.place.append(train, ...signs);
  const send = btn('Send it', () => { const r = railway().call([ASK, TELL][what]); play('good'); out.replaceChildren(answer(r, CODES)); }, 'go'); show();
  return opening({ title: 'A request, piece by piece', lede: 'A request is like a freight train: each part has its own job. Tap the parts, and see where they are in the real text.', scene, desk: [chips('What the request does', ['Ask about a train', 'Send a message'], 0, (i) => { what = i; if (!i && on === 3) on = 0; out.replaceChildren(); show(); put(last); }), view, says, h('div', { class: 'rw-sendrow' }, send, out)] });
}
