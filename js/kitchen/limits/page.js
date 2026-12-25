// Python & TypeScript basics, level 5: how many at once? The programs ran for real (data/kitchen.json).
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
import { pic, at, pot, cook, arrow, words } from '../draw.js';
import { crate } from '../figures.js';
import { figure } from '../cast.js';
import { window1 } from './window.js';

export async function build(root) {
  const data = await load('kitchen');
  root.append(...film(['store', 'belt']), gas(), sheet(
    newWords('rate limit', '429', 'semaphore', 'api call'),
    movie('kitchen-limits', 'Rate limits', 38),
    block('More isn’t always faster', 'Now you know how to start a hundred things at once. Please don’t. Almost every API has a [[rate limit]]. If you ask too much at once, it sends back the number [[429]], and you get nothing. A [[semaphore]] limits how many calls run at the same time, like a gate: only a few go through, and the next one follows as soon as one comes back.',
      flow('A semaphore in three pictures', [
        ['Too many at once', pic('Many crates and an angry supplier', at(226, 92, figure('cat', 'angry'), 0.66), at(36, 60, crate(), 0.9), at(92, 54, crate('#b8743c'), 0.9), at(56, 108, crate('#d9a05e'), 0.9), at(116, 110, crate(), 0.9))],
        ['A semaphore lets three through', pic('A gate with three crates behind it', at(44, 58, crate(), 0.85), at(44, 112, crate('#d9a05e'), 0.85), '<path d="M104 24V148M130 24V148" stroke="#24121a" stroke-width="7" stroke-linecap="round"/><path d="M104 40H130M104 66H130M104 92H130M104 118H130" stroke="#bf3429" stroke-width="7"/>', at(186, 44, crate(), 0.85), at(186, 92, crate('#b8743c'), 0.85), at(186, 138, crate('#d9a05e'), 0.85), arrow(222, 92, 60))],
        ['Everything arrives', pic('A calm supplier hands out crates', at(222, 92, figure('cat', 'calm'), 0.66), at(60, 72, crate(), 1), at(60, 122, crate('#d9a05e'), 1), at(116, 100, crate('#b8743c'), 1))],
      ])),
    h('div', { class: 'block' }, window1()),
    block('The semaphore in code', 'Our practice supplier takes three orders at a time, and refuses the rest. Both programs send nine orders. The left one is quicker, but look at what it gets.', race(data, [['All at once', 'limits-none', /orders = \[/], ['With a semaphore', 'limits-gate', /Semaphore|async with gate|runner\(\), runner|shift\(\)/]])),
    block('In Python and in TypeScript', 'Python has asyncio.Semaphore built in. TypeScript has no ready-made one, but there’s an easy trick: start three small loops at once, a **worker pool**. Each one takes an order from the list, waits for it, and takes the next. So there are never more than three on the way.', spot(pic('', at(70, 84, cook(), 0.95), at(162, 100, cook(), 0.95), at(254, 84, cook(), 0.95), at(70, 140, crate(), 0.62), at(162, 152, crate('#d9a05e'), 0.62), at(254, 140, crate('#b8743c'), 0.62)))),
    block('Three quick questions', null, questions('limits', [
      { q: 'An API answers with 429. What does it want to tell you?', a: 1, pic: pic('An angry supplier', at(160, 96, figure('cat', 'angry'), 0.66)), o: ['Your question was wrong', 'Too many requests, slow down', 'The API doesn’t exist any more'], why: 'Your request was fine. There were only too many of them.' },
      { q: 'Ten orders, five at a time, one second each. How long does it take?', a: 0, pic: pic('Two rows of five crates', [0, 1, 2, 3, 4].map((i) => at(52 + i * 54, 58, crate(), 0.8) + at(52 + i * 54, 116, crate('#d9a05e'), 0.8)).join('')), o: ['About 2 seconds', 'About 10 seconds', 'About 5 seconds'], why: 'Five go first, then the other five. That’s two rounds of one second.' },
      { q: 'What does a semaphore do when it’s full?', a: 2, pic: pic('A crate waits in front of a gate', at(72, 90, crate(), 1.1), '<path d="M130 24V148" stroke="#24121a" stroke-width="7" stroke-linecap="round"/><path d="M130 56H176M130 90H176M130 124H176" stroke="#bf3429" stroke-width="7"/>', at(238, 90, crate('#d9a05e'), 1.1)), o: ['It throws the next one away', 'It stops the program', 'It lets the next one wait until there’s room'], why: 'Nothing gets lost. The next one goes as soon as someone comes back.' },
    ])),
    P(`The gas in the kitchen and the suppliers in the game are made up. The two programs ran on our computer with Python ${data.with.python} and Node ${data.with.node}, and the supplier inside them is only a stand-in for a real API. Real APIs often count per minute, too, and many tell you in their answer how long to wait. The supplier was painted with an AI, Nano Banana 3.`, 'source')));
}

const NAMES = ['Aiko', 'Ben', 'Chen', 'Dana', 'Emil', 'Fay'], GAS = 4, T = 0.25, STEPS = [['work', T], ['wait', 3], ['work', T]];
// six orders, but gas for four pots only. on: how many burners the cook uses
function planOf(on) {
  if (on <= GAS) return { ...shift(NAMES.map(() => ({ steps: STEPS })), 'go', on), lost: 0 };
  const p = shift(NAMES.slice(0, GAS).map(() => ({ steps: STEPS })), 'go'), bars = [...p.bars]; let t = GAS * T; const later = []; for (let i = GAS; i < on; i++) { bars.push({ order: i, kind: 'work', from: t, to: t + T }, { order: i, kind: 'no', from: t + T, to: 99 }); t += T; }
  // whoever is left over gets a burner when one is free again
  for (let i = on; i < NAMES.length; i++) later.push(i); let end = p.end; const done = [...p.done]; for (const [n, i] of later.entries()) { const s = Math.max(p.end, t) + n * T; bars.push({ order: i, kind: 'work', from: s, to: s + T }, { order: i, kind: 'boil', from: s + T, to: s + T + 3 }, { order: i, kind: 'work', from: s + T + 3, to: s + 2 * T + 3 }); done[i] = s + 2 * T + 3; end = Math.max(end, done[i]); } return { bars, done, end, lost: on - GAS };
}
function gas() {
  const k = kitchen(NAMES), place = h('div', { class: 'kn-stage' }, k.box), under = h('div'), says = h('p', { class: 'kn-says', role: 'status' }), chart = h('div', { class: 'kn-chart no-voice', role: 'img', 'aria-label': 'How long each number of burners took' }), tried = {}; let on = 1, run = 0, line; const LONG = 23;
  const draw = () => chart.replaceChildren(...NAMES.map((_, i) => { const x = tried[i + 1]; return h('div', { class: x ? (x.lost ? 'bad' : 'ok') : null }, h('b', { text: x ? (x.lost ? `${x.lost} lost` : `${x.end.toFixed(1)} s`) : '?' }), h('i', { style: `height:${x ? Math.max(6, x.end / 21.5 * 92) : 6}px` }), h('span', { text: String(i + 1) })); }));
  const lay = () => { run++; const p = planOf(on); line = timeline(NAMES, LONG, { kinds: ['work', 'boil', 'no'] }); under.replaceChildren(line.box); k.show(-1, p); line.show(-1, p); };
  const start = () => { lay(); const p = planOf(on), mine = run, t0 = performance.now(), speed = p.end > 8 ? 4 : 2; let told = false; play('good'); says.textContent = on === 1 ? 'One burner. Safe, but slow.' : `${on} burners at the same time.`; const frame = () => { if (mine !== run || !place.isConnected) return; const t = calm() ? p.end : Math.min(p.end, (performance.now() - t0) / 1000 * speed); k.show(t, p); line.show(t, p); if (p.lost && !told && t > GAS * T + T) { told = true; play('bad'); says.textContent = 'The gas isn’t enough! The new pots get no flame at all.'; } if (t < p.end) return requestAnimationFrame(frame); tried[on] = p; draw(); if (!p.lost) play('win', 2); const best = Object.entries(tried).filter(([, q]) => !q.lost).sort((a, b) => a[1].end - b[1].end)[0]; says.textContent = p.lost ? `${p.lost} ${p.lost === 1 ? 'guest gets' : 'guests get'} nothing. The gas company answers 429: too many at once.` : on === GAS ? `${p.end.toFixed(1)} seconds, and everybody eats. ${tried[GAS + 1] ? 'One burner more, and somebody goes hungry. So this is the best number.' : 'Can it get even better with one more?'}` : `${p.end.toFixed(1)} seconds for six bowls. ${best && +best[0] !== on ? `${best[0]} burners were faster.` : 'Try more burners.'}`; }; requestAnimationFrame(frame); };
  const box = h('section', { class: 'kn-open' }, title('Not too much at once', 'More pots at the same time make you faster, until the gas runs out. Find the best number.'), h('div', { class: 'kn-counter' }, place, h('div', { class: 'kn-controls' }, h('div', { class: 'kn-dials one' }, dial('Burners at the same time', 1, 6, 1, on, String, (v) => { on = v; lay(); says.textContent = `${v} ${v === 1 ? 'burner' : 'burners'} at the same time. What will happen?`; })), h('div', { class: 'kn-modes' }, btn('Cook six bowls', start)), chart), panel(says, under))); lay(); draw(); says.textContent = 'Six guests. How many pots should be on the fire at the same time?'; return box;
}
