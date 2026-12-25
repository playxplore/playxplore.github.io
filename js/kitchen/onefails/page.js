// Python & TypeScript basics, level 14: many things at once, and one goes wrong. The programs ran for real (data/kitchen.json).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { kitchen } from '../scene.js';
import { race, language, onLanguage } from '../code.js';
import { title, newWords, flow, sheet, panel, dial, spot, movie } from '../level.js';
import { pic, at, words, pot, bowl } from '../draw.js';
import { figure } from '../cast.js';
import { evening } from './evening.js';

const fire = '<path d="M0 34Q-30 26 -24 -4Q-14 4 -12 -8Q-14 -34 8 -48Q4 -26 18 -16Q32 0 22 18Q16 34 0 34Z" fill="#f07a35" stroke="#24121a" stroke-width="3.500" stroke-linejoin="round"/><path d="M0 30Q-14 22 -8 6Q0 10 2 -4Q14 6 10 20Q8 30 0 30Z" fill="#ffd45e"/>', burnt = (x, y) => at(x, y, pot({ hot: false }), 0.8) + at(x, y - 34, fire, 0.62), slip = (x, y, w, t, c = '#fffaf0') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="5" fill="${c}" stroke="#24121a" stroke-width="3"/>${words(0, 6, t, { s: 17 })}</g>`;
export async function build(root) {
  const data = await load('kitchen');
  root.append(...film(['stall', 'belt']), six(), sheet(
    newWords('gather', 'promise', 'task group', 'exception', 'cancel'),
    movie('kitchen-onefails', 'When one of many fails', 33),
    block('Nine answers and one error', 'You ask ten places at the same time, and one of them fails. That’s completely normal. The question is what happens to the other nine. Normally, asyncio.gather and Promise.all throw everything away: the first error jumps out, and the rest is lost. Often that’s a pity. Sometimes it’s exactly right.',
      flow('Three ways to deal with it', [
        ['All or nothing', pic('One pot burns, and there’s nothing to serve', burnt(76, 100), slip(222, 84, 130, 'Nothing', '#ff9c86'))],
        ['Keep the rest', pic('One pot burns, two bowls are served', burnt(66, 104), at(168, 100, bowl, 0.85), at(258, 100, bowl, 0.85))],
        ['Stop the others', pic('One pot burns, the others are switched off', burnt(66, 104), at(162, 104, pot({ hot: false }), 0.75), at(256, 104, pot({ hot: false }), 0.75), words(210, 44, 'gas off', { s: 18 }))],
      ])),
    h('div', { class: 'block' }, evening(data)),
    block('Three bowls, and Ben’s burns', 'Look closely at the left program: “Nothing to serve” comes after one second. And yet Chen’s ramen gets finished half a second later. It cooks on, but nobody ever picks it up. The right program waits for everybody and then looks at each result.', race(data, [['All or nothing', 'onefails-all', /gather\(|Promise\.all/], ['Keep the rest', 'onefails-keep', /return_exceptions|allSettled|Problem/]])),
    block('If it only makes sense together', 'Sometimes nine of ten are worth nothing: a trip with a flight but no hotel. Then stop the others as soon as one fails, and save the gas. In Python, a [[task group]] does that by itself. In TypeScript, you do it with a signal that you hand to everybody. Chen’s ramen is never finished here.', race(data, [['Stops the others', 'onefails-group', /TaskGroup|except\*|stop\.abort|stop\.signal/]])),
    block('Tell the guest the truth', 'If you keep the rest, there are always two lists: what worked, and what didn’t. Show both. “Here are eight of nine cities, Osaka didn’t answer” is a good answer. Eight cities without a word about the ninth is a silent error, and you know those from level 11.', spot(pic('', at(84, 90, figure('guest2', 'happy', 250, 142), 0.6), slip(224, 60, 150, '8 of 9 cities', '#9be08a'), slip(224, 110, 150, 'Osaka: later')))),
    block('Three quick questions', null, questions('onefails', [
      { q: 'You use gather or Promise.all, and one of five fails. What do you get?', a: 1, pic: pic('One burnt pot', burnt(160, 110)), o: ['The four good results', 'The error, and no results', 'Five empty results'], why: 'The first error jumps out. What the others bring is lost.' },
      { q: 'You load the weather for nine cities. One doesn’t answer. What’s best?', a: 2, pic: pic('A happy guest', at(160, 90, guestArt, 0.62)), o: ['Show nothing at all', 'Show eight and say nothing', 'Show eight, and say which one is missing'], why: 'Every city is useful on its own. But nobody should think that there are only eight.' },
      { q: 'What does a task group in Python do when one task fails?', a: 0, pic: pic('Pots without fire', at(90, 104, pot({ hot: false }), 0.9), at(230, 104, pot({ hot: false }), 0.9)), o: ['It stops the others, waits until they’re clean, and then reports the error', 'It starts the task again', 'It goes on as if nothing had happened'], why: 'So nothing keeps running in the background.' },
    ])),
    P(`The kitchen is a simplified picture, with times we chose. The programs ran on our computer with Python ${data.with.python} and Node ${data.with.node}. The guests were painted with an AI, Nano Banana 3.`, 'source')));
}
const guestArt = figure('guest1', 'happy', 250, 142);

const NAMES = ['Aiko', 'Ben', 'Chen', 'Dana', 'Emil', 'Fay'], TIME = [2, 2.6, 3.2, 3.8, 4.4, 5], AT = 0.62;
// six pots at once, and one of them burns. Three ways to deal with it
function six() {
  const k = kitchen(NAMES, { label: 'Six pots, and one of them burns' }), place = h('div', { class: 'kn-stage' }, k.box), says = h('p', { class: 'kn-says', role: 'status' }), line = h('code', { class: 'warm' }), marks = ['Bowls served', 'Cooked for nobody'].map((t) => { const b = h('b', { text: '0' }), d = h('div', { class: 'on' }, h('span', { text: t }), b); d.b = b; return d; }); let who = 1, mode = 'all', run = 0;
  const LINE = { all: { py: 'await asyncio.gather(*pots)', ts: 'await Promise.all(pots)' }, keep: { py: 'await asyncio.gather(*pots, return_exceptions=True)', ts: 'await Promise.allSettled(pots)' }, group: { py: 'async with asyncio.TaskGroup() as pots:', ts: 'catch (error) { stop.abort(); throw error; }' } };
  const show = (t) => {
    const boom = TIME[who] * AT, end = Math.max(...TIME.filter((_, i) => i !== who)), pots = NAMES.map((_, i) => { if (t < 0) return { state: 'empty', k: 0 }; if (i === who) return t >= boom ? { state: 'burnt', k: 0 } : { state: 'boil', k: t / TIME[i] }; if (mode === 'group' && t >= boom && TIME[i] > boom) return { state: 'empty', k: 0 }; if (t < TIME[i]) return { state: 'boil', k: t / TIME[i] }; return mode === 'keep' ? { state: t >= end + 0.3 ? 'served' : 'ready', k: 1 } : { state: 'ready', k: 1 }; });
    const done = NAMES.filter((_, i) => i !== who && t >= TIME[i] && (mode !== 'group' || TIME[i] <= boom)).length; marks[0].b.textContent = mode === 'keep' && t >= end + 0.3 ? '5' : '0'; marks[1].b.textContent = mode === 'keep' ? '0' : t >= boom ? done : '0'; k.show(t, { pots, cook: { kind: t < 0 ? 'idle' : t >= boom && mode !== 'keep' ? 'stand' : 'work', order: t < 0 ? -1 : who } }); return { boom, end };
  };
  const clear = () => { run++; go.disabled = false; show(-1); line.textContent = LINE[mode][language()]; };
  const start = () => { clear(); const mine = run, t0 = performance.now(), { boom, end } = show(0), stop = mode === 'group' ? boom + 1.2 : end + 1; let told = false; go.disabled = true; play('good'); says.textContent = 'Six pots at the same time.'; const frame = () => { if (mine !== run || !place.isConnected) return; const t = calm() ? stop : Math.min(stop, (performance.now() - t0) / 1000 * 1.1); show(t); if (t >= boom && !told) { told = true; play('bad'); says.textContent = mode === 'all' ? `${NAMES[who]}’s pot burns! The error jumps out at once. The other pots cook on, but nobody waits for them any more.` : mode === 'keep' ? `${NAMES[who]}’s pot burns. That gets written down, and the others go on.` : `${NAMES[who]}’s pot burns. All the others get switched off at once.`; } if (t < stop) return requestAnimationFrame(frame); go.disabled = false; play(mode === 'keep' ? 'win' : 'tap', 3); says.textContent = mode === 'all' ? 'No guest gets anything, although five bowls got finished. They were cooked for nobody.' : mode === 'keep' ? `Five happy guests, and one note: ${NAMES[who]}’s pot has burnt. That’s right for everything that’s useful on its own.` : `Nobody gets anything here either, but the others stopped at once, and no more gas is wasted.${+marks[1].b.textContent ? ' Only what was ready before was cooked for nobody.' : ''} That’s right if all the dishes only make sense together.`; }; requestAnimationFrame(frame); };
  const modes = [['all', 'All or nothing'], ['keep', 'Keep the rest'], ['group', 'Stop the others']].map(([m, t]) => { const b = btn(t, () => { mode = m; modes.forEach((q) => q.setAttribute('aria-pressed', String(q.m === m))); clear(); says.textContent = { all: 'The first error jumps out, and the results of the others are lost.', keep: 'Everybody gets to finish, and then you look at each result.', group: 'As soon as one fails, the others are stopped.' }[m]; }); b.m = m; b.setAttribute('aria-pressed', String(m === mode)); return b; }), go = btn('Cook six bowls', start, 'go');
  const box = h('section', { class: 'kn-open' }, title('One of many fails', 'Six bowls at the same time, and one of them burns. What happens to the other five is up to you.'), h('div', { class: 'kn-counter' }, place, h('div', { class: 'kn-controls' }, h('div', { class: 'kn-modes' }, modes), h('div', { class: 'kn-dials one' }, dial('Whose pot burns', 1, 6, 1, who + 1, (v) => NAMES[v - 1], (v) => { who = v - 1; clear(); })), h('p', { class: 'kn-the-line no-voice' }, line), h('div', { class: 'kn-marks no-voice' }, marks)), panel(says, h('div', { class: 'row' }, go)))); clear(); onLanguage(box, clear); says.textContent = 'Choose what happens when one pot burns. Then light the fire.'; return box;
}
