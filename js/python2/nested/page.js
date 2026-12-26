// Python, part 2, level 2: lists and dictionaries inside each other, and JSON
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { opening, sheet, words, cinema, block, lab, probe, aim, bench, frame, repairs, methods, nest, pathOf, has, colours, pic, slate, plate, arrow, label, real } from '../kit.js';

const ORDER = `order = {
    "customer": {
        "name": "Mina", "city": "Pune",
    },
    "items": [
        {"name": "tea", "price": 4},
        {"name": "cup", "price": 9},
    ],
}
`;
const MUSIC = { title: 'Morning', public: true, songs: [{ name: 'Monsoon', seconds: 214, by: { name: 'Asha', country: 'India' } }, { name: 'Paper Boats', seconds: 187, by: { name: 'The Tides', country: 'Ireland' } }] };
export async function build(root) {
  root.append(opening({
    title: 'Nested data and JSON', lede: 'One order from a web shop, with everything inside. Write the path to the value you need.',
    desk: { code: `${ORDER}print(order["customer"])`, label: 'A program with a nested order', keep: 10, signs: '"[](){}:,.=⇥', cls: 'main', quests: [
      { say: 'Press **Run**. The value of `"customer"` is a dictionary, and it lies inside another dictionary.', ok: has("{'name': 'Mina', 'city': 'Pune'}") },
      { say: 'Go one step deeper: write `["city"]` right behind `["customer"]`.', ok: has('Pune') },
      { say: '`"items"` is a list, so it needs an index. Print the price of the cup: `order["items"][1]["price"]`', ok: has('9') },
      { say: 'Now add up all prices: `sum(item["price"] for item in order["items"])`', put: `${ORDER}total = sum(item["price"] for item in order["items"])\nprint(total)`, ok: has('13') },
    ], fin: 'From the outside to the inside, one step at a time. That’s how you read any nested value.' },
  }), sheet(
    words('nested', 'json', 'loads', 'dumps', 'keyerror'),
    cinema('nested', 'Nested data and JSON', 39),
    block('Every value has a path', 'One pair of brackets for every step: a **key** if you’re in a dictionary, an **index** if you’re in a list. Tap a value to see its path, or write one yourself.', explorer()),
    block('JSON is text', 'When two programs send each other data, they send text. **JSON** is the format that nearly all of them use. It looks like Python, but it isn’t: `json.loads()` has to make Python values out of it first.', lab({
      setup: 'import json\n\ntext = \'{"name": "tea", "organic": true, "discount": null}\'\ndata = json.loads(text)', value: true, code: 'data["name"]', signs: '"[]().', ideas: ['text', 'data', 'data["name"]', 'data["discount"]', 'text["name"]', 'json.dumps(data)'], says: {
        text: 'One long string. The quotation marks and brackets in it are only characters.', data: 'A dictionary. `true` has become `True`, and `null` has become `None`.', 'data["name"]': 'Now you can read it like any other dictionary.', 'data["discount"]': '`null` in JSON means that there’s no value. In Python, that’s `None`.', 'text["name"]': 'The text is still a string, so it has no keys. This mistake is very common: somebody forgot `json.loads()`.', 'json.dumps(data)': 'And back again: `dumps()` makes a text out of Python values, ready to be sent or saved. The **s** in both names stands for string.',
      } })),
    block('JSON and Python, side by side', 'Six kinds of values are all that JSON knows. It has no dates, no tuples and no sets.', methods([
      ['{"a": 1}', 'a dictionary. In JSON, every key is a string', 'json.loads(\'{"a": 1}\')', '{"a": 1}'], ['[1, 2]', 'a list', 'json.loads("[1, 2]")', '[1, 2]'], ['"tea"', 'a string, always with double quotation marks', 'json.loads(\'"tea"\')', '"tea"'], ['4.5', 'a number', 'json.loads("4.5")', '4.5'], ['true', '`True`, and `false` becomes `False`', 'json.loads("true")', 'True'], ['null', '`None`', 'json.loads("null")', 'None'],
    ], ['In JSON', 'In Python it becomes', 'Example'])),
    block('When something is missing', 'Data from other programs isn’t always complete. Repair these three programs.', repairs([
      { code: 'user = {"name": "Mina"}\nprint(user["phone"])', want: 'no phone', ok: (r, c) => /\.get\(/.test(c) && r.events.some((e) => e.t?.trim() === 'no phone'), good: 'Right. `get()` gives you the second value if the key is missing, and there’s no error.' },
      { code: 'data = {"cups": [\n    {"color": "blue"},\n    {"color": "red"},\n]}\nprint(data["cups"]["color"])', want: 'red', good: 'Yes. There’s a list in between, so the path needs an index: `data["cups"][1]["color"]`' },
      { code: 'import json\n\ntext = "{\'open\': true}"\nprint(json.loads(text)["open"])', want: 'True', good: 'Right. In JSON, keys and strings need double quotation marks. In Python, you then put single ones around the whole text.' },
    ])),
    h('div', { class: 'block' }, paths()),
    block('Three quick questions', null, questions('nested', [
      { q: 'What does `data["a"][1]` give you?', a: 1, pic: pic('A dictionary with the key a. Its value is a list with 10 and 20', slate(160, 34, ['data = {"a": [10, 20]}', 'data["a"][1]'], 240, 17)), o: ['`10`', '`20`', '`[10, 20]`'], why: '`data["a"]` is the list, and index 1 is its second item, because counting starts at 0.' },
      { q: 'A web service sends this answer. What is it, before you do anything with it?', a: 0, pic: pic('A text with curly brackets travels from a server to a program', plate(66, 84, 'server', { size: 17, mono: false, fill: '#f4eddd' }) + arrow(108, 84, 218, 84) + plate(262, 84, 'you', { size: 17, mono: false, fill: '#f4eddd' }) + plate(163, 48, '{"ok": true}', { size: 14 })), o: ['A string', 'A dictionary', 'A list'], why: 'It’s text, so it’s a string. Only `json.loads()` makes a dictionary out of it. Many libraries do that for you, for example with `response.json()`.' },
      { q: 'Which of these is correct JSON?', a: 2, pic: pic('Three curly brackets with a question mark', label(160, 112, '{ ? }', 76)), o: ['`{\'open\': True}`', '`{open: true}`', '`{"open": true}`'], why: 'Keys need double quotation marks, and `true` is written with a small t. The first one is Python, the second one is JavaScript.' },
    ])), real('The shop, the playlist and all names in them are made up.')));
}

/* tap a value, or write its path */
function explorer() {
  const tree = nest(MUSIC, { name: 'playlist', pick: (line) => { if (!line.includes('[')) { tree.light(null); return; } box.put(line); } });
  const says = (line, tests) => { const p = pathOf(line, 'playlist', MUSIC), last = p?.at(-1), v = tests[0]?.v; if (!p || !v || tests[0].error) return ''; const steps = p.map((k) => (typeof k === 'number' ? `item ${k} of the list` : `the key \`"${k}"\``)); return `${p.length === 1 ? 'One step' : `${p.length} steps`}: ${steps.join(', then ')}.${/^[[{]/.test(v) ? ` There’s more inside, so you could go on from here.` : last === undefined ? '' : ' That’s the value.'}`; };
  const box = probe({ given: { playlist: MUSIC }, code: 'playlist["songs"][0]["by"]["name"]', signs: '"[]', top: h('div', { class: 'wl-board' }, tree.el), says, draw: (t, line) => { tree.light(t ? pathOf(line, 'playlist', MUSIC) : null); return [h('small', { text: t ? 'It gives back' : 'Python stops, or hasn’t started yet' }), t && h('code', { class: 'wl-plain' }, colours(t[0].v))]; } });
  box.classList.add('wl-explore'); return box;
}

/* the game: write the path to the marked value, add up an order, and answer a message in JSON */
const PARCEL = { id: 88, to: { name: 'Ravi', address: { street: 'Lake Road 5', city: 'Bhopal' } }, items: [{ name: 'lamp', sizes: [20, 35] }, { name: 'rug', sizes: [140, 200] }], notes: ['call first', 'second floor'] };
function paths() {
  return game({ id: 'nested-paths', title: 'Find the way', how: 'A value is marked, and you write the path that leads to it. Then you go through a whole order with a function, and at the end you answer a message in JSON.', start(api) {
    const f = frame(api, 3), tree = nest(PARCEL, { name: 'parcel' }), want = (...p) => ({ p, model: tree.path(p), ok: (t) => t[1].v === 'True' });
    const one = () => { f.part(1, 'Write the path to the value with the golden frame. Start with `parcel`, and go from the outside to the inside.'); aim(f, { given: { parcel: PARCEL }, type: 'parcel', signs: '"[]', ask: (line, r) => [line, `(${line}) == (${r.model})`], draw: (t, line, r) => { tree.goal(r.p); tree.light(t ? pathOf(line, 'parcel', PARCEL) : null); return [tree.el, h('small', { class: 'wl-got' }, t ? ['Your path gives ', h('code', {}, colours(t[0].v))] : 'Your path lights up when you run it.')]; }, rounds: [
      { say: 'Which city does the parcel go to?', type: 'parcel', ...want('to', 'address', 'city'), good: 'Three steps through three dictionaries.' }, { say: 'What’s the name of the second item?', type: 'parcel', ...want('items', 1, 'name'), good: 'A key, an index, a key. `parcel["items"][-1]["name"]` works as well.' }, { say: 'And the last size of the lamp?', type: 'parcel', ...want('items', 0, 'sizes', 1), good: 'Four steps, and you never got lost. Long paths are only short steps, one after the other.' }] }, two); };
    const two = () => { f.part(2, 'Now every item has a price and an amount. Finish `total(order)`: it gives back what the whole order costs.'); bench(f, { signs: '"[]()=+*:_⇥', keep: 6, type: 'def total(order):\n    result = 0\n    for item in order["items"]:\n        result += item["price"]\n    return result', given: { small: { items: [{ name: 'tea', price: 4, amount: 2 }, { name: 'cup', price: 9, amount: 1 }] }, big: { items: [{ name: 'rug', price: 80, amount: 2 }, { name: 'lamp', price: 35, amount: 3 }] } }, tests: [['total(small)', '17'], ['total(big)', '265'], ['total({"items": []})', '0']], model: 'def total(order):\n    result = 0\n    for item in order["items"]:\n        result += item["price"] * item["amount"]\n    return result', help: (got) => (got[0] === '13' ? 'You add up the prices, but somebody bought two teas. Where’s the amount?' : ''), good: 'A loop goes through the list, and inside it, `item` is one dictionary. That’s the usual way to work with nested data.' }, three); };
    const three = () => { f.part(3, 'A payment service sends you an order as JSON text. Write `pay(text)`: set `"paid"` to `True`, and give the order back as JSON text again.'); bench(f, { signs: '"[]()=.:⇥', keep: 7, type: 'import json\n\ndef pay(text):\n    order = json.loads(text)\n    \n    return order', tests: [['pay(\'{"id": 7, "paid": false}\')', '\'{"id": 7, "paid": true}\''], ['pay(\'{"paid": false, "items": ["tea"]}\')', '\'{"paid": true, "items": ["tea"]}\''], ['type(pay(\'{"paid": false}\')).__name__', '"str"']], model: 'import json\n\ndef pay(text):\n    order = json.loads(text)\n    order["paid"] = True\n    return json.dumps(order)', help: (got) => (got[2] === '"dict"' ? 'You give back a dictionary, but the service wants text. Which function makes text out of it?' : /False|false/.test(got[0]) ? 'The order still isn’t paid.' : ''), good: 'Text in, `json.loads()`, work with it, `json.dumps()`, text out. Most web services do exactly this, thousands of times a day.' }, () => f.end(3, 'You always find the way!', 'You got there in the end', 'A path goes from the outside to the inside: a key for a dictionary, an index for a list. JSON is only text. `json.loads()` makes Python values out of it, and `json.dumps()` makes text again.'), true); };
    one();
  } });
}
