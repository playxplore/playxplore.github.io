// Python & TypeScript basics, level 15: an AI asks for tools, your code runs them, and the loop always ends. The programs ran for real (data/kitchen.json).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { race } from '../code.js';
import { title, newWords, flow, sheet, panel, spot, movie } from '../level.js';
import { pic, at, words } from '../draw.js';
import { figure, actor } from '../cast.js';
import { nights } from './nights.js';
import { waiter } from './waiter.js';

const bubble = (x, y, w, t, c = '#fffaf0') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-20" width="${w}" height="40" rx="13" fill="${c}" stroke="#24121a" stroke-width="3"/>${words(0, 6, t, { s: 16 })}</g>`;
export async function build(root) {
  const data = await load('kitchen');
  root.append(...film(['stall', 'belt']), service(), sheet(
    newWords('tool', 'tool loop', 'timeout', 'validation', 'exception', 'retry'),
    movie('kitchen-toolloop', 'The tool loop', 36),
    block('The AI asks, your code acts', 'An AI can only write text. It can’t look into your order book, and it can’t send an email. But you can tell it which [[tool|tools]] there are. Then it writes: please run find_order for Ben. Your code does that, sends the result back, and asks again. That’s the whole [[tool loop]]. It’s the heart of every program that people call an agent.',
      flow('One round of the loop', [
        ['The AI wants a tool', pic('A parrot asks for a tool', at(74, 90, figure('parrot', 'talk'), 0.64), bubble(236, 54, 156, 'price("ramen")'))],
        ['Your code checks and runs it', pic('The doorman runs the tool', at(84, 92, figure('dog', 'happy'), 0.64), bubble(232, 56, 130, 'allowed? yes'), bubble(232, 108, 130, '9', '#9be08a'))],
        ['The result goes back', pic('The parrot listens', at(74, 90, figure('parrot', 'listen'), 0.64), bubble(236, 54, 130, 'It costs 9.', '#9be08a'))],
      ])),
    h('div', { class: 'block' }, waiter()),
    block('An error is an answer, too', 'The AI asks for “Ramen” with a capital R, and the price list only knows “ramen”. The left program breaks. The right one sends the error back as the result, together with the names that exist. The AI reads it, and gets it right the next time.', race(data, [['Breaks at the first error', 'toolloop-naive', /tools\[reply|while/], ['Sends the error back', 'toolloop-safe', /except Exception|catch \(error|Error:|range\(8\)|step < 8|no answer/]])),
    block('Four nets for a safe night', 'A limit for the steps, so that the loop always ends. A time limit for each tool, so that nothing hangs. Errors go back to the AI, so that it can repair them. And in the end, either an answer or a loud error, never silence. For tools that change something, such as paying or deleting, there’s a fifth: ask a person first.', spot(pic('', at(88, 92, figure('dog', 'calm'), 0.64), bubble(236, 40, 126, '8 steps'), bubble(236, 88, 126, '2 seconds'), bubble(236, 136, 126, 'errors back')))),
    block('You know every part of it', 'Look back: waiting without blocking, cleaning up, checking at the door, telling the AI what was wrong, trying again with pauses, stopping, keeping what worked. A good tool loop is made of exactly these parts. In real programs, all the messages stay in the list, so that the AI remembers what has happened so far.'),
    block('Three quick questions', null, questions('toolloop', [
      { q: 'Who runs the tool?', a: 1, pic: pic('A parrot and the doorman', at(84, 90, figure('parrot', 'talk'), 0.62), at(240, 92, figure('dog', 'calm'), 0.62)), o: ['The AI itself', 'Your code', 'The guest'], why: 'The AI only writes down what it would like. So your code can check it, and also say no.' },
      { q: 'The AI asks for a tool that doesn’t exist. What does a good loop do?', a: 2, pic: pic('The doorman says stop', at(160, 92, figure('dog', 'stop'), 0.66)), o: ['It crashes', 'It ignores it and waits', 'It sends an error back, with the names of the tools that exist'], why: 'The AI reads the error like any other result, and can choose something else.' },
      { q: 'Why does the loop need a limit for the steps?', a: 0, pic: pic('A bubble that counts', bubble(160, 58, 150, '6, 7, 8'), bubble(160, 112, 150, 'Stop!', '#ff9c86')), o: ['Because an AI can go round in circles', 'Because lists can only have eight entries', 'So that the program is shorter'], why: 'Without a limit, it asks the same thing again and again, and every round costs money.' },
    ])),
    P(`The AI on this page is a stand-in that follows a fixed script, and the four nights are made up. The error message and the talk in the race programs are real output, from Python ${data.with.python} and Node ${data.with.node}. The parrot and the doorman were painted with an AI, Nano Banana 3.`, 'source')));
}

const NETS = [['back', 'Errors go back to the AI'], ['time', '2 seconds for each tool'], ['steps', 'At most 5 steps']], NIGHTS = [['calm', 'A calm night'], ['broken', 'A tool breaks'], ['hangs', 'A tool hangs'], ['circle', 'The AI goes in circles']];
// one question, four kinds of nights, three nets. nights.js says what happens in every case
function service() {
  const nets = new Set(); let night = 'broken', run = 0; const bird = actor('parrot'), dog = actor('dog'), log = h('ol', { class: 'kn-log2 no-voice', 'aria-live': 'polite', 'aria-label': 'The talk' }), says = h('p', { class: 'kn-says', role: 'status' }), steps = h('b'), end = h('b');
  const line = (who, text, s = '') => { log.append(h('li', { class: who === 'code' ? 'you' : who === 'tool' ? 'door' : who, 'data-s': s }, h('small', { text: { code: 'Your code', ai: 'The AI', tool: 'The tool' }[who] }), h('span', { text }))); log.scrollTop = log.scrollHeight; }, wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 20 : ms));
  const clear = () => { run++; go.disabled = false; log.replaceChildren(); steps.textContent = '0'; end.textContent = '–'; bird.mood('listen'); dog.mood('calm'); line('code', 'What does Ben pay? You may use find_order and price.'); };
  const start = async () => {
    clear(); const mine = run, here = () => mine === run && box.isConnected, { talk, good, says: last, short } = nights(night, nets); go.disabled = true; says.textContent = 'The AI thinks about it, and asks for a tool.'; let n = 0;
    for (const [who, text, s] of talk) { await wait(who === 'wait' ? 1500 : talk.length > 12 ? 420 : 950); if (!here()) return; if (who === 'wait') { says.textContent = text; play('tap'); continue; } if (who === 'ai') { n++; steps.textContent = n; bird.mood('talk'); dog.mood('calm'); } else { bird.mood('listen'); dog.mood(s === 'bad' || s === 'end' ? 'stop' : 'happy'); } line(who, text, s); play(s === 'bad' || s === 'end' ? 'bad' : 'tap'); }
    await wait(500); if (!here()) return; bird.mood(good ? 'proud' : 'listen'); dog.mood(good ? 'happy' : 'stop'); end.textContent = short; says.textContent = last; play(good ? 'win' : 'bad', 3); go.disabled = false;
  };
  const picks = NIGHTS.map(([id, t]) => { const b = btn(t, () => { night = id; picks.forEach((q) => q.setAttribute('aria-pressed', String(q.n === id))); clear(); says.textContent = { calm: 'Everything works tonight. Even a simple loop is enough.', broken: 'The AI writes “Ramen” with a capital letter, and the price list doesn’t know it.', hangs: 'The price list doesn’t answer tonight.', circle: 'Tonight the AI asks for the same thing again and again.' }[id]; }); b.n = id; b.setAttribute('aria-pressed', String(id === night)); return b; }), ropes = NETS.map(([id, t]) => { const b = h('button', { type: 'button', class: 'kn-choice', 'aria-pressed': 'false', text: t, onclick: () => { nets.has(id) ? nets.delete(id) : nets.add(id); b.setAttribute('aria-pressed', String(nets.has(id))); clear(); says.textContent = nets.has(id) ? 'The net is up. Let’s see whether it holds.' : 'The net is gone again.'; } }); return b; }), go = btn('Ask the question', start, 'go');
  const box = h('section', { class: 'kn-open' }, title('The tool loop', 'The parrot asks for tools, and the doorman runs them. Hang up the right nets, so that every night ends well.'), h('div', { class: 'kn-counter' }, h('div', { class: 'kn-chat' }, h('div', { class: 'kn-perch' }, bird), log, h('div', { class: 'kn-watch' }, dog)), h('div', { class: 'kn-controls kn-nights' }, h('div', { class: 'kn-modes' }, picks), h('div', { class: 'kn-nets no-voice', role: 'group', 'aria-label': 'Safety nets' }, ropes), h('div', { class: 'kn-marks no-voice' }, h('div', { class: 'on' }, h('span', { text: 'Steps' }), steps), h('div', { class: 'on' }, h('span', { text: 'How it ended' }), end))), panel(says, h('div', { class: 'row' }, go)))); clear(); says.textContent = 'A guest wants to know what Ben pays. Tonight, a tool breaks. Try it without nets first.'; return box;
}
