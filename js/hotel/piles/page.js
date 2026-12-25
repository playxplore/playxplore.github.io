// SQL basics, level 6: GROUP BY. Luggage glides into piles, and every pile gets one row.
import { h, room, sheet, newWords, block, flow, movie, game, questions, bench, code, rounds, several, sorter, choice, answer, source, glide } from '../parts.js';
import { ask } from '../desk.js';
import { pic, table, at, words, bag, plate, arrow, C } from '../draw.js';
import { play } from '../../lib/sound.js';

const TONE = { suitcase: '#8a2239', trunk: '#1c6b5a', 'hat box': '#d8c393', 'travel bag': '#33425e' };
export async function build(root) {
  root.append(top(), sheet(
    newWords('group', 'aggregate', 'row'),
    movie('piles', 'GROUP BY', 35),
    block('One answer for every group', ['`COUNT` and `SUM` gave you one number for everything. But the interesting questions sound different: how much **for each** dish, how many **on each** floor, how long **per** guest?', '`GROUP BY` puts rows with the same value into the same [[group]], like luggage into piles. Then the function works on each group alone, and each group becomes one row of the answer.'],
      flow('From rows to groups', [
        ['All the rows', pic('Mixed luggage', bag(60, 80, C.RED), bag(118, 104, '#1c6b5a'), bag(176, 74, C.RED), bag(236, 106, '#33425e'), bag(270, 60, '#1c6b5a'))],
        ['GROUP BY kind: sorted', pic('Three groups', bag(66, 118, C.RED), bag(66, 80, C.RED), bag(160, 118, '#1c6b5a'), bag(160, 80, '#1c6b5a'), bag(254, 118, '#33425e'))],
        ['COUNT(*): one row for each group', pic('A table with three rows', table(88, 40, ['kind', 'count'], [['suitcase', '2'], ['trunk', '2'], ['bag', '1']], { w: 74, h: 26 }))],
      ])),
    game({ id: 'piles-luggage', title: 'Piet’s luggage room', how: 'The night train has arrived, and the luggage room is chaos. Help Piet sort, then find out what the groups tell you.', start: luggage }),
    block('What may stand after SELECT?', 'After grouping, there’s only one row per group. So SELECT may only contain two things: the columns you grouped by, and functions such as COUNT. If you ask for the `name` while grouping by `kind`, which of the 90 names should it be? PostgreSQL refuses. SQLite just takes any one of them, and that’s worse, because it looks like an answer.'),
    bench({ tries: [['Income per item', 'SELECT item, COUNT(*) AS orders, SUM(amount) AS income\nFROM orders\nGROUP BY item\nORDER BY income DESC'], ['Rooms per kind', 'SELECT kind, COUNT(*), AVG(price)\nFROM rooms\nGROUP BY kind'], ['Guests per city', 'SELECT city, COUNT(*)\nFROM guests\nGROUP BY city\nORDER BY COUNT(*) DESC'], ['Two columns at once', 'SELECT floor, kind, COUNT(*)\nFROM rooms\nGROUP BY floor, kind'], ['Arrivals per month', 'SELECT substr(arrived, 1, 7) AS month, COUNT(*)\nFROM stays\nGROUP BY month']], tables: ['orders', 'rooms', 'guests', 'stays', 'luggage'] }),
    block('Three quick questions', null, questions('piles', [
      { q: 'GROUP BY city, and some guests have no city. What happens to them?', a: 2, pic: pic('A group without a name', plate(70, 84, 'Oslo', { w: 84 }), plate(162, 84, 'Paris', { w: 84 }), `<rect x="214" y="66" width="86" height="36" fill="none" stroke="${C.GOLD}" stroke-width="2.500" stroke-dasharray="5 4"/>`, words(257, 90, 'NULL', { s: 17, c: C.GOLD })), o: ['They are left out', 'Each gets a group of their own', 'They form one group together, called NULL'], why: 'Grouping is the exception: here all NULLs count as the same. So the hole gets its own row, and you can see how big it is.' },
      { q: 'GROUP BY floor, kind: how many groups are there, with 6 floors and 3 kinds?', a: 1, pic: pic('Six by three', words(160, 108, '6 × 3', { s: 56 })), o: ['9', 'Up to 18', '72'], why: 'Every combination that really exists gets its own group.' },
      { q: 'Where does WHERE stand?', a: 0, pic: pic('WHERE comes first', plate(70, 88, 'WHERE', { w: 100 }), arrow(126, 88, 150, 88), plate(230, 88, 'GROUP BY', { w: 130 })), o: ['Before GROUP BY: rows are chosen first, then grouped', 'After GROUP BY', 'It can’t be used with GROUP BY'], why: 'WHERE filters single rows. Only the rows that are left can get into a group.' },
    ])),
    source()));
}
const HOW = [['', 'All in one heap'], ['kind', '`GROUP BY kind`'], ['room', '`GROUP BY floor`']];
function top() {
  let list = []; const floor = h('div', { class: 'hh-floor no-voice', role: 'img', 'aria-label': 'Luggage on the floor' }), show = answer(6);
  const put = async (by) => { const names = by === 'kind' ? Object.keys(TONE) : by ? [1, 2, 3, 4, 5, 6] : ['']; const at0 = new Map([...floor.querySelectorAll('.hh-bag')].map((b) => [b, b.getBoundingClientRect()])), piles = names.map((n) => h('div', { class: 'hh-pile' }, h('div', {}), h('b', { text: by ? (by === 'kind' ? n : `floor ${n}`) : '' }), h('span'))); list.forEach((x) => { const p = piles[by ? names.indexOf(by === 'kind' ? x.kind : x.floor) : 0]; p.firstChild.append(x.el); }); if (by) piles.forEach((p) => { p.lastChild.textContent = p.firstChild.childElementCount; }); floor.classList.toggle('sorted', !!by); floor.replaceChildren(...piles); if (matchMedia('(prefers-reduced-motion: no-preference)').matches) floor.querySelectorAll('.hh-bag').forEach((b, i) => { const a = at0.get(b), z = b.getBoundingClientRect(); if (a?.width) b.animate([{ transform: `translate(${a.left - z.left}px, ${a.top - z.top}px)` }, { transform: `translate(${(a.left - z.left) * 0.4}px, ${(a.top - z.top) * 0.4 - 46}px) rotate(${i % 2 ? 9 : -9}deg)`, offset: 0.55 }, { transform: 'none' }], { duration: 640, delay: i * 13, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' }); });
    play('tap'); await show.put(by === 'kind' ? 'SELECT kind, COUNT(*) AS pieces\nFROM luggage\nWHERE piece_id <= 40\nGROUP BY kind' : by ? 'SELECT r.floor, COUNT(*) AS pieces\nFROM …   -- joins come in level 9\nGROUP BY r.floor' : 'SELECT COUNT(*) AS pieces\nFROM luggage\nWHERE piece_id <= 40', { ask: by === 'room' ? async () => ({ columns: ['floor', 'pieces'], rows: names.map((n) => [n, list.filter((x) => x.floor === n).length]).filter((x) => x[1]) }) : ask }); scene.says(by ? `${names.filter((n) => list.some((x) => (by === 'kind' ? x.kind : x.floor) === n)).length} groups, so the answer has that many rows. Not one more.` : 'One heap, one number: 40 pieces. That’s all you learn.'); scene.man.mood(by ? 'piet-salute' : 'piet-boxes'); };
  const scene = room({ place: 'luggage', name: 'Into piles', who: 'piet-boxes', lede: '“Help! The night train brought 40 pieces, and everything lies in one heap. Madame wants to know how many of each kind there are. Of each kind!”', inside: h('div', { class: 'hh-two up' }, floor, h('div', { class: 'hh-tools' }, choice('How should Piet sort?', HOW, '', put), show)) });
  ask('SELECT l.kind, max(s.room) / 100 FROM luggage l JOIN stays s USING (guest_id) WHERE l.piece_id <= 40 GROUP BY l.piece_id').then((r) => { list = r.rows.map(([kind, f]) => ({ kind, floor: f, el: h('i', { class: `hh-bag ${kind.replace(' ', '-')}`, style: `--c:${TONE[kind] || '#8a2239'}` }) })); put(''); }); return scene;
}
const bins = Object.entries(TONE).map(([k, c]) => [k, pic(k, bag(160, 98, c, 1.9))]);
function luggage(api) {
  const r = rounds(api, 3);
  const one = () => { r.part(1, 'Which question needs GROUP BY, and which doesn’t?'); sorter(r, [
    ['“How many rooms does the hotel have?”', 0, 'One number for the whole hotel. No groups needed.'], ['“How many rooms are there on each floor?”', 1, '“On each” is the magic word: `GROUP BY floor`.'], ['“How much did every guest spend?”', 1, 'One group of bills for every guest: `GROUP BY guest`.'], ['“What was the most expensive order ever?”', 0, 'One value from all rows: `MAX`.'], ['“How many arrivals were there per day?”', 1, '“Per day” means one group for every day.'], ['“How long is the average stay?”', 0, 'One average over everything.'],
  ], [['One number', pic('One plate', plate(160, 88, '72', { s: 50, w: 140 }))], ['One row per group', pic('Several groups', bag(70, 118, C.RED), bag(70, 80, C.RED), bag(160, 118, '#1c6b5a'), bag(250, 118, '#33425e'), bag(250, 80, '#33425e'))]], two, { head: 'The question' }); };
  const two = () => { r.part(2, ''); r.tasks([
    { goal: 'How many pieces of luggage are there of each kind? Show `kind` and the number.', sql: 'SELECT ¦kind ¦, ¦COUNT(*) ¦FROM ¦luggage ¦GROUP BY ¦kind', extra: ['ORDER BY', 'tag', 'SUM(tag)'], hint: 'The column you sort by stands twice: after SELECT and after GROUP BY.', why: 'Each kind is one group, and each group is one row. And there’s exactly one violin case.' },
    { goal: 'Which item brings in the most money? Show `item` and the sum of its amounts, the biggest sum first.', sql: 'SELECT ¦item ¦, ¦SUM(amount) ¦FROM ¦orders ¦GROUP BY ¦item ¦ORDER BY ¦SUM(amount) ¦DESC', extra: ['COUNT(*)', 'amount', 'LIMIT'], ordered: true, hint: 'After GROUP BY you can sort by the sum: `ORDER BY SUM(amount) DESC`.', why: 'Champagne wins by a long way.' },
    { goal: 'How many double rooms are there on each floor? Show `floor` and the number.', sql: "SELECT ¦floor ¦, ¦COUNT(*) ¦FROM ¦rooms ¦WHERE ¦kind ¦= ¦'double' ¦GROUP BY ¦floor", extra: ['kind', 'price', "'suite'"], hint: 'First WHERE lets only double rooms in. Then they’re sorted by floor.', why: 'First WHERE, then the groups. The same number on every floor: somebody built this house with a ruler.' },
  ], three); };
  const three = () => { r.part(3, ''); several(r, [
    [() => code('SELECT kind, name, COUNT(*)\nFROM luggage JOIN guests USING (guest_id)\nGROUP BY kind'), 'What’s wrong with this question?', [['There are many names in each group, and nobody said which one', true], ['COUNT(*) must come first', false], ['kind can’t be used twice', false]], 'After SELECT, only the grouped columns and functions make sense.'],
    [() => code('SELECT city, COUNT(*)\nFROM guests\nGROUP BY city'), 'The answer has 10 rows, but there are only 9 cities. Why?', [['One row is for guests without a city', true], ['One city was counted twice', false], ['The first row is the heading', false]], 'All guests with NULL share one group.'],
    [() => code('SELECT DISTINCT floor\nFROM rooms'), 'Which question gives exactly the same answer?', [['`SELECT floor FROM rooms GROUP BY floor`', true], ['`SELECT COUNT(floor) FROM rooms`', false], ['`SELECT floor FROM rooms`', false]], 'Groups without a function: one row for each floor. That’s the same as DISTINCT.'],
  ], 'Finish', () => r.end(15, 'Piet throws his cap in the air!', 'The luggage room is tidy again.', 'GROUP BY puts rows into groups, and every group becomes one row. Look for the words “each” and “per” in a question.')); };
  one();
}
