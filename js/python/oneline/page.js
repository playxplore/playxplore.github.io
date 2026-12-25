// Python basics, level 12: a list comprehension makes a new list out of an old one, in one line.
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, T, lab, pairs, pair, prints, anatomy, frame, crowd, real, colours, pic, card, arrow } from '../kit.js';

const FIRST = 'numbers = [1, 2, 3]\nwidths = [n + 1 for n in numbers]\nprint(widths)\n\nfor w in widths:\n    band("gold", w)\n    band("black")', value = (r, n) => r.vars.find(([k]) => k === n)?.[2];
export async function build(root) {
  root.append(opening({
    title: 'List comprehensions', light: 'evening', lede: 'Line 2 takes a list, changes every number in it, and makes a new list. With a normal loop, that would take three lines.',
    desk: { code: FIRST, label: 'A program with a list comprehension', keep: 7, signs: '"()=[]*+<>%:', cls: 'main', quests: [
      { say: 'Press **Run**. The new list is printed, and every number becomes a golden band.', ok: (r) => !r.error && !!value(r, 'widths') },
      { say: 'Change line 2, so that every number is doubled.', ok: (r) => !r.error && value(r, 'widths') === '[2, 4, 6]' },
      { say: 'Add a filter: `[n * 2 for n in numbers if n > 1]`. Which number is left out?', ok: (r, code) => !r.error && /\bif\b/.test(code) && value(r, 'widths') !== '[2, 4, 6]' },
      { say: 'Now without a list to start with: `[n for n in range(1, 5)]`', ok: (r) => !r.error && value(r, 'widths') === '[1, 2, 3, 4]' },
    ], fin: 'Anything you can loop over works behind the `in`: a list, a string, a `range()`. Now make your own.' },
  }), sheet(
    words('comprehension', 'filter', 'expression', 'list'),
    cinema('oneline', 'List comprehensions', 39),
    block('A list comprehension, taken apart', 'Don’t read it from left to right. Start at the `for`.', anatomy([['[', 0], ['price * 2', 2], [' '], ['for price in prices', 1], [' '], ['if price < 10', 3], [']', 0]], [
      '**The loop** goes through the old list. In every iteration, `price` is the next item.', '**The expression** says what goes into the new list. It stands at the front.', '**The filter** is optional. Only items for which the condition is True get into the new list.',
    ])),
    block('The same as a loop', 'Tap a part, and see where it stands in the loop and where it stands in the comprehension.', twins()),
    block('Make a new list', 'The old list never changes. Tap the lines, or write your own.', lab({ value: true, given: { prices: [4, 12, 7, 30] }, code: '[p * 2 for p in prices]', signs: '"()[]{}<>*:', ideas: ['[p * 2 for p in prices]', '[p for p in prices if p < 10]', '[f"{p} euros" for p in prices]', '[p > 10 for p in prices]', 'sum([p for p in prices if p > 10])', '{p: p * 2 for p in prices}'], says: {
      '[p * 2 for p in prices]': 'Every price, doubled.', '[p for p in prices if p < 10]': 'Only a filter. The items themselves stay as they are.', '[f"{p} euros" for p in prices]': 'The new list can have another type: here it’s strings.', '[p > 10 for p in prices]': 'A condition at the front is no filter. You get True or False for every item.', 'sum([p for p in prices if p > 10])': 'Functions such as `sum()`, `len()` or `max()` can take the new list right away.', '{p: p * 2 for p in prices}': 'With curly brackets and a colon, you get a dictionary: a **dict comprehension**.',
    } })),
    block('When a loop is better', 'Short isn’t always good. If you have to read a line three times, write a loop. And if you only want to print something, you don’t need a new list at all.', pairs(
      pair('names = ["Ana", "Omar"]\nfor name in names:\n    print(f"Dear {name},")', prints('Dear Ana,\nDear Omar,'), 'Good: a loop that prints'), pair('names = ["Ana", "Omar"]\n[print(f"Dear {name},") for name in names]', prints('Dear Ana,\nDear Omar,'), 'Not good: it builds a list of None'))),
    h('div', { class: 'block' }, turnGame()),
    block('Three quick questions', null, questions('oneline', [
      { q: 'What does this line make?', a: 2, pic: pic('A list comprehension: n times n, for n in the list 1, 2, 3', card(160, 72, ['[n * n for n in [1, 2, 3]]'], 250, 17)), o: ['[1, 2, 3]', '[2, 4, 6]', '[1, 4, 9]'], why: 'Every number is multiplied by itself: 1, 4 and 9.' },
      { q: 'How many items does the new list have?', a: 1, pic: pic('A list comprehension: p for p in the list 5, 20, 8, if p is bigger than 6', card(160, 72, ['[p for p in [5, 20, 8] if p > 6]'], 270, 15)), o: ['1', '2', '3'], why: '5 doesn’t get through the filter. 20 and 8 do.' },
      { q: 'You want the length of every word in a list. Which line is right?', a: 0, pic: pic('Three words become three numbers: sun 3, sand 4, snake 5', card(92, 48, ['"sun"', '"sand"', '"snake"'], 104, 16) + arrow(156, 88, 30) + card(236, 48, ['3', '4', '5'], 70, 16)), o: ['[len(w) for w in words]', '[w for len(w) in words]', '[for w in words: len(w)]'], why: 'What goes into the new list stands at the front: `len(w)`. Then comes the loop.' },
    ])), real('The prices, orders and names are made up.')));
}

/* the same three parts in a loop and in a comprehension */
const PIECES = { loop: ['The loop', 'It goes through the old list, one item after the other.'], out: ['The expression', 'What goes into the new list. In the loop, it stands inside `append()`.'], sieve: ['The filter', 'Only what passes it gets into the new list.'] };
function twins() {
  const bit = (k, t) => h('span', { class: `py-bit b-${k}`, 'data-k': k }, colours(t)), row = (...kids) => h('span', { class: 'py-l' }, kids, '\n'), code = (...rows) => h('pre', { tabindex: 0 }, h('code', {}, rows));
  const long = code(row('cheap = []'), row(bit('loop', 'for price in prices:')), row('    ', bit('sieve', 'if price < 10:')), row('        cheap.append(', bit('out', 'price * 2'), ')')), short = code(row('cheap = [', bit('out', 'price * 2')), row('         ', bit('loop', 'for price in prices')), row('         ', bit('sieve', 'if price < 10'), ']')), tell = h('div', { 'aria-live': 'polite' });
  const all = Object.entries(PIECES).map(([k, [name]]) => h('button', { type: 'button', class: `py-idea b-${k}`, text: name, onclick: () => set(k) })), box = h('div', { class: 'py-twins' }, h('div', { class: 'py-ideas no-voice', role: 'group', 'aria-label': 'The parts' }, all), h('div', { class: 'py-two no-voice' }, h('figure', { class: 'py-listing' }, h('figcaption', { text: 'As a loop' }), long), h('figure', { class: 'py-listing' }, h('figcaption', { text: 'As a list comprehension' }), short)), tell);
  const set = (k) => { all.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(PIECES)[i] === k))); box.querySelectorAll('.py-bit').forEach((b) => b.classList.toggle('on', b.dataset.k === k)); tell.replaceChildren(T(PIECES[k][1])); }; set('loop'); return box;
}

/* the game: one line that turns one list into another, for two lists at once */
const say = (l) => `[${l.map((x) => (typeof x === 'string' ? `'${x}'` : x)).join(', ')}]`, must = (code, uses) => (uses.includes('ListComp') ? '' : 'The result is right, but do it with a list comprehension: `[… for … in …]`');
const PARTS = [
  { say: 'Double every price. Your line has to work for both lists.', type: 'print([p for p in prices])', guests: [{ prices: [3, 5, 8] }, { prices: [10, 1] }], want: (g) => say(g.prices.map((p) => p * 2)), model: 'print([p * 2 for p in prices])', good: 'The expression at the front decides what goes into the new list.' },
  { say: 'Which days were hotter than 30 degrees? Keep only those temperatures.', type: 'print([t for t in degrees])', guests: [{ degrees: [18, 31, 25, 36] }, { degrees: [30, 40, 12] }], want: (g) => say(g.degrees.filter((t) => t > 30)), model: 'print([t for t in degrees if t > 30])', good: 'With an `if` at the end, some of the items stay behind. 30 isn’t hotter than 30.' },
  { say: 'These names came in without capital letters. Repair them. For a string, `name.title()` does that.', type: '', guests: [{ names: ['ana', 'omar', 'mei'] }, { names: ['zoe'] }], want: (g) => say(g.names.map((n) => n[0].toUpperCase() + n.slice(1))), model: 'print([name.title() for name in names])', good: 'A method is fine at the front, too. The old list still has the small letters.' },
  { say: 'How long is each word? But leave out all the words with fewer than 4 letters.', type: '', guests: [{ words: ['sun', 'desert', 'sand', 'snake'] }, { words: ['hot', 'dune'] }], want: (g) => say(g.words.filter((w) => w.length >= 4).map((w) => w.length)), model: 'print([len(word) for word in words if len(word) >= 4])', good: 'Both at once: a filter at the end, and an expression at the front.' },
  { say: 'Every order is a dictionary now. Print the names of everything that costs less than 5.', type: '', guests: [{ orders: [{ name: 'tea', price: 3 }, { name: 'cake', price: 5 }, { name: 'mint', price: 1 }] }, { orders: [{ name: 'soup', price: 6 }] }], want: (g) => say(g.orders.filter((o) => o.price < 5).map((o) => o.name)), model: 'print([order["name"] for order in orders if order["price"] < 5])', good: 'A list of dictionaries is what most data from the internet looks like. This line is real work.' },
];
function turnGame() {
  return game({ id: 'oneline-turn', title: 'One list into another', how: 'A list comprehension goes through a list, changes the items, and filters them. Write one line for each of the five jobs. Python runs it with two different lists, so nobody can cheat.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => { if (n === PARTS.length) return f.end(n, 'One line was always enough!', 'All five lines work, in the end', '`[expression for item in items if condition]`: the loop goes through the old list, the condition filters, and the expression says what goes into the new one. If the line gets hard to read, write a loop.'); f.part(n + 1, PARTS[n].say); crowd(f, { signs: '"()[]<>=*.⇥', keep: 2, must, ...PARTS[n] }, () => part(n + 1), n === PARTS.length - 1); }; part(0);
  } });
}
