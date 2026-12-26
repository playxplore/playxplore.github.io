// Python basics, level 10: a dictionary finds a value by its key.
import '../words.js';
import { h, btn, calm } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, T, desk, lab, pairs, pair, prints, anatomy, frame, editor, errorBox, listing, run, wait, real, colours, skinOf, pic, card, paper, at, text } from '../kit.js';

const FIRST = 'price = {"tea": 3, "cake": 5}\nprint(price["cake"])\n\nfor name in price:\n    band("gold", price[name])\n    band("black")', has = (r, n) => r.vars.find(([k]) => k === n)?.[3]?.length || 0;
export async function build(root) {
  root.append(opening({
    title: 'Dictionaries', light: 'evening', lede: 'A price list: you know the word, and you want the number that belongs to it. The python gets one golden band for each price.',
    desk: { code: FIRST, label: 'A program with a dictionary', keep: 7, signs: '"()=[]{}:,.⇥', cls: 'main', quests: [
      { say: 'Press **Run**. `price["cake"]` looks up the value that belongs to the key `"cake"`.', ok: (r) => !r.error },
      { say: 'Add something to the list. Write `price["mint"] = 1` in the empty line 3.', ok: (r) => !r.error && has(r, 'price') === 3 },
      { say: 'Now ask for something that isn’t there. Change line 2 to `print(price["rice"])`', ok: (r) => /^KeyError/.test(r.error?.says || '') },
      { say: 'A KeyError: the dictionary doesn’t have this key. Ask more carefully, with `print(price.get("rice", 0))`', ok: (r, code) => !r.error && /\.get\(/.test(code) },
    ], fin: 'With `.get()`, you choose what comes back if the key isn’t there. Now change the prices, and watch the bands.' },
  }), sheet(
    words('dict', 'key', 'value', 'keyerror'),
    cinema('lookup', 'Dictionaries', 37),
    block('A dictionary, taken apart', 'In a list, every value has a position. In a dictionary, every value has a key.', anatomy([['{', 1], ['"tea"', 2], [': ', 3], ['3', 4], [', "cake": 5', 0], ['}', 1]], [
      '**The curly brackets** make a dictionary. Between them stand pairs, with commas in between.', '**The key** is what you ask with. Every key is there only once.', '**The colon** ties the key to its value.', '**The value** can be anything: a number, a string, a list, or another dictionary.',
    ])),
    block('List or dictionary?', 'The question is what you know. With a list, you know the position. With a dictionary, you know the name.', pairs(
      pair('phones = ["555 0134", "555 0178"]\nprint(phones[1])', prints('555 0178'), 'You know the position: list'), pair('phones = {"Ana": "555 0134",\n          "Omar": "555 0178"}\nprint(phones["Omar"])', prints('555 0178'), 'You know the name: dictionary'))),
    block('Why a dictionary is so fast', 'Python doesn’t search in a dictionary. It turns the key into a number, the **hash**, and this number says in which place the value is. In a list, it has to compare one item after the other. Choose a name and compare.', race(), T('That’s why it’s called a **hash table**. With ten names, it hardly matters. With a million, the list may need a million looks, and the dictionary still needs about one.')),
    block('The bill, please', '`.items()` hands you the key and the value together, in every iteration of the loop. Order something else, and run it again.', desk({ code: 'price = {"tea": 3, "cake": 5, "soup": 6}\norder = {"tea": 2, "cake": 1, "soup": 3}\n\ntotal = 0\nfor name, count in order.items():\n    cost = count * price[name]\n    total = total + cost\n    print(f"{count} x {name}: {cost}")\nprint(f"Together: {total}")', label: 'A program that writes a bill', keep: 9, signs: '"()=[]{}:,+*⇥', cls: 'slip many' })),
    block('Ask a dictionary', 'What’s in stock, and how much of it? Tap the lines, or write your own.', lab({ value: true, given: { stock: { apples: 4, pears: 0, plums: 7 } }, code: 'stock["plums"]', signs: '"()[].,', ideas: ['stock["plums"]', '"pears" in stock', '4 in stock', 'stock["grapes"]', 'stock.get("grapes", 0)', 'list(stock)', 'list(stock.values())', 'len(stock)'], says: {
      'stock["plums"]': 'The value that belongs to the key `"plums"`.', '"pears" in stock': '`in` looks at the keys. There are 0 pears, but the key is there.', '4 in stock': 'The 4 is a value, not a key. So the answer is False.', 'stock["grapes"]': 'The key isn’t there, so Python raises a KeyError.', 'stock.get("grapes", 0)': '`.get()` never raises a KeyError. If the key is missing, you get the second argument.', 'list(stock)': 'If you go through a dictionary, you get its keys, in the order in which they came in.', 'list(stock.values())': 'Only the values.', 'len(stock)': 'The number of pairs.',
    } })),
    h('div', { class: 'block' }, boardGame()),
    block('Three quick questions', null, questions('lookup', [
      { q: 'What does this program print?', a: 1, pic: pic('A dictionary with the ages of Ana, 31, and Omar, 45. The program prints the age of Omar', card(160, 58, ['age = {"Ana": 31, "Omar": 45}', 'print(age["Omar"])'], 250, 15)), o: ['Omar', '45', '1'], why: 'You ask with the key, here `"Omar"`, and you get the value.' },
      { q: 'The key "tea" is already there. What does the second line do?', a: 0, pic: pic('A dictionary with tea for 3. The next line gives tea the value 4', card(160, 58, ['price = {"tea": 3}', 'price["tea"] = 4'], 210, 16.5)), o: ['It changes the price to 4', 'It adds a second tea', 'It raises an error'], why: 'Every key is there only once. If you assign to it again, the old value is replaced.' },
      { q: 'You have a million customers and want to find one by the customer number. What do you use?', a: 2, pic: pic('A sheet of paper with a customer number', paper(160, 56, ['Customer', '4 711 302'], 150)), o: ['A list of all customers', 'One very long string', 'A dictionary with the number as the key'], why: 'A dictionary finds the value by its key in about the same time, no matter how many entries there are.' },
    ])), real('The prices, the people and their phone numbers are made up.')));
}

/* looking for a name: one after the other in a list, or straight to the place in a dictionary */
// ten names in sixteen places: that's also the size Python takes for ten pairs
const GUESTS = ['Karim', 'Marco', 'Lena', 'Hana', 'Ana', 'Omar', 'Ingrid', 'Yusuf', 'Julia', 'Chen'], ROOM = 16;
// our own small hash: the letters added up, then the remainder. If a place is taken, the next free one
const TABLE = (() => { const t = Array(ROOM).fill(null); for (const n of GUESTS) { let i = [...n].reduce((a, c) => a + c.charCodeAt(0), 0) % ROOM; while (t[i]) i = (i + 1) % ROOM; t[i] = n; } return t; })(), sumOf = (n) => [...n].reduce((a, c) => a + c.charCodeAt(0), 0);
function race() {
  const cell = (n, i) => h('li', { class: n ? '' : 'none' }, h('small', { text: String(i) }), h('span', { text: n || '' })), list = GUESTS.map(cell), table = TABLE.map(cell), a = h('output', { text: 'Not looked yet' }), b = h('output', { text: 'Not looked yet' }), how = h('p', { text: 'Tap a name.' }); let turn = 0;
  const go = async (n) => {
    const me = ++turn, at = GUESTS.indexOf(n), home = sumOf(n) % ROOM, place = TABLE.indexOf(n); play('tap'); chips.forEach((c) => c.setAttribute('aria-pressed', String(c.textContent === n))); [...list, ...table].forEach((l) => l.classList.remove('seen', 'hit')); a.textContent = b.textContent = '…'; how.replaceChildren(...T(`Every letter is a number for the computer. The numbers of “${n}” add up to ${sumOf(n)}. \`${sumOf(n)} % ${ROOM}\` is ${home}, so Python looks in place ${home}.${place === home ? '' : ` ${TABLE[home]} is there already, so it goes on to place ${place}.`}`).childNodes);
    const tries = ((place - home + ROOM) % ROOM) + 1; for (let i = 0; i < tries; i++) table[(home + i) % ROOM].classList.add(i === tries - 1 ? 'hit' : 'seen'); b.textContent = tries === 1 ? '1 look' : `${tries} looks`;
    for (let i = 0; i <= at; i++) { if (me !== turn || !a.isConnected) return; list[i].classList.add(i === at ? 'hit' : 'seen'); a.textContent = i ? `${i + 1} looks` : '1 look'; if (!calm()) await wait(170); }
  };
  const chips = ['Marco', 'Ana', 'Yusuf', 'Chen'].map((n) => h('button', { type: 'button', class: 'py-idea', text: n, onclick: () => go(n) }));
  return h('div', { class: 'py-race no-voice' }, h('div', { class: 'py-ideas', role: 'group', 'aria-label': 'Who are you looking for?' }, chips), h('div', { class: 'py-lane' }, h('b', {}, 'In a list'), a, h('ol', {}, list)), h('div', { class: 'py-lane' }, h('b', {}, 'In a dictionary'), b, h('ol', {}, table)), how, h('p', { class: 'py-tiny', text: 'Our hash is only a sum. The one in Python is more clever, but it’s used in the same way.' }));
}

/* the game: change a price board with code, until it's like the one in the picture */
const PARTS = [
  { say: 'The figs got more expensive. Write one line that makes your board like the one on the left.', was: { figs: 3, dates: 6, mint: 1 }, goal: { figs: 4, dates: 6, mint: 1 }, ideas: ['price["mint"] = 2', 'price["nuts"] = 5', 'del price["dates"]'], model: 'price["figs"] = 4', good: 'The key was there already, so its value was replaced.' },
  { say: 'There’s something new at the market. Put it on the board.', was: { figs: 4, dates: 6 }, goal: { figs: 4, dates: 6, nuts: 5 }, ideas: ['price["mint"] = 2', 'price["nuts"]', 'del price["dates"]'], model: 'price["nuts"] = 5', good: 'The key was new, so a new pair was added. It’s the same kind of line as before.' },
  { say: 'The dates are sold out. Take them off the board.', was: { figs: 4, dates: 6, nuts: 5 }, goal: { figs: 4, nuts: 5 }, ideas: ['del price["figs"]', 'price.pop("nuts")', 'price["dates"] = 0'], model: 'del price["dates"]', good: '`del` removes the pair. `price.pop("dates")` does it too, and it also returns the value.' },
  { say: 'In the evening, everything costs 1 less. Change all the prices with a loop.', was: { figs: 4, nuts: 5, mint: 2, tea: 3 }, goal: { figs: 3, nuts: 4, mint: 1, tea: 2 }, type: 'for name in price:\n    ', rule: (code) => (/\bfor\b/.test(code) ? '' : 'Use a loop, so that it also works with 400 prices.'), model: 'for name in price:\n    price[name] = price[name] - 1', good: 'The loop goes through the keys, and each one gets a new value.' },
  { say: 'Now count. `sold` is a list of everything that was sold. Fill the dictionary `count`: how often was each thing sold?', name: 'count', was: {}, goal: { figs: 3, mint: 2, tea: 1 }, given: { sold: ['figs', 'mint', 'figs', 'tea', 'mint', 'figs'] }, type: 'count = {}\nfor name in sold:\n    ', rule: (code) => (/\bfor\b/.test(code) && !/"figs"\s*:/.test(code) ? '' : 'Let the loop do the counting, so that it also works tomorrow.'), help: (code, r) => (/^KeyError/.test(r.error?.says || '') ? 'When a name comes up for the first time, it isn’t in `count` yet. Ask with `count.get(name, 0)`, and add 1 to that.' : ''), model: 'count = {}\nfor name in sold:\n    count[name] = count.get(name, 0) + 1', good: 'This pattern is everywhere: count words, votes, clicks. `count[name] = count.get(name, 0) + 1` starts at 0 when a key is new.' },
];
const board = (d, title, other = d) => h('figure', { class: 'py-board' }, h('figcaption', { text: title }), h('ul', {}, Object.keys(d).length ? Object.entries(d).map(([k, v]) => h('li', { class: String(other[k]) === String(v) ? '' : 'off' }, h('b', { text: k }), h('i', {}), h('span', { text: String(v) }))) : h('li', { class: 'empty', text: 'Nothing on it yet' })));
const read = (r, n) => { const v = r.vars.find(([k]) => k === n); return v?.[1] === 'dict' ? Object.fromEntries((v[3] || []).map(([k, x]) => [k.replace(/^["']|["']$/g, ''), x])) : null; };
function same(got, goal) { for (const k of Object.keys(goal)) { if (!(k in got)) return `\`"${k}"\` is missing on your board.`; if (String(got[k]) !== String(goal[k])) return `Look at \`"${k}"\`: it should be ${goal[k]}, and yours is ${got[k]}.`; } const more = Object.keys(got).find((k) => !(k in goal)); return more ? `\`"${more}"\` shouldn’t be on the board.` : ''; }
function change(f, p, done, last) {
  const name = p.name || 'price', one = !p.type, given = { ...(p.name ? {} : { price: p.was }), ...p.given }, out = h('div', { class: 'py-out', 'aria-live': 'polite' }), mine = h('div', {}, board(p.was, 'Your board')); let over = false;
  const ed = editor({ code: p.type || '', label: one ? 'One line of Python' : 'Your program', one, keep: 4, signs: '"()=[]{}:.,+-⇥', go: () => go() }), press = btn('Run', () => go(), 'py-run');
  const go = async () => {
    const code = ed.code; if (over || press.disabled) return; if (!code.trim()) return f.say('Write a line first, or tap one of the lines below.'); if (one && /price\s*=\s*\{/.test(code)) return f.lose('Don’t write the whole dictionary again. Change the one that’s there.');
    press.disabled = true; out.replaceChildren(); ed.clean(); await f.wake(); const r = await run(code, { given }); if (!out.isConnected) return; const bad = errorBox(r), got = read(r, name);
    if (bad) { out.append(bad); if (!one) ed.oops(r.error?.line); } if (got) mine.replaceChildren(board(got, 'Your board', p.goal)); const miss = bad ? p.help?.(code, r) || 'Python stopped. Read what it says, and try again.' : !got ? `\`${name}\` isn’t a dictionary any more.` : same(got, p.goal) || p.rule?.(code) || '';
    if (miss) { f.lose(one && !bad ? `${miss} Your line runs on the old board again next time.` : miss); press.disabled = false; return; } over = true; f.win(p.good); f.next(last ? 'See how you did' : 'Next one', done);
  };
  f.help(ed, p.model); f.show(h('div', { class: 'py-boards' }, h('div', { class: 'py-two' }, board(p.goal, 'The way it should be'), mine), h('div', { class: 'no-voice' }, listing(p.given ? `sold = [${p.given.sold.map((x) => `"${x}"`).join(', ')}]` : `price = {${Object.entries(p.was).map(([k, v]) => `"${k}": ${v}`).join(', ')}}`)), one ? h('div', { class: 'py-try' }, ed.el, press) : h('div', {}, h('div', { class: 'py-sheetlet' }, ed.el), ed.keys, h('div', { class: 'py-row' }, press)), p.ideas && h('div', { class: 'py-ideas no-voice', role: 'group', 'aria-label': 'Lines to begin with' }, p.ideas.map((t) => h('button', { type: 'button', class: 'py-idea', onclick: () => { if (over) return; ed.code = t; ed.area.focus({ preventScroll: true }); } }, colours(t)))), out));
}
function boardGame() {
  return game({ id: 'lookup-board', title: 'The price board', how: 'A dictionary has keys and values: here, the things on a market and their prices. Change your board with Python, until it’s like the one it should be. There are five parts, and in the last one, you count.', start(api) {
    const f = frame(api, PARTS.length), part = (n) => { if (n === PARTS.length) return f.end(n, 'Every price is right!', 'The board is right, in the end', '`d[key] = value` adds a pair or changes it, and `del d[key]` removes it. `d.get(key, 0)` asks without a KeyError. And `count[x] = count.get(x, 0) + 1` counts anything.'); f.part(n + 1, PARTS[n].say); change(f, PARTS[n], () => part(n + 1), n === PARTS.length - 1); }; part(0);
  } });
}
