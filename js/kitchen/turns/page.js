// Python & TypeScript basics, level 2: who's next? Which line runs when was written down by Python itself (the trace in data/kitchen.json).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { kitchen } from '../scene.js';
import { code, language, onLanguage, tabs } from '../code.js';
import { title, newWords, flow, sheet, spot, movie } from '../level.js';
import { pic, at, pot, cook, bowl, arrow, clock, words } from '../draw.js';
import { loop } from './loop.js';

export async function build(root) {
  const data = await load('kitchen'), note = (x, y, t, on) => `<g transform="translate(${x} ${y})"><rect x="-32" y="-15" width="64" height="30" rx="4" fill="${on ? '#ffc53d' : '#fffdf4'}" stroke="#24121a" stroke-width="2.500"/>${words(0, 6, t)}</g>`;
  root.append(...film([]), walk(data), sheet(
    newWords('coroutine', 'await', 'event loop', 'task', 'async'),
    movie('kitchen-turns', 'The event loop', 34),
    block('Await means: I’ll wait, go and help someone else', 'A function with async in front of it is a [[coroutine]]. It can stop in the middle and go on later. The word [[await]] marks the places where it stops. Then the [[event loop]] looks at its list, and picks someone who is ready to go on.',
      flow('What await does in three pictures', [
        ['Aiko’s order comes to an await', pic('The cook at a pot that begins to boil', at(110, 98, cook(), 1.1), at(218, 104, pot({ done: 0.1 }), 1.1))],
        ['The loop looks at the list', pic('A list with three guests. Ben is ready', at(82, 98, cook(), 1), arrow(128, 86, 30), note(228, 46, 'Aiko'), note(228, 86, 'Ben', true), note(228, 126, 'Chen'))],
        ['Whoever is ready goes on', pic('Ben gets his bowl', at(108, 98, cook(), 1.1), arrow(156, 88, 26), at(236, 96, bowl, 1.2))],
      ])),
    h('div', { class: 'block' }, loop(data)),
    block('Nobody gets interrupted', 'Between two awaits, your code runs without a break. No other guest can push in. That makes async code easier to understand than many cooks at once: you only have to look at the awaits. But it also means that a long piece without an await keeps everybody waiting. Level 4 is about exactly that.', spot(pic('', at(196, 104, pot({ done: 0.5 }), 1.25), at(92, 94, cook(), 1.4), '<path d="M262 34V146" stroke="#24121a" stroke-width="7" stroke-linecap="round"/><path d="M262 44H316V96H262" fill="#cf4030" stroke="#24121a" stroke-width="3.500"/><path d="M276 70H302" stroke="#fff4d6" stroke-width="8"/>'))),
    block('Python and TypeScript start differently', 'In TypeScript, an async function starts right away when you call it, and runs until its first await. In Python, a call only prepares the order. It starts when somebody awaits it, or when you make a [[task]] out of it. So the same program can print its lines in a different order. You saw that in the game.', spot(pic('', at(80, 72, clock(30, 0)), at(240, 72, clock(30, 120)), words(80, 138, 'Python', { s: 22 }), words(240, 138, 'TypeScript', { s: 22 }), arrow(132, 72, 52)))),
    block('Three quick questions', null, questions('turns', [
      { q: 'What happens at an await?', a: 0, pic: pic('A cook walks from one pot to the next', at(72, 106, pot({ done: 0.3 })), at(160, 96, cook()), at(248, 106, pot({ done: 1 }))), o: ['This function pauses, and others may go on', 'The whole program pauses', 'The function starts again from the top'], why: 'Only this one function waits. When its answer is there, it goes on in the next line.' },
      { q: 'Two orders are ready at the same moment. How many can the event loop run at once?', a: 1, pic: pic('Two ready pots and one cook', at(72, 106, pot({ done: 1 })), at(160, 96, cook()), at(248, 106, pot({ done: 1 }))), o: ['Both', 'One. The other waits for its turn', 'None of them'], why: 'There is one thread. Many can wait at the same time, but only one can work.' },
      { q: 'A function has no await inside. When can another one push in?', a: 2, pic: pic('A clock and a busy cook', at(116, 98, cook(), 1.15), at(226, 82, clock(30, 60))), o: ['After every line', 'After one second', 'Only when it’s finished'], why: 'Without an await, there’s no place where it lets go.' },
    ])),
    P(`The steps at the top are real: Python ${data.with.python} wrote down which line it ran, and when, while the program was running. The kitchen shows them more slowly. In TypeScript, the steps have the same order here, except that each guest starts while main is still calling them.`, 'source')));
}

const NAMES = ['Aiko', 'Ben', 'Chen'], LONG = [3, 1, 2], MAP = { ts: { 9: 10, 10: 11 } };
// the program step by step: its lines, the kitchen, and who is waiting for what
function walk(data) {
  const steps = [], trace = data.runs['turns-three.py'].trace; let last = 0; for (const [t, who, line] of trace) { const at1 = Math.round(t); if (at1 > last) steps.push({ kind: 'wait', from: last, to: at1 }); last = at1; steps.push({ kind: 'line', who, line, t: at1 }); }
  const k = kitchen(NAMES, { label: 'The ramen kitchen shows what the program is doing' }), pane = h('div', { class: 'kn-pane' }), list = h('ul', { class: 'kn-queue no-voice', 'aria-label': 'Who is doing what' }), says = h('p', { class: 'kn-says', role: 'status' }), time = h('b', { class: 'kn-clock' }); let n = 0, now = 0, state, pots, cook1, auto = 0, run = 0, line = 0;
  const people = ['main', ...NAMES], start = () => { run++; auto = 0; n = 0; now = 0; line = 0; state = Object.fromEntries(people.map((p) => [p, 'not started'])); pots = NAMES.map(() => ({ state: 'empty', k: 0 })); cook1 = { kind: 'idle', order: -1 }; says.textContent = 'A real program for three guests. Go through it step by step, and watch where the cook jumps.'; draw(); buttons(); };
  const draw = () => { const l = language(), real = MAP[l]?.[line] || line; [...pane.querySelectorAll('.ln')].forEach((x, i) => x.classList.toggle('on', i + 1 === real)); time.textContent = `${now.toFixed(1)} s`; list.replaceChildren(...people.map((p) => { const s = state[p]; return h('li', { class: s === 'running' ? 'run' : s === 'ready' ? 'ready' : s === 'finished' ? 'end' : null }, h('b', { text: p }), h('span', { text: s })); })); k.show(now, { pots, cook: cook1 }); };
  const fresh = () => { pane.replaceChildren(code(data.runs[`turns-three.${language()}`].code)); draw(); };
  const step = async () => {
    if (n >= steps.length) return; const s = steps[n++], mine = run; buttons();
    if (s.kind === 'wait') { line = 0; cook1 = { kind: 'idle', order: -1 }; says.textContent = 'Nobody is ready. Now the cook really has to wait, until the first one is.'; for (const p of people) if (state[p] === 'running') state[p] = 'waiting'; const quick = calm() ? 1 : 24; for (let i = 1; i <= quick; i++) { now = s.from + (s.to - s.from) * i / quick; pots.forEach((q, j) => { if (q.state === 'boil') { q.k = Math.min(1, now / LONG[j]); if (now >= LONG[j] - 1e-6) { q.state = 'ready'; state[NAMES[j]] = 'ready'; } } }); draw(); if (quick > 1) await new Promise((ok) => setTimeout(ok, 40)); if (mine !== run) return; } says.textContent = `${NAMES.find((p) => state[p] === 'ready')} is ready.`; play('tap'); return; }
    const { who, line: l } = s, i = NAMES.indexOf(who); line = l; for (const p of people) if (state[p] === 'running') state[p] = p === 'main' ? 'waits for all three' : state[p]; state[who] = 'running'; cook1 = i < 0 ? { kind: 'idle', order: -1 } : { kind: 'work', order: i }; play('tap');
    if (who === 'main' && l === 9) says.textContent = 'main puts three guests on the list. Then it waits for them, with await.'; else if (l === 4) { pots[i] = { state: 'in', k: 0.8 }; says.textContent = `${who}’s turn. The noodles go in.`; } else if (l === 5) { pots[i] = { state: 'boil', k: 0 }; state[who] = `waits until ${LONG[i]}.0 s`; cook1 = { kind: 'idle', order: -1 }; says.textContent = `await: ${who} has to wait ${LONG[i]} ${LONG[i] === 1 ? 'second' : 'seconds'}. So the cook lets go and asks: who’s next?`; } else if (l === 6) { pots[i] = { state: 'served', k: 0 }; state[who] = 'finished'; cook1 = { kind: 'work', order: i }; says.textContent = `${who} goes on in the line right after the await, and gets the bowl.`; play('good'); } else { state.main = 'finished'; cook1 = { kind: 'idle', order: -1 }; says.textContent = `All three are finished, so main goes on. The order they came in: Aiko, Ben, Chen. The order they ate in: Ben, Chen, Aiko.`; play('win', 2); }
    draw(); buttons();
  };
  const next = btn('Next step', () => { auto = 0; step(); }, 'go'), all = btn('Play', async () => { if (auto) { auto = 0; buttons(); return; } if (n >= steps.length) start(); const mine = (auto = Math.random()); buttons(); while (auto === mine && n < steps.length && box.isConnected) { await step(); await new Promise((ok) => setTimeout(ok, 1500)); } if (auto === mine) { auto = 0; buttons(); } }), again = btn('Start again', () => start());
  const buttons = () => { next.disabled = n >= steps.length; all.textContent = auto ? 'Pause' : 'Play'; again.disabled = !n; };
  const box = h('section', { class: 'kn-open' }, title('Who’s next?', 'Await is a small word with a big job: it says where your program may switch to something else. Walk through a real program and see for yourself.'), h('div', { class: 'kn-counter kn-walkthrough' }, h('div', { class: 'kn-stage' }, k.box), h('div', { class: 'kn-code-side' }, h('div', { class: 'kn-bar-top' }, tabs(), time), pane), h('div', { class: 'kn-under' }, says, list, h('div', { class: 'row' }, next, all, again)))); start(); fresh(); onLanguage(box, fresh); return box;
}
