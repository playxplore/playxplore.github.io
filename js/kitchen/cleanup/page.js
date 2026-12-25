// Python & TypeScript basics, level 7: whatever you open gets closed again. The programs ran for real (data/kitchen.json).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { kitchen } from '../scene.js';
import { race, language, onLanguage, tabs, code } from '../code.js';
import { title, newWords, flow, sheet, panel, spot, movie } from '../level.js';
import { pic, at, pot, cook, arrow, words } from '../draw.js';
import { tap, box } from '../crew.js';
import { taps } from './taps.js';

export async function build(root) {
  const data = await load('kitchen'), door = '<g stroke="#24121a" stroke-width="3.500" stroke-linejoin="round"><rect x="-30" y="-54" width="60" height="104" fill="#8a5230"/><path d="M-30 -54L6 -42V62L-30 50Z" fill="#c98848"/><circle cx="-4" cy="8" r="4" fill="#edc766"/></g>', fire = '<path d="M0 34Q-30 26 -24 -4Q-14 4 -12 -8Q-14 -34 8 -48Q4 -26 18 -16Q32 0 22 18Q16 34 0 34Z" fill="#f07a35" stroke="#24121a" stroke-width="3.500" stroke-linejoin="round"/><path d="M0 30Q-14 22 -8 6Q0 10 2 -4Q14 6 10 20Q8 30 0 30Z" fill="#ffd45e"/>';
  root.append(...film([]), evening(), sheet(
    newWords('resource', 'leak', 'context manager', 'finally'),
    movie('kitchen-cleanup', 'Close what you open', 38),
    block('Open, use, close. In every case', 'Files and connections are like taps: you open them, use them, and close them. The last step gets lost easily, because an error jumps right over it. A connection that nobody closes is called a [[leak]]. One hurts nobody. After a few hundred, your app stands still, and nobody knows why.',
      flow('How a leak happens in three pictures', [
        ['Something gets opened', pic('A cook next to an open tap', at(96, 98, cook(), 1.15), at(214, 92, tap(true), 1.15))],
        ['Then there’s an error', pic('A fire in a pot and a frightened cook', at(110, 98, cook('bored'), 1.15), at(228, 116, pot({ hot: false })), at(228, 62, fire, 0.95))],
        ['And nobody closes it', pic('An open tap, all alone', at(150, 82, tap(true), 1.5), '<path d="M40 140q14 -10 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0" fill="none" stroke="#2f7f97" stroke-width="5" stroke-linecap="round"/>')],
      ])),
    h('div', { class: 'block' }, taps(data)),
    block('The same evening in code', 'In both programs, there’s an error. The left one jumps out of the function and never comes to its last line. The right one turns off the gas first, and only then the error goes on.', race(data, [['Closes at the end', 'cleanup-leak', /gas off/], ['Closes in every case', 'cleanup-with', /finally|with gas|gas off|withGas\(cook/]])),
    block('In Python and in TypeScript', 'Python has the word with. What comes after it is a [[context manager]], and files, connections and locks already are one. For things that have to wait, there’s async with. TypeScript has try and [[finally]]. Newer versions also know the word using, which closes a thing at the end of its block.', spot(pic('', at(88, 90, door, 1.05), at(222, 92, tap(false), 1.35), words(88, 160, 'with', { s: 18 }), words(222, 160, 'finally', { s: 18 })))),
    block('Three quick questions', null, questions('cleanup', [
      { q: 'A program opens a file, then there’s an error, and close() stands in the last line. What happens to the file?', a: 1, pic: pic('An open tap', at(150, 78, tap(true), 1.5)), o: ['It gets closed as always', 'It stays open', 'It gets deleted'], why: 'The error jumps out before the last line. So close() never runs.' },
      { q: 'When does the part after “finally” run?', a: 2, pic: pic('A cook who goes home', at(96, 98, cook(), 1.15), at(228, 86, door)), o: ['Only after an error', 'Only if everything went well', 'In every case'], why: 'That’s the whole point: with an error, without one, and even after a return.' },
      { q: 'You open the light, then the gas, then the water. In which order does “with” close them?', a: 0, pic: pic('Three taps', at(70, 86, tap(true), 0.95), at(164, 86, tap(true), 0.95), at(258, 86, tap(true), 0.95)), o: ['Water, gas, light', 'Light, gas, water', 'All at the same moment'], why: 'The last one opened is the first one closed. So nothing is taken away that another thing still needs.' },
    ])),
    P(`The kitchen and its five taps are a simplified picture. Many databases really do allow only a certain number of connections at once. The programs ran on our computer with Python ${data.with.python} and Node ${data.with.node}.`, 'source')));
}

const MAX = 5;
// evening after evening: with or without a fire, closed by hand or by itself. Every tap that stays open lets the water rise
function evening() {
  const k = kitchen(['Ramen'], { label: 'The kitchen. Water rises when taps stay open.' }), place = h('div', { class: 'kn-stage' }, k.box), row = h('div', { class: 'kn-taps no-voice', 'aria-hidden': 'true' }), says = h('p', { class: 'kn-says', role: 'status' }), pane = h('div'), night = h('b', { class: 'kn-clock' }); let open = 0, n = 0, busy = false, mode = 'hand', lineOn = [], run = 0;
  const TEXT = { hand: { py: 'tap.open()\ncook()\ntap.close()', ts: 'tap.open();\ncook();\ntap.close();' }, with: { py: 'with tap:\n    cook()\n# closes by itself', ts: 'tap.open();\ntry { cook(); }\nfinally { tap.close(); }' } };
  const draw = () => { row.innerHTML = Array.from({ length: MAX }, (_, i) => box(tap(i < open), '-50 -58 106 122', '', i < open ? 'kn-boil' : '')).join(''); night.textContent = `Evening ${n}`; k.flood(open / MAX); }, show = () => { pane.replaceChildren(code(TEXT[mode][language()])); [...pane.querySelectorAll('.ln')].forEach((l, i) => { l.classList.toggle('on', lineOn[i] === 1); l.classList.toggle('jumped', lineOn[i] === -1); }); };      // our own drawings
  const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 60 : ms)), pots = (state, q = 0) => k.show(0, { pots: [{ state, k: q }], cook: { kind: state === 'boil' ? 'work' : state === 'burnt' ? 'stand' : 'idle', order: state === 'served' ? -1 : 0 } });
  const start = async (fire) => {
    if (busy) return; if (open >= MAX) { play('bad'); says.textContent = 'All five taps are open. There’s none left to open, so nothing works any more. That’s how an app dies of a leak.'; return; } busy = true; const mine = ++run, here = () => mine === run && place.isConnected; n++; all.forEach((b) => { b.disabled = true; }); lineOn = [1]; open++; draw(); show(); play('tap'); says.textContent = 'The cook opens a tap and puts water on.'; pots('in', 0.8); await wait(900); if (!here()) return; lineOn = [0, 1]; show(); pots('boil', 0.5); await wait(1000); if (!here()) return;
    if (fire) { play('bad'); pots('burnt'); says.textContent = 'It burns! The error jumps out of the program at once.'; await wait(1300); if (!here()) return; } if (fire && mode === 'hand') { lineOn = [0, 1, -1]; show(); says.textContent = open >= MAX ? 'The last line was skipped again. Now all five taps are open, and the kitchen is under water.' : `The last line was skipped. ${open === 1 ? 'One tap stays' : `${open} taps stay`} open, and nobody notices. Cook on!`; } else { lineOn = [0, 0, 1]; show(); open--; play(fire ? 'good' : 'win', 1); pots(fire ? 'burnt' : 'served'); says.textContent = fire ? 'The dish is lost, but the tap is closed. That happened by itself, before the error went on.' : mode === 'hand' ? 'A quiet evening. The last line ran, and the tap is closed. Now try an evening with a fire.' : 'A quiet evening, and the tap closed by itself.'; } draw(); busy = false; all.forEach((b) => { b.disabled = false; });
  };
  const pick = (m) => { if (busy) return; mode = m; lineOn = []; modes.forEach((b) => b.setAttribute('aria-pressed', String(b.m === m))); show(); says.textContent = m === 'hand' ? 'The last line closes the tap. If the cook ever gets there.' : 'Now the tap closes by itself, whatever happens in between.'; }, modes = [['hand', 'Close at the end'], ['with', 'Close in every case']].map(([m, t]) => { const b = btn(t, () => pick(m)); b.m = m; return b; }), quiet = btn('Quiet evening', () => start(false), 'go'), bad = btn('Evening with a fire', () => start(true), 'go'), again = btn('Pump it dry', () => { run++; busy = false; open = n = 0; lineOn = []; pots('empty'); draw(); show(); all.forEach((b) => { b.disabled = false; }); says.textContent = 'All taps closed, all dry. A new week begins.'; }), all = [quiet, bad, ...modes];
  const box1 = h('section', { class: 'kn-open' }, title('Always clean up', 'Opening is easy. Closing gets forgotten, exactly when something goes wrong. Let a few dishes burn and watch the water.'), h('div', { class: 'kn-counter kn-walkthrough' }, place, h('div', { class: 'kn-code-side' }, h('div', { class: 'kn-bar-top' }, tabs(), night), pane, h('div', { class: 'kn-modes' }, modes), row), panel(says, h('div', { class: 'row' }, quiet, bad, again)))); modes[0].setAttribute('aria-pressed', 'true'); modes[1].setAttribute('aria-pressed', 'false'); pots('empty'); draw(); show(); onLanguage(box1, show); says.textContent = 'This kitchen has five taps. Each evening, the cook opens one of them.'; return box1;
}
