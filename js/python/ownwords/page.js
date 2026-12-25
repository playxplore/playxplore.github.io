// Python basics, level 9: a function has a name, takes arguments and gives back a value.
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, T, desk, lab, pairs, pair, prints, anatomy, repairs, frame, bench, real, colours, skinOf, pic, card, paper, arrow, at, text } from '../kit.js';

const FIRST = 'def stripes(colour, times):\n    for i in range(times):\n        band(colour)\n        band("black")\n\nstripes("gold", 2)\nstripes("red", 3)', bandsOf = (r) => skinOf(r).bands.length;
export async function build(root) {
  root.append(opening({
    title: 'Functions', light: 'evening', lede: 'Python doesn’t know the word `stripes`. The first four lines explain it, and from then on, one short line paints a whole pattern.',
    desk: { code: FIRST, label: 'A program with a function of its own', keep: 8, signs: '"()=,:_⇥', cls: 'main', quests: [
      { say: 'Press **Run**. Line 1 defines the function `stripes`. Lines 6 and 7 call it, each time with other arguments.', ok: (r) => !r.error && bandsOf(r) > 0 },
      { say: 'Call it once more. Write `stripes("white", 1)` below the last line.', ok: (r) => !r.error && bandsOf(r) === 12 },
      { say: 'Now delete all the calls and keep only the first four lines. What happens when you run it?', ok: (r) => !r.error && !r.halt && !r.events.length && r.vars.some(([n]) => n === 'stripes') },
      { say: 'Nothing at all: `def` only explains what to do, and nobody has called it. Write a call again, but forget an argument: `stripes("gold")`', ok: (r) => /missing 1 required/.test(r.error?.says || '') },
      { say: 'Give `times` a default value. Change line 1 to `def stripes(colour, times=4):`', ok: (r, code) => !r.error && bandsOf(r) > 0 && /times\s*=\s*\d+\s*\)\s*:/.test(code) },
    ], fin: 'With a default value, you can leave this argument out. Now write a function that paints your own pattern.' },
  }), sheet(
    words('def', 'parameter', 'argument', 'return', 'none', 'scope'),
    cinema('ownwords', 'Functions', 36),
    block('A function, taken apart', 'This is the first line of a function. It says what the function is called, and what it needs.', anatomy([['def', 1], [' '], ['ticket', 2], ['(', 0], ['age', 3], [')', 0], [':', 4]], [
      '**def** starts the definition. Python only remembers the function now, it doesn’t run it.', '**The name** is up to you. A good one says what the function does.', '**The parameter** is a variable that gets its value when somebody calls the function. There can be none, one or several.', '**The colon** opens the block. The indented lines below belong to the function.',
    ])),
    block('Python jumps in, and comes back', 'Press **Line by line** here. With every call, Python jumps into the function, and a box with its own variables opens. After `return`, the box is gone, and the call is replaced by the value.', desk({ code: 'def ticket(age):\n    if age < 14:\n        return 5\n    return 9\n\ntotal = ticket(36) + ticket(8)\nprint(total)', label: 'A program that works out ticket prices', keep: 7, signs: '"()=<>+:⇥' })),
    block('print is not return', 'This is what beginners mix up most. `print()` shows a value to a person. `return` hands it back to the program, so that the program can go on with it.', pairs(
      pair('def double(n):\n    print(n * 2)\n\nresult = double(4)\nprint(result)', prints('8\nNone'), 'With print'), pair('def double(n):\n    return n * 2\n\nresult = double(4)\nprint(result)', prints('8'), 'With return')), T('On the left, the 8 is on the screen, but it’s lost for the program. A function without `return` gives back `None`, Python’s word for “nothing here”.')),
    block('Order them, name them, or leave them out', 'Python fills the parameters from left to right. If you write the name of a parameter in front of the value, that’s a **keyword argument**, and the order doesn’t matter. A parameter with a **default value** can be left out. Tap the calls.', lab({ value: true, setup: 'def book(name, seats=2, row="A"):\n    return f"{name}: {seats} seats in row {row}"', code: 'book("Ana")', signs: '"()=,', ideas: ['book("Ana")', 'book("Ana", 4)', 'book("Ana", row="F")', 'book(seats=3, name="Omar")', 'book()'], says: {
      'book("Ana")': 'Only the name is given. The other two parameters take their default values.', 'book("Ana", 4)': 'From left to right: `name` gets `"Ana"`, and `seats` gets 4.', 'book("Ana", row="F")': 'With a keyword argument, you can skip `seats` and still choose the row.', 'book(seats=3, name="Omar")': 'Both have their names, so the order doesn’t matter.', 'book()': '`name` has no default value, so it can’t be left out.',
    } })),
    block('Three mistakes with functions', 'Run each program, read what comes out, and repair it.', repairs([
      { code: 'def double(n):\n    n * 2\n\nprint(double(4))', want: '8', good: 'Right. Python did the sum, but nobody handed it back. That’s the job of `return`.' },
      { code: 'def greeting():\n    return "Good evening!"\n\nprint(greeting)', want: 'Good evening!', good: 'Right. Without brackets, `greeting` is the function itself. The brackets call it.' },
      { code: 'def with_tip(bill):\n    total = bill + 5\n    return total\n\nwith_tip(40)\nprint(total)', want: '45', good: 'Right. The `total` inside the function is a **local variable**, and it’s gone when the function is over. Outside, you have to keep what comes back.' },
    ])),
    h('div', { class: 'block' }, testGame()),
    block('Three quick questions', null, questions('ownwords', [
      { q: 'What does this program print?', a: 1, pic: pic('A function add returns a plus b. Then the program prints add of 2 and 3', card(160, 44, ['def add(a, b):', '    return a + b', '', 'print(add(2, 3))'], 190, 16)), o: ['add(2, 3)', '5', 'Nothing'], why: 'The call is replaced by the value that the function returns.' },
      { q: 'What’s the value of x at the end?', a: 2, pic: pic('A function hello prints Hi. Then x gets the result of hello', card(160, 44, ['def hello():', '    print("Hi")', '', 'x = hello()'], 190, 16)), o: ['"Hi"', '0', 'None'], why: 'The function prints something, but it has no `return`. So it gives back `None`.' },
      { q: 'ticket(36) is a call. What do we call the 36?', a: 0, pic: pic('The number 36 goes into a box with the word ticket, and a 9 comes out', `${text(52, 98, '36', 'mono')}${arrow(76, 92, 30)}${at(118, 62, '<rect width="100" height="60" rx="8" fill="#2a1126"/><text class="py-t mono" x="50" y="36" text-anchor="middle" style="fill:#8fe6d4">ticket</text>')}${arrow(228, 92, 30)}${text(280, 98, '9', 'mono')}`), o: ['The argument', 'The parameter', 'The return value'], why: 'The parameter is the name in the definition, here `age`. The argument is the value in the call.' },
    ])), real('The ticket prices and the people are made up.')));
}

/* the game: write functions that pass every test */
const PARTS = [
  { say: 'Write a function `double` that gives back twice its argument. The first line is there already.', type: 'def double(n):\n    ', tests: [['double(4)', '8'], ['double(0)', '0'], ['double(2.5)', '5.0'], ['double("ha")', '"haha"']], model: 'def double(n):\n    return n * 2', good: 'It even works with a string, because `*` repeats it. The function doesn’t care what the value is, as long as it can be multiplied.' },
  { say: 'A cinema ticket costs 5 for everybody under 14, and 9 for all the others. Write `ticket(age)`.', type: 'def ticket(age):\n    ', tests: [['ticket(8)', '5'], ['ticket(13)', '5'], ['ticket(14)', '9'], ['ticket(70)', '9']], help: (g) => (g[0] === '5' && g[2] === '5' ? 'Look at 14: “under 14” doesn’t include 14 itself.' : ''), model: 'def ticket(age):\n    if age < 14:\n        return 5\n    return 9', good: 'The tests check the border, too. That’s where most mistakes hide.' },
  { say: '`total(prices)` gets a list of prices and gives back their sum. Use a loop.', type: 'def total(prices):\n    ', tests: [['total([4, 2, 3])', '9'], ['total([10])', '10'], ['total([])', '0']], help: (g) => (g[0] === '4' ? 'It stops after the first price. `return` ends the function at once, so it has to stand after the loop, not in it.' : g[2] === 'UnboundLocalError' || g[2] === 'NameError' ? 'What happens if the list is empty? Start with 0 before the loop.' : ''), model: 'def total(prices):\n    result = 0\n    for price in prices:\n        result = result + price\n    return result', good: 'Start with 0, add one price in every iteration, and return the sum after the loop. By the way, Python’s own `sum()` does the same.' },
  { say: '`greet(name)` says hi to friends. With `polite=True`, it sounds more formal. Give `polite` a default value.', type: 'def greet(name):\n    return f"Hi {name}!"', tests: [['greet("Ana")', '"Hi Ana!"'], ['greet("Omar", True)', '"Good evening, Omar."'], ['greet("Mei", polite=True)', '"Good evening, Mei."'], ['greet("Chen", polite=False)', '"Hi Chen!"']], help: (g) => (g[1] === 'TypeError' ? 'The function can only take one argument so far. Add `polite=False` in line 1.' : ''), model: 'def greet(name, polite=False):\n    if polite:\n        return f"Good evening, {name}."\n    return f"Hi {name}!"', good: 'Old calls with one argument still work. That’s why default values are so useful when a program grows.' },
  { say: 'A family pays together. Write `family(ages)`: it gets a list of ages and gives back the price for all of them. Let it call `ticket()`.', type: 'def ticket(age):\n    if age < 14:\n        return 5\n    return 9\n\ndef family(ages):\n    ', keep: 9, tests: [['family([36, 34, 8])', '23'], ['family([5])', '5'], ['family([])', '0']], check: (r, code) => (/ticket\s*\(/.test(code.slice(code.indexOf('def family'))) ? '' : 'The result is right, but `family` works out the prices again. Let it call `ticket()`: then there’s only one place to change when the prices go up.'), model: 'def ticket(age):\n    if age < 14:\n        return 5\n    return 9\n\ndef family(ages):\n    result = 0\n    for age in ages:\n        result = result + ticket(age)\n    return result', good: 'Small functions that call each other: that’s how big programs are built.' },
];
function testGame() {
  return game({ id: 'ownwords-tests', title: 'Pass every test', how: 'A function takes arguments and returns a value. Write five functions. The tests call each of them with different arguments, and real Python checks what comes back. That’s how programmers test their code at work, too.', start(api) {
    const f = frame(api, PARTS.length, 'Function'), part = (n) => { if (n === PARTS.length) return f.end(n, 'Every function passed!', 'All the tests pass, in the end', 'A function takes values through its **parameters** and hands one back with `return`. The call is replaced by this value. What a variable is called inside doesn’t matter outside.'); f.part(n + 1, PARTS[n].say); bench(f, { signs: '"()=<>+*:[]⇥', ...PARTS[n] }, () => part(n + 1), n === PARTS.length - 1); }; part(0);
  } });
}
