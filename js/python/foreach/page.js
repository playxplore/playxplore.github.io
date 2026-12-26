// Python basics, level 7: a for loop runs its block once for every item.
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, desk, lab, anatomy, pairs, pair, strip, tracks, frame, trial, skinOf, pic, card, real } from '../kit.js';

const FIRST = 'for colour in ["red", "gold", "green"]:\n    band(colour)\n    band("black")', bandsOf = (r) => skinOf(r).bands.map(([c]) => c);
export async function build(root) {
  root.append(opening({
    title: 'for loops', light: 'noon', lede: 'Three lines of code, and the python gets six bands. The loop runs its block again for every item in the list.',
    desk: { code: FIRST, label: 'A program with a loop', keep: 6, signs: '"()=[],:⇥', cls: 'main', quests: [
      { say: 'Press **Run**. How often does Python run line 3?', ok: (r) => !r.error },
      { say: 'Three times, once per item. Now **Line by line**: the variable `colour` gets the next item in every iteration.', ok: (r) => !r.error && r.steps.length > 0 },
      { say: 'Add two more colours to the list. You don’t have to change anything else.', ok: (r) => !r.error && bandsOf(r).length >= 10 },
      { say: 'Take the four spaces at the beginning of line 3 away. What happens to the black band?', ok: (r) => { const b = bandsOf(r); return !r.error && b.length > 2 && b.at(-1) === 'black' && b.filter((c) => c === 'black').length === 1; } },
      { say: 'It isn’t indented, so it’s not part of the loop any more and runs only once. Now let Python count. Line 1: `for n in range(5):` and line 2: `    band("gold", n + 1)`', ok: (r, code) => !r.error && /\brange\s*\(/.test(code) && skinOf(r).bands.some(([, w]) => w > 2) },
    ], fin: 'Each round makes the band wider. That’s a pattern you wouldn’t want to paint by hand.' },
  }), sheet(
    words('loop', 'iteration', 'block', 'range'),
    cinema('foreach', 'for loops', 35),
    block('A loop, taken apart', 'You can read it aloud, and it’s almost a sentence: for each guest in guests, do this.', anatomy([['for', 1, 'k-word'], [' guest', 2], [' in', 1, 'k-word'], [' guests', 3], [':', 4]], [
      '**for … in** says: take one item after the other.', '**The variable** in the middle is up to you. In every round it gets the next item.', '**The list** says what there is to go through. It can be long or short.', '**The colon** opens the block that belongs to the loop. It’s indented, just as it is below an `if`.',
    ])),
    block('Write it once', 'Both programs paint the same python. But what if you wanted 50 bands, or white instead of gold? On the right you change one single line.', pairs(
      pair('band("gold")\nband("black")\nband("gold")\nband("black")\nband("gold")\nband("black")\nband("gold")\nband("black")', strip(['gold', 'black', 'gold', 'black', 'gold', 'black', 'gold', 'black'])), pair('for i in range(4):\n    band("gold")\n    band("black")', strip(['gold', 'black', 'gold', 'black', 'gold', 'black', 'gold', 'black'])))),
    block('Adding up in a loop', 'How much is everything together? Start with 0 before the loop, and add one price in every iteration. You’ll see this pattern in almost every program.', tracks([
      ['total = 0', { total: '0' }], ['for price in [3, 5, 2]:', { total: '0', price: '3' }], ['    total = total + price', { total: '3', price: '3' }], ['for price in [3, 5, 2]:', { total: '3', price: '5' }], ['    total = total + price', { total: '8', price: '5' }], ['for price in [3, 5, 2]:', { total: '8', price: '2' }], ['    total = total + price', { total: '10', price: '2' }], ['print(total)', { total: '10', price: '2' }, '10'],
    ])),
    block('One message for each guest', 'The list can come from anywhere: from a file, from a form, or from you. Write down who you’d like to invite.', desk({ code: 'guests = ["Ana", "Omar", "Mei"]\nfor guest in guests:\n    print(f"Dear {guest}, see you on Friday!")\nprint(f"{len(guests)} messages are ready.")', label: 'A program that writes to every guest', keep: 5, signs: '"()=[]{},:⇥', cls: 'slip many' })),
    block('range() and enumerate()', '`range()` counts for you, without a list. It starts at 0 and stops before the number in the brackets. Here `list()` shows all the values at once.', lab({ value: true, code: 'list(range(5))', signs: '()-,', ideas: ['list(range(5))', 'list(range(1, 6))', 'list(range(0, 20, 5))', 'list(range(5, 0, -1))', 'sum(range(1, 101))', 'list(enumerate(["Ana", "Omar"]))'], says: {
      'list(range(5))': 'Five numbers, but the last one is 4. It’s the same as with the index of a list.', 'list(range(1, 6))': 'From 1 up to 6, and the 6 isn’t in it.', 'list(range(0, 20, 5))': 'The third number says how big the steps are.', 'list(range(5, 0, -1))': 'With −1 it counts down.', 'sum(range(1, 101))': 'All numbers from 1 to 100, added up. Without a loop, too: `sum()` does it for you.', 'list(enumerate(["Ana", "Omar"]))': 'The index and the item, together. In a loop you write `for i, name in enumerate(guests):`',
    } })),
    h('div', { class: 'block' }, shortGame()),
    block('Three quick questions', null, questions('foreach', [
      { q: 'How often does this program print “Knock”?', a: 0, pic: pic('A loop with range 3 that prints Knock', card(160, 56, ['for i in range(3):', '    print("Knock")'], 212, 16)), o: ['3 times', '4 times', 'Once'], why: 'range(3) gives 0, 1 and 2. That makes three rounds.' },
      { q: 'What does this program print at the end?', a: 1, pic: pic('A loop that adds up the numbers 1, 2 and 3', card(160, 36, ['total = 0', 'for n in [1, 2, 3]:', '    total = total + n', 'print(total)'], 226, 15.5)), o: ['3', '6', '1, 2 and 3'], why: '0 and 1 make 1, and 2 more make 3, and 3 more make 6.' },
      { q: 'When does this program print “Done”?', a: 1, pic: pic('A loop that prints every dish on the menu. Below it, not indented, it prints Done', card(160, 46, ['for dish in menu:', '    print(dish)', 'print("Done")'], 196, 16)), o: ['After every dish', 'Once, at the very end', 'Before the first dish'], why: 'It isn’t indented, so it doesn’t belong to the loop. It runs when the loop is over.' },
    ])), real('The guests and the prices are made up.')));
}

/* the game: the same python with fewer lines */
const short = (most) => (r, code) => { const n = code.split('\n').filter((l) => l.trim() && !/^\s*#/.test(l)).length; return n > most ? `Your program has ${n} lines. It works with ${most} lines, too. Which ones are the same?` : ''; };
const many = (n, ...list) => Array.from({ length: n }, () => list).flat();
const PARTS = [
  { say: 'The loop is there already, but it doesn’t run often enough. Change it, until your python looks like the one in the picture.', type: 'for i in range(2):\n    band("gold")\n    band("black")', goal: many(5, 'gold', 'black'), most: 3, model: 'for i in range(5):\n    band("gold")\n    band("black")', good: 'One number, and the python is painted. It would work with 500 bands, too.' },
  { say: 'These bands all have different colours, with a black one after each. Three lines are enough.', type: 'for colour in ["red", "blue"]:\n    band(colour)\n    band("black")', goal: ['red', 'black', 'blue', 'black', 'green', 'black', 'white', 'black'], most: 3, model: 'for colour in ["red", "blue", "green", "white"]:\n    band(colour)\n    band("black")', good: 'What changes stands in the list. What always stays the same stands in the loop.' },
  { say: 'White at both ends, red and black in between, four times. Which lines are indented, and which ones aren’t? Five lines are enough.', type: 'band("white")\nfor i in range(4):\n    band("red")\n', goal: ['white', ...many(4, 'red', 'black'), 'white'], most: 5, model: 'band("white")\nfor i in range(4):\n    band("red")\n    band("black")\nband("white")', good: 'Before the loop, in the loop, after the loop: the indentation decides.' },
  { say: 'The green bands get wider and wider: 1, 2, 3 and 4. There’s a cream one after each. Write the whole loop yourself, with three lines at most.', type: '', goal: [1, 2, 3, 4].flatMap((n) => [...Array(n).fill('green'), 'cream']), most: 3, model: 'for n in range(1, 5):\n    band("green", n)\n    band("cream")', good: 'You’ve used the loop variable for the width. That’s the trick behind many patterns.' },
];
function shortGame() {
  return game({ id: 'foreach-short', title: 'The same pattern, with fewer lines', how: 'A for loop runs its block once for every item. Paint the python in the picture with a loop. There’s a limit for the lines, so writing down every single band won’t work. There are four parts.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => { if (n === PARTS.length) return f.end(n, 'Few lines, long pythons!', 'You got the loops to work', 'A for loop runs the same block for every item. What changes stands in the list or comes from `range()`, and the indented block is written only once.'); const p = PARTS[n]; f.part(n + 1, p.say); trial(f, { signs: '"()=[],:+⇥', keep: 5, ...p, check: (r, code) => (r.error ? '' : short(p.most)(r, code)) }, () => part(n + 1), n === PARTS.length - 1); }; part(0);
  } });
}
