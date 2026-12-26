// Python basics, level 6: a list keeps many values in order, and an index gets one of them.
import '../words.js';
import { h, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, desk, lab, repairs, frame, run, wait, editor, errorBox, listing, printed, shelf, skinOf, compare, py, colours, pic, card, paper, real } from '../kit.js';

const FIRST = 'skin = ["gold", "black", "red"]\nband(skin[0])\nband(skin[1])\nband(skin[2])\nprint(len(skin))', bandsOf = (r) => skinOf(r).bands.map(([c]) => c);
export async function build(root) {
  root.append(opening({
    title: 'Lists', light: 'noon', lede: 'Three colours, and only one variable: `skin` is a list. With an index in square brackets you get back a single colour.',
    desk: { code: FIRST, label: 'A program with a list of colours', keep: 7, signs: '"()=[].,-', cls: 'main', quests: [
      { say: 'Press **Run**. Which index does the first colour have?', ok: (r) => !r.error },
      { say: 'Write `skin[-1]` instead of `skin[2]`. What does Python give you now?', ok: (r, code) => !r.error && /skin\[\s*-1\s*\]/.test(code) },
      { say: 'It was the last item again. Now add a line below line 1: `skin.append("blue")`', ok: (r, code) => !r.error && /\.append\(/.test(code) && /4/.test(printed(r)) },
      { say: 'The list has four items now, and the last one is blue. Ask for one that isn’t there: `band(skin[9])`', ok: (r) => /^IndexError/.test(r.error?.says || '') },
      { say: 'Take that line out again. Then change the first item with a new line below line 1: `skin[0] = "white"`', ok: (r, code) => !r.error && /^skin\[\s*0\s*\]\s*=/m.test(code) && bandsOf(r)[0] !== 'gold' },
    ], fin: 'You can read items, add them, and change them. That’s most of what you need.' },
  }), sheet(
    words('list', 'item', 'index', 'method', 'slice'),
    cinema('lists', 'Lists', 38),
    block('The index starts at 0', 'The first item has index 0, so the last index is always one less than the length. From the back, it’s −1, −2, −3. Tap a band.', numbers()),
    block('A list can change', 'Press **Line by line** here, and watch the shopping list. Functions such as `append` belong to the list, so they stand behind it, with a dot between them. They’re called **methods**.', desk({ code: 'shopping = ["bread", "milk", "eggs"]\nshopping.append("coffee")\nshopping.remove("milk")\nshopping[0] = "rice"\nprint(shopping)\nprint(len(shopping), "things to buy")', label: 'A program with a shopping list', keep: 6, signs: '"()=[].,', note: 'When Python prints a list, it uses single quotation marks. You can write strings that way, too: `\'rice\'` and `"rice"` are the same.' })),
    block('Ask a list', 'Is somebody on the guest list? Who’s first, who’s last, and how many are there? Tap the lines, or write your own.', lab({ value: true, given: { guests: ['Ana', 'Omar', 'Mei', 'Raj'] }, code: '"Omar" in guests', signs: '"()[]:-+', ideas: ['"Omar" in guests', '"omar" in guests', 'guests[0]', 'guests[-1]', 'guests[4]', 'guests[0:2]', 'guests[::-1]', 'len(guests)', 'sorted(guests)'], says: {
      '"Omar" in guests': '`in` checks if an item is in the list.', '"omar" in guests': 'With a small o it’s another string, and that one isn’t in the list.', 'guests[0]': 'The first item has index 0.', 'guests[-1]': 'The last item, no matter how long the list is.', 'guests[4]': 'There are four guests, but the index goes from 0 to 3.', 'guests[0:2]': 'That’s a **slice**: from index 0 up to index 2, and index 2 isn’t included.', 'guests[::-1]': 'A slice with the step −1: a new list in reverse order.', 'len(guests)': '`len()` counts the items of a list, just as it counts the characters of a string.', 'sorted(guests)': 'A new list in alphabetical order. The old one stays as it is.',
    } })),
    block('Three programs with a mistake', 'One of them doesn’t even raise an error. It just does something else than you’d think.', repairs([
      { code: 'days = ["Mon", "Tue" "Wed"]\nprint(len(days))', want: '3', good: 'Right. Without the comma, Python joins the two strings: `"TueWed"`. It doesn’t complain, so this mistake is hard to find.' },
      { code: 'names = ["Ana", "Omar"]\nprint(names[2])', want: 'Omar', good: 'Right. Omar is the second item, so his index is 1.' },
      { code: 'cart = []\ncart.append("tea", "milk")\nprint(cart)', want: "['tea', 'milk']", ok: (r) => printed(r).trim().replace(/"/g, "'") === "['tea', 'milk']", good: 'Right. `append()` takes one argument, so it adds one item at a time.' },
    ])),
    h('div', { class: 'block' }, changeGame()),
    block('Three quick questions', null, questions('lists', [
      { q: 'What does this program print?', a: 1, pic: pic('A program with a list of three days. It prints the one with index 1', card(160, 56, ['days = ["Mon", "Tue", "Wed"]', 'print(days[1])'], 274, 15)), o: ['Mon', 'Tue', 'Wed'], why: 'Mon has index 0, so Tue has index 1.' },
      { q: 'There are four items in this list. Which line raises an IndexError?', a: 0, pic: pic('A list with four dishes: soup, rice, fish and tea', card(160, 56, ['menu = ["soup", "rice",', '        "fish", "tea"]'], 240, 15.5)), o: ['menu[4]', 'menu[-1]', 'menu[0]'], why: 'The index goes from 0 to 3. The last dish is menu[3], or menu[-1].' },
      { q: 'You want one more name at the end of the list. Which line does it?', a: 2, pic: pic('A sheet of paper with the names Ana and Omar, and an empty line', paper(160, 42, ['Ana', 'Omar', '______'], 130)), o: ['names = "Mei"', 'names[0] = "Mei"', 'names.append("Mei")'], why: 'append() adds an item at the end. The first line would throw the whole list away, and the second one would replace Ana.' },
    ])), real('The shopping list and the guests are made up.')));
}

/* a python with numbered bands */
function numbers() {
  const LIST = ['red', 'black', 'cream', 'green', 'gold'], tell = h('p', { 'aria-live': 'polite' }), box = shelf(LIST, { wide: 1.7, free: 0, label: 'A python with five bands. Each band has a number' }), say = (i) => { [...box.querySelectorAll('.py-place')].forEach((b, j) => b.classList.toggle('here', j === i)); tell.replaceChildren(py(`skin[${i}]`), ' and ', py(`skin[${i - LIST.length}]`), ' both give you ', py(`"${LIST[i]}"`)); };
  box.places(LIST.length, (i) => String(i), say); say(2); return h('div', { class: 'no-voice' }, box, h('div', { class: 'py-nums2' }, tell));
}

/* the game: find an item, then change the list with one line */
const FIND = { list: ['red', 'gold', 'green', 'blue', 'cream', 'pink'], asks: [['skin[0]', 0, 'The first item has index 0.'], ['skin[-1]', 5, '−1 is always the last item.'], ['skin[3]', 3, 'Count from the head: 0, 1, 2, 3.'], ['skin[len(skin) - 2]', 4, 'Python works out the brackets first. The length is 6, and 6 minus 2 is 4.']] };
const TOOLS = ['skin[0] = "white"', 'skin.append("white")', 'skin.insert(0, "white")', 'skin.remove("white")', 'skin.pop(0)', 'skin.reverse()'];
const PARTS = [
  { say: 'First find the items. Tap the band that the expression gives you. There are four of them.' },
  { say: 'Now change the list with one line of code, until it’s like the picture. Tap a line below to begin with, and adapt it.', list: ['gold', 'black', 'green', 'black', 'gold'], goal: ['gold', 'black', 'red', 'black', 'gold'], model: 'skin[2] = "red"', good: 'An index on the left of the `=` replaces one item. All the others stay as they are.' },
  { say: 'One cream band is missing at the end.', list: ['blue', 'cream', 'blue'], goal: ['blue', 'cream', 'blue', 'cream'], model: 'skin.append("cream")', good: '`append()` adds one item at the end.' },
  { say: 'The black band has to go.', list: ['red', 'white', 'black', 'red', 'white'], goal: ['red', 'white', 'red', 'white'], model: 'skin.remove("black")', good: '`remove()` looks for a value, `pop()` takes an index. With both, the items behind it move up.' },
  { say: 'A white band has to come right behind the head, in front of all the others.', list: ['orange', 'brown', 'orange', 'brown'], goal: ['white', 'orange', 'brown', 'orange', 'brown'], model: 'skin.insert(0, "white")', good: '`insert(0, …)` puts an item in front of index 0. All the others move back by one.' },
  { say: 'The last one: everything the other way round.', list: ['green', 'gold', 'red', 'black'], goal: ['black', 'red', 'gold', 'green'], model: 'skin.reverse()', good: '`reverse()` turns the list around. It changes the list itself, and it returns `None`. The slice `skin[::-1]` makes a new list instead.' },
];
function find(f, p, done) {
  const box = shelf(FIND.list, { wide: 1.6, free: 0, label: 'Tap one of the bands' }), line = h('span', {}); let n = 0;
  const ask = () => { line.replaceChildren(...colours(FIND.asks[n][0])); box.places(FIND.list.length, () => '', (i) => tap(i)); }, tap = (i) => { const [, goal, why] = FIND.asks[n]; if (i !== goal) { box.mark(i, 'wrong'); return f.lose(why); } n++; f.say(`**Right.** ${why}`, 'yes'); f.good(); if (n < FIND.asks.length) return ask(); box.places(FIND.list.length, (k) => String(k), null); f.win('You know where every item is. Here you see each index.'); f.next('Next one', done); };
  ask(); f.show(h('div', { class: 'py-watch no-voice' }, h('div', { class: 'py-one' }, line), h('div', { style: 'height:14px' }), box));
}
function change(f, p, done, last) {
  const most = Math.max(p.list.length, p.goal.length), aim = shelf(p.goal, { wide: 1.6, free: most - p.goal.length, label: `The picture: ${p.goal.join(', ')}` }), box = shelf(p.list, { wide: 1.6, free: most - p.list.length, label: 'Your list, with the index of each item' }), out = h('div', { class: 'py-out', 'aria-live': 'polite' }); let busy = false, over = false;
  const show = (l) => { box.places(l.length, (i) => String(i), null); return box.change(l); }, ed = editor({ code: '', label: 'One line that changes the list', one: true, go: () => go() }), press = btn('Run', () => go(), 'py-run');
  const go = async () => {
    const code = ed.code.trim(); if (busy || over) return; if (!code) return f.say('Write a line first, or tap one of the lines below.'); if (/\[[^\]]*,/.test(code) || code.includes(';')) return f.lose('Don’t write the whole list again. Change the one that’s there, with one statement.');
    busy = true; press.disabled = true; out.replaceChildren(); await f.wake(); const r = await run(`${code}\nfor colour in skin:\n    band(colour)`, { given: { skin: p.list } }); if (!out.isConnected) return; const mine = !r.error || r.error.line === 1, bad = mine && errorBox(r), got = skinOf(r).bands.map(([c]) => c);
    if (bad) { out.append(bad); f.lose('Python stopped. Read what it says, and try again.'); } else if (r.error) f.lose(/NoneType/.test(r.error.says) ? 'Now `skin` is `None`. This method changes the list itself and returns nothing, so leave the `skin =` away.' : 'After your line, `skin` isn’t a list of colours any more.');
    else { await show(got); if (!out.isConnected) return; const miss = compare(r, p.goal); if (!miss) { over = true; f.win(p.good); return f.next(last ? 'See how you did' : 'Next one', done); } f.lose(`${got.join() === p.list.join() ? 'Your line didn’t change the list.' : miss} The list is back to what it was, so try again.`); await wait(1500); if (!out.isConnected) return; await show(p.list); }
    busy = false; press.disabled = false;
  };
  f.help(ed, p.model); const pick = h('div', { class: 'py-ideas no-voice', role: 'group', 'aria-label': 'Lines to begin with' }, TOOLS.map((t) => h('button', { type: 'button', class: 'py-idea', onclick: () => { if (over) return; ed.code = t; ed.area.focus({ preventScroll: true }); } }, colours(t))));
  f.show(h('div', { class: 'py-change' }, h('b', { text: 'The picture' }), aim, h('b', { text: 'Your list' }), box, h('div', { class: 'no-voice' }, listing(`skin = [${p.list.map((c) => `"${c}"`).join(', ')}]`)), h('div', { class: 'py-try' }, ed.el, press), pick, out)); show(p.list);
}
function changeGame() {
  return game({ id: 'lists-change', title: 'One line changes the list', how: 'A list keeps its items in order, and every item has an index. Find the right items first. Then change a list with a single line of Python, until it’s like the picture. There are six parts.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => { if (n === PARTS.length) return f.end(n, 'You have every list under control!', 'Every list is right, in the end', 'The index of a list starts at 0, and −1 is the last item. You replace an item with `items[i] = …`, and you change the length with `append()`, `insert()`, `remove()` and `pop()`. These methods change the list itself.'); f.part(n + 1, PARTS[n].say); (n ? change : find)(f, PARTS[n], () => part(n + 1), n === PARTS.length - 1); }; part(0);
  } });
}
