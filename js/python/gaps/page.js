// Python basics, level 4: a program asks for something, and puts the answer into its sentences.
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, T, desk, lab, anatomy, frame, crowd, printed, pic, card, paper, arrow, at, text, real } from '../kit.js';

const FIRST = 'name = input("What’s your name? ")\nprint(f"Hello, {name}!")\nprint(f"There are {len(name)} letters in it.")\nband("gold", len(name))\nband("black")'.replace('’', "'"), asked = (r) => r.events.filter((e) => e.k === 'in');
export async function build(root) {
  root.append(opening({
    title: 'input() and f-strings', lede: 'This program asks for a name and uses it in its sentences. It also paints a band that’s as long as the name.',
    desk: { code: FIRST, label: 'A program that asks for a name', keep: 7, signs: '"()={}', cls: 'main', quests: [
      { say: 'Press **Run**, and answer the question.', ok: (r) => !r.error && asked(r).length > 0 },
      { say: 'Run it again with a longer name. `len()` counts the characters of a string, so the golden band gets longer, too.', ok: (r) => !r.error && asked(r)[0]?.v.length > 5 },
      { say: 'Take the `f` in line 2 away, and run it. What’s different in the first sentence?', ok: (r) => !r.error && /\{name\}/.test(printed(r)) },
      { say: 'Put the `f` back. Then add two lines: `town = input("Where do you live? ")` and `print(f"{town} is lovely.")`', ok: (r) => !r.error && asked(r).length > 1 && printed(r).includes(asked(r)[1].v) },
    ], fin: 'Now your program talks with people. Let it ask whatever you like.' },
  }), sheet(
    words('input', 'fstring', 'string', 'expression'),
    cinema('gaps', 'input() and f-strings', 40),
    block('An f-string, taken apart', 'You could join the pieces with plus signs. With an f-string it’s shorter, and you can read it like a sentence.', anatomy([['f', 1, 'k-text'], ['"Hello, ', 2, 'k-text'], ['{name}', 3, 'k-gap'], ['!"', 2, 'k-text']], [
      '**The f** stands right before the quotation mark. It makes this string an f-string.', '**The text** between the quotation marks stays as it is.', '**The curly brackets** hold a variable. Python puts in its value.',
    ])),
    block('One invitation for all your guests', 'The sentences are written once. Only the three variables at the top change. Write it for somebody you know.', desk({ code: 'guest = "Meera"\nday = "Friday"\nseats = 4\nprint(f"Dear {guest},")\nprint(f"your table for {seats} is booked.")\nprint(f"See you on {day}!")', label: 'A program that writes an invitation', keep: 6, signs: '"()={}', cls: 'slip' })),
    block('Any expression fits in', 'An **expression** is anything that Python can work out to a value. All of them can stand in the curly brackets. These two variables are already there. Tap the lines, or write your own.', lab({ value: true, given: { cups: 3, price: 4.5 }, code: 'f"{cups} cups of tea"', signs: '"(){}*:', ideas: ['f"{cups} cups of tea"', 'f"That makes {cups * price}"', 'f"That makes {cups * price:.2f}"', 'f"{cups} times: {\'thanks! \' * cups}"'], says: {
      'f"{cups} cups of tea"': 'An f-string converts the number by itself. You don’t need `str()` here.', 'f"That makes {cups * price}"': 'Python works out the expression first, and then puts the result into the string.', 'f"That makes {cups * price:.2f}"': '`:.2f` is a **format specifier**. It says: two digits behind the decimal point, as it should be for a price.', 'f"{cups} times: {\'thanks! \' * cups}"': 'Even a string times a number fits in. Inside the curly brackets we use single quotation marks, so that it’s easier to read.',
    } })),
    block('input() always returns a string', '`input()` doesn’t look at what somebody types. An age, a price, a name: it’s always a string, until you convert it.', desk({ code: 'age = input("How old are you? ")\nprint(f"Next year you turn {age + 1}.")', label: 'A program that asks for your age', keep: 3, signs: '"()={}+', quests: [
      { say: 'Run it, and type your age. What does Python say?', ok: (r) => !!r.error },
      { say: 'Convert the answer to an int. Write `int(` before `input`, and one more `)` at the end of line 1.', ok: (r) => !r.error && asked(r).length > 0 && printed(r).includes(String(+asked(r)[0].v + 1)) },
    ], fin: 'That’s right. You’ll see this pattern, `int(input(…))`, again and again.' })),
    h('div', { class: 'block' }, guestGame()),
    block('Three quick questions', null, questions('gaps', [
      { q: 'What does this program print?', a: 1, pic: pic('A program: city is Pune, then a string without an f is printed', card(160, 58, ['city = "Pune"', 'print("I like {city}")'], 240, 16)), o: ['I like Pune', 'I like {city}', 'An error'], why: 'The f is missing, so it’s an ordinary string. Python prints the curly brackets as they are.' },
      { q: 'Somebody types a 5. What’s the value of n?', a: 1, pic: pic('A program that asks how many, and an answer: 5', card(160, 48, ['n = input("How many? ")'], 246, 16) + paper(160, 108, ['How many? 5'], 150)), o: ['The number 5', 'The string "5"', 'The whole question'], why: 'input() always returns a string. With int() you convert it to a number.' },
      { q: 'Which line prints “3 cups: 12”?', a: 0, pic: pic('Two variables: cups is 3, price is 4', card(160, 58, ['cups = 3', 'price = 4'], 150, 18)), o: ['print(f"{cups} cups: {cups * price}")', 'print("cups cups: cups * price")', 'print(f"3 cups: {12 * price}")'], why: 'Python works out the expression in each pair of curly brackets, and puts the result into the string.' },
    ])), real('The guests, their seats and the prices are made up.')));
}

/* the game: one line that is right for every guest */
const PARTS = [
  { say: 'This line is right for Ana, but not for the others. Turn it into an f-string with the two variables.', type: 'print("Welcome, Ana! Your seat is F7.")', guests: [{ name: 'Ana', seat: 'F7' }, { name: 'Ravi', seat: 'C2' }, { name: 'Mei', seat: 'K11' }], want: (g) => `Welcome, ${g.name}! Your seat is ${g.seat}.`, model: 'print(f"Welcome, {name}! Your seat is {seat}.")', good: 'One line, and it’s right for everybody.' },
  { say: 'A tiny sign is missing in this one. Run it, and look closely at what comes out.', type: 'print("Hi {name}, your taxi comes in {minutes} minutes.")', guests: [{ name: 'Omar', minutes: 5 }, { name: 'Julia', minutes: 12 }, { name: 'Chen', minutes: 2 }], want: (g) => `Hi ${g.name}, your taxi comes in ${g.minutes} minutes.`, model: 'print(f"Hi {name}, your taxi comes in {minutes} minutes.")', good: 'It was the f. Without it, it’s an ordinary string, and Python doesn’t look into the curly brackets.' },
  { say: 'A receipt. Add one more pair of curly brackets: Python has to calculate there, with two digits behind the decimal point: `:.2f`', type: 'print(f"{item} for {count}: ")', guests: [{ item: 'Tea', count: 3, price: 2.5 }, { item: 'Cake', count: 2, price: 4 }, { item: 'Water', count: 5, price: 1.2 }], want: (g) => `${g.item} for ${g.count}: ${(g.count * g.price).toFixed(2)}`, model: 'print(f"{item} for {count}: {count * price:.2f}")', good: 'It’s a real receipt now. Python calculated all three.' },
  { say: 'Now write the whole line yourself. Look at the two temperatures: how do you get the last number?', type: '', guests: [{ city: 'Pune', today: 31, yesterday: 28 }, { city: 'Oslo', today: -2, yesterday: -5 }, { city: 'Lima', today: 22, yesterday: 21 }], want: (g) => `${g.city}: ${g.today} degrees, ${g.today - g.yesterday} more than yesterday`, model: 'print(f"{city}: {today} degrees, {today - yesterday} more than yesterday")', good: 'You wrote a line that will still be right tomorrow.' },
];
function guestGame() {
  return game({ id: 'gaps-guests', title: 'One line for every guest', how: 'An f-string puts the values of variables into a text. In each of the four parts, your line runs three times, with other values in the variables. It has to be right for every row of the table.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => { if (n === PARTS.length) return f.end(n, 'Right for every guest!', 'Everybody got the right words, in the end', 'An f-string holds expressions in curly brackets, and Python puts in their values when the line runs. So you write the text once, and it’s right for every value.'); f.part(n + 1, PARTS[n].say); crowd(f, { signs: '"(){}*-:.', ...PARTS[n] }, () => part(n + 1), n === PARTS.length - 1); }; part(0);
  } });
}
