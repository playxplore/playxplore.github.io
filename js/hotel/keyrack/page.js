// SQL basics, level 1: what a table is. The key rack is one: floors are rows, room numbers are columns, and every key is there once.
import { h, T, btn, room, sheet, newWords, block, flow, movie, game, questions, bench, grid, rounds, several, source, shuffle, calm } from '../parts.js';
import { ask } from '../desk.js';
import { wall } from '../wall.js';
import { pic, table, at, words, key, plate, face, C } from '../draw.js';
import { play } from '../../lib/sound.js';

export async function build(root) {
  root.append(top(), sheet(
    newWords('database', 'table', 'row', 'column', 'primary key', 'sql'),
    movie('keyrack', 'The key rack', 34),
    block('Everything is a table', ['A [[database]] keeps what it knows in [[table|tables]]. A table has [[column|columns]], and each one holds one kind of information, such as the price. And it has [[row|rows]]. Each row is one thing, here one room.', 'That sounds simple, and it is. But it’s strict: every row has the same columns, and in every field there’s exactly one value.'],
      flow('Rows, columns, fields', [
        ['A row: everything about one room', pic('A table with one row lit up', table(36, 26, ['room', 'floor', 'kind', 'price'], [['311', '3', 'double', '17'], ['312', '3', 'suite', '35'], ['401', '4', 'double', '18'], ['402', '4', 'double', '18']], { lit: [1], h: 24 }))],
        ['A column: one kind of information, for all rooms', pic('A table with one column framed', table(36, 26, ['room', 'floor', 'kind', 'price'], [['311', '3', 'double', '17'], ['312', '3', 'suite', '35'], ['401', '4', 'double', '18'], ['402', '4', 'double', '18']], { h: 24 }), `<rect x="222" y="22" width="62" height="128" fill="#f2cd7833" stroke="#ffe9ae" stroke-width="3"/>`)],
        ['A key: there’s only one of each', pic('A key with the number 312', at(110, 84, key(), 1.7), at(214, 88, plate(0, 0, '312', { s: 40, w: 116 })))],
      ])),
    game({ id: 'keyrack-hang', title: 'Seven keys, one minute to midnight', how: 'The guests are back, and their keys lie in a heap on the desk. Hang them in the right boxes. Then show that you can tell rows from columns.', start: hang }),
    block('The key column', 'How do you make sure that you mean exactly this one guest? Names don’t work, there can be two Karl Kellers. So every table has a [[primary key]]: a column whose value is there only once. For rooms it’s the room number. For guests the hotel simply counts: `guest_id` 1, 2, 3, and so on.', T('The database watches over it. If somebody tries to write a second room 312 into the book, it refuses.')),
    bench({ lead: 'This is your first SQL. The star means “all columns”. Press a button, look at the answer, then change something.', tries: [['All rooms', 'SELECT *\nFROM rooms'], ['The guest book', 'SELECT *\nFROM guests'], ['Who works here?', 'SELECT *\nFROM staff'], ['Lost property', 'SELECT *\nFROM lost'], ['How many keys were taken?', 'SELECT COUNT(*)\nFROM keylog']] }),
    block('Three quick questions', null, questions('keyrack', [
      { q: 'What is one row in the table “guests”?', a: 0, pic: pic('One guest and one line', face(80, 88, '#cf8a6a'), table(130, 66, ['id', 'name'], [['88', 'Vera Q.']], { w: 76, h: 24, lit: [0] })), o: ['One guest', 'All names', 'One hotel'], why: 'Every row is one single guest, with number, name and city.' },
      { q: 'Which column of “staff” makes the best key?', a: 2, pic: pic('Three columns of a table', table(38, 46, ['staff_id', 'name', 'job'], [['4', 'Ilse', 'maid'], ['5', 'Bela', 'maid']], { w: 82, h: 28 })), o: ['job, it’s the most important one', 'name, everybody has one', 'staff_id, it’s never there twice'], why: 'Two people are maids, and two could be called Ilse. The number was made to be there only once.' },
      { q: 'The hotel builds a new room. What changes in the table “rooms”?', a: 1, pic: pic('A new row at the bottom', table(66, 30, ['room', 'floor', 'price'], [['611', '6', '20'], ['612', '6', '38'], ['613', '6', '20']], { lit: [2], h: 26 })), o: ['There’s one more column', 'There’s one more row', 'A new table begins'], why: 'A new thing is a new row. A new column would mean that you want to know something new about all rooms.' },
    ])),
    source()));
}
function top() {
  const out = h('div', { class: 'hh-out' }), rack = wall({ tap: async (n, c) => { rack.dark(); const f = Math.floor(n / 100); rack.light([...rack.cells.keys()].filter((r) => Math.floor(r / 100) === f || r % 100 === n % 100), 'line'); rack.light([n]); play('tap'); const r = await ask(`SELECT * FROM rooms WHERE room = ${n}`); out.replaceChildren(grid(r, { mark: () => true, name: 'The table “rooms”, one row' })); out.classList.remove('flash'); void out.offsetWidth; out.classList.add('flash'); const [, , kind, price] = r.rows[0]; scene.man.mood(n === 312 ? 'heron-hush' : 'heron-key'); scene.says(n === 312 ? 'Ah. 312. The suite that nobody is staying in. We’ll come back to that one.' : `Floor ${f}, box ${n % 100}. A ${kind} room for ${price} crowns. Row and column lead you to exactly one box.`); void c; } });
  const scene = room({ place: 'lobby', name: 'The key rack', who: 'heron-bow', lede: '“Good evening. You must be the new one. This is the heart of the hotel: 72 boxes, 72 keys. If you understand the rack, you understand every database in the world.”', inside: h('div', { class: 'hh-two' }, rack, out) });
  scene.says('Tap any box. The rack shows its row and its column, and the book tells you what it knows.'); setTimeout(() => rack.isConnected && !out.childElementCount && ask('SELECT * FROM rooms WHERE room = 204').then((r) => { if (out.childElementCount) return; rack.light([204]); out.replaceChildren(grid(r, { mark: () => true, name: 'The table “rooms”, one row' })); }), 700); return scene;
}
const FLOOR = ['ground', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
function hang(api) {
  const r = rounds(api, 3), rooms = shuffle(Array.from({ length: 72 }, (_, i) => (Math.floor(i / 12) + 1) * 100 + (i % 12) + 1)).slice(0, 7);
  const one = () => {
    let i = 0, miss = 0, lock = false; r.part(1, 'Where does this key belong?'); const tag = h('div', { class: 'hh-keytag no-voice' }, h('img', { src: 'art/hotel/o-key.webp', alt: '' }), h('b')), rack = wall({ away: rooms, tap: (n, c) => { if (lock) return; const goal = rooms[i]; if (n !== goal) { miss++; r.wrong(); c.classList.add('bad'); setTimeout(() => c.classList.remove('bad'), 700); r.say(Math.floor(n / 100) !== Math.floor(goal / 100) ? `That’s row ${Math.floor(n / 100)}. The first digit of ${goal} is the floor, so the row.` : `The right row, but the wrong column. ${goal} belongs in column ${goal % 100}.`); return; }
      lock = true; r.right(); r.add(miss ? 0.5 : 1); miss = 0; c.classList.remove('away'); c.classList.add('good'); const a = tag.getBoundingClientRect(), z = c.getBoundingClientRect(); const fly = calm() ? null : tag.firstChild.animate([{ transform: 'none' }, { transform: `translate(${z.left - a.left}px, ${z.top - a.top}px) scale(.2)` }], { duration: 480, easing: 'cubic-bezier(.4,0,.3,1)' }); const go = () => { i++; lock = false; if (i < rooms.length) show(); else { box.again = false; tag.hidden = true; r.say('All keys hang where they belong. Row and column, and there’s only one place left.'); r.next('Go on', two); } }; if (fly) fly.onfinish = go; else go(); } });
    const show = () => { const n = rooms[i]; tag.lastChild.textContent = n; r.tell(i + 1, `of ${rooms.length} keys`); r.say(i % 2 ? `Room ${n}. Where does it hang?` : `${FLOOR[Math.floor(n / 100)][0].toUpperCase()}${FLOOR[Math.floor(n / 100)].slice(1)} floor, room number ${n % 100}. Where does it hang?`); }; const box = h('div', { class: 'hh-hanging' }, tag, rack); r.show(box); show(); box.solve = async () => { rack.cells.get(rooms[i])?.click(); await new Promise((ok) => setTimeout(ok, 620)); }; box.again = true;
  };
  const T1 = ['room', 'floor', 'kind', 'price'], R1 = [['311', '3', 'double', '17'], ['312', '3', 'suite', '35'], ['401', '4', 'double', '18']], show = (o, extra = '') => { const d = h('div', { class: 'hh-drawn no-voice' }); d.innerHTML = pic('A table', table(36, 34, T1, R1, { h: 27, ...o }), extra); return d; };      // our own drawing
  const two = () => { r.part(2, ''); several(r, [
    [() => show({ lit: [1] }), 'What’s lit up here?', [['A row', true], ['A column', false], ['A table', false]], 'It runs from left to right, and tells you everything about one room.'],
    [() => show({}, '<rect x="160" y="30" width="62" height="116" fill="#f2cd7833" stroke="#ffe9ae" stroke-width="3"/>'), 'And here?', [['A row', false], ['A column', true], ['A key', false]], 'It runs from top to bottom: the kind of every room.'],
    [() => show({}, '<rect x="222" y="86" width="62" height="30" fill="#f2cd7855" stroke="#ffe9ae" stroke-width="3"/>'), 'What does this one field tell you?', [['The price of room 312', true], ['The price of the third floor', false], ['How many suites there are', false]], 'Row 312, column price. One field, one value.'],
  ], 'Go on', three); };
  const three = () => { r.part(3, ''); several(r, [
    [() => grid({ columns: ['name', 'city', 'birthday'], rows: [['Karl Keller', 'Vienna', '2 May'], ['Karl Keller', 'Oslo', '9 June'], ['Ada Moreau', 'Oslo', '2 May']] }, { name: 'A made-up guest list' }), 'Which column could be the key of this list?', [['name', false], ['city', false], ['None of them', true]], 'Every column has a value twice. That’s why the hotel gives each guest a number.'],
    [() => grid({ columns: ['guest_id', 'name', 'city'], rows: [[17, 'Karl Keller', 'Vienna'], [18, 'Karl Keller', 'Oslo'], [19, 'Ada Moreau', 'Oslo']] }, { name: 'The same list with numbers' }), 'A letter arrives for guest 18. Who gets it?', [['Karl Keller from Oslo', true], ['Both Karl Kellers', false], ['Nobody can say', false]], 'One number, one row, no doubt. That’s what a primary key is for.'],
    [() => grid({ columns: ['room', 'phones'], rows: [[101, '1'], [102, '2, and one is broken']] }, { name: 'Somebody was creative' }), 'What’s wrong in this table?', [['One field holds two facts', true], ['There are too few rows', false], ['Rooms can’t have telephones', false]], 'One field, one value. Otherwise nobody can count or compare. The broken telephone needs a column or a table of its own.'],
  ], 'Finish', () => r.end(13, 'Every key is in its place!', 'The rack is full again.', 'A table has rows and columns. A row is one thing, a column is one kind of information, and the primary key leads you to exactly one row.')); };
  one();
}
