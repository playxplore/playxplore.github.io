// Python basics, level 2: a variable is a name for a value, and it can get another value later.
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, T, pairs, pair, prints, anatomy, repairs, frame, trial, tracks, listing, run, printed, skinOf, pic, card, paper, at, text, real } from '../kit.js';
import { threads } from '../threads.js';

const FIRST = 'main = "turquoise"\nstripe = "black"\nband(main)\nband(stripe)\nband(main)\nband(stripe)', bandsOf = (r) => skinOf(r).bands.map(([c]) => c), refers = (v) => (r) => r.vars.some(([, , t]) => t === v);
export async function build(root) {
  root.append(opening({
    title: 'Variables', lede: 'Four bands, two colours, and each colour is written only once. The variables `main` and `stripe` stand for them.',
    desk: { code: FIRST, label: 'A program with two variables', keep: 7, signs: '"()=', cls: 'main', quests: [
      { say: 'Press **Run**. Each colour stands only once in this program, in the first two lines.', ok: (r) => !r.error },
      { say: 'Change only the colour in line 1. How many bands get the new one?', ok: (r) => !r.error && bandsOf(r)[0] && bandsOf(r)[0] !== 'turquoise' },
      { say: 'Now press **Line by line**. You see every variable and its value.', ok: (r) => !r.error && r.steps.length > 0 },
      { say: 'A variable can get a new value on the way. Write `main = "gold"` between line 4 and line 5.', ok: (r, code) => !r.error && (code.match(/^main\s*=/gm) || []).length > 1 },
      { say: 'Misspell one of the names, for example `band(strip)`. What does Python ask you?', ok: (r) => /^NameError/.test(r.error?.says || '') },
    ], fin: 'Repair it, and play on. A variable can stand for anything: a colour, a number, a whole sentence.' },
  }), sheet(
    words('variable', 'value', 'assignment', 'string'),
    cinema('names', 'Variables', 35),
    block('An assignment, taken apart', 'Read this line from right to left: there’s a value, and it gets a name.', anatomy([['main', 1], [' = ', 2], ['"turquoise"', 3]], [
      '**The variable** is a name that you choose. It has no quotation marks.', '**The sign =** is the assignment. It ties the name to the value. It doesn’t ask if both sides are equal, as it does in maths.', '**The value** is what the variable refers to. Here it’s a string. It can also be a number, or later a whole list.',
    ])),
    block('With quotation marks, or without?', 'A word in quotation marks is a string, and Python takes it as it is. A word without them is a variable, and Python looks up its value.', pairs(
      pair('colour = "gold"\nprint(colour)', prints('gold')), pair('colour = "gold"\nprint("colour")', prints('colour')))),
    block('A variable can change', 'There’s a travel card with 20 on it, and every ride costs 3. Python works out the right side first. Then it assigns the result to the variable, and the old value is gone.', tracks([
      ['card = 20', { card: '20' }], ['card = card - 3', { card: '17' }], ['card = card - 3', { card: '14' }], ['card = card + 10', { card: '24' }], ['print(card)', { card: '24' }, '24'],
    ]), T('In a maths lesson, `card = card - 3` would be nonsense. In Python it’s one of the most useful lines there are.')),
    block('Two variables, one value', 'What happens to `stripe` when `main` gets another colour? Run the lines one after the other, and watch the threads.', tied()),
    block('How to name a variable', 'Letters, digits and underscores are allowed, and nothing else. A good name also says what the value means: `price_per_night` helps you more than `x`. These three lines don’t work. Repair them.', repairs([
      { code: 'first name = "Ana"', ok: refers('"Ana"'), good: 'Right. The name of a variable is one single word, so an underscore takes the place of the space.' },
      { code: '2nd_colour = "red"', ok: refers('"red"'), good: 'Right. Digits are allowed in a name, but not at its beginning.' },
      { code: 'city = Pune', ok: refers('"Pune"'), good: 'Right. Without quotation marks, Python looks for a variable that’s called `Pune`.' },
    ])),
    h('div', { class: 'block' }, tieGame()),
    block('Three quick questions', null, questions('names', [
      { q: 'What does this program print?', a: 2, pic: pic('A program: tea gets the value 3, then the value 5, then tea is printed', card(160, 48, ['tea = 3', 'tea = 5', 'print(tea)'], 150, 17)), o: ['3', '8', '5'], why: 'The second assignment gives the variable a new value, and the old one is gone.' },
      { q: 'Which line makes a variable city with the string Pune?', a: 1, pic: pic('A tag with the word city, tied to a sheet of paper with the word Pune', `<path fill="none" stroke="#2a1126" stroke-width="2.5" d="M131 86C150 104 164 104 184 88"/>${at(48, 66, TAG(90, 'city'))}${paper(236, 66, ['"Pune"'], 104)}`), o: ['"city" = Pune', 'city = "Pune"', 'Pune = "city"'], why: 'The variable stands on the left, without quotation marks. The string stands on the right, with them.' },
      { q: 'Python says “name \'prise\' is not defined”. What’s wrong here?', a: 0, pic: pic('A program: price gets the value 12, then prise is printed', card(160, 58, ['price = 12', 'print(prise)'], 170, 17)), o: ['The variable is spelled in two different ways', 'The number 12 is too big', 'There’s no string in this program'], why: 'It’s price in line 1 and prise in line 2. For Python these are two different names.' },
    ])), real('The travel card and its prices are made up.')));
}
// a tag with a name on it, for a small picture. Its hole is at (width - 7, 20)
function TAG(w, name) { return `<path fill="#f3bd72" stroke="#2a1126" stroke-width="2" stroke-linejoin="round" d="M4 1H${w - 14}L${w} 12V28L${w - 14} 39H4a3 3 0 0 1 -3 -3V4a3 3 0 0 1 3 -3z"/><circle cx="${w - 7}" cy="20" r="4" fill="#fff3dc" stroke="#2a1126" stroke-width="2"/>${text((w - 14) / 2 + 1, 26.5, name, 'mono')}`; }

/* two variables on threads: what they refer to after each line */
const LINES = ['main = "gold"', 'stripe = main', 'main = "red"'], SAYS = [
  '', 'There’s a value, `"gold"`, and the variable `main` refers to it.', 'Python looks up what `main` refers to, and ties `stripe` to the same value. Nothing is copied. One value has two names now.',
  'A new value comes in, and `main` moves over to it. Nobody has touched `stripe`, so it still refers to `"gold"`.',
];
function tied() {
  const board = threads({ names: ['main', 'stripe'], values: ['"gold"', '"red"'] }), code = listing(LINES.join('\n')), tell = h('div', { 'aria-live': 'polite' }), rows = [...code.querySelectorAll('.py-l')]; let step = 0;
  const draw = () => { rows.forEach((r, i) => { r.classList.toggle('done', i < step); r.classList.toggle('lit', i === step - 1); }); tell.replaceChildren(T(SAYS[step])); press.textContent = step < 3 ? 'Run the next line' : 'Start again'; };
  const go = () => { step = step === 3 ? 1 : step + 1; draw(); if (step === 1) { board.loose('stripe'); board.fresh(); return board.tie('main', 0); } return step === 2 ? board.tie('stripe', 0) : board.tie('main', 1); }, press = btn('Run the next line', go);
  requestAnimationFrame(() => setTimeout(go, 60)); draw(); return h('div', { class: 'py-tied' }, code, board, h('div', { class: 'py-tell' }, tell, press));
}

/* the game: be Python, and tie every variable to its value */
// steps: [the variable that changes (null: something is printed), which value, a hint]
const PARTS = [
  { say: 'You’re Python now. Go through the program line by line. Tap the variable that the line changes, then the value it gets.', code: 'colour = "gold"\ncolour = "black"\nprint(colour)', values: ['"black"', '"gold"'], steps: [['colour', 1, 'The value stands on the right of the `=`.'], ['colour', 0, 'The value stands on the right of the `=`.'], [null, 0, 'Follow the thread that starts at `colour`.']], good: 'A variable has only one value at a time. The last assignment counts.' },
  { say: 'Two variables. In line 2 there’s a variable on the right side, too. What does it refer to in this moment?', code: 'first = "red"\nsecond = first\nfirst = "blue"\nprint(second)', values: ['"red"', '"blue"'], steps: [['first', 0, 'The value stands on the right of the `=`.'], ['second', 0, 'On the right stands `first`. Follow its thread: that’s the value.'], ['first', 1, 'The value stands on the right of the `=`.'], [null, 0, 'Follow the thread that starts at `second`.']], good: '`second` got the value that `first` had in line 2. What happens to `first` later doesn’t matter to it.' },
  { say: 'Now with numbers. Python works out the right side first, and then it ties the variable to the result.', code: 'price = 10\nprice = price + 5\ntotal = price * 2\nprice = 8\nprint(total)', values: ['8', '30', '10', '16', '15'], steps: [['price', 2, 'Just take the number on the right.'], ['price', 4, 'What’s `price` right now? Then add 5.'], ['total', 1, 'What’s `price` right now? The sign `*` means times.'], ['price', 0, 'Just take the number on the right.'], [null, 1, 'Follow the thread that starts at `total`.']], good: '`total` was worked out in line 3, and it stays 30. It isn’t worked out again just because `price` changes later.' },
  { say: 'Somebody wants to swap the two drinks. Does it work? Run it, line by line.', code: 'left = "tea"\nright = "coffee"\nleft = right\nright = left\nprint(left, right)', values: ['"tea"', '"coffee"'], steps: [['left', 0, 'The value stands on the right of the `=`.'], ['right', 1, 'The value stands on the right of the `=`.'], ['left', 1, 'On the right stands `right`. Follow its thread.'], ['right', 1, 'On the right stands `left`. What does it refer to now?'], [null, 1, 'Follow both threads. Where do they end?']], good: 'It doesn’t work: after line 3, both variables refer to `"coffee"`, and nobody refers to `"tea"` any more.' },
  { say: 'Repair the swap, so that it prints `coffee tea`. Keep the first value in a third variable before `left` gets a new one.', type: 'left = "tea"\nright = "coffee"\nleft = right\nright = left\nprint(left, right)', signs: '"()=_', keep: 7, text: 'coffee tea',
    async check(r, code) { if (printed(r).trim() !== 'coffee tea') return ''; const again = await run(code.replace('"tea"', '"milk"')); return printed(again).trim() === 'coffee milk' ? '' : 'It prints the right words, but only because you wrote them in yourself. Let the variables do it, so that it also works with milk.'; },
    miss: 'Not swapped yet. Where does the tea go? A third variable has to refer to it before `left` gets a new value.', good: 'Now it’s swapped, and it works with every other drink as well. In Python there’s even a short way: `left, right = right, left`' },
];
function trace(f, p, done) {
  const names = [...new Set(p.steps.map(([n]) => n).filter(Boolean))], code = listing(p.code), rows = [...code.querySelectorAll('.py-l')], ask = h('p', { role: 'status' }), out = h('div', {}); let step = 0, name = null, busy = false;
  const board = threads({ names, values: [...p.values], tap: { name: (n) => { if (busy) return; if (!p.steps[step][0]) return f.say('This line changes no variable. It prints one. Tap the value that comes out.', 'no'); name = n; board.choose(n); }, value: (i) => pick(i) } });
  const draw = () => { rows.forEach((r, i) => { r.classList.toggle('done', i < step); r.classList.toggle('lit', i === step); }); const s = p.steps[step]; ask.textContent = s ? `Line ${step + 1}: ${s[0] ? 'which variable, and which value?' : 'which value does it print?'}` : 'That was the last line.'; name = names.length === 1 && s?.[0] ? names[0] : null; board.choose(name); board.mark(-1); };
  const pick = async (i) => {
    if (busy) return; const [n, v, hint] = p.steps[step]; if (n && !name) return f.say('First tap the variable that changes. It stands on the left of the `=`.', 'no');
    if (n && name !== n) { board.choose(null); name = null; return f.lose(`This line changes the variable on the left of the \`=\`. That’s \`${n}\`.`); } if (i !== v) { board.mark(i, 'wrong'); return f.lose(hint); }
    busy = true; f.say(''); f.good(); board.mark(i, 'right'); if (n) await board.tie(n, i); step++; busy = false; if (!board.isConnected) return; if (step < p.steps.length) return draw();
    board.lock(true); draw(); const r = await run(p.code); if (!board.isConnected) return; out.replaceChildren(prints(printed(r).trim())); f.win(p.good); f.next('Next one', done);
  };
  draw(); f.show(h('div', { class: 'py-tied' }, code, board, h('div', { class: 'py-tell' }, ask, out)));
}
function tieGame() {
  return game({ id: 'names-tie', title: 'Be Python', how: 'A variable refers to a value. In this game, you see that as a thread. Go through each program line by line, and tie every variable to its value. In the last part, you repair a program yourself.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => { if (n === PARTS.length) return f.end(n, 'You run programs in your head!', 'You found every value in the end', 'A variable is a name that refers to a value. An assignment works out the right side first, then it ties the name on the left to the result. Nothing is copied, and other variables don’t change with it.'); f.part(n + 1, PARTS[n].say); (PARTS[n].steps ? trace : trial)(f, PARTS[n], () => part(n + 1), n === PARTS.length - 1); }; part(0);
  } });
}
