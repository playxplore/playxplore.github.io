// Python basics, level 1: a program is a list of statements. Everything on this page runs in real Python (js/python/py.js).
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, T, desk, strip, pairs, pair, anatomy, repairs, frame, trial, printed, skinOf, pic, card, paper, arrow } from '../kit.js';

const FIRST = 'print("Good morning!")\nband("gold")\nband("black")\nband("gold")', bandsOf = (r) => skinOf(r).bands.length, SIGNS = '"()';
export async function build(root) {
  root.append(opening({
    title: 'Your first program', lede: 'This python does exactly what you write, and nothing else. That’s how the language Python works, too. Here are four lines to begin with.',
    desk: { code: FIRST, label: 'Your first program', keep: 6, signs: SIGNS, cls: 'main', quests: [
      { say: 'Press **Run**, and watch the python.', ok: (r) => !r.error },
      { say: 'Change a colour in line 2, and run it again. It can be `"red"`, `"blue"`, `"green"` or `"white"`.', ok: (r, code) => !r.error && bandsOf(r) >= 3 && code.trim() !== FIRST },
      { say: 'Click behind the last line, press Enter, and write one more statement: `band("black")`', ok: (r) => !r.error && bandsOf(r) >= 4 },
      { say: 'Now break it. Take one quotation mark away, and run it. What does Python say?', ok: (r) => !!r.error },
      { say: 'Put the quotation mark back, and run it once more.', ok: (r) => !r.error },
    ], fin: 'That’s how programming goes: write, run, read, repair. Now make the python as colourful as you like.' },
  }), sheet(
    words('program', 'statement', 'function', 'argument', 'string', 'syntax'),
    cinema('hello', 'Your first program', 41),
    block('A function call, taken apart', 'Most lines in this course are built like this one. When something doesn’t work, look at these three things first.', anatomy([['print', 1, 'k-call'], ['(', 2], ['"Good morning!"', 3], [')', 2]], [
      '**The function** says what to do. `print` writes something on the screen, `band` gives the python one more band.', '**The brackets** call the function: do it now. There are always two of them, one to open and one to close.', '**The argument** is what the function gets. Here it’s a **string**: text between two quotation marks. Python prints it without the marks.',
    ]), T('Every Python in the world knows `print`. It doesn’t know `band` and `paint`: we wrote these two functions for this course, so that you can see what your programs do.')),
    block('From top to bottom', 'Python runs one statement after the other. It never looks ahead, and it never goes back by itself. The same three statements in another order give another result.', pairs(
      pair('band("red")\nband("white")\nband("black")', strip(['red', 'white', 'black'])), pair('band("black")\nband("white")\nband("red")', strip(['black', 'white', 'red'])))),
    block('Your cinema ticket is a program, too', 'The till in a cinema runs lines like these, for every guest. Choose another film and another seat, and print your own ticket.', desk({ code: 'print("CINEMA AURORA")\nprint("The Long Way Home")\nprint("Saturday, 8 pm")\nprint("Row F, seat 14")', label: 'A program that prints a cinema ticket', steps: false, keep: 5, signs: SIGNS, cls: 'ticket' })),
    block('Three errors that everybody gets', 'An error is nothing bad. Python stops and tells you the line and the kind of error. Run each of these lines, read the message, and repair it.', repairs([
      { code: 'print("See you tomorrow)', ok: (r) => /See you tomorrow/i.test(printed(r)), good: 'Right. A string needs a quotation mark at both ends. Without it, that’s a SyntaxError.' },
      { code: 'print("Almost there"', ok: (r) => /Almost there/i.test(printed(r)), good: 'Right. Every bracket that’s opened has to be closed again.' },
      { code: 'Print("Small letters count")', ok: (r) => /Small letters count/i.test(printed(r)), good: 'Right. For Python, `Print` and `print` are two different names, and it only knows the small one. That’s why it’s a NameError.' },
    ])),
    h('div', { class: 'block' }, orderGame()),
    block('Three quick questions', null, questions('hello', [
      { q: 'What does this program print last?', a: 2, pic: pic('A program with three lines: print one, print two, print three', card(160, 48, ['print("One")', 'print("Two")', 'print("Three")'], 176, 17)), o: ['One', 'All three at the same time', 'Three'], why: 'Python runs a program from top to bottom, so the last statement comes last.' },
      { q: 'Which of these lines works?', a: 1, pic: pic('A sheet of paper with the word Hello', card(92, 66, ['?'], 90, 22) + arrow(148, 92, 34) + paper(244, 66, ['Hello'], 100)), o: ['print(Hello)', 'print("Hello")', 'print "Hello"'], why: 'A string needs its quotation marks, and a function call needs its brackets.' },
      { q: 'Python says “\'(\' was never closed”. What do you do?', a: 0, pic: pic('A line without its closing bracket', card(160, 66, ['band("gold"'], 170, 19)), o: ['Look in that line for a missing bracket', 'Write the whole program again', 'Press Run a few more times'], why: 'It’s a SyntaxError. The message says what’s missing, and the number says in which line. One sign is enough to repair it.' },
    ])),
    T('The Python on this page is the real one, version 3.14. It runs inside your browser, with a project called Pyodide. What you type here stays on your device. Only `band()` and `paint()` are our own, and the cinema is made up.', 'source')));
}

/* the game: which line comes first? */
const PARTS = [
  { say: 'Put the lines in the right order, until your python looks like the one in the picture.', lines: ['band("red")', 'band("black")', 'band("cream")', 'band("black")'], goal: ['red', 'black', 'cream', 'black'], good: 'That’s it. The first statement paints the band behind the head, and every new one comes after it.' },
  { say: 'Three of these lines paint the python in the picture. The other two have a mistake. Leave them out.', lines: ['band("blue")', 'band("white")', 'band("blue")', 'band(blue)', 'band("white)'], many: 3, goal: ['blue', 'white', 'blue'], good: 'Good eyes. The argument is a string here, so it needs a quotation mark on both sides.' },
  { say: 'This one is a message for the neighbours. Put the lines in an order that makes sense.', lines: ['print("Dear neighbours,")', 'print("we have a party on Friday.")', 'print("Please come, too!")', 'print("Ana and Tom, 3rd floor")'], text: 'Dear neighbours,\nwe have a party on Friday.\nPlease come, too!\nAna and Tom, 3rd floor', miss: 'Python did what you told it, but nobody writes a message like that. Who is it for, and who wrote it?', good: 'That can go on the door. Python would have printed the other order just as gladly: it doesn’t know what makes sense.' },
  { say: 'Now without ready-made lines. The first two statements are there. Write the rest yourself, until the python looks like the one in the picture.', type: 'band("green")\nband("cream")\n', goal: ['green', 'cream', 'green', 'cream'], good: 'You wrote that yourself, and Python did it.' },
];
function orderGame() {
  return game({ id: 'hello-order', title: 'Put the program in order', how: 'Python runs a program from top to bottom, so the order of the statements matters. Tap the lines in the right order, and press Run. Tap a line in your program to take it out again. There are four parts.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => { if (n === PARTS.length) return f.end(n, 'Every statement in its place!', 'In order, in the end', 'Python runs the statements of a program from top to bottom, and it does exactly what they say. If a quotation mark or a bracket is missing, that’s a SyntaxError, and nothing runs at all.'); f.part(n + 1, PARTS[n].say); trial(f, { signs: SIGNS, ...PARTS[n] }, () => part(n + 1), n === PARTS.length - 1); }; part(0);
  } });
}
