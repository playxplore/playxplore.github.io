// Python & TypeScript basics, level 10: an AI sends something that doesn't fit. Tell it what's wrong and ask again, but not for ever. The answers and messages come from the programs in data/kitchen.json.
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { race, language, onLanguage, tabs } from '../code.js';
import { title, newWords, flow, sheet, panel, dial, spot, movie } from '../level.js';
import { pic, at, words, cook, arrow } from '../draw.js';
import { figure, actor } from '../cast.js';
import { repair } from './repair.js';

const bubble = (x, y, w, t, c = '#fffaf0', s = 17) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-21" width="${w}" height="42" rx="14" fill="${c}" stroke="#24121a" stroke-width="3"/>${words(0, 6, t, { s })}</g>`;
export async function build(root) {
  const [data, labs] = await Promise.all([load('kitchen'), load('kitchen-labs')]);
  root.append(...film(['stall', 'belt']), chat(data), sheet(
    newWords('retry', 'validation', 'json', 'schema', 'token'),
    movie('kitchen-nonsense', 'The AI sends nonsense', 30),
    block('It means well, but it doesn’t always fit', 'You ask an AI for data, and mostly you get exactly what you wanted. But sometimes there’s a friendly sentence in front, a word instead of a number, or a dish that doesn’t exist. That’s normal. So check every answer at the door. And if it doesn’t fit, send back the error message. An AI can read it, and it often repairs its own mistake.',
      flow('How you get a good answer in three pictures', [
        ['The AI answers', pic('A parrot talks', at(74, 90, figure('parrot', 'talk'), 0.64), bubble(238, 54, 146, 'bowls: "two"'))],
        ['You say exactly what’s wrong', pic('The doorman says stop, the parrot listens', at(62, 90, figure('parrot', 'listen'), 0.62), at(252, 92, figure('dog', 'stop'), 0.62), words(166, 40, 'a number!', { s: 18 }))],
        ['Now it fits', pic('A proud parrot', at(74, 90, figure('parrot', 'proud'), 0.64), bubble(238, 54, 146, 'bowls: 2', '#9be08a'))],
      ])),
    h('div', { class: 'block' }, repair(labs.door)),
    block('The same talk in code', 'Both programs ask at most three times. The left one only says “try again”. The right one sends the error message along. Look at what the AI makes of it.', race(data, [['Only “try again”', 'nonsense-blind', /Try again/], ['Says what was wrong', 'nonsense-loop', /problem/]])),
    block('Always count along', 'Every new question costs time and money. So a [[retry]] needs a limit. And after the last try, the program mustn’t act as if nothing had happened: it raises a clear error, so that somebody hears about it. Python can do that very nicely with for and else: the else runs when the loop ends without a break.', spot(pic('', at(76, 90, figure('parrot', 'listen'), 0.64), bubble(236, 50, 130, '1, 2, 3 …'), bubble(236, 112, 130, 'Stop!', '#ff9c86')))),
    block('Less nonsense from the start', 'Many AI services take your schema along with the question, and then keep to its form. Look for “structured output” in their guide. That helps a lot. But a form can be filled in correctly and still be wrong: 20 bowls instead of 2 fits every rule. So the door stays.', spot(pic('', at(70, 92, cook(), 1.1), arrow(118, 92, 34), at(230, 90, figure('parrot', 'proud'), 0.64)))),
    block('Three quick questions', null, questions('nonsense', [
      { q: 'The answer doesn’t fit. What do you send back to the AI?', a: 2, pic: pic('A parrot listens', at(160, 90, figure('parrot', 'listen'), 0.66)), o: ['The same question again', '“That was wrong”', 'The error message, and please try again'], why: 'It can only repair what it knows about. The message says exactly which part it is.' },
      { q: 'Why does the loop stop after three tries?', a: 0, pic: pic('A bubble that counts', bubble(160, 58, 150, '1, 2, 3'), bubble(160, 116, 150, 'Stop!', '#ff9c86')), o: ['Every try costs time and money, and it might never fit', 'An AI can only count to three', 'After that, the internet is full'], why: 'Without a limit, one stubborn answer can keep your program busy for ever.' },
      { q: 'You wanted 2 bowls. The AI answers {"dish": "ramen", "bowls": 20}. What does the door say?', a: 1, pic: pic('A slip with twenty bowls', bubble(160, 58, 210, '"dish": "ramen"'), bubble(160, 116, 210, '"bowls": 20')), o: ['It turns the answer away', 'It lets it in, because it fits the rules', 'It makes a 2 out of it'], why: 'The form is right, only the content is wrong. A schema can’t know what you meant.' },
    ])),
    P(`The AI on this page is a stand-in: a small function in our programs that always makes the same two mistakes, and repairs only what it’s told. Real AIs are less predictable, and a plain “try again” sometimes works with them, too. The error messages are real, from Pydantic ${labs.with.pydantic} and Zod ${labs.with.zod}, and the programs ran with Python ${data.with.python} and Node ${data.with.node}. The parrot and the doorman were painted with an AI, Nano Banana 3.`, 'source')));
}

// what the real program printed, as a talk: [answer, what was wrong or nothing]
const talk = (data, l) => { const list = []; for (const [, line] of data.runs[`nonsense-loop.${l}`].out) { const x = /^\d\. (.*)$/.exec(line); if (x) list.push([x[1], '']); else if (/^\s/.test(line)) list.at(-1)[1] = line.trim(); } return list; };
function chat(data) {
  let exact = false, most = 3, run = 0; const bird = actor('parrot'), dog = actor('dog'), log = h('ol', { class: 'kn-log2 no-voice', 'aria-live': 'polite', 'aria-label': 'The talk' }), says = h('p', { class: 'kn-says', role: 'status' }), count = h('b', { text: '0' });
  const line = (who, text, s = '') => { const li = h('li', { class: who, 'data-s': s }, h('small', { text: { you: 'Your program', ai: 'The AI', door: 'The door' }[who] }), h('span', { text })); log.append(li); log.scrollTop = log.scrollHeight; }, wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 20 : ms));
  const clear = () => { run++; go.disabled = false; log.replaceChildren(); count.textContent = '0'; bird.mood('listen'); dog.mood('calm'); line('you', 'Two bowls of ramen, please. Answer as JSON.'); };
  const start = async () => {
    clear(); const mine = run, here = () => mine === run && box.isConnected, list = talk(data, language()); go.disabled = true; let step = 0; says.textContent = 'Your program asks for an order as JSON.';
    for (let n = 1; n <= most; n++) {
      await wait(900); if (!here()) return; count.textContent = n; bird.mood('talk'); dog.mood('calm'); const [answer, wrong] = list[Math.min(step, list.length - 1)]; line('ai', answer); play('tap'); await wait(1100); if (!here()) return;
      if (!wrong) { dog.mood('happy'); bird.mood('proud'); line('door', 'It fits. Come in!', 'ok'); play('win', 3); says.textContent = `Now it’s right, after ${n} tries. Two mistakes, two clear messages, and the AI repaired both by itself.`; go.disabled = false; return; }
      dog.mood('stop'); bird.mood('listen'); line('door', wrong, 'bad'); play('bad'); if (n === most) break; await wait(1100); if (!here()) return; line('you', exact ? `That didn’t fit: ${wrong}. Try again.` : 'Try again.'); says.textContent = exact ? 'Your program sends the message of the door back to the AI.' : 'The AI only hears that something was wrong. But what?'; if (exact) step++;
    }
    await wait(700); if (!here()) return; line('you', `Error: no usable answer after ${most} ${most === 1 ? 'try' : 'tries'}`, 'end'); go.disabled = false; says.textContent = !exact ? `The same answer${most > 1 ? `, ${most} times` : ''}. The AI doesn’t know what to repair. At least your program gives up loudly. Now say what was wrong.` : `${most === 1 ? 'One try isn’t' : 'Two tries aren’t'} enough for two mistakes. Allow a few more.`;
  };
  const modes = [[false, 'Only say “try again”'], [true, 'Say what was wrong']].map(([v, t]) => { const b = btn(t, () => { exact = v; modes.forEach((q) => q.setAttribute('aria-pressed', String(q.v === exact))); clear(); says.textContent = v ? 'Now the AI gets the message of the door along with it.' : 'Now the AI only hears “try again”.'; }); b.v = v; b.setAttribute('aria-pressed', String(v === exact)); return b; }), go = btn('Ask the AI', start, 'go');
  const box = h('section', { class: 'kn-open' }, title('The AI sends nonsense', 'It chats, it writes numbers as words, and it means well. How do you get an answer that really fits?'), h('div', { class: 'kn-counter' }, h('div', { class: 'kn-chat' }, h('div', { class: 'kn-perch' }, bird), log, h('div', { class: 'kn-watch' }, dog)), h('div', { class: 'kn-controls' }, h('div', { class: 'kn-modes' }, modes), h('div', { class: 'kn-dials one' }, dial('Give up after', 1, 5, 1, most, (v) => `${v} ${v === 1 ? 'try' : 'tries'}`, (v) => { most = v; clear(); })), h('div', { class: 'kn-marks no-voice' }, h('div', { class: 'on' }, h('span', { text: 'Asked' }), count)), tabs()), panel(says, h('div', { class: 'row' }, go)))); clear(); onLanguage(box, clear); says.textContent = 'The parrot is the AI, and the doorman checks each of its answers. Ask it for an order.'; return box;
}
