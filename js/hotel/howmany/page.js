// SQL basics, level 5: COUNT, SUM, AVG, MIN, MAX. Many rows go into the till, and one number comes out.
import { h, room, sheet, newWords, block, flow, movie, game, questions, bench, code, grid, rounds, several, sorter, choice, source, wait, calm, pair, live } from '../parts.js';
import { ask } from '../desk.js';
import { pic, table, at, words, coin, plate, arrow, C } from '../draw.js';
import { play } from '../../lib/sound.js';

export async function build(root) {
  const [a, b] = await Promise.all([ask('SELECT COUNT(*) AS stays,\n       COUNT(DISTINCT guest_id) AS people\nFROM stays'), ask("SELECT SUM(amount) AS total\nFROM orders\nWHERE item = 'caviar'")]);
  root.append(top(), sheet(
    newWords('aggregate', 'null', 'column'),
    movie('howmany', 'COUNT, SUM and AVG', 36),
    block('Many rows in, one number out', ['Until now, every row of your answer was a row from the table. An [[aggregate|aggregate function]] does something else: it takes many rows and gives you one single value.', '`COUNT` counts, `SUM` adds up, `AVG` takes the average, `MIN` and `MAX` find the smallest and the biggest. `WHERE` still comes first: only rows that fit the condition are counted.'],
      flow('Into the till', [
        ['Rows go in', pic('Three bills', table(84, 34, ['item', 'amount'], [['dinner', '6'], ['laundry', '3'], ['champagne', '11']], { w: 76, h: 27 }))],
        ['The function works', pic('SUM adds coins', coin(70, 84), coin(110, 84), coin(150, 84), plate(238, 84, 'SUM', { s: 26, w: 100 }), arrow(168, 84, 184, 84))],
        ['One number comes out', pic('The number twenty', plate(160, 88, '20', { s: 54, w: 150 }))],
      ])),
    game({ id: 'howmany-till', title: 'Closing the till', how: 'It’s the end of the month. The manager has questions, and every one of them needs exactly one number. Which function finds it?', start: till }),
    block('Two typical mistakes', ['`COUNT(*)` counts rows, not people. If a guest comes three times, there are three rows. `COUNT(DISTINCT guest_id)` counts each guest once.', 'And if there’s nothing to add up, `SUM` doesn’t give you 0, it gives you NULL. The database says: there was nothing. If you need a zero, write `COALESCE(SUM(amount), 0)`.'], pair(live('SELECT COUNT(*) AS stays,\n  COUNT(DISTINCT guest_id) AS people\nFROM stays', a), live("SELECT SUM(amount) AS total\nFROM orders\nWHERE item = 'caviar'", b))),
    bench({ tries: [['How many stays?', 'SELECT COUNT(*)\nFROM stays'], ['The whole income', 'SELECT SUM(amount) AS total,\n       ROUND(AVG(amount), 2) AS average\nFROM orders'], ['Only champagne', "SELECT COUNT(*) AS bottles, SUM(amount) AS total\nFROM orders\nWHERE item = 'champagne'"], ['First and last arrival', 'SELECT MIN(arrived), MAX(arrived)\nFROM stays'], ['The longest stay', 'SELECT MAX(nights)\nFROM stays']], tables: ['orders', 'stays', 'rooms'] }),
    block('Three quick questions', null, questions('howmany', [
      { q: 'What does SELECT name, MAX(price) try to do that makes no sense?', a: 1, pic: pic('One number beside many names', plate(238, 88, '38', { s: 36, w: 96 }), table(34, 44, ['name'], [['Ada'], ['Bruno'], ['Clara']], { w: 96, h: 26 })), o: ['MAX only works with whole numbers', 'It wants many names and one single number in the same row', 'MAX must come first'], why: 'One value and 240 names don’t fit into one row. PostgreSQL refuses, SQLite picks some name. Both show that the question is wrong.' },
      { q: 'You want the number of guests who ever stayed. Which one is right?', a: 2, pic: pic('One guest with three stays', words(80, 96, 'Ada', { s: 26 }), plate(200, 50, 'May', { w: 90 }), plate(200, 92, 'June', { w: 90 }), plate(200, 134, 'July', { w: 90 })), o: ['COUNT(*) FROM stays', 'SUM(guest_id) FROM stays', 'COUNT(DISTINCT guest_id) FROM stays'], why: 'Someone who comes three times has three rows, but is one guest. And adding up numbers of guests gives you nonsense, without any warning.' },
      { q: 'Prices: 10, 10, 10, 90. The average is 30. What does it tell you about a typical price?', a: 0, pic: pic('Three small stacks and a tall one', ...[10, 10, 10, 90].map((v, i) => `<rect x="${70 + i * 48}" y="${148 - v}" width="32" height="${v}" fill="${C.GOLD}"/>`)), o: ['Little: nobody pays 30', 'Everybody pays about 30', 'The average is wrong'], why: 'One big value pulls the average up. It’s calculated correctly, and still misleading. Look at MIN and MAX too.' },
    ])),
    source()));
}
const FN = { COUNT: (l) => l.length, SUM: (l) => l.reduce((a, b) => a + b, 0), AVG: (l) => l.reduce((a, b) => a + b, 0) / l.length, MIN: (l) => Math.min(...l), MAX: (l) => Math.max(...l) };
const SAYS = { COUNT: 'COUNT doesn’t care what’s on the bills. It only counts how many there are.', SUM: 'SUM adds up every amount.', AVG: 'AVG adds everything up and divides by the number of bills.', MIN: 'MIN looks for the smallest amount.', MAX: 'MAX looks for the biggest amount.' };
function top() {
  let list = [], bill = '…', fn = 'SUM', run = 0; const slips = h('div', { class: 'hh-slips no-voice' }), out = h('b', { class: 'hh-sum', text: '–' }), q = h('div');
  const go = async () => { const me = ++run, vals = list.map((x) => x[1]); q.replaceChildren(code(`SELECT ${fn}(amount)\nFROM orders\nWHERE stay_id = ${bill}`)); [...slips.children].forEach((s) => { s.className = 'hh-bill'; }); let seen = []; for (const [i, v] of vals.entries()) { const s = slips.children[i]; await wait(330); if (me !== run || !slips.isConnected) return; seen.push(v); const x = FN[fn](seen); s.classList.add('in'); if (fn === 'MIN' || fn === 'MAX') [...slips.children].forEach((k, j) => k.classList.toggle('win', vals[j] === x && j <= i)); out.textContent = Number.isInteger(x) ? x : x.toFixed(2); out.classList.remove('hit'); void out.offsetWidth; out.classList.add('hit'); play('tap'); } play('good'); scene.says(`${SAYS[fn]} ${vals.length} rows went in, and one number came out: ${out.textContent}.`); scene.man.mood('heron-key'); };
  const scene = room({ place: 'till', name: 'How many?', who: 'heron-read', lede: '“These are the bills of one single stay. The manager doesn’t want to see bills. She wants a number.”', inside: h('div', { class: 'hh-two' }, slips, h('div', { class: 'hh-tools' }, choice('What should the till do?', Object.keys(FN).map((f) => [f, `\`${f}\``]), fn, (v) => { fn = v; go(); }), q, h('div', { class: 'hh-till no-voice', 'aria-live': 'polite' }, out))) });
  ask('SELECT item, amount, stay_id FROM orders WHERE stay_id = (SELECT stay_id FROM orders GROUP BY stay_id HAVING count(*) = 5 AND count(DISTINCT amount) > 3 ORDER BY stay_id LIMIT 1)').then((r) => { list = r.rows; bill = list[0][2]; slips.replaceChildren(...list.map(([i, v]) => h('div', { class: 'hh-bill' }, h('span', { text: i }), h('b', { text: v })))); setTimeout(go, 900); });
  scene.says('Choose a function and watch what it does with the bills.'); return scene;
}
const FBIN = [['COUNT', pic('Counting', words(160, 104, '1, 2, 3 …', { s: 40 }))], ['SUM', pic('Adding', words(160, 112, '+', { s: 92 }))], ['AVG', pic('The middle', `<path d="M60 120L160 60L260 120" fill="none" stroke="${C.GOLD}" stroke-width="6"/>`, words(160, 142, 'the middle', { s: 22 }))], ['MAX', pic('The highest', `<path d="M90 130V96M130 130V80M170 130V44M210 130V88" stroke="${C.GOLD}" stroke-width="22"/>`, words(170, 34, '▼', { s: 20 }))]];
function till(api) {
  const r = rounds(api, 3);
  const one = () => { r.part(1, 'Which function answers the manager’s question?'); sorter(r, [
    ['“How much did we earn with champagne?”', 1, 'Adding up all amounts: SUM.'], ['“How many times was the key to 610 taken?”', 0, 'Every time is a row, and COUNT counts rows.'], ['“What was the most expensive single order?”', 3, 'The biggest value: MAX.'], ['“How long does a guest usually stay?”', 2, 'The average number of nights: AVG.'], ['“How many different cities do our guests come from?”', 0, '`COUNT(DISTINCT city)`: every city once.'], ['“When did somebody last arrive?”', 3, 'The latest date is the biggest one. MAX works with dates and texts too.'],
  ], FBIN, two, { head: 'Madame Odile asks' }); };
  const two = () => { r.part(2, ''); r.tasks([
    { goal: 'How many champagne orders were there, and how much money did they bring in? Show the number first, then the sum.', sql: "SELECT ¦COUNT(*) ¦, ¦SUM(amount) ¦FROM ¦orders ¦WHERE ¦item ¦= ¦'champagne'", extra: ['AVG(amount)', "'dinner'", 'item'], hint: 'Two functions after SELECT, with a comma in between. WHERE lets only champagne through.', why: 'Champagne brings in more than a third of everything the kitchen and the bar earn.' },
    { goal: 'What does a double room cost on average?', sql: "SELECT ¦AVG(price) ¦FROM ¦rooms ¦WHERE ¦kind ¦= ¦'double'", extra: ['SUM(price)', 'COUNT(*)', "'suite'"], hint: 'The function for the average has three letters.', why: '17.5 crowns. No room costs exactly that: an average doesn’t have to exist.' },
    { goal: 'How many different guests have stayed here at least once?', sql: 'SELECT ¦COUNT( ¦DISTINCT ¦guest_id ¦) ¦FROM ¦stays', extra: ['COUNT(*)', 'stay_id', 'guests'], hint: 'Count guests, not stays. DISTINCT goes inside the brackets.', why: '520 stays, but far fewer people. Many come back.' },
  ], three); };
  const three = () => { r.part(3, ''); several(r, [
    [() => grid({ columns: ['guest', 'rating'], rows: [['Ada', 5], ['Bruno', null], ['Clara', 3]] }, { name: 'Ratings, made up' }), 'What does `COUNT(rating)` give you?', [['2', true], ['3', false], ['8', false]], '`COUNT(column)` skips NULL. `COUNT(*)` would say 3.'],
    [() => code("SELECT AVG(nights)\nFROM stays\nWHERE room = 999"), 'There is no room 999. What comes out?', [['NULL', true], ['0', false], ['An error', false]], 'No rows, no average. The database doesn’t make anything up.'],
    [() => code("SELECT COUNT(*)\nFROM stays\nWHERE room = 999"), 'And here?', [['0', true], ['NULL', false], ['No row at all', false]], 'COUNT is the exception: “there are none” is a real number, zero.'],
  ], 'Finish', () => r.end(15, 'The till is right, to the last coin!', 'The till is closed.', 'Aggregate functions turn many rows into one value. COUNT(*) counts rows, COUNT(column) skips NULL, and SUM of nothing is NULL.')); };
  one();
}
