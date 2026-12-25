// Python & TypeScript basics, level 1: one cook, many pots. The kitchen is worked out by js/kitchen/shift.js, and the programs ran for real (data/kitchen.json).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, term, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { shift, RAMEN } from '../shift.js';
import { kitchen } from '../scene.js';
import { timeline } from '../timeline.js';
import { race } from '../code.js';
import { pic, at, pot, bowl, cook, clock, arrow, words } from '../draw.js';
import { spot, movie } from '../level.js';
import { rush } from './rush.js';

const NAMES = ['Aiko', 'Ben', 'Chen', 'Dana', 'Emil', 'Fay'];
export async function build(root) {
  const data = await load('kitchen');
  root.append(...film(['belt', 'stall']), opening(), h('div', { class: 'kn-sheet' },
    h('p', { class: 'words' }, h('b', { text: 'New words here. Tap one: ' }), ['blocking', 'async', 'api call', 'i/o', 'thread'].map((w) => term(w))),
    movie('kitchen-cook', 'Async: use the waiting', 36),
    block('Your program is this kitchen', 'A program usually has one pair of hands: a [[thread]]. When it asks an AI for an answer, that’s an [[api call|API call]], and the answer takes a while. The hands have nothing to do in that time. If they stand there anyway, we call it [[blocking]]. If they do something else, it’s [[async]].',
      h('ol', { class: 'flow', 'aria-label': 'Waiting well in three pictures' }, [
        ['Start something', pic('The cook puts noodles into a pot', at(86, 98, cook(), 1.15), arrow(142, 92, 34), at(236, 104, pot({ hot: false }), 1.15))],
        ['Don’t watch it. Start the next one', pic('Three pots boil, and the cook is at the third', at(44, 112, pot({ done: 0.7 }), 0.8), at(120, 112, pot({ done: 0.4 }), 0.8), at(196, 112, pot({ done: 0.1 }), 0.8), at(272, 100, cook(), 0.95))],
        ['Come back when it’s ready', pic('A pot is ready, and the bowl gets served', at(88, 104, pot({ done: 1 }), 1.1), arrow(144, 92, 34), at(236, 98, bowl, 1.2))],
      ].map(([label, art]) => { const a = h('div', { class: 'art' }); a.innerHTML = art; return h('li', {}, a, h('b', { text: label })); }))),      // our own drawings
    h('div', { class: 'block' }, rush()),
    block('The same thing in code', 'Here are two real programs. Both cook for Aiko, Ben and Chen, and every pot takes three seconds. The marked lines make the difference. Let them race.',
      race(data, [['One after the other', 'cook-wait', /sleep\(3\)|await ramen|^ +ramen\(name\)$/], ['All together', 'cook-go', /sleep\(3\)|gather|Promise\.all/]])),
    block('It only helps with waiting', 'Boiling needs no hands. Cutting onions does. If your program calculates all the time, async makes nothing faster: there’s still only one thread. But asking an AI, loading a page or reading from a database is almost only waiting. That’s [[i/o|I/O]], and it’s most of what an AI app does.', spot(pic('', at(80, 96, cook(), 1.35), '<rect x="150" y="112" width="140" height="15" rx="4" fill="#b8723c" stroke="#24121a" stroke-width="3"/><path d="M176 112q-4 -26 16 -34q3 -10 6 0q20 8 16 34Z" fill="#f4e3c4" stroke="#24121a" stroke-width="3"/><path d="M187 110q-2 -18 8 -28M202 110q2 -18 -6 -28" fill="none" stroke="#b9925c" stroke-width="2"/><path d="M224 110a10 10 0 0 1 20 0ZM248 110a10 10 0 0 1 20 0Z" fill="#fffaf0" stroke="#24121a" stroke-width="3"/><path d="M214 74L286 46L282 62L222 88Z" fill="#cfd5d6" stroke="#24121a" stroke-width="3"/>'))),
    block('Three quick questions', null, questions('cook', [
      { q: 'Your app asks an AI three questions, one after the other. Each answer takes 2 seconds. What does the app do for most of those 6 seconds?', a: 1, pic: pic('A bored cook and a clock', at(118, 100, cook('bored'), 1.3), at(226, 82, clock(32, 100))), o: ['It thinks hard', 'It waits', 'It sends the questions again'], why: 'The AI does the work, on another computer. Your program only waits for the answer.' },
      { q: 'And if it sends all three questions at the same moment?', a: 0, pic: pic('Three pots boiling at the same time', at(66, 106, pot({ done: 0.6 })), at(160, 106, pot({ done: 0.6 })), at(254, 106, pot({ done: 0.6 }))), o: ['About 2 seconds in total', 'Still 6 seconds', 'About 18 seconds'], why: 'All three wait during the same 2 seconds. The slowest one decides how long it takes.' },
      { q: 'Which job does not get faster with async?', a: 2, pic: pic('A cook who cuts onions', at(112, 92, cook(), 1.2), '<rect x="176" y="104" width="96" height="12" rx="4" fill="#b8723c"/><circle cx="204" cy="92" r="13" fill="#fff1d6" stroke="#c9a06a" stroke-width="3"/><path d="M222 100L258 62" stroke="#8b9298" stroke-width="9"/>'), o: ['Loading ten web pages', 'Asking an AI five things', 'Adding up a billion numbers'], why: 'Adding up is work, not waiting. The one thread is busy the whole time.' },
    ])),
    P(`The kitchen is a simplified picture. We chose the times: half a second to put the noodles in, three seconds to boil, half a second to serve. In the kitchen, the cook’s own work takes time. In the two programs, it takes almost none, so three orders need 3.0 seconds there and 5 seconds here. The programs ran on our computer with Python ${data.with.python} and Node ${data.with.node}.`, 'source')));
}

// the kitchen you can play with: how many orders, and whether the cook stands and waits
function opening() {
  let n = 3, hands = 'stand', names, k, plan, line, run = 0; const place = h('div', { class: 'kn-stage' }), under = h('div'), says = h('p', { class: 'kn-says', role: 'status' }), done = {}, marks = h('div', { class: 'kn-marks no-voice', 'aria-hidden': 'true' });
  const plans = () => ({ stand: shift(names.map(() => ({ steps: RAMEN })), 'stand'), go: shift(names.map(() => ({ steps: RAMEN })), 'go') });
  const lay = () => { run++; names = NAMES.slice(0, n); for (const x in done) delete done[x]; k = kitchen(names); line = timeline(names, plans().stand.end); place.replaceChildren(k.box); under.replaceChildren(line.box); reset(); };
  const reset = () => { plan = plans()[hands]; k.show(-1, plan); line.show(-1, plan); score(); };
  const score = () => marks.replaceChildren(...[['stand', 'Stands and waits'], ['go', 'Goes on']].map(([m, t]) => h('div', { class: done[m] ? 'on' : null }, h('span', { text: t }), h('b', { text: done[m] ? `${done[m].toFixed(1)} s` : '? s' }))));
  const cookIt = async (m) => {
    hands = m; reset(); const mine = ++run, end = plan.end, t0 = performance.now(), quick = calm(); buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m))); play('good'); says.textContent = m === 'stand' ? 'The cook puts the noodles in. And then? It stands there.' : 'The noodles are in. The cook goes straight on to the next pot.';
    const frame = () => { if (mine !== run || !place.isConnected) return; const t = quick ? end : Math.min(end, (performance.now() - t0) / 1000 * 2); k.show(t, plan); line.show(t, plan); if (t < end) return requestAnimationFrame(frame); done[m] = end; score(); play('win', 2);
      const other = done[m === 'stand' ? 'go' : 'stand'], orders = n === 1 ? 'One order' : `${n} orders`; says.textContent = n === 1 ? `One order: ${end.toFixed(1)} seconds. With only one pot, there’s nothing else to do. Now try more orders.` : other ? `Same cook, same pots: ${done.stand.toFixed(1)} seconds with waiting, ${done.go.toFixed(1)} without. That’s ${(done.stand / done.go).toFixed(1)} times as fast.` : m === 'stand' ? `${orders} in ${end.toFixed(1)} seconds. For ${plan.idle.toFixed(1)} of them, the cook only stood there. Now let it go on.` : `${orders} in ${end.toFixed(1)} seconds. Now watch a cook who stands and waits.`; };
    requestAnimationFrame(frame);
  };
  const buttons = [['stand', 'Stand and wait'], ['go', 'Go on with the next']].map(([m, t]) => { const b = btn(t, () => cookIt(m), 'go'); b.dataset.m = m; return b; }), count = h('output', { text: String(n) }), change = (d) => { const v = Math.max(1, Math.min(6, n + d)); if (v === n) return; n = v; count.textContent = String(n); lay(); says.textContent = `${n} ${n === 1 ? 'order' : 'orders'}. How should the cook work?`; };
  lay(); says.textContent = 'Three orders, one cook. How should it work?';
  return h('section', { class: 'kn-open' }, h('div', { class: 'kn-title' }, h('h1', { text: 'One cook, many pots' }), P('Most programs aren’t slow. They stand around and wait. See for yourself, in a small ramen kitchen at night.', 'lede')),
    h('div', { class: 'kn-counter' }, place, h('div', { class: 'kn-controls' }, h('div', { class: 'kn-count', role: 'group', 'aria-label': 'How many orders' }, h('span', { text: 'Orders' }), h('button', { type: 'button', 'aria-label': 'One order less', text: '−', onclick: () => change(-1) }), count, h('button', { type: 'button', 'aria-label': 'One order more', text: '+', onclick: () => change(1) })), h('div', { class: 'kn-modes' }, buttons), marks), h('div', { class: 'kn-under' }, says, under, h('p', { class: 'kn-fine', text: 'Shown at double speed.' }))));
}
