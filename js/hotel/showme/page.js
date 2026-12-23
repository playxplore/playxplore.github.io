// SQL basics, level 2: SELECT, ORDER BY, LIMIT, DISTINCT. The lift brings exactly the columns that were ordered.
import { h, room, sheet, newWords, block, flow, movie, game, questions, bench, code, rounds, several, order, choice, answer, source, glide, btn } from '../parts.js';
import { ask } from '../desk.js';
import { pic, table, at, words, arrow, plate, C } from '../draw.js';
import { play } from '../../lib/sound.js';

export async function build(root) {
  root.append(top(), sheet(
    newWords('sql query', 'column', 'sql'),
    movie('showme', 'Show me', 33),
    block('You say what, not how', ['A question to the database is called a [[sql query|query]]. The most important word is `SELECT`: show me. After it come the columns you want to see, with commas in between. Then `FROM`: out of which book.', 'You never tell the database how to search. You order a dish, and what happens in the kitchen is its own business.'],
      flow('From the question to the answer', [
        ['SELECT: which columns?', pic('Two of four columns are chosen', table(36, 38, ['room', 'floor', 'kind', 'price'], [['311', '3', 'double', '17'], ['312', '3', 'suite', '35'], ['401', '4', 'double', '18']], { h: 26 }), '<rect x="34" y="34" width="66" height="112" fill="#f2cd7833" stroke="#ffe9ae" stroke-width="3"/><rect x="220" y="34" width="66" height="112" fill="#f2cd7833" stroke="#ffe9ae" stroke-width="3"/>')],
        ['ORDER BY: in which order?', pic('Rows sorted by price', table(98, 38, ['room', 'price'], [['312', '35'], ['401', '18'], ['311', '17']], { h: 26, lit: [0] }), arrow(250, 60, 250, 136), words(276, 104, '35', { s: 13 }))],
        ['LIMIT: how many rows?', pic('Only the first row is left', table(98, 38, ['room', 'price'], [['312', '35'], ['401', '18'], ['311', '17']], { h: 26, lit: [0], gone: [1, 2] }), `<path d="M80 92H242" stroke="${C.RED}" stroke-width="4" stroke-dasharray="9 6"/>`)],
      ])),
    game({ id: 'showme-lift', title: 'The lift boy’s test', how: 'Tomas runs the lift. He brings only what’s written on the note, no more and no less. Take his place for one evening.', start: lift }),
    block('Without ORDER BY there is no order', 'A table is a set of rows, not a list. If you don’t say `ORDER BY`, the database may give you the rows in any order it likes. It often looks sorted, until one day it doesn’t. So if the order matters, always write it down. `DESC` means descending, from big to small.'),
    bench({ tries: [['Only two columns', 'SELECT room, price\nFROM rooms'], ['The three most expensive', 'SELECT room, price\nFROM rooms\nORDER BY price DESC\nLIMIT 3'], ['First by floor, then by price', 'SELECT floor, room, price\nFROM rooms\nORDER BY floor DESC, price'], ['Which kinds are there?', 'SELECT DISTINCT kind\nFROM rooms'], ['A new name for a column', 'SELECT room, price * 7 AS price_for_a_week\nFROM rooms']], tables: ['rooms', 'guests', 'staff'] }),
    block('Three quick questions', null, questions('showme', [
      { q: 'What does the star in SELECT * mean?', a: 1, pic: pic('A star beside a table', words(80, 112, '*', { s: 90, c: C.GOLD }), table(130, 54, ['room', 'floor', 'price'], [['311', '3', '17'], ['312', '3', '35']], { w: 54, h: 26 })), o: ['The best row', 'All columns', 'All tables'], why: 'It’s handy for looking around. In real programs, name the columns: then nothing breaks when somebody adds a new one.' },
      { q: 'You want the cheapest room. Which ending is right?', a: 0, pic: pic('Price tags from small to big', plate(70, 92, '10', { w: 60, s: 24 }), plate(160, 92, '18', { w: 60, s: 24 }), plate(250, 92, '35', { w: 60, s: 24 }), arrow(60, 134, 262, 134)), o: ['ORDER BY price LIMIT 1', 'ORDER BY price DESC LIMIT 1', 'LIMIT 1'], why: 'Without DESC it goes from small to big, so the cheapest is first. LIMIT 1 alone takes any row.' },
      { q: 'What does SELECT DISTINCT floor FROM rooms give you?', a: 2, pic: pic('A house with six floors', ...[0, 1, 2, 3, 4, 5].map((i) => `<rect x="112" y="${34 + i * 19}" width="96" height="16" fill="${C.DARK}" stroke="${C.GOLD}" stroke-width="1.5"/>${words(160, 47 + i * 19, String(6 - i), { s: 13 })}`)), o: ['72 rows, one for each room', 'One row with the highest floor', '6 rows, every floor once'], why: 'DISTINCT throws out rows that are already there.' },
    ])),
    source()));
}
// a live order: tap columns in any order, choose how it's sorted, and watch the rows travel
const COLS = ['room', 'floor', 'kind', 'price'];
function top() {
  let cols = ['room', 'price'], sort = '', limit = 5; const show = answer(6), chips = COLS.map((c) => { const b = h('button', { type: 'button', class: 'hh-pick', onclick: () => { cols = cols.includes(c) ? cols.filter((x) => x !== c) : [...cols, c]; if (!cols.length) { cols = [c]; scene.says('At least one column has to come along. An empty lift makes no sense.'); } play('tap'); run(); } }); b.c = c; return b; });
  const run = async () => { chips.forEach((b) => { const i = cols.indexOf(b.c); b.setAttribute('aria-pressed', String(i >= 0)); b.textContent = i >= 0 ? `${i + 1}. ${b.c}` : b.c; }); await show.put(`SELECT ${cols.join(', ')}\nFROM rooms${sort && `\nORDER BY ${sort}`}\nLIMIT ${limit}`, { ask }); };
  const scene = room({ place: 'lift', name: 'Show me', who: 'heron-point', lede: '“The lift is small. So we send up only what somebody ordered. Say which columns you want, and in which order.”', inside: h('div', { class: 'hh-two top' }, h('div', { class: 'hh-tools' },
    h('div', { class: 'hh-choice no-voice', role: 'group', 'aria-label': 'Columns, in the order you tap them' }, h('small', { text: 'Which columns? Their order counts.' }), h('div', {}, chips)),
    choice('In which order?', [['', 'Any order'], ['price', 'Cheapest first'], ['price DESC', 'Most expensive first'], ['kind, price DESC', 'By kind, then by price']], '', (v) => { sort = v; run().then(() => scene.says(v === 'kind, price DESC' ? 'First by kind, in the alphabet. Rooms of the same kind are then sorted by price.' : v ? 'Now the order is certain, because you asked for it.' : 'No ORDER BY: the database may choose. Never rely on this order.')); play('tap'); }),
    choice('How many rows?', [[3, '3'], [5, '5'], [20, '20']], 5, (v) => { limit = v; run(); play('tap'); })), show) });
  scene.says('Tap the columns and watch the query change. Below it is the real answer.'); run(); return scene;
}
const STOP = [['312, suite, 35', 35], ['212, suite, 34', 34], ['611, double, 20', 20], ['403, single, 13', 13], ['103, single, 10', 10]];
function lift(api) {
  const r = rounds(api, 3);
  const one = () => { r.part(1, 'Five rooms want to ride up. The note says: ORDER BY price DESC. Who gets in first?'); const o = order(STOP.map((x) => x[0]), { right: r.right, wrong: r.wrong, head: 'Into the lift, in this order', draw: (t) => h('span', { text: t }), done: (bad) => { r.add(bad === 0 ? 3 : bad < 3 ? 2 : 1); r.say(bad ? 'Now it’s right. DESC means from big to small.' : 'Perfect. From the most expensive to the cheapest.'); r.next('Go on', two); } }); r.show(code('ORDER BY price DESC'), h('div', { style: 'height:16px' }), o); };
  const two = () => { r.part(2, ''); r.tasks([
    { goal: 'Madame Odile wants a list of all people who work here. Show their `name` and their `job`.', sql: 'SELECT ¦name ¦, ¦job ¦FROM ¦staff', extra: ['staff_id', '*', 'guests'], hint: 'First the columns after SELECT, with a comma in between, then the table after FROM.', why: 'Two columns, eight rows. Nobody has to see the rest.' },
    { goal: 'A guest wants to save money. Show `room` and `price` of the three cheapest rooms, the cheapest first. If the price is the same, the lower room number comes first.', sql: 'SELECT ¦room ¦, ¦price ¦FROM ¦rooms ¦ORDER BY ¦price ¦, ¦room ¦LIMIT ¦3', extra: ['DESC', 'floor', '10'], ordered: true, hint: 'After ORDER BY you can write two columns with a comma. Don’t use DESC here.', why: 'Sorted by price, and by room number when there’s a tie.' },
    { goal: 'Which different things can guests order at all? Show every `item` only once.', sql: 'SELECT ¦DISTINCT ¦item ¦FROM ¦orders', extra: ['amount', 'LIMIT', '1'], hint: 'There’s a word that belongs right after SELECT and throws out everything that’s there twice.', why: '968 orders, but only six different things.' },
    { goal: 'The latest five times that a key was taken, the newest first. Show `room` and `taken_at`.', sql: 'SELECT ¦room ¦, ¦taken_at ¦FROM ¦keylog ¦ORDER BY ¦taken_at ¦DESC ¦LIMIT ¦5', extra: ['back_at', 'DISTINCT', '1'], ordered: true, hint: 'The newest time is the biggest one, so it goes from big to small.', why: 'And look at the top: 312, at 23:40. The very last key that anybody took that night.' },
  ], three); };
  const three = () => { r.part(3, ''); several(r, [
    [() => code('SELECT room price\nFROM rooms'), 'A comma is missing after room. What happens?', [['The column room is shown with the name “price”', true], ['The database adds the comma itself', false], ['Both columns are shown', false]], 'Without a comma, the second word becomes a new name for the first column. No error at all, only a wrong heading. That’s one of the nastiest little mistakes in SQL.'],
    [() => code('SELECT name\nFROM guests\nLIMIT 1'), 'Is this the first guest who ever came?', [['Not necessarily, nobody said how to sort', true], ['Yes, tables are sorted by time', false], ['Yes, LIMIT sorts', false]], 'Without ORDER BY, “first” has no meaning.'],
  ], 'Finish', () => r.end(13, 'The lift runs like clockwork!', 'Everybody arrived, more or less.', 'SELECT names the columns, FROM the table, ORDER BY the order, and LIMIT how many rows you want.')); };
  one();
}
