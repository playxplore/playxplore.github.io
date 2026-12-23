// How APIs and MCP work, level 1: one program asks another one. The railway's program really runs in this page (js/rail/railway.js).
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { ask, inWords, raw, MENU } from '../railway.js';
import { pic, at, text, note, arrow, phone, station, board, flow, picks, words, sheet, menu, code, wait, cinema } from '../kit.js';
import { valley } from '../scene.js';
import { program } from './program.js';

export async function build(root) {
  root.append(opening(), sheet(
    cinema('api', 'What is an API?', 43),
    words('api', 'request', 'response'),
    block('What just happened?', 'Your app is a program, and so is the thing it asked. They can’t chat like people do. So the railway wrote down which requests its program understands, and what comes back for each one. This agreement is called an [[api|API]].',
      flow('One program asks another, in three pictures', [
        ['Your app sends a request', pic('A phone sends a request', at(70, 88, phone()) + note(212, 66, 'GET /trains/2140', 150, 'mono') + arrow(122, 104, 150))],
        ['It looks at its menu', pic('A yellow board with three requests. One of them is marked.', at(160, 72, board(1, ['/trains', '/trains/2140', '/stations/…'], 150)))],
        ['It sends back a response', pic('The station sends an answer to the left', at(250, 92, station) + note(104, 66, '12 minutes late', 142) + arrow(34, 104, 150, true))],
      ])),
    h('div', { class: 'block' }, program()),
    block('What you don’t get to see', 'API stands for **application programming interface**. An interface is the place where two things meet, like the window where you buy a ticket. You need to know what to ask at the window. You don’t need to know what happens behind it.', picks([
      ['In front of the window', 'A short list of requests, and what comes back. Your app is built for this list, so it should stay the same for years.', pic('A ticket window with a menu above it, and a phone in front of it', '<path fill="#7d281e" d="M118 18H302V36H118z"/><path fill="#a5382a" d="M118 36H302V170H118z" opacity=".9"/><rect x="142" y="82" width="136" height="66" fill="#33475c" stroke="#fff3da" stroke-width="5"/><path fill="#e8c496" d="M134 146H286V158H134z"/><path fill="#f5c431" d="M150 90H270V100H150z" opacity=".75"/>' + at(210, 59, `<rect x="-70" y="-17" width="140" height="34" fill="#f5c431" stroke="#16130d" stroke-width="4"/>${text(0, 6, 'GET /trains', 'mono')}`) + at(56, 108, phone()) + note(210, 124, 'Yes?', 62), true)],
      ['Behind the window', 'Computers, cables, sensors on the track, people on the phone. The railway can change all of it, and your app won’t notice.', pic('A room with computers, cables and a signal', '<path fill="#33475c" d="M0 0H320V132H0z"/><path fill="#24364a" d="M0 132H320V170H0z"/>' + [24, 82, 140].map((x, i) => `<path fill="#1d2b3f" d="M${x} 28h48v106h-48z"/>${[0, 1, 2, 3, 4].map((j) => `<path fill="#4d6780" d="M${x + 6} ${38 + j * 18}h36v11h-36z"/><circle cx="${x + 36}" cy="${43.5 + j * 18}" r="2.6" fill="${(i + j) % 3 ? '#88ad98' : '#f5c431'}"/>`).join('')}`).join('') + '<path fill="none" stroke="#b03a2b" stroke-width="4" d="M48 134v12h58M106 134v12h110v-20"/><path fill="none" stroke="#f5c431" stroke-width="4" d="M164 134v22h92v-30"/><path fill="#8f6a58" d="M204 122h104v8H204z"/><path fill="#16130d" d="M214 74h54v38h-54zM238 112h6v10h-6z"/><path fill="none" stroke="#88ad98" stroke-width="3" d="M220 102l10-12 9 7 12-16 10 5"/><path fill="#e9dcc0" d="M290 60h6v62h-6z"/><rect x="282" y="30" width="22" height="44" rx="6" fill="#16130d"/><circle cx="293" cy="42" r="6" fill="#b03a2b"/><circle cx="293" cy="61" r="6" fill="#3a4a4a"/>', true)],
    ])),
    block('You used some today', 'Most apps on your phone don’t know much themselves. They ask other programs, many times a day.', h('div', { class: 'rw-three' }, picks([
      ['The weather app', 'It asks the program of a weather service for the forecast of your town.', pic('A phone shows sun and rain', at(94, 86, phone('<circle cy="-14" r="10" fill="#f5c431"/><path stroke="#1f4d6c" stroke-width="3" stroke-linecap="round" d="M-12 12l-4 9M0 12l-4 9M12 12l-4 9"/>'), 1.15) + note(224, 60, 'Rain at 5?', 104) + arrow(150, 98, 118))],
      ['A shop that takes cards', 'It asks a payment company to take the money. The shop never sees your account.', pic('A phone with a bank card on its screen', at(94, 86, phone('<rect x="-18" y="-22" width="36" height="24" rx="3" fill="#1f4d6c"/><path fill="#f5c431" d="M-13 -14h9v7h-9z"/><path stroke="#1d2b3f" stroke-width="3" d="M-15 12h30M-15 20h18"/>'), 1.15) + note(224, 60, '18.50, please', 122) + arrow(150, 98, 118))],
      ['A taxi app', 'It asks a map service for the way, and a second one tells you when the car is there.', pic('A phone with a map on its screen', at(94, 86, phone('<path fill="#c9d9b4" d="M-23 -42h46v80h-46z"/><path fill="none" stroke="#fffaf0" stroke-width="6" d="M-23 -10H23M4 -42V38"/><path fill="none" stroke="#b03a2b" stroke-width="3.4" d="M-16 -10H4V22"/><circle cx="4" cy="22" r="5" fill="#b03a2b"/>'), 1.15) + note(224, 60, 'Which way?', 110) + arrow(150, 98, 118))],
    ]))),
    block('And the AI?', 'An AI like the ones you chat with writes text. It doesn’t know if the 21:40 is late, because that happened tonight. It needs the same two things as your app: a program it can ask, and the agreed way to ask it. From level 6 on, an AI does the asking.'),
    block('Three quick questions', null, questions('api', [
      { q: 'What is an API?', a: 1, pic: pic('A yellow board with the requests of a program', at(160, 72, board(-1, ['/trains', '/trains/…', '/stations/…'], 150))), o: ['A very fast computer', 'The agreement on how one program can ask another', 'An app for your phone'], why: 'It says which requests a program understands, and what comes back.' },
      { q: 'Your app asks “Is the 21:40 late, please?” What does the program do?', a: 2, pic: pic('A phone sends a question in normal words', at(70, 88, phone()) + note(212, 66, '21:40 late, please?', 172) + arrow(122, 104, 150)), o: ['It answers, because the question is polite', 'It guesses what you mean', 'It doesn’t understand it: this isn’t on its menu'], why: 'A program like this one only knows the requests that somebody built into it. A friendly sentence isn’t one of them.' },
      { q: 'The railway buys new computers. The API stays the same. What about your app?', a: 0, pic: pic('Computers behind the scenes', [96, 160, 224].map((x) => at(x, 88, '<path fill="#1d2b3f" d="M-24 -46h48v92h-48z"/><path fill="#4d6780" d="M-18 -36h36v11h-36zM-18 -18h36v11h-36zM-18 0h36v11h-36zM-18 18h36v11h-36z"/><circle cx="12" cy="-30.5" r="2.8" fill="#f5c431"/><circle cx="12" cy="5.5" r="2.8" fill="#88ad98"/>')).join(''), true), o: ['It keeps working', 'It has to be built again', 'It gets slower every day'], why: 'Your app only knows the menu. What’s behind it can change at any time.' },
    ])),
    P('The trains, the places and their times are made up. The small railway program is real: it runs in your browser and answers whatever you send it. A real one would run on a computer of the railway, and your request would travel there over the internet.', 'source')));
}

/* ask it yourself: three ways, or your own words */
function opening() {
  const land = valley(['Your app', 'The railway’s program']), out = h('div', { class: 'rw-answer', role: 'status' }), line = h('input', { type: 'text', class: 'rw-write', 'aria-label': 'Your own request', maxlength: 40, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'or write your own' });
  let busy = false, sent = 0;
  const first = () => out.replaceChildren(P('Nothing sent yet.', 'rw-dim')); first();
  const send = async (t) => {
    t = t.trim(); if (busy || !t) return; busy = true; desk.classList.add('busy'); out.replaceChildren(P('On its way …', 'rw-dim')); await land.carry(t); await wait(260); const a = ask(t); await land.carry(a.ok ? (Array.isArray(a.body) ? `${a.body.length} trains` : `${a.body.late ? `${a.body.late} minutes late` : 'on time'}`) : 'No answer', true, a.ok ? 'good' : 'bad');
    play(a.ok ? 'good' : 'bad'); sent++; out.replaceChildren(...(a.ok ? [P('**It understood.** This came back:'), code(raw(a.body), 'data'), P(inWords(a.body))] : [P(`**“${a.why}”** ${sent > 1 ? 'Try it exactly like this:' : 'But it sends its menu along:'}`), menu(MENU, '')])); busy = false; desk.classList.remove('busy');
  };
  const tries = ['Is the 21:40 late?', 'trains 2140 please', 'GET /trains/2140'].map((t) => h('button', { type: 'button', class: 'rw-try', text: t, onclick: () => send(t) }));
  const desk = h('div', { class: 'rw-desk' }, h('b', { class: 'rw-ask-it', text: 'What should your app send?' }), h('div', { class: 'rw-tries' }, tries), h('form', { class: 'rw-own', onsubmit: (e) => { e.preventDefault(); send(line.value); } }, line, btn('Send', () => send(line.value), 'go')), out);
  return h('section', { class: 'rw-open' }, land.back, h('div', { class: 'rw-intro' }, h('h1', { text: 'What is an API?' }), P('Is the 21:40 train on time? The railway’s program knows it. Your app has to ask, and a program doesn’t understand just anything. Find out what it does understand.', 'lede')), desk, land.place);
}
