// How APIs and MCP work, level 3: the answer. Its first digit works like a railway signal, and the data comes as JSON.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { railway, CODES } from '../railway.js';
import { pic, at, text, note, station, board, picks, words, sheet, opening, answer, json, kind, code, wait, cinema } from '../kit.js';
import { vista, field, rails, engine, runner } from '../scene.js';
import { read, TRIP } from './read.js';

const J = { 'Content-Type': 'application/json' };
const lamp = (on, x = 160, y = 84, k = 1) => at(x, y, `<path fill="#1d1a14" d="M-4 44h8v44h-8z"/><rect x="-22" y="-62" width="44" height="108" rx="10" fill="#16130d"/>${['#4fae6d', '#f5c431', '#d6432f'].map((c, i) => `<circle cy="${-42 + i * 34}" r="13" fill="${i === on ? c : '#3a3a36'}"/>${i === on ? `<circle cy="${-42 + i * 34}" r="19" fill="${c}" opacity=".28"/>` : ''}`).join('')}`, k);
const CASES = [
  ['GET /trains/2140', { path: '/trains/2140' }, 'It worked. The answer holds your train.'], ['GET /trains/9999', { path: '/trains/9999' }, 'You asked for something that doesn’t exist. Asking again won’t help: you have to change the request.'],
  ['A message without text', { method: 'POST', path: '/messages', headers: J, body: '{ "to": "Mira" }' }, 'The program tells you what’s missing. Add it, and send it again.'], ['The computer is down', null, 'Your request is fine. The problem is on their side, so wait a little and try again.'],
];

export async function build(root) {
  root.append(top(), sheet(
    cinema('response', 'Reading the answer', 37),
    words('status code', 'json', 'body'),
    block('The first digit tells you most', 'There are many status codes, and nobody knows them all. Look at the first digit, and you know whose turn it is. (A 3 is rarer: the thing has moved, and the answer says where.)', h('div', { class: 'rw-three' }, picks([
      ['2: it worked', '200 is the usual one. 201 means that something new was made, such as a message.', pic('A signal shows green', lamp(0, 110) + note(214, 60, '200', 74))], ['4: you change something', '400: the request makes no sense. 401: who are you? 404: this doesn’t exist.', pic('A signal shows yellow', lamp(1, 110) + note(214, 84, '404', 74))], ['5: they have a problem', '500: their program broke. 503: not available now. Try again in a while.', pic('A signal shows red', lamp(2, 110) + note(214, 108, '503', 74))],
    ]))),
    block('The data comes as JSON', '[[json|JSON]] is text with names and values. A program can walk through it to the one value it needs. Tap a value, and see how a program gets there.', explorer()),
    h('div', { class: 'block' }, read()),
    block('Three quick questions', null, questions('response', [
      { q: 'The answer starts with 404. What does it mean?', a: 1, pic: pic('A signal shows yellow', lamp(1, 100) + note(210, 84, '404', 74)), o: ['It worked', 'What you asked for doesn’t exist', 'Their computer is broken'], why: 'The 4 says: look at your own request first. Maybe the address has a mistake.' },
      { q: 'And 503?', a: 2, pic: pic('A signal shows red', lamp(2, 100) + note(210, 108, '503', 74)), o: ['Change your request', 'You need a key', 'Wait, then try again'], why: 'The 5 says: it’s them, not you. The same request may work in a minute.' },
      { q: 'What does stops[0] mean?', a: 0, pic: pic('A list with three stations', at(160, 72, board(0, ['Arvendal', 'Vesterby', 'Norrholm'], 140))), o: ['The first stop in the list', 'There are no stops', 'The last stop'], why: 'Programs start counting at 0. The first one is number 0, the second one is number 1.' },
    ])),
    P('The codes and their names are real, and every API uses the same ones. The trains and stations are made up.', 'source')));
}
function explorer() {
  const path = code('train', 'big'), says = P('Tap a value on the left.'), box = json(TRIP, (p, v, b) => { box.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); b.classList.add('on'); path.textContent = `answer.${p}`; const list = p.match(/\[(\d)\]/); says.textContent = `${typeof v === 'number' ? 'A number: no quotation marks around it.' : typeof v === 'boolean' ? 'Yes or no is written as true or false.' : 'Text always stands in quotation marks.'}${list ? ` It’s in a list, in place number ${list[1]}. Counting starts at 0.` : ''}`; });
  path.textContent = 'answer. …'; return h('div', { class: 'rw-two rw-explore' }, box, h('div', {}, h('small', { class: 'rw-cap', text: 'How a program gets there' }), path, says, h('ul', { class: 'rw-legend' }, [['{ }', 'one thing, with a name for everything'], ['[ ]', 'a list'], ['"late": 12', 'a name and its value']].map(([a, b]) => h('li', {}, code(a), h('span', { text: b }))))));
}
/* the signal: the answer comes in by train, and its first digit switches the lamp */
function top() {
  const cart = h('div', { class: 'rw-cart', 'aria-hidden': 'true' }), load = h('span', { class: 'rw-load', 'aria-hidden': 'true' }), out = h('div', { class: 'rw-answer', role: 'status' }, P('Choose a request, and watch the signal.', 'rw-dim'));
  const rows = [['2', 'It worked'], ['4', 'Change your request'], ['5', 'They have a problem']].map(([n, t], i) => h('div', { class: `l${i}` }, h('i', { text: n }), h('b', { text: t }))), signal = h('div', { class: 'rw-signal', 'aria-hidden': 'true' }, h('div', { class: 'head' }, rows), h('u')); let q = null, busy = false;
  const scene = vista((c) => { field(c, () => c.deck - 1); rails(c.g, c.W, c.deck + 4, c.phone ? 0.36 : 0.5); }, { sky: 'day', deckAt: [176, 238], cls: 'signal', peak: [0.6, 0.3], after(c) { const e = engine({ freight: 1, k: c.phone ? 0.8 : 1.35 }, c.dpr); cart.replaceChildren(e.el); cart.style.cssText = `width:${e.long}px;top:${c.deck - c.top - e.tall + 2}px`; load.style.top = `${c.deck - c.top - e.tall - 42}px`; q = { W: c.W, left: c.L, long: e.long, from: c.phone ? 262 : 470, to: c.W - c.L + e.long }; run.again(); } });
  const run = runner(scene.place, cart, load, () => q, 1300); scene.place.append(signal, cart, load); run.put(1, true);
  const go = async (i) => {
    if (busy) return; busy = true; chips.forEach((b, j) => { b.setAttribute('aria-pressed', String(i === j)); }); rows.forEach((r) => r.classList.remove('on')); out.replaceChildren(P('The answer is on its way …', 'rw-dim')); const [, req, says] = CASES[i], r = req ? railway().call(req) : { status: 503, body: { error: 'We’re repairing something. Back soon' } };
    await wait(200); await run.carry(String(r.status), true, r.status < 300 ? 'good' : 'bad'); const n = ['good', 'you', 'them'].indexOf(kind(r.status)); rows[n].classList.add('on'); play(n ? 'bad' : 'good'); out.replaceChildren(answer(r, CODES), P(says)); busy = false;
  };
  const chips = CASES.map(([t], i) => h('button', { type: 'button', class: 'rw-try', 'aria-pressed': 'false', text: t, onclick: () => go(i) }));
  return opening({ title: 'Reading the answer', lede: 'Every answer starts with a number, and it works like a signal next to the track. Send something and see which lamp lights up.', scene, desk: [h('b', { class: 'rw-ask-it', text: 'What do you send?' }), h('div', { class: 'rw-tries' }, chips), h('div', { style: 'height:12px' }), out] });
}
