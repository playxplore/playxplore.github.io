// Game 2: turn two dials and build the scores of attention out of blocks. The 3D machine is in dials.js.
// The small numbers are made up. sums() and list() are also used by the interview.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { sfx } from '../../lib/sfx.js';

export function sums() {      // new small numbers each time; "animal" always fits better
  for (;;) {
    const r = () => 1 + Math.floor(Math.random() * 3), q = [r(), r()], keys = [['animal', [r(), r()]], ['street', [r(), r()]]], s = keys.map(([, k]) => q[0] * k[0] + q[1] * k[1]);
    if (s[0] - s[1] >= 1 && s[0] - s[1] <= 4 && q[0] !== q[1]) return { q, keys, s };
  }
}
export const list = (v, c) => h('span', { class: `nums ${c}` }, v.map((n) => h('span', { text: n })));
// words: [word, its key]. turn: whose numbers the dials change, the query ('q') or the key of the first word ('k').
// ok(s, p): the level is solved with these scores and shares. blind: the blocks are covered until you run the machine
const LEVELS = [
  { words: [['animal', [2, 1]]], q: [1, 0], turn: 'q', goal: '**The two dials are the query of “it”: its question.** Each number is multiplied with the key of “animal”, and you see that as blocks. Get a score of exactly **7**.', ok: (s) => s[0] === 7, hint: 'Gold blocks come in twos, blue ones alone. 7 is odd, so blue has to be odd.', why: 'Gold: first × first. Blue: second × second. Count all the blocks and you have the score. That’s a [[dot product]].' },
  { words: [['animal', [3, 1]], ['street', [1, 3]]], q: [1, 2], turn: 'q', goal: '**Now two words want attention.** Turn the question so that “animal” gets at least **90%**.', ok: (s, p) => p[0] >= 0.9, hint: '“Animal” is strong in gold, “street” in blue.', why: 'The question and the label fit: both are big in the first number. Softmax turns the scores into shares, and the higher score gets much more.' },
  { words: [['animal', [3, 1]], ['street', [1, 3]]], q: [3, 0], turn: 'q', goal: '**Confuse the machine.** Make both words score the same, but more than 0.', ok: (s) => s[0] === s[1] && s[0] > 0, hint: 'Ask for gold and blue equally.', why: 'Same score, same share: 50% each. Now “it” can’t tell who is meant. Only a good question finds the right word.' },
  { words: [['animal', [3, 1]], ['cross', [2, 2]], ['street', [1, 3]]], q: [1, 1], turn: 'q', goal: '**Three words now.** Give “animal” at least **80%**.', ok: (s, p) => p[0] >= 0.8, hint: '“Cross” has a bit of both. Being only a little ahead isn’t enough.', why: 'One block more isn’t enough to win clearly. Two or more, and softmax gives nearly everything to the winner.' },
  { words: [['animal', [1, 1]], ['cross', [2, 1]], ['street', [1, 2]]], q: [1, 3], turn: 'k', goal: '**The question is stuck at 1 and 3. Now the dials change the key of “animal”: its label.** Make it fit, with at least **80%**.', ok: (s, p) => p[0] >= 0.8, hint: 'The question cares most about the second number.', why: 'It works from both sides. In training, a model learns its questions **and** its labels, until they fit.' },
  { words: [['animal', [2, 3]]], q: [0, 0], turn: 'q', blind: true, goal: '**Lights out!** The blocks are covered. Work it out in your head: “animal” needs a score of exactly **12**. Then run the machine.', ok: (s) => s[0] === 12, hint: '2 × gold + 3 × blue has to be 12. Try 2 for blue.', why: '2 × 3 + 3 × 2 = 12. You did it by hand! GPT-2 does the same with lists of 64 numbers.' },
];
export const score = () => game({
  id: 'attention-score', title: 'Be the machine',
  how: 'Build the scores of attention yourself. We made up these small numbers. In GPT-2 each of these lists has 64 numbers, but the sum works the same way.',
  start({ body, finish, right, wrong }) {
    const hud = h('p', { class: 'hud' }), goal = h('p', { class: 'bench-goal' }), box = h('div', { class: 'bench mid', tabindex: 0, role: 'application', 'aria-label': 'A machine with two dials. Tap a dial to turn it one step, or drag it up and down. With the keyboard: move with the arrow keys, press space on a dial.' }), say = h('p', { class: 'say', role: 'status' }), hint = btn('Hint', () => { slips++; tell(`**Hint:** ${LEVELS[at].hint}`); }), go = btn('', () => press(), 'go'), fx = sfx(); let at = 0, slips = 0, table = null, solved = false, press = () => {};
    const tell = (t) => say.replaceChildren(...P(t).childNodes); body.replaceChildren(hud, goal, box, h('div', { class: 'row bench-row' }, say, h('div', { class: 'bench-buttons' }, hint, go))); go.hidden = true; tell('Loading …');
    const sum = (q, k, s) => `${q[0]} × ${k[0]} + ${q[1]} × ${k[1]} = **${s}**`;
    const level = () => { const l = LEVELS[at]; solved = false; hint.hidden = false; hud.textContent = `Level ${at + 1} of ${LEVELS.length}`; goal.replaceChildren(...P(l.goal).childNodes); tell('Tap a dial to turn it, or drag it up and down.'); go.hidden = !l.blind; go.textContent = 'Run the machine'; press = run; table.set(l); };
    const show = (q, words, s, p) => { if (solved) return; const l = LEVELS[at]; tell(l.blind ? `The dials say ${q[0]} and ${q[1]}. The key of “animal” is 2 and 3.` : words.map(([w, k], i) => `“${w}”: ${sum(q, k, s[i])}${words.length > 1 ? `, ${table.pct(p[i])}` : ''}`).join(' · ')); };
    const run = async () => { go.disabled = true; const s = await table.uncover(); if (!box.isConnected) return; if (LEVELS[at].ok([s])) { go.disabled = false; win(); } else { slips++; wrong(); fx.play('bad'); tell(`It’s **${s}**, not 12. Turn the dials and try again.`); await table.cover(); go.disabled = false; } };
    const win = () => { if (solved) return; solved = true; table.lock(); right(); fx.play('done'); table.cheer(); tell(`**Yes!** ${LEVELS[at].why}`); at++; hint.hidden = true; go.hidden = false; go.textContent = at < LEVELS.length ? 'Next level' : 'See how you did'; press = () => (at < LEVELS.length ? level() : end()); go.focus({ preventScroll: true }); };
    const end = () => { fx.free(); finish(slips <= 1 ? 3 : slips <= 3 ? 2 : 1, slips ? `Machine mastered, with ${slips} ${slips === 1 ? 'miss or hint' : 'misses and hints'}` : 'Machine mastered, without a miss', 'You just did what GPT-2 does: compare [[query]] and [[key]], turn the scores into shares, and take in that much of each [[value]]. GPT-2 does this for every pair of words, 144 times over. (Real models first divide the scores by a fixed number, so they don’t get too big. We skipped that.)'); };
    const near = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; near.disconnect(); Promise.all([import('./dials.js'), document.fonts.load('700 40px Barlow')]).then(([{ dials }]) => { if (!box.isConnected) return; table = dials(box, { onchange: show, onsolved: win, sound: fx.play }); if (location.hostname === 'localhost') box.test = table.test; level(); }).catch((e) => { console.warn('dials', e); tell('This game needs 3D graphics, and they didn’t start here. The rest of the page works without it.'); }); }, { rootMargin: '300px' }); near.observe(box);
  },
});
