// SQL basics, level 12: subqueries and WITH. A big question becomes a staircase of small ones.
import { h, btn, room, sheet, newWords, block, flow, movie, game, questions, bench, code, sql, grid, rounds, several, order, source, wait } from '../parts.js';
import { ask } from '../desk.js';
import { pic, table, at, words, arrow, plate, C } from '../draw.js';
import { play } from '../../lib/sound.js';

const step = (x, y, w, t) => `<path d="M${x} ${y}H${x + w}V168H${x}Z" fill="${C.DARK}" stroke="${C.GOLD}" stroke-width="2.500"/>${words(x + w / 2, y + 24, t, { s: 16 })}`;
export async function build(root) {
  root.append(top(), sheet(
    newWords('cte', 'subquery', 'sql query'),
    movie('stepwise', 'WITH: step by step', 31),
    block('Give every step a name', ['“Which stays spent more than the average?” You can’t answer that in one go. First you need the bill of each stay. Then the average of all bills. And only then can you compare.', 'With `WITH` you write down each step and give it a name. After that you can use the name like a table. Such a named step is called a [[cte|CTE]]. It exists only for this one question, and nothing is saved.'],
      flow('A staircase of questions', [
        ['Step 1: a bill for each stay', pic('The first step', step(24, 118, 90, 'bill'))],
        ['Step 2: the average of all bills', pic('The second step', step(24, 118, 90, 'bill'), step(114, 80, 90, 'average'))],
        ['Step 3: compare', pic('The third step', step(24, 118, 90, 'bill'), step(114, 80, 90, 'average'), step(204, 42, 90, 'answer'))],
      ])),
    game({ id: 'stepwise-stairs', title: 'Up the grand staircase', how: 'A big query is built step by step, with WITH. Put the steps in order, then write them yourself.', start: stairs }),
    block('Small brackets, or steps with names?', ['For one single value, a question in brackets is enough: `WHERE price > (SELECT AVG(price) FROM rooms)`. That’s a [[subquery]].', 'As soon as brackets stand in brackets, take WITH. You read it from top to bottom like a recipe, and you can check every step on its own. That’s how you find mistakes.'], code('-- in brackets: read from the inside out\nSELECT COUNT(*) FROM (\n  SELECT stay_id, SUM(amount) AS total FROM orders GROUP BY stay_id\n) WHERE total > 20\n\n-- with a name: read from top to bottom\nWITH bill AS (\n  SELECT stay_id, SUM(amount) AS total FROM orders GROUP BY stay_id\n)\nSELECT COUNT(*) FROM bill WHERE total > 20')),
    bench({ tries: [['The whole staircase', 'WITH bill AS (\n  SELECT stay_id, SUM(amount) AS total\n  FROM orders\n  GROUP BY stay_id\n),\naverage AS (\n  SELECT AVG(total) AS value FROM bill\n)\nSELECT bill.stay_id, bill.total\nFROM bill, average\nWHERE bill.total > average.value\nORDER BY bill.total DESC'], ['Rooms above the average price', 'SELECT room, price\nFROM rooms\nWHERE price > (SELECT AVG(price) FROM rooms)'], ['Guests who came back', 'WITH visits AS (\n  SELECT guest_id, COUNT(*) AS n\n  FROM stays\n  GROUP BY guest_id\n)\nSELECT g.name, v.n\nFROM visits v\nJOIN guests g USING (guest_id)\nWHERE v.n > 3\nORDER BY v.n DESC'], ['Is there at least one?', 'SELECT name\nFROM guests g\nWHERE EXISTS (\n  SELECT 1 FROM luggage l\n  WHERE l.guest_id = g.guest_id AND l.kind = \'violin case\'\n)']], tables: ['orders', 'stays', 'rooms', 'guests', 'luggage'] }),
    block('Three quick questions', null, questions('stepwise', [
      { q: 'What happens to a CTE when the question is finished?', a: 1, pic: pic('A step that fades', `<g opacity=".35">${step(114, 80, 90, 'bill')}</g>`), o: ['It stays as a new table', 'It’s gone', 'It’s saved for tomorrow'], why: 'WITH only lives inside this one question. If you want to keep it, you create a view or a table.' },
      { q: 'What is WHERE room IN (SELECT room FROM lost) looking for?', a: 0, pic: pic('A list in brackets', plate(160, 88, 'IN ( 204, 312 … )', { s: 24, w: 250 })), o: ['Rooms where something was left behind', 'Rooms that have been lost', 'The last room'], why: 'The question in brackets gives you a list, and IN checks if the room is on it.' },
      { q: 'Your big query gives a strange result. What do you do first?', a: 2, pic: pic('Look at one step', step(24, 118, 90, '1 ✓'), step(114, 80, 90, '2 ?'), step(204, 42, 90, '3')), o: ['Write it again from the start', 'Add DISTINCT', 'Look at every step on its own'], why: 'Put SELECT * FROM step_1 at the end, look, then go on to the next. DISTINCT often only hides the mistake.' },
    ])),
    source()));
}
const ST = [
  ['bill', 'What did each stay order?', 'SELECT stay_id, SUM(amount) AS total\nFROM orders\nGROUP BY stay_id', 'One row for each stay. Now we know every bill.'],
  ['average', 'How big is a bill on average?', 'SELECT ROUND(AVG(total), 2) AS value\nFROM bill', 'The second step stands on the first. It uses “bill” like a table.'],
  ['big_ones', 'Which bills are above that?', 'SELECT bill.stay_id, bill.total\nFROM bill, average\nWHERE bill.total > average.value', 'Now both steps are used at once.'],
  ['', 'And whose bills are they?', 'SELECT g.name, b.total\nFROM big_ones b\nJOIN stays s USING (stay_id)\nJOIN guests g USING (guest_id)\nORDER BY b.total DESC', 'At the top: names. Four small questions, and none of them was difficult.'],
];
function top() {
  let at_ = -1; const out = h('div', { class: 'hh-out' }), all = ST.map(([n, t], i) => h('button', { type: 'button', class: 'hh-stair', style: `--i:${i}`, onclick: () => go(i) }, h('b', { text: String(i + 1) }), h('span', {}, h('strong', { text: t }), n && h('em', { text: `WITH ${n}` })))), stairs_ = h('div', { class: 'hh-stairs no-voice' }, all);
  const go = async (i) => { at_ = i; all.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('was', k < i); }); const withs = ST.slice(0, i).filter((s) => s[0]).map((s) => `${s[0]} AS (\n${s[2].split('\n').map((l) => `  ${l}`).join('\n')}\n)`).join(',\n'), r = await ask(`${withs ? `WITH ${withs}\n` : ''}${ST[i][2]}`); if (at_ !== i) return; out.replaceChildren(code(ST[i][2]), h('div', { style: 'height:12px' }), grid(r, { most: 4 })); out.classList.remove('flash'); void out.offsetWidth; out.classList.add('flash'); play(i === 3 ? 'good' : 'tap'); scene.says(ST[i][3]); scene.man.mood(i === 3 ? 'heron-key' : 'heron-point'); };
  const scene = room({ place: 'stairs', name: 'One step at a time', who: 'heron-point', side: 'left', lede: '“Nobody jumps up a staircase. You take one step, and stand on it to take the next. Good questions work the same way.”', inside: h('div', { class: 'hh-two up' }, stairs_, out) });
  scene.says('Which guests spent more than the average on one stay? Climb up, step by step.'); setTimeout(() => at_ < 0 && go(0), 700); return scene;
}
function stairs(api) {
  const r = rounds(api, 3);
  const one = () => { r.part(1, '“Which floor has the room with the most stays?” Put the steps in order.'); r.show(order(['Count the stays for each room', 'Find the highest of these numbers', 'Take the room that has this number', 'Look up the floor of that room'], { right: r.right, wrong: r.wrong, head: 'Up the stairs', draw: (t) => h('span', { text: t }), done: (bad) => { r.add(bad < 1 ? 3 : bad < 3 ? 2 : 1); r.say('Exactly. Each step needs the one before it. If you can say it in this order, you can write it.'); r.next('Go on', two); } })); };
  const two = () => { r.part(2, ''); r.tasks([
    { goal: 'Which rooms cost more than the average room? Show only `room`.', sql: 'SELECT ¦room ¦FROM ¦rooms ¦WHERE ¦price ¦> ¦(SELECT AVG(price) FROM rooms)', extra: ['AVG(price)', 'HAVING', '(SELECT MAX(price) FROM rooms)'], hint: 'WHERE can’t calculate an average. But it can compare with a small question in brackets.', why: 'First the question in brackets gives one number, then every room is compared with it.' },
    { goal: 'Which guests have a piece of luggage with the same tag as somebody else? Step 1 is written already. Show `name` and `tag`.', sql: 'WITH shared AS (SELECT tag FROM luggage GROUP BY tag HAVING COUNT(*) > 1) ¦SELECT ¦g.name ¦, ¦l.tag ¦FROM ¦luggage l ¦JOIN ¦guests g ¦ON ¦g.guest_id ¦= ¦l.guest_id ¦JOIN ¦shared ¦ON ¦shared.tag ¦= ¦l.tag', extra: ['WHERE', 'g.city', 'LEFT JOIN'], hint: 'Start with the finished step, then join three things: luggage, guests, and shared.', why: 'Look at that! Vera Quist and Valerie Falk have the same tag, 478, on their suitcase. Two names, one suitcase.' },
  ], three); };
  const three = () => { r.part(3, ''); several(r, [
    [() => code('WITH visits AS (\n  SELECT guest_id, COUNT(*) AS n\n  FROM stays\n  GROUP BY guest_id\n)\nSELECT AVG(n)\nFROM visits'), 'What does this find out?', [['How many times a guest comes on average', true], ['How many guests there are', false], ['How long a stay is on average', false]], 'First the visits of each guest, then the average of them. An average of a count: that always takes two steps.'],
    [() => code('WITH a AS (SELECT x FROM b),\n     b AS (SELECT 1 AS x)\nSELECT * FROM a'), 'Why is this a bad idea?', [['Step a stands on step b, but b comes later', true], ['Names must be longer', false], ['WITH may only have one step', false]], 'Most databases refuse this. A step can only stand on steps before it.'],
    [() => code("SELECT name FROM guests\nWHERE guest_id NOT IN (\n  SELECT guest_id FROM keylog\n)"), 'This gives you nobody at all. What’s behind it?', [['There’s a NULL in the list, and then NOT IN is never clearly true', true], ['Everybody has taken a key', false], ['NOT IN doesn’t exist', false]], 'When the maids take a key, no guest is written down, so there are NULLs in the list. Use NOT EXISTS, or a LEFT JOIN with IS NULL.'],
  ], 'Finish', () => r.end(10, 'At the top, and not even out of breath!', 'You’re up.', 'Split a big query into small ones. WITH gives every step a name, a CTE, and you can check each one on its own.')); };
  one();
}
