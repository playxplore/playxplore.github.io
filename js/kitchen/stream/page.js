// Python & TypeScript basics, level 6: an answer piece by piece. The programs ran for real (data/kitchen.json), with a stand-in for the AI.
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { race } from '../code.js';
import { title, newWords, flow, sheet, panel, dial, spot, movie } from '../level.js';
import { pic, at, bowl, clock, words, cook, arrow } from '../draw.js';
import { figure, actor } from '../cast.js';
import { belt } from './belt.js';

export async function build(root) {
  const data = await load('kitchen'), talk = (x, y, w, t) => `<rect x="${x}" y="${y}" width="${w}" height="40" rx="14" fill="#fffdf4" stroke="#24121a" stroke-width="3"/>${words(x + w / 2, y + 26, t, { s: 17 })}`;
  root.append(...film(['stall', 'belt']), seats(), sheet(
    newWords('streaming', 'async generator', 'token', 'await'),
    movie('kitchen-stream', 'Bowl by bowl', 33),
    block('Same time, better feeling', 'An AI writes its answer one [[token]] after the other. You can wait until all of it is there, or you can show every piece as soon as it comes. That’s called [[streaming]]. The last word comes at the same moment. But the guest has something to read almost at once, and that changes everything.',
      flow('Streaming in three pictures', [
        ['The AI hands out small pieces', pic('The cook hands out three small bowls', at(66, 98, cook(), 1), arrow(112, 90, 28), at(184, 100, bowl, 0.6), at(236, 100, bowl, 0.6), at(288, 100, bowl, 0.6))],
        ['You show each one right away', pic('A speech bubble that grows', talk(30, 26, 90, 'Put'), talk(30, 74, 140, 'Put the'), talk(30, 122, 220, 'Put the noodles'))],
        ['The guest is happy much earlier', pic('A happy guest', at(160, 90, figure('guest1', 'happy', 250, 142), 0.64))],
      ])),
    h('div', { class: 'block' }, belt()),
    block('The same thing in code', 'The function ai() hands out one word after the other. That’s an [[async generator]]. The left program collects all of them first. The right one shows them as they come.', race(data, [['Wait for everything', 'stream-wait', /word async for|answer\.push|join/], ['Show each piece', 'stream-go', /async for word in ai|for await \(const word of ai\(\)\) \{|print\(word|stdout/]])),
    block('What gets harder', 'Pieces can end in the middle of a word, or in the middle of a number. Data such as JSON is only useful when it’s complete. And the line can break off halfway. So a good app shows text early, but it waits for the end before it calculates with anything.', spot(pic('', at(92, 90, figure('guest2', 'bored', 250, 142), 0.6), '<rect x="166" y="40" width="142" height="58" rx="16" fill="#fffaf0" stroke="#24121a" stroke-width="3.500"/>', words(237, 77, 'no… od?', { s: 25 })))),
    block('Three quick questions', null, questions('stream', [
      { q: 'What does streaming make faster?', a: 1, pic: pic('A clock and a guest', at(104, 94, figure('guest1', 'happy', 250, 142), 0.6), at(238, 84, clock(30, 40))), o: ['The whole answer', 'The time until you see the first word', 'The internet connection'], why: 'The AI writes just as fast as before. You only show it earlier.' },
      { q: 'You need a list of prices as JSON. Should you use the pieces right away?', a: 2, pic: pic('Half a piece of data', `<rect x="54" y="50" width="212" height="70" rx="8" fill="#2a1719"/>${words(160, 94, '{"ramen": 9, "eg', { s: 21, f: '#a5dba0' })}`), o: ['Yes, every piece at once', 'Yes, but only every second one', 'No, collect them and read them at the end'], why: 'Half a JSON text can’t be read. Collect everything, check it, and then use it.' },
      { q: 'Which words collect the pieces of a stream?', a: 0, pic: pic('A belt with bowls', at(70, 92, bowl, 0.85), at(160, 92, bowl, 0.85), at(250, 92, bowl, 0.85), '<rect x="14" y="120" width="292" height="14" rx="5" fill="#5a3230" stroke="#24121a" stroke-width="3"/>'), o: ['“async for” in Python, “for await” in TypeScript', '“while true” in both', '“print” in both'], why: 'The loop waits for the next piece, and in between, the cook is free for others.' },
    ])),
    P(`The answer of the AI, the guests and the pieces in the game are made up. Real AIs do cut words like that. The programs ran on our computer with Python ${data.with.python} and Node ${data.with.node}, and ai() inside them is only a stand-in that hands out one word every 0.4 seconds. The two guests were painted with an AI, Nano Banana 3.`, 'source')));
}

const TEXT = 'Cook the noodles for three minutes. Heat the bowl with hot water. Then add the broth, the noodles, half an egg and some spring onion. Eat it hot!'.split(' ');
// two guests ask the same question. One gets the whole answer at the end, the other one word after the other
function seats() {
  let speed = 5, run = 0; const make = (who, name) => { const star = actor(who), face = h('div', {}, star), text = h('span'), small = h('small', { text: name }), bubble = h('div', { class: 'kn-bubble' }, small, text), bar = h('i'), box = h('div', { class: 'kn-seat' }, h('div', {}, h('div', { class: 'kn-meter', role: 'img', 'aria-label': 'Patience' }, bar), bubble), face); return { box, text, left(w) { bar.style.clipPath = `inset(0 ${100 - parseFloat(w)}% 0 0)`; }, mood(m) { star.mood(m); }, first: null }; };
  const wait = make('guest2', 'Aiko gets everything at the end'), go = make('guest1', 'Ben gets every word at once'), both = [wait, go], says = h('p', { class: 'kn-says', role: 'status' }), time = h('b', { class: 'kn-clock', text: '0.0 s' });
  const reset = () => { run++; both.forEach((s) => { s.text.textContent = '…'; s.left('100%'); s.mood('hungry'); s.first = null; }); time.textContent = '0.0 s'; };
  const start = () => { reset(); const mine = run, all = TEXT.length / speed, t0 = performance.now(); play('good'); says.textContent = 'Both ask: how do I make ramen? The AI writes the same answer for both.'; let last = 0; const frame = () => { if (mine !== run || !box.isConnected) return; const t = calm() ? all : Math.min(all, (performance.now() - t0) / 1000), n = Math.floor(t * speed + 1e-6); time.textContent = `${t.toFixed(1)} s`; if (n && go.first == null) go.first = 1 / speed; if (n !== last) { last = n; go.text.textContent = TEXT.slice(0, n).join(' ') || '…'; } go.left(`${n ? Math.max(82, 100 - t) : 100 - t * 9}%`); go.mood(n > 1 ? 'happy' : 'hungry'); const left = Math.max(6, 100 - t * 13); if (t < all) { wait.left(`${left}%`); wait.text.textContent = '.'.repeat(1 + Math.floor(t * 2) % 3); wait.mood(left > 72 ? 'hungry' : left > 38 ? 'bored' : 'cross'); return requestAnimationFrame(frame); } wait.text.textContent = go.text.textContent = TEXT.join(' '); wait.mood(left > 72 ? 'happy' : left > 38 ? 'bored' : 'cross'); play('win', 2); says.textContent = `The last word came at the same moment, after ${all.toFixed(1)} seconds. But Ben saw the first word after ${(1 / speed).toFixed(1)} seconds, and Aiko after ${all.toFixed(1)}.${left <= 38 ? ' Aiko has almost left.' : ''}`; }; requestAnimationFrame(frame); };
  const box = h('section', { class: 'kn-open' }, title('Bowl by bowl', 'Two guests, one question, the same answer. One of them hears nothing until it’s finished. Who comes back tomorrow?'), h('div', { class: 'kn-counter' }, h('div', { class: 'kn-talk no-voice' }, both.map((s) => s.box)), h('div', { class: 'kn-controls' }, h('div', { class: 'kn-dials one' }, dial('How fast the AI writes', 2, 12, 1, speed, (v) => `${v} words per second`, (v) => { speed = v; reset(); })), h('div', { class: 'kn-modes' }, btn('Ask the AI', start)), h('div', { class: 'kn-marks' }, time)), panel(says))); reset(); says.textContent = 'Aiko and Ben both want to know how to make ramen.'; return box;
}
