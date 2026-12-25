// Python & TypeScript basics, level 4: one line that blocks freezes everybody. The kitchen is worked out by js/kitchen/shift.js, the programs ran for real (data/kitchen.json).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { shift } from '../shift.js';
import { kitchen } from '../scene.js';
import { timeline } from '../timeline.js';
import { race } from '../code.js';
import { title, newWords, flow, sheet, panel, dial, spot, movie } from '../level.js';
import { pic, at, pot, cook, arrow, clock, ice, words } from '../draw.js';
import { hunt } from './hunt.js';

export async function build(root) {
  const data = await load('kitchen');
  root.append(...film([]), freezer(), sheet(
    newWords('blocking', 'await', 'event loop', 'thread'),
    movie('kitchen-frozen', 'Don’t block the loop', 38),
    block('Async in front doesn’t make it async inside', 'You can write async in front of a function and still stop the whole program. All it takes is one line that waits, or calculates for a long time, without an [[await]]. Then the [[event loop]] can’t call anybody. Other answers are ready, but nobody picks them up.',
      flow('How a program freezes in three pictures', [
        ['Everything flows', pic('A cook and three pots', at(56, 110, pot({ done: 0.4 }), 0.82), at(132, 110, pot({ done: 0.7 }), 0.82), at(208, 110, pot({ done: 0.2 }), 0.82), at(280, 100, cook(), 0.85))],
        ['One line blocks', pic('The cook in a block of ice', at(160, 100, ice(cook('bored')), 1.15))],
        ['The others are ready, and wait', pic('Three ready pots and a frozen cook', at(56, 110, pot({ done: 1 }), 0.82), at(132, 110, pot({ done: 1 }), 0.82), at(208, 110, pot({ done: 1 }), 0.82), at(280, 100, ice(cook('bored')), 0.78))],
      ])),
    h('div', { class: 'block' }, hunt()),
    block('Hear it freeze', 'Here a small clock ticks twice a second, while a soup is being made. Listen with your eyes: on the left, the ticking stops for two seconds. On the right, it goes on.', race(data, [['Frozen', 'frozen-bad', /time\.sleep|while \(Date|const end/], ['Fixed', 'frozen-good', /to_thread|await sleep\(2\)/]])),
    block('Three ways to fix it', 'First: use the async version, such as asyncio.sleep or an async web client. Second: if there isn’t one, hand the work to another thread. In Python that’s asyncio.to_thread, in Node a worker. Third: if the job is pure calculating, give it to another process, so that it doesn’t block your event loop.', spot(pic('', at(96, 100, ice(cook('bored')), 1.05), '<g stroke="#24121a" stroke-width="3.500" stroke-linejoin="round"><path d="M196 86h64v26h-64q-14 -13 0 -26Z" fill="#c23a2e"/><path d="M244 112l8 34h20l-8 -40" fill="#8c2428"/></g><g fill="none" stroke="#f08a35" stroke-width="6" stroke-linecap="round"><path d="M176 78q-12 -8 -24 0"/><path d="M174 98q-13 -7 -26 0"/><path d="M176 118q-12 -6 -24 2"/></g>'))),
    block('Three quick questions', null, questions('frozen', [
      { q: 'What blocks the event loop?', a: 2, pic: pic('A frozen cook', at(160, 100, ice(cook('bored')), 1.1)), o: ['An await that takes long', 'Too many guests', 'A long line without an await'], why: 'With an await, the event loop can switch. Without it, everything stands still until the line is done.' },
      { q: 'You put await in front of a normal, slow function. Does that help?', a: 1, pic: pic('A clock and a cook', at(114, 98, cook('bored'), 1.15), at(226, 82, clock(30, 200))), o: ['Yes, await makes everything fast', 'No, the function itself has to be async', 'Only in TypeScript'], why: 'Await can only let go where the function inside lets go, too. A slow normal function never does.' },
      { q: 'Your app reacts to nobody for a few seconds, again and again. Where do you look first?', a: 0, pic: pic('A pot that is ready, and nobody comes', at(110, 106, pot({ done: 1 }), 1.1), at(226, 82, clock(28, 90))), o: ['For slow lines without an await', 'For a faster internet connection', 'For the colour of the buttons'], why: 'If everything stands still at once, something is blocking the one thread.' },
    ])),
    P(`The kitchen is a simplified picture, with times we chose. The two programs ran on our computer with Python ${data.with.python} and Node ${data.with.node}. In TypeScript, the frozen one runs in circles for two seconds, because Node has no sleep that blocks by accident.`, 'source')));
}

const NAMES = ['Aiko', 'Ben', 'Soup', 'Chen'], T = 0.25;
// the same evening twice: once with a line that blocks, once with an await
function freezer() {
  const k = kitchen(NAMES), place = h('div', { class: 'kn-stage' }, k.box), says = h('p', { class: 'kn-says', role: 'status' }), under = h('div'), beat = h('div', { class: 'kn-beat no-voice', role: 'img', 'aria-label': 'The clock of the kitchen: it ticks twice a second, unless everything is frozen' }), line1 = h('code'); let long = 3, run = 0, line, mode = 'ice';
  const planOf = (m) => shift([{ steps: [['work', T], ['wait', 1], ['work', T]] }, { steps: [['work', T], ['wait', 1.5], ['work', T]] }, { steps: [['work', T], [m === 'ice' ? 'ice' : 'wait', long], ['work', T]] }, { at: 0.75, steps: [['work', T], ['wait', 1], ['work', T]] }], 'go'), END = 9;
  // the clock can only tick while the cook isn't frozen. What it misses comes late
  const ticks = (p) => { const out = [], cold = p.bars.filter((b) => b.kind === 'ice'); let t = 0; while (t < p.end - 0.01) { const c = cold.find((b) => t > b.from + 1e-9 && t < b.to - 1e-9); if (c) t = c.to; out.push(t); t += 0.5; } return out; };
  const lay = (m) => { mode = m; run++; const p = planOf(m); line = timeline(NAMES, END, { kinds: ['work', 'boil', 'ready', 'ice'] }); under.replaceChildren(line.box); k.show(-1, p); line.show(-1, p); beat.replaceChildren(...ticks(p).map((t) => { const i = h('i', { style: `left:${t / END * 100}%` }); i.t = t; i.hidden = true; return i; })); line1.textContent = m === 'ice' ? `time.sleep(${long})` : `await asyncio.sleep(${long})`; line1.className = m === 'ice' ? 'cold' : 'warm'; };
  const go = (m) => { lay(m); buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.m === m))); const p = planOf(m), mine = run, t0 = performance.now(); play('good'); says.textContent = 'Aiko, Ben and Chen order ramen. In between, somebody starts a soup.'; let told = false; const frame = () => { if (mine !== run || !place.isConnected) return; const t = calm() ? p.end : Math.min(p.end, (performance.now() - t0) / 1000 * 1.25); k.show(t, p); line.show(t, p); for (const i of beat.children) i.hidden = i.t > t; const cold = p.bars.find((b) => b.kind === 'ice'); if (cold && t > cold.from && !told) { told = true; play('bad'); says.textContent = 'Frozen! The soup line doesn’t let go. Aiko and Ben are ready, but nobody comes.'; } if (t < p.end) return requestAnimationFrame(frame); play('win', 2); const late = p.bars.filter((b) => b.kind === 'ready').reduce((s, b) => s + b.to - b.from, 0); says.textContent = m === 'ice' ? `One line without an await, and everybody stood still for ${long} ${long === 1 ? 'second' : 'seconds'}. Finished noodles waited ${late.toFixed(1)} seconds in total. Now try it with an await.` : `The soup takes just as long, but nobody notices. The clock never stopped, and finished noodles waited only ${late.toFixed(1)} seconds in total.`; }; requestAnimationFrame(frame); };
  const buttons = [['ice', 'Without await'], ['go', 'With await']].map(([m, t]) => { const b = btn(t, () => go(m)); b.m = m; return b; }), box = h('section', { class: 'kn-open' }, title('The frozen kitchen', 'One single line can stop everything, even if the rest is written perfectly. Try it, and dress warmly.'), h('div', { class: 'kn-counter' }, place, h('div', { class: 'kn-controls' }, h('div', { class: 'kn-dials one' }, dial('How long the soup line takes', 1, 5, 1, long, (v) => `${v} s`, (v) => { long = v; lay(mode); })), h('div', { class: 'kn-modes' }, buttons), h('p', { class: 'kn-the-line no-voice' }, line1)), panel(says, h('div', { class: 'kn-row beat no-voice' }, h('b', { text: 'Clock' }), beat), under))); lay('ice'); says.textContent = 'A clock ticks twice a second. Watch it when the soup starts.'; return box;
}
