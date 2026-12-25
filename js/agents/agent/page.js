// How AI agents work, level 1: a chatbot, fixed steps, or an agent. All three really try to help Station 4 (js/agents/world.js, js/agents/brain.js).
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { play as sound } from '../../lib/sound.js';
import { MAPS, world } from '../world.js';
import { drive, script } from '../brain.js';
import { scene } from '../scene.js';
import { pic, at, text, note, arrow, roverPic, stationPic, lampPic, crackPic, chatPic, aiPic, checkPic, loopPic, flow, words, picks, sheet, opening, chips, table, chartOf, trace, play, frame, cinema } from '../kit.js';

const map = world(MAPS.first), YESTERDAY = ['east', 'east', 'east', 'east', 'east', 'east', 'north', 'north'];
const list = (rows) => rows.map((r, i) => `<g transform="translate(0 ${i * 19})"><circle r="4.500" fill="#0e2440"/><path stroke="#0e2440" stroke-width="3" d="M12 0h${r}"/></g>`).join('');

export async function build(root) {
  root.append(opening({ title: 'What is an agent?', lede: 'Station 4 has been silent since Tuesday. It’s eight kilometres away, over ice that moves. Three kinds of AI program would like to help. Send each of them, and watch what it does.', desk: desk(), scene: view }), sheet(
    cinema('agent', 'What is an agent?', 38),
    words('agent', 'workflow', 'agent tool'),
    block('Who decides what comes next?', 'This one question tells the three apart. It isn’t about how clever they are.', flow('Three programs, three ways to work', [
      ['The chatbot answers you. Then it waits for you.', pic('You ask something, and an answer comes back', at(74, 66, chatPic('Why silent?', 118)) + at(228, 74, aiPic) + arrow(144, 66, 46) + arrow(144, 90, 46, true))],
      ['The fixed steps run in the order that somebody wrote down', pic('A list with four steps, and a rover that follows it', at(44, 56, `<rect x="-20" y="-22" width="98" height="102" rx="5" fill="#fff" stroke="#0e2440" stroke-width="2"/>${list([54, 44, 58, 40])}`) + arrow(136, 92, 40) + at(242, 134, roverPic, 0.95))],
      ['The agent looks, decides, takes a step, and looks again', pic('A circle of arrows around an AI, with a rover beside it', at(94, 84, loopPic, 1.25) + at(94, 84, aiPic, 0.62) + at(240, 134, roverPic, 0.95))],
    ])),
    h('div', { class: 'block' }, sorting()),
    block('Side by side', null, table('Chatbot, fixed steps and agent', ['', 'Who picks the next step?', 'Good when', 'Trouble when'], [
      ['Chatbot', 'You do, with your next message.', 'you want an answer, a text or an idea.', 'something has to be done, and not only said.'],
      ['Fixed steps', 'The person who built it, long ago.', 'the way is always the same. It’s cheap, fast, and does the same thing every time.', 'something changes that nobody thought of.'],
      ['Agent', 'The AI, after every single step.', 'nobody can know the steps beforehand.', 'the steps were easy to write down. Then it’s only slower and costs more.'],
    ])),
    block('Don’t take an agent for everything', 'An agent sounds like the best of the three. But it thinks before every step, and each thought costs time and money. It can also take a wrong turn. So start with the simplest thing that works.', picks([
      ['You can write the steps down', 'Then write them down. A [[workflow]] can still have an AI in it: one that sorts letters, or translates a page. It just doesn’t choose where to go next.', pic('A marked route with three flags, straight to the station', '<path fill="none" stroke="#7ba4cb" stroke-width="7" stroke-dasharray="3 6" d="M30 142H226"/>' + [70, 130, 190].map((x) => at(x, 138, '<path stroke="#7a5a30" stroke-width="3" d="M0 0V-40"/><path fill="#2f66a3" d="M1 -40H24L18 -32L24 -24H1z"/>')).join('') + at(262, 138, stationPic, 0.9))],
      ['You can’t', 'Then an [[agent]] can help. On the ice, a new crack can open any night. A list from yesterday doesn’t know about it.', pic('A crack lies across the marked route, and the rover goes round it', '<path fill="none" stroke="#7ba4cb" stroke-width="7" stroke-dasharray="3 6" d="M20 146C80 146 90 116 150 114S216 140 236 142"/>' + at(132, 146, crackPic, 1.25) + at(150, 116, roverPic, 0.62) + at(272, 140, stationPic, 0.8))],
    ])),
    block('What’s inside?', 'There’s less magic in it than you might think. An agent is an AI that writes text, plus three things around it: a goal, a few [[agent tool|tools]], and a circle that starts again after every step. You’ll meet the circle in the next level.', h('div', { class: 'art', style: 'max-width:640px;margin-top:22px' })),
    block('Three quick questions', null, questions('agent', [
      { q: 'What makes something an agent?', a: 1, pic: pic('A circle of arrows around an AI', at(160, 86, loopPic, 1.35) + at(160, 86, aiPic, 0.68)), o: ['It uses the newest AI', 'It decides its own next step, again and again', 'It has a friendly voice'], why: 'The same AI can sit in a chatbot, in a list of fixed steps, or in an agent. What counts is who decides what comes next.' },
      { q: 'Every night a program collects all bills, an AI reads the amounts, and a table is saved. What is it?', a: 2, pic: pic('Three steps in a row', [60, 160, 260].map((x, i) => note(x, 88, ['Collect', 'Read', 'Save'][i], 76)).join('') + arrow(104, 88, 14) + arrow(204, 88, 14), 'inn'), o: ['A chatbot', 'An agent', 'Fixed steps, with an AI inside'], why: 'The order never changes, and the AI has no say in it. For bills, that’s exactly right.' },
      { q: 'You need the same report every Monday, from the same three files. What do you take?', a: 0, pic: pic('Three files become one report', at(80, 92, '<path fill="#fff" stroke="#0e2440" stroke-width="2.400" d="M-40 -34h34v46h-34zM-26 -26h34v46h-34zM-12 -18h34v46h-34z"/>') + arrow(126, 92, 54) + at(236, 88, `<rect x="-34" y="-42" width="68" height="86" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/><g transform="translate(-20 -22)">${list([26, 18, 30])}</g>`), 'inn'), o: ['Fixed steps', 'An agent, to be on the safe side', 'Three agents'], why: 'You know every step already. An agent would do the same thing, only slower, and maybe a bit differently each week.' },
    ])),
    P('The ice, the station and the rover are made up. The map is a small world in your browser, and all three programs really move in it. Our agent follows a few simple rules, so that it does the same thing every time. In a real one, a language model does the deciding. Workflows and agents are told apart here in the same way as in “Building effective agents” by Anthropic (2024).', 'source')));
  root.querySelector('.art[style]').innerHTML = pic('An AI in the middle. Around it: a goal, tools, and the circle.', at(160, 88, aiPic, 0.9) + note(58, 44, 'A goal', 78) + note(262, 44, 'Tools', 74) + note(160, 146, 'Again, until it’s done', 172) + '<path fill="none" stroke="#0e2440" stroke-width="3" stroke-dasharray="5 6" d="M92 58L126 74M230 58L194 74M160 118V128"/>');
}

/* the three helpers */
const view = scene('day', [['base', 0.17, 0.02, 0.6], ['outpost', 0.9, 0.06, 0.62], ['tent', 0.32, 0.72, 1], ['sledge', 0.42, 0.95, 1], ['birdr', 0.77, 0.9, 1.1], ['bird', 0.8, 0.97, 1.05], ['birdr', 0.83, 0.88, 1]], { ride: { from: 0.12, to: 0.8, down: 0.42, size: 0.9 } });
function desk() {
  const m = chartOf(map, { label: 'The ice between the base (A3) and Station 4 (G1)' }), rec = trace(), say = h('div', { class: 'ag-out tall', role: 'status' }, P('The grey part of the map is ice that nobody has looked at yet.', 'ag-dim')), start = map.base, zero = { [`${start}`]: 'B' }; let run = 0;
  const reset = () => { rec.clear(); m.jump(); m.show({ x: start[0], y: start[1], path: [], seen: zero }); };
  const HOW = [
    async () => { say.replaceChildren(h('div', { class: 'ag-case' }, P('**The chatbot writes:** “A station can go silent for many reasons: an empty battery, ice on the antenna, a broken cable. Would you like a checklist?”')), P('**It answered, and nothing happened.** Good advice, but nobody is on the way.', 'ag-verdict')); sound('bad'); },
    async (mine) => { const r = script(map, YESTERDAY); if (!(await play(map, m, { ...r, first: zero }, { alive: () => mine === run, each: (s, i) => { rec.add(s, i); view.drive((i + 1) / 8, 380); } }))) return; sound('bad'); say.replaceChildren(P('**It’s stuck.** The list says: six times east, two times north. That was right yesterday. Then a crack opened at D3, and a list doesn’t look.', 'ag-verdict')); },
    async (mine) => { const r = drive(map); if (!(await play(map, m, { ...r, first: zero }, { alive: () => mine === run, ms: 620, each: (s, i) => { rec.add(s, i); view.drive((i + 1) / r.used, 560); } }))) return; sound('good'); say.replaceChildren(P(`**It got there, in ${r.used} steps.** Nobody told it about the crack at D3. It saw the crack, and went round it.`, 'ag-verdict')); },
  ];
  const send = (i) => { const mine = ++run; say.replaceChildren(i ? P('On the way …', 'ag-dim') : ''); reset(); view.put(0); HOW[i](mine); };
  const c = chips('Who do you send?', ['The chatbot', 'The fixed steps', 'The agent'], -1, send); reset();
  return [h('b', { class: 'ag-q', text: 'Who do you send to Station 4?' }), c, m.el, say, rec.el];
}

/* the game: who decides the next step? */
const CASES = [
  ['You ask for a packing list for 30 degrees below zero. It writes one.', 0, 'You asked, it answered. The next step is yours.'],
  ['Every morning at six, a program copies the weather data and mails it to the base.', 1, 'Always the same two steps, written down long ago.'],
  ['It looks for a flight, sees that it’s sold out, and tries another airport.', 2, 'Nobody told it to try another airport. It saw a problem and decided what’s next.'],
  ['A letter comes in. An AI sorts it into one of three folders, and then step two follows, as always.', 1, 'There’s an AI inside, but the way is fixed. After the folder comes step two, every time.'],
  ['It changes a line in a program, runs the test, reads the error, and tries something else until the test passes.', 2, 'Each result decides what it does next. That’s the circle.'],
  ['You paste in a long report and get three sentences back.', 0, 'One question, one answer.'],
  ['An AI translates a text, a second AI checks it, and then it’s sent. Always in this order.', 1, 'Two AIs, and still fixed steps. Neither of them chooses the way.'],
  ['It reads the records of a generator, finds a strange number, and decides to look at the fuel pump next.', 2, 'It picked the next step because of what it had just read.'],
];
function sorting() {
  return game({ id: 'who-decides', title: 'Who decides the next step?', how: 'Eight programs at work. Is it a chatbot, a list of fixed steps, or an agent? One try each.', start(api) {
    const f = frame(api, CASES.length); let n = 0;
    const next = () => { const [t, a, why] = CASES[n]; f.part(n + 1, 'What’s at work here?'); f.show(h('div', { class: 'ag-case', text: t }), f.ask(['A chatbot', 'Fixed steps', 'An agent'].map((x, i) => [x, i === a]), (ok) => { f.say(`${ok ? 'Yes.' : 'Not quite.'} ${why}`); if (++n < CASES.length) f.next('Next one', next); else f.next('See how you did', () => f.end(CASES.length, 'You can tell them all apart!', 'You know the three kinds now', 'Don’t ask how clever it is. Ask who decides what comes next: you, a fixed workflow, or the AI itself. Only the last one is an agent.')); }, 'three')); };
    next();
  } });
}
