// Python & TypeScript basics, level 13: stop something in the middle, and leave a clean kitchen. The programs ran for real (data/kitchen.json).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { kitchen } from '../scene.js';
import { race } from '../code.js';
import { title, newWords, flow, sheet, panel, spot, movie } from '../level.js';
import { pic, at, words, pot, cook } from '../draw.js';
import { figure } from '../cast.js';
import { orders } from './orders.js';

const bell = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#24121a" stroke-width="3.500" stroke-linejoin="round"><path d="M-34 20Q-34 -26 0 -28Q34 -26 34 20Z" fill="#edc766"/><path d="M14 -24Q34 -16 34 20H20Q22 -8 14 -24Z" fill="#b98247" stroke="none"/><rect x="-44" y="20" width="88" height="13" rx="4" fill="#8a5230"/><circle cy="-34" r="7" fill="#c23a2e"/></g>`;
export async function build(root) {
  const data = await load('kitchen');
  root.append(...film(['stall']), counter(), sheet(
    newWords('cancel', 'abortsignal', 'finally', 'await', 'timeout'),
    movie('kitchen-stopping', 'Cancel running work', 34),
    block('Stopping is a skill, too', 'A guest closes the page while the AI is still writing. A search is out of date because somebody has typed one more letter. Then you want to [[cancel]] what’s running, because it costs money and time. But you can’t just pull the plug. The running task must get the chance to close what it has opened, like a cook who turns off the gas.',
      flow('A good stop in three pictures', [
        ['Somebody says stop', pic('A guest is cross, a bell rings', at(92, 90, figure('guest1', 'cross', 250, 142), 0.6), bell(232, 88, 1.1))],
        ['The task hears it at its next await', pic('A cook with a pot', at(98, 98, cook(), 1.15), at(228, 106, pot({ done: 0.5 }), 1.05), words(228, 36, 'await', { s: 20 }))],
        ['First clean up, then go', pic('A cold pot and a happy cook', at(98, 98, cook(), 1.15), at(228, 106, pot({ hot: false }), 1.05), words(228, 50, 'gas off', { s: 20 }))],
      ])),
    h('div', { class: 'block' }, orders(data)),
    block('A guest has to go', 'Both programs start a ramen, and after one second the guest leaves. On the left, it goes wrong in two different ways. In Python, the ramen is stopped, but the gas stays on, because “gas off” comes too late in the text. In TypeScript, nobody listens to the signal, so the ramen gets finished for nobody. On the right, it’s done properly.', race(data, [['A messy stop', 'stopping-mess', /gas off|await sleep\(2000\)/], ['A clean stop', 'stopping-clean', /finally|gas off|signal \}/]])),
    block('In Python and in TypeScript', 'In Python, you call task.cancel(). At its next await, the task gets a CancelledError. Don’t swallow it: clean up in finally, and let it go on. TypeScript can’t stop a promise from outside. You make an AbortController and hand its [[abortsignal|signal]] to everything that should be able to stop. Many functions know it, fetch for example.', spot(pic('', bell(96, 84, 1.25), at(228, 106, pot({ hot: false }), 1.1)))),
    block('A timeout is a stop, too', 'You already know it from the last level. When the time is up, the program cancels what it was waiting for, in exactly the same way. So everything here counts for every timeout as well: whoever doesn’t clean up in finally leaves things open.'),
    block('Three quick questions', null, questions('stopping', [
      { q: 'When does a running Python task notice that it’s been cancelled?', a: 0, pic: pic('A cook in the middle of work', at(160, 98, cook(), 1.2)), o: ['At its next await', 'Immediately, in the middle of a line', 'Only when it’s finished'], why: 'Between two awaits, nobody can interrupt it. That’s also why a long calculation is so hard to stop.' },
      { q: 'Where does “gas off” belong?', a: 2, pic: pic('A pot on the fire', at(160, 104, pot({ done: 0.6 }), 1.3)), o: ['In the last line', 'In a comment', 'Into finally'], why: 'Finally runs in every case: finished, broken or cancelled.' },
      { q: 'You call abort(), but the download goes on. What’s missing?', a: 1, pic: pic('A bell', bell(160, 88, 1.4)), o: ['A faster computer', 'The signal wasn’t handed to the download', 'A second abort()'], why: 'A signal is only a bell. Whoever doesn’t have it can’t hear it.' },
    ])),
    P(`The kitchen is a simplified picture, with times we chose. The programs ran on our computer with Python ${data.with.python} and Node ${data.with.node}. The guest was painted with an AI, Nano Banana 3.`, 'source')));
}

const NAMES = ['Aiko', 'Ben', 'Chen'], WORK = 0.6, BOIL = 9, CHOP = 5;
// three orders are cooking. You can stop each of them at any time: with or without cleaning up
function counter() {
  const k = kitchen(NAMES, { label: 'The kitchen with three orders' }), place = h('div', { class: 'kn-stage' }, k.box), says = h('p', { class: 'kn-says', role: 'status' }), waste = h('b', { text: '0 s' }), bowls = h('b', { text: '0' }), keys = NAMES.map((n, i) => h('button', { type: 'button', class: 'kn-pot', onclick: () => stop(i) }, h('b', { text: n }), h('span', { text: 'not started' }))); let tidy = false, run = 0, all = [], lost = 0, served = 0, t = 0, last = 0;
  // on: cooking. Every order: chop first (only Chen, without an await), then in, boil, out
  const put = (i, s, text) => { all[i].s = s; all[i].since = t; keys[i].lastChild.textContent = text; };
  const stop = (i) => { const o = all[i]; if (!o || o.stopped || !['chop', 'in', 'boil'].includes(o.s)) return; o.stopped = true; keys[i].setAttribute('aria-disabled', 'true'); play('tap'); if (o.s === 'boil') return arrive(i); says.textContent = o.s === 'chop' ? 'You called cancel. But the cook is chopping, and there’s no await in it. The task only stops when the chopping is over.' : 'You called stop. It arrives at the next await.'; keys[i].lastChild.textContent = 'stop called'; };
  const arrive = (i) => { if (tidy) { put(i, 'clean', 'cleaning up'); play('good'); says.textContent = `${NAMES[i]}’s order stops at its await. The cook turns off the gas, and then it’s over.`; } else { put(i, 'burning', 'gas is on!'); play('bad'); says.textContent = `${NAMES[i]}’s order is stopped. But the line “gas off” was skipped, and the pot keeps burning for nobody.`; } };
  const start = () => { run++; const mine = run; lost = served = t = last = 0; all = NAMES.map(() => ({ s: 'wait', since: 0 })); keys.forEach((b) => { b.setAttribute('aria-disabled', 'false'); b.lastChild.textContent = 'waiting'; }); waste.textContent = '0 s'; bowls.textContent = '0'; go.textContent = 'Start again'; says.textContent = 'Three orders. The guests may leave at any time: tap a name to stop that order.'; play('good');
    const tick = (now) => {
      if (mine !== run || !place.isConnected) return; const dt = Math.min(0.1, last ? (now - last) / 1000 : 0); last = now; t += dt; let busy = -1, kind = 'idle';
      all.forEach((o, i) => { const q = t - o.since; if (o.s === 'chop') { busy = i; kind = 'work'; if (q >= CHOP) { put(i, 'in', 'into the pot'); if (o.stopped) arrive(i); } } else if (o.s === 'in' || o.s === 'out' || o.s === 'clean') { busy = i; kind = 'work'; if (q >= WORK) { if (o.s === 'in') { put(i, 'boil', 'cooking'); if (o.stopped) arrive(i); } else if (o.s === 'out') { put(i, 'served', 'served'); keys[i].setAttribute('aria-disabled', 'true'); served++; bowls.textContent = served; play('good'); } else put(i, 'off', 'gas off'); } } else if (o.s === 'boil' && q >= BOIL) o.ready = true; else if (o.s === 'burning') lost += dt; });
      if (busy < 0) { const n = all.findIndex((o) => o.s === 'boil' && o.ready), w = all.findIndex((o) => o.s === 'wait'); if (n >= 0) put(n, 'out', 'into the bowl'); else if (w >= 0) put(w, w === 2 ? 'chop' : 'in', w === 2 ? 'chopping onions' : 'into the pot'); }
      waste.textContent = `${lost.toFixed(0)} s`; k.show(t, { pots: all.map((o) => { const q = t - o.since; return o.s === 'in' ? { state: 'in', k: Math.min(1, q / WORK) } : o.s === 'boil' ? { state: 'boil', k: Math.min(1, q / BOIL) } : o.s === 'burning' ? { state: q > 3 ? 'burnt' : 'boil', k: 0.7 } : o.s === 'out' || o.s === 'clean' ? { state: 'out', k: Math.min(1, q / WORK) } : o.s === 'served' ? { state: 'served', k: 1 } : { state: 'empty', k: 0 }; }), cook: { kind, order: busy } });
      if (all.every((o) => ['served', 'off', 'burning'].includes(o.s)) && (lost === 0 || lost > 14)) { const stopped = all.filter((o) => o.stopped).length; says.textContent = !stopped ? 'Everybody got their ramen. Start again, and stop an order in the middle this time.' : lost ? `${Math.round(lost)} seconds of gas for nobody, and it would go on all night. Switch to “Clean up in finally” and try again.` : 'A clean kitchen: what was stopped is really over, and the others didn’t notice anything.'; play(lost ? 'bad' : 'win', 3); return; } requestAnimationFrame(tick);
    }; requestAnimationFrame(tick); };
  const modes = [[false, 'Gas off in the last line'], [true, 'Clean up in finally']].map(([v, x]) => { const b = btn(x, () => { tidy = v; modes.forEach((q) => q.setAttribute('aria-pressed', String(q.v === tidy))); if (run) start(); }); b.v = v; b.setAttribute('aria-pressed', String(v === tidy)); return b; }), go = btn('Start cooking', start, 'go'); k.show(0, { pots: NAMES.map(() => ({ state: 'empty', k: 0 })), cook: { kind: 'idle', order: -1 } }); keys.forEach((b) => b.setAttribute('aria-disabled', 'true')); says.textContent = 'Start cooking, and then send some orders back. What happens to the gas?';
  return h('section', { class: 'kn-open' }, title('Stop!', 'A guest has to leave, in the middle of cooking. Can you stop an order without leaving the gas on?'), h('div', { class: 'kn-counter' }, place, h('div', { class: 'kn-pots no-voice kn-stops', style: '--n:3', role: 'group', 'aria-label': 'Tap a name to stop that order' }, keys), h('div', { class: 'kn-controls' }, h('div', { class: 'kn-modes' }, modes), h('div', { class: 'kn-marks no-voice' }, h('div', { class: 'on' }, h('span', { text: 'Served' }), bowls), h('div', { class: 'on' }, h('span', { text: 'Gas for nobody' }), waste))), panel(says, h('div', { class: 'row' }, go))));
}
