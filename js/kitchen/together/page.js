// Python & TypeScript basics, level 3: many things at once, and what comes back. The kitchen is worked out by js/kitchen/shift.js, the programs ran for real (data/kitchen.json).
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
import { pic, at, pot, cook, bowl, arrow, clock, words } from '../draw.js';
import { plan } from './plan.js';

const DISHES = [['Ramen', 3], ['Egg', 1], ['Tea', 2], ['Gyoza', 4]];
export async function build(root) {
  const data = await load('kitchen'), tray = (x, y, list) => `<g transform="translate(${x} ${y})"><rect x="-86" y="6" width="172" height="13" rx="6" fill="#8a5230" stroke="#24121a" stroke-width="2.500"/>${list.map((b, i) => at(-55 + i * 55, -12, b, 0.62)).join('')}</g>`;
  root.append(...film(['cork']), table(), sheet(
    newWords('gather', 'promise', 'task', 'dependency', 'await'),
    movie('kitchen-together', 'Many things at once', 34),
    block('One call, one list', '[[gather|asyncio.gather]] in Python and Promise.all in TypeScript do the same: they start everything at once, and give you back one list with all the answers. The slowest dish decides how long it takes.',
      flow('Many at once in three pictures', [
        ['Put everything on at once', pic('Three pots start together', at(66, 108, pot({ done: 0.1 }), 0.95), at(160, 108, pot({ done: 0.1 }), 0.95), at(254, 108, pot({ done: 0.1 }), 0.95))],
        ['Each one takes its own time', pic('Three pots, one is ready', at(66, 108, pot({ done: 0.35 }), 0.95), at(160, 108, pot({ done: 1 }), 0.95), at(254, 108, pot({ done: 0.6 }), 0.95))],
        ['One list, in the order you asked', pic('A tray with three bowls', at(60, 96, cook(), 0.95), tray(204, 104, [bowl, bowl, bowl]))],
      ])),
    h('div', { class: 'block' }, plan(data)),
    block('The same thing in code', 'Two programs make the same three dishes: three seconds, one second, two seconds. Look at the list they print, too: it’s the same in both.', race(data, [['One after the other', 'together-row', /await dish/], ['In one list', 'together-tray', /gather|Promise\.all|dish\("ramen", 3\), dish/]])),
    block('What has to wait, and what doesn’t', 'Not everything can start at once. You can’t look up somebody’s old orders before you know who they are. That’s a [[dependency]]. So good programs go in steps: everything that’s free starts together, and the next step begins when the data it needs is there.', spot(pic('', '<path d="M58 52Q110 96 160 76Q216 54 262 104" fill="none" stroke="#d9382c" stroke-width="5" stroke-linecap="round"/>', ...[[58, 46, -4], [160, 70, 3], [262, 98, -3]].map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-40" y="0" width="80" height="54" fill="#fffaf0" stroke="#24121a" stroke-width="3"/><path d="M-28 18H26M-28 31H12" stroke="#8a5230" stroke-width="4"/><circle cy="2" r="7" fill="#e2503c" stroke="#24121a" stroke-width="3"/>${words(26, 47, String(i + 1), { s: 17, f: '#c23a2e' })}</g>`)))),
    block('Three quick questions', null, questions('together', [
      { q: 'Four calls start together. They take 1, 2, 3 and 4 seconds. When do you have all the answers?', a: 1, pic: pic('Four pots and a clock', at(52, 112, pot({ done: 1 }), 0.62), at(110, 112, pot({ done: 0.75 }), 0.62), at(168, 112, pot({ done: 0.5 }), 0.62), at(226, 112, pot({ done: 0.4 }), 0.62), at(284, 60, clock(24, 120))), o: ['After 10 seconds', 'After about 4 seconds', 'After about 1 second'], why: 'They all wait at the same time. The slowest one is the last, after 4 seconds.' },
      { q: 'The egg is ready before the ramen. Where is it on the tray?', a: 0, pic: pic('A tray with bowls', tray(160, 96, [bowl, bowl, bowl])), o: ['Where you asked for it', 'Always first', 'Nobody can know that'], why: 'gather and Promise.all keep your order, whoever finishes first.' },
      { q: 'You write await in front of each call, line by line. What happens?', a: 2, pic: pic('A bored cook next to a pot', at(116, 98, cook('bored'), 1.1), at(216, 106, pot({ done: 0.3 }))), o: ['Everything starts at once', 'The program stops with an error', 'Each one only starts after the one before'], why: 'Await in the next line means: first this, then that. Start them together first, and wait for all of them once.' },
    ])),
    P(`We chose the times of the dishes. In the kitchen at the top, the cook also needs a quarter of a second to put something on, and to serve it. The programs ran on our computer with Python ${data.with.python} and Node ${data.with.node}. Python also has asyncio.TaskGroup, which stops the others when one of them fails. Level 14 is about that.`, 'source')));
}

// four dishes with their own times: one after the other, or all at once. The tray keeps the order
function table() {
  const names = DISHES.map((d) => d[0]), long = DISHES.map((d) => d[1]), k = kitchen(names), place = h('div', { class: 'kn-stage' }, k.box), under = h('div'), says = h('p', { class: 'kn-says', role: 'status' }), tray = h('ol', { class: 'kn-tray no-voice', 'aria-label': 'The tray: the list you get back' }); let run = 0, line, shown = {};
  const plans = () => { const o = long.map((s) => ({ steps: [['work', 0.25], ['wait', s], ['work', 0.25]] })); return { row: shift(o, 'stand'), all: shift(o, 'go') }; };
  const lay = () => { run++; const p = plans(); line = timeline(names, Math.ceil(p.row.end)); under.replaceChildren(line.box); k.show(-1, p.row); line.show(-1, p.row); slots(-1, p.row); shown = {}; says.textContent = 'Four dishes, and you decide how long each one takes. Then choose how they are made.'; };
  const slots = (t, p) => { const came = p.done.map((d, i) => [d, i]).filter(([d]) => d <= t + 1e-9).sort((a, b) => a[0] - b[0]).map((x) => x[1]); tray.replaceChildren(...names.map((x, i) => { const at1 = came.indexOf(i); return h('li', { class: at1 >= 0 ? 'in' : null }, h('code', { text: `tray[${i}]` }), h('b', { text: at1 >= 0 ? x : '…' }), h('span', { text: at1 >= 0 ? `came ${['first', 'second', 'third', 'last'][at1]}` : '' })); })); };
  const cookIt = (m) => { const p = plans()[m], mine = ++run, t0 = performance.now(); play('good'); says.textContent = m === 'row' ? 'One after the other. Everybody waits for everybody.' : 'All of them start right away. Watch the tray: it’s your list of results.'; const frame = () => { if (mine !== run || !place.isConnected) return; const t = calm() ? p.end : Math.min(p.end, (performance.now() - t0) / 1000 * 2); k.show(t, p); line.show(t, p); slots(t, p); if (t < p.end) return requestAnimationFrame(frame); shown[m] = p.end; play('win', 2); const slow = Math.max(...long); says.textContent = m === 'row' ? `${p.end.toFixed(1)} seconds. That’s all the times added up.` : `${p.end.toFixed(1)} seconds. The slowest dish takes ${slow}, and that decides it.${shown.row ? ` One after the other, it was ${shown.row.toFixed(1)}.` : ''} And the tray? It has the order you asked for, not the order they came in.`; }; requestAnimationFrame(frame); };
  const box = h('section', { class: 'kn-open' }, title('All at once', 'Start everything together, wait once, and get one tray back. Change the times and see what decides how long it takes.'), h('div', { class: 'kn-counter' }, place, h('div', { class: 'kn-controls' }, h('div', { class: 'kn-dials' }, DISHES.map(([name, s], i) => dial(name, 1, 5, 1, s, (v) => `${v} s`, (v) => { long[i] = v; lay(); }))), h('div', { class: 'kn-modes' }, btn('One after the other', () => cookIt('row')), btn('All at once', () => cookIt('all')))), panel(says, tray, under, h('p', { class: 'kn-fine', text: 'Shown at double speed.' })))); lay(); return box;
}
