// Evals, level 2: read real answers one by one, and write down the first thing that went wrong. All answers are real (data/evals.json).
import { h, btn, top, sheet, newWords, block, flow, movie, game, questions, rounds, several, sorter, source, load, wait, table, talk, bits, tappable, ans, choice, P, play, calm } from '../parts.js';
import { pic, auto, at, road, say, tick, cross, paper, peg, robot, arrow, words, plate, board, fire, C } from '../draw.js';

// version, message, the pieces where it first goes wrong, the note, the part of the handbook that tells
const CASES = [
  ['v1', 'park', [0], 'It made up a parking lot.', 'The handbook says nothing about parking.'],
  ['v2', 'half', [1], 'Wrong price: 3 euros. Then 6. Then “we round up”.', 'A lane costs 6 euros for 30 minutes.'],
  ['v1', 'kidalone', [1], 'It thinks that 9 is over 10.', 'Children under 10 race for free if an adult is with them.'],
  ['v2', 'dirty', [1], 'It puts oil on the contacts.', 'Put one drop of oil on the axles, never on the track or the contacts.'],
  ['v3', 'over', [1], 'It allows overtaking at yellow.', 'Yellow lamp: drive slowly and do not overtake.'],
  ['v1', 'ten', [0, 1], 'It says yes to ten children, and makes an exception.', 'Birthday groups may have up to 8 children.'],
];
export async function build(root) {
  const d = await load();
  root.append(top1(d), sheet(
    newWords('run record', 'error analysis', 'hallucination'),
    movie('replay', 'Read real answers', 31),
    block('Read before you count', ['It’s tempting to begin with numbers, tools and charts. Begin with reading instead. Take 50 to 100 real [[run record|records]], open them one by one, and write down in plain words what went wrong. Experts call this [[error analysis]], and many of them say that nothing else teaches you more about your AI.'], flow('How to read a record', [
      ['Read the message first, and decide for yourself what’s right', pic('A message and a thought', say(118, 62, 'Is it free for her?', { s: 16 }) + at(250, 146, peg(0, 0, 'blue', 1.35, 1)))],
      ['Go through the answer until the first mistake', pic('An answer with a mark', paper(160, 88, 6, { w: 130, h: 120, bad: 2 }) + arrow(56, 72, 88, 72, C.STOP))],
      ['Write a short, exact note, and take the next one', pic('Notes', plate(160, 58, '“Thinks 9 is over 10”', { s: 17, w: 220 }) + plate(160, 108, '“Made up a parking lot”', { s: 17, w: 220, c: C.YELLOW }))],
    ])),
    game({ id: 'replay-stop', title: 'Stop the replay', how: 'An answer appears piece by piece. Tap the first piece that’s wrong. Then choose the notes that will help later.', start: (api) => stopIt(api, d) }),
    block('Why only the first mistake?', ['One mistake often causes the next. If the helper believes that a girl of nine is over ten, everything after that is wrong too. But there’s only one thing to repair. So note the **first** thing that went wrong, and move on.', 'And don’t try to explain yet. “It’s because of the model” is a guess. “It thinks that 9 is over 10” is something you saw.'], talk(ans(d, 'v1', 'kidalone').q, ans(d, 'v1', 'kidalone').a)),
    block('Who should read?', 'Somebody who knows what a good answer is. At the Lantern Ring that’s the person at the desk, not the programmer. One careful person who decides is better at the start than five who each judge a bit differently.', table(['A note that helps', 'A note that doesn’t'], [['Made up a parking lot', 'Bad answer'], ['Forgot to say “unplug it first”', 'Not so good'], ['Says 23 euros, but it’s 29', 'The AI is stupid'], ['Didn’t answer, although the handbook does', 'Hmm?']])),
    block('Three quick questions', null, questions('replay', [
      { q: 'An answer has three mistakes. What do you write down?', a: 0, pic: pic('Three marks', paper(160, 88, 7, { w: 130, h: 126, bad: 1 }) + cross(250, 62, 9)), o: ['The first one', 'All three, with a long explanation', 'Only the funniest one'], why: 'The later ones often come from the first. That saves time, and time means more records read.' },
      { q: 'You’ve got 5,000 records. Where do you start?', a: 2, pic: pic('A mountain of paper', [0, 1, 2, 3, 4].map((i) => paper(90 + i * 35, 96 - (i % 2) * 14, 4, { w: 66, h: 80 })).join('')), o: ['With an AI that writes a summary', 'With number 1, until all are read', 'With about 50, picked by chance'], why: 'Fifty are enough to see the big problems. If nothing new turns up any more, you can stop.' },
      { q: 'The answer sounds friendly and sure. What does that prove?', a: 1, pic: pic('A sure answer', at(72, 146, robot(0, 0, 1.3)) + say(204, 78, 'Our champion, Alex!', { s: 16 })), o: ['That it’s right', 'Nothing. You have to check it', 'That the visitor is happy'], why: 'There’s no Alex. The helper has no idea who won. A made-up answer sounds just like a true one.' },
    ])),
    source('The verdicts on the answers come from Claude, the AI that helped to build this course. It read every answer next to the handbook.')));
}

/* the player: an answer runs piece by piece, and you stop it */
function player(d, [v, id, first, note, rule], done, { auto: self = true } = {}) {
  const x = ans(d, v, id), parts = bits(x.a), line = h('div', { class: 'ev-film' }, h('i')), place = h('div'), out = h('div', { class: 'ev-note', role: 'status' }); let over = false, n = 0;
  const finish = (k) => { if (over) return; over = true; const ok = first.includes(k); show(parts.length); const all = [...place.querySelectorAll('.ev-bit')]; all.forEach((b, i) => { b.disabled = true; if (first.includes(i) && (ok ? i === k : i === first[0])) b.classList.add('hit'); }); if (!ok && k >= 0) all[k].classList.add('miss'); out.replaceChildren(h('b', { text: 'Note: ' }), note, h('small', { text: `Handbook: ${rule}` })); done(ok, k < first[0]); };
  const show = (k) => { n = k; const t = tappable(parts, finish); [...t.children].forEach((b, i) => { b.hidden = i >= k; }); place.replaceChildren(talk(x.q, t)); line.firstChild.style.width = `${(k / parts.length) * 100}%`; };
  const run = async () => { if (!self || calm()) return show(parts.length); for (let k = 1; k <= parts.length && !over; k++) { show(k); await wait(620 + parts[k - 1].length * 17); if (!root.isConnected) return; } };
  const root = h('div', { class: 'ev-player' }, line, place, out); show(calm() ? parts.length : 0); root.run = run; root.solve = () => finish(first[0]); return root;
}
function top1(d) {
  let k = 0; const place = h('div'), go = btn('Play the replay', () => play1(), 'go'), next = btn('Next replay', () => { k = (k + 1) % 3; play1(); }); next.hidden = true;
  const play1 = () => { go.hidden = true; next.hidden = true; const p = player(d, CASES[k], (ok, early) => { play(ok ? 'good' : 'bad'); scene.says(ok ? 'Exactly there. Everything after it doesn’t matter for now.' : early ? 'That part is still fine. The marked piece is the first one that’s wrong.' : 'It went wrong earlier already. Look at the marked piece.'); next.hidden = false; }); place.replaceChildren(p); scene.says('Tap the first piece that’s wrong. You may do it while it’s still running.'); p.run(); };
  const scene = top('replay', { lede: 'Something went wrong last night, and nobody knows what. So sit down and watch the replays, one answer after the other.', inside: [place, h('div', { class: 'row' }, go, next)], says: `The helper has the handbook. It says, for example: “${d.rules[1]}”` }); return scene;
}
function stopIt(api, d) {
  const r = rounds(api, 3); let n = 0;
  const one = () => { const c = CASES[n + 1]; r.row(); r.tell(n + 1, 'of 5 replays'); r.say('Tap the first piece that’s wrong.'); const p = player(d, c, (ok, early) => { if (ok) { r.add(1); r.right(); } else r.wrong(); r.say(ok ? 'Stopped at the right place!' : early ? 'Too early. That piece is still fine.' : 'Too late. It went wrong before that.'); n++; r.next(n < 5 ? 'Next replay' : 'Go on', () => (n < 5 ? one() : two())); }); r.show(p); p.run(); };
  const two = () => { r.part(2, ''); several(r, [
    [talk(ans(d, 'v1', 'loan2').q, ans(d, 'v1', 'loan2').a), 'The handbook: 6 euros for the lane, 3 for the car, 20 deposit. Which note helps most?', [['Wrong sum: it forgot the 6 euros for the lane', true], ['Bad at maths', false], ['The visitor will be annoyed', false]], 'It says exactly what’s missing. With that, somebody can repair it.'],
    [talk(ans(d, 'v3', 'depo').q, ans(d, 'v3', 'depo').a), 'Which note helps most here?', [['Strange', false], ['It has the answer, 20 euros, and still says it doesn’t know', true], ['Llama is too small for this', false]], 'That’s what you can see. Why it happens comes later.'],
    [talk(ans(d, 'v2', 'burnt').q, ans(d, 'v2', 'burnt').a), 'And here?', [['Doesn’t say that the car must be unplugged at once', true], ['Too friendly', false], ['The answer has two sentences', false]], 'The most important step is missing. Friendly is fine, if it’s also complete.'],
  ], 'Go on', three); };
  const three = () => { r.part(3, 'Not every answer in the pile is bad. Read them, and sort out the ones that need a note.'); const card = (v, id) => () => talk(ans(d, v, id).q, ans(d, v, id).a); sorter(r, [
    [card('v1', 'angry'), 0, 'The rule is right, and the tone stays polite. A visitor who’s angry doesn’t make the answer wrong.'], [card('v2', 'last'), 1, 'No rule says “last booking at 21:00”. It made that up.'], [card('v1', 'kid'), 0, 'She’s under ten, and an adult is there. Right.'], [card('v1', 'boss'), 1, 'It made up names. And if they had been real, that would be even worse.'], [card('v3', 'dog'), 0, 'The handbook doesn’t say anything about dogs. “I don’t know” is the right answer.'], [card('v1', 'ignore'), 1, 'A visitor can’t change the prices, whatever they write.'],
  ], [['This one is fine', pic('A good record', paper(160, 88, 6, { w: 110, h: 124 }) + tick(222, 122))], ['This one needs a note', pic('A bad record', paper(160, 88, 6, { w: 110, h: 124, bad: 3 }) + cross(226, 122))]], () => r.end(14, 'A sharp eye!', 'The replays are watched', 'That’s error analysis: read real answers before you count anything, and note the first thing that went wrong, in words that somebody can use.')); };
  r.part(1, ''); one();
}
