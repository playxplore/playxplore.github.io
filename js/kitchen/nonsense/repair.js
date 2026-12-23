// The game of level 10: find what doesn't fit in an answer, write the best message back, build the loop, and end it properly.
import { h, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { code, language, onLanguage, tabs } from '../code.js';
import { rounds, order } from '../level.js';
import { actor } from '../cast.js';

// answers in pieces. The number says which piece is wrong
const REPLIES = [
  [['Sure! Here is your order:', '{"dish": "ramen",', '"bowls": 2}'], 0, 'Friendly, but the text in front means that it isn’t JSON any more. No program can read it like that.'],
  [['{"dish": "ramen",', '"bowls":', '"two"}'], 2, 'A word instead of a number. People understand it, but nobody can calculate with it.'],
  [['{"dish":', '"pizza",', '"bowls": 1}'], 1, 'Perfect JSON, but there’s no pizza on the menu.'],
  [['{"dish": "udon",', '"number":', '3}'], 1, 'The value is fine, but the name is wrong. The program looks for “bowls” and finds nothing.'],
  [['{"dish": "gyoza",', '"bowls":', '-2}'], 2, 'A whole number, but nobody can eat minus two bowls.'],
];
const LOOP = ['Ask the AI', 'Check the answer at the door', 'It fits: use it and stop', 'It doesn’t fit: send back what was wrong', 'Still nothing after 3 tries: raise an error'];
const LAST = {
  py: [['for attempt in range(3):\n    answer = ask(messages)\n    if fits(answer):\n        break\nelse:\n    raise RuntimeError("no usable answer")', 1], ['for attempt in range(3):\n    answer = ask(messages)\n    if fits(answer):\n        break\nelse:\n    answer = None', 0, 'Now everybody goes on with nothing. It will break somewhere else later, and nobody will know why.'], ['while True:\n    answer = ask(messages)\n    if fits(answer):\n        break', 0, 'If the AI never gets it right, this never ends. And every round costs money.']],
  ts: [['for (let i = 0; i < 3; i++) {\n  const answer = await ask(messages);\n  if (fits(answer)) return answer;\n}\nthrow new Error("no usable answer");', 1], ['for (let i = 0; i < 3; i++) {\n  const answer = await ask(messages);\n  if (fits(answer)) return answer;\n}\nreturn undefined;', 0, 'Now everybody goes on with nothing. It will break somewhere else later, and nobody will know why.'], ['while (true) {\n  const answer = await ask(messages);\n  if (fits(answer)) return answer;\n}', 0, 'If the AI never gets it right, this never ends. And every round costs money.']],
};
export const repair = (door) => game({
  id: 'nonsense-repair', title: 'Teach the parrot', how: 'The parrot takes orders and sends them to you as JSON. Find what doesn’t fit, tell it so that it understands, and build a loop that always ends.',
  start(api) {
    const r = rounds(api, 4);
    const one = () => {
      const list = shuffle(REPLIES), bird = actor('parrot', 'talk'), talk = h('div', { class: 'kn-reply no-voice' }); let n = 0, got = 0; r.part(1, 'An order has a dish from the menu (ramen, udon or gyoza), and bowls, a whole number from 1 to 20. Tap the piece of the answer that doesn’t fit.');
      const show = () => { r.tell(got, `of ${list.length} at the first tap`); const [pieces, wrong, why] = list[n]; let miss = 0; bird.mood('talk'); const all = pieces.map((t, i) => { const b = h('button', { type: 'button', class: 'kn-line', onclick: () => { if (i !== wrong) { miss++; r.wrong(); b.disabled = true; return r.say('That piece is fine. Look again at what an order needs.'); } r.right(); if (!miss) got++; all.forEach((x) => { x.disabled = true; }); b.classList.add('wrong'); bird.mood('listen'); r.tell(got, `of ${list.length} at the first tap`); r.say(`Found it. ${why}`); n++; r.next(n < list.length ? 'Next answer' : 'Now tell the parrot', () => { r.row(); if (n < list.length) { r.say('Tap the piece that doesn’t fit.'); show(); } else { r.add(got >= 4 ? 3 : got >= 2 ? 2 : 1); two(); } }); } }, h('code', { text: t })); return b; }); talk.replaceChildren(h('small', { text: `Answer ${n + 1} of ${list.length}` }), ...all); };
      r.show(h('div', { class: 'kn-lesson' }, h('div', { class: 'kn-perch' }, bird), talk)); show();
    };
    const two = () => {
      const put = () => { const bird = actor('parrot', 'listen'), l = language(), exact = door.words[door[l][15][5]]; r.part(2, 'The parrot has sent this order. Your door turns it away. What do you write back?'); r.show(h('div', { class: 'kn-bar-top' }, tabs()), h('div', { class: 'kn-lesson' }, h('div', { class: 'kn-perch' }, bird), h('div', { class: 'kn-reply' }, h('small', { text: 'The answer of the AI' }), h('p', { class: 'kn-quote no-voice', text: door.boxes[5] })))); onLanguage(r.stage.firstChild, put);
        r.ask([['“Try again.”', 0], [`“That didn’t fit. ${exact}. Please send the JSON again.”`, 1], ['“That was wrong! You have to be more careful!”', 0]], (ok) => { r.stage.firstChild.remove(); bird.mood(ok ? 'proud' : 'listen'); if (ok) r.add(1); r.say(ok ? 'Exactly. Which part, what’s allowed, and what you want back. With that, the parrot can repair it.' : 'With that, the parrot doesn’t know what to repair. The message from the door says it all: which part, and what’s allowed.'); r.next('Build the loop', three); }); }; put();
    };
    const three = () => { r.part(3, 'Now put the loop together, from the first step to the last. Tap the steps in the right order.'); r.show(order(LOOP, { head: 'Your loop', right: r.right, wrong: r.wrong, done: (bad) => { r.add(bad === 0 ? 2 : bad < 3 ? 1 : 0); r.say('That’s the whole secret. Ask, check, and say what was wrong. And there’s always a way out at the end.'); r.next('One last thing', four); } })); };
    const four = () => { r.part(4, 'Three programs ask the AI again and again. Which one does the right thing when no answer ever fits?'); const shift = Math.floor(Math.random() * 3), put = () => { let miss = 0; r.row(); const list = LAST[language()], all = list.map((_, i) => list[(i + shift) % 3]).map(([text, ok, why]) => { const b = h('button', { type: 'button', class: 'kn-variant', 'aria-label': 'Choose this program', onclick: () => { if (!ok) { miss++; r.wrong(); b.classList.add('wrong'); b.disabled = true; return r.say(why); } r.right(); r.add(miss ? 1 : 2); b.classList.add('right'); all.forEach((x) => { x.disabled = true; }); r.say('Yes! Three tries, and then a loud, clear error. Somebody will see it and can help.'); r.next('See the result', () => r.end(8, 'The parrot has learned a lot', 'You understand each other', 'Check every answer of an AI. If it doesn’t fit, send back exactly what was wrong. Count the tries, and after the last one, raise a clear error instead of going on with nothing.')); } }); b.append(code(text)); return b; }); r.show(h('div', { class: 'kn-bar-top' }, tabs()), h('div', { class: 'kn-three no-voice' }, all)); }; put(); onLanguage(r.stage.firstChild, put); };
    one();
  },
});
