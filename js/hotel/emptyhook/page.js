// SQL basics, level 4: NULL. The key to 312 is gone, and a question with = NULL doesn't find it.
import { h, T, P, btn, room, sheet, newWords, block, flow, movie, game, questions, bench, grid, code, sql, rounds, several, pair, live, source, wait, shuffle } from '../parts.js';
import { ask } from '../desk.js';
import { wall } from '../wall.js';
import { pic, table, hook, key, at, words, plate, lamp, cross, tick, face, C } from '../draw.js';
import { play } from '../../lib/sound.js';

export async function build(root) {
  const cities = await ask("SELECT name, city FROM guests WHERE guest_id IN (3, 88, 231, 12)"), counts = await ask('SELECT COUNT(*) AS guests, COUNT(city) AS with_city FROM guests');
  root.append(top(), sheet(
    newWords('null', 'unknown', 'condition'),
    movie('emptyhook', 'NULL', 35),
    block('Nothing written is not zero', ['In the key log there’s a column `back_at`: when did the key come back? For 312 nobody wrote anything there. The database marks such an empty field with [[NULL]]. It doesn’t mean zero, and it isn’t an empty text either. It means: we don’t know.', 'That’s why `back_at = NULL` finds nothing. You’re asking “Is this unknown thing the same as that unknown thing?” The only honest answer is: no idea. And WHERE keeps a row only if the answer is a clear yes.'],
      flow('Three things that look alike', [
        ['0: somebody counted, and there were none', pic('A shelf with a zero on it', at(160, 66, plate(0, 0, '0 bags', { s: 24, w: 130 })), words(160, 124, 'We looked. There are none.', { s: 16 }))],
        ['An empty text: somebody wrote nothing on purpose', pic('A blank card', `<rect x="96" y="44" width="128" height="62" fill="${C.CREAM}" stroke="${C.GOLD}" stroke-width="3"/><path d="M112 90H208" stroke="${C.LINE}" stroke-width="2"/>`, words(160, 134, 'The card is blank.', { s: 16 }))],
        ['NULL: nobody wrote anything down', pic('An empty hook', at(150, 86, hook(), 1.25), words(160, 150, 'We don’t know.', { s: 16 }))],
      ])),
    game({ id: 'emptyhook-lamps', title: 'Night round with the porter', how: 'What comes out when you compare something with NULL: true, false or unknown? Switch on the right lamp, then write three queries.', start: play3 }),
    block('What else NULL does', ['`COUNT(*)` counts rows. `COUNT(city)` counts only the rows where a city is written. SUM and AVG leave out NULL too, which is usually what you want, as long as you know it.', 'And if you’d rather see a word than a hole, `COALESCE` takes the first value that isn’t NULL.'],
      pair(live('SELECT COUNT(*) AS guests,\n       COUNT(city) AS with_city\nFROM guests', counts), live("SELECT name,\n  COALESCE(city, 'not asked') AS city\nFROM guests", { columns: cities.columns, rows: cities.rows.map(([n, c]) => [n, c ?? 'not asked']) }))),
    bench({ tries: [['Keys that are still out', 'SELECT *\nFROM keylog\nWHERE back_at IS NULL'], ['The mistake: = NULL', 'SELECT *\nFROM keylog\nWHERE back_at = NULL'], ['Guests without a city', 'SELECT name, city\nFROM guests\nWHERE city IS NULL'], ['Is NULL equal to NULL?', 'SELECT NULL = NULL AS equal,\n       NULL IS NULL AS is_null'], ['Who has no boss?', 'SELECT name, job\nFROM staff\nWHERE boss_id IS NULL']], tables: ['keylog', 'guests', 'staff'] }),
    block('Three quick questions', null, questions('emptyhook', [
      { q: 'You want the guests who are not from Vienna. What does city <> \'Vienna\' forget?', a: 1, pic: pic('A guest without a city', face(70, 86, '#d9b25f'), words(70, 128, 'Oslo', { s: 16 }), face(160, 86, '#b9c7d6'), words(160, 128, 'NULL', { s: 16, c: C.GOLD }), face(250, 86, '#cf8a6a'), words(250, 128, 'Vienna', { s: 16 })), o: ['Guests from Oslo', 'Guests whose city nobody wrote down', 'Nobody, it’s complete'], why: 'NULL <> \'Vienna\' is unknown, so those rows drop out silently. If you want them, add “OR city IS NULL”.' },
      { q: 'Five ratings: 4, 5, NULL, 5, NULL. What is AVG?', a: 2, pic: pic('Five plates, two of them empty', ...['4', '5', null, '5', null].map((v, i) => (v ? plate(44 + i * 58, 88, v, { w: 46, s: 22 }) : `<rect x="${22 + i * 58}" y="70" width="44" height="36" fill="none" stroke="${C.GOLD}" stroke-width="2" stroke-dasharray="4 4"/>`))), o: ['2.8, the empty ones count as 0', 'NULL, because something is missing', '4.67, only the three real ratings count'], why: 'AVG leaves the holes out: 14 divided by 3. That’s fine, but say how many people really answered.' },
      { q: 'What does WHERE do with a row when the answer is “unknown”?', a: 0, pic: pic('A lamp for unknown', lamp(80, 84, false), lamp(160, 84), lamp(240, 84, false), words(80, 132, 'true', { s: 15 }), words(160, 132, 'unknown', { s: 15, c: C.GOLD }), words(240, 132, 'false', { s: 15 })), o: ['It leaves it out', 'It keeps it, to be safe', 'It stops with an error'], why: 'Only a clear “true” gets through. That’s why holes in the data disappear without a sound.' },
    ])),
    source('Other databases treat NULL the same way in all of these examples. They differ when sorting: SQLite puts NULL first, PostgreSQL puts it last.')));
}

// the rack at midnight: two questions that look alike, and only one finds the key
function top() {
  const rack = wall({ away: [312] }), out = h('div', { class: 'hh-out' }), qs = [['WHERE back_at = NULL', 'Looks right, doesn’t it?', '='], ['WHERE back_at IS NULL', 'The special form for empty fields', 'is']];
  const btns = qs.map(([q, small, k]) => { const b = h('button', { type: 'button', class: 'hh-askbtn', 'aria-pressed': 'false', onclick: async () => { btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); const r = await ask(`SELECT room, taken_at, back_at FROM keylog ${q}`); rack.light(r.rows.map((x) => x[0])); out.replaceChildren(grid(r)); out.classList.remove('flash'); void out.offsetWidth; out.classList.add('flash'); play(k === 'is' ? 'good' : 'bad'); scene.man.mood(k === 'is' ? 'heron-shock' : 'heron-hook'); scene.says(k === 'is' ? 'There it is! Room 312, taken at 23:40, and never brought back. The empty field was the clue.' : 'Nothing. But we can see that a hook is empty! The query was wrong, not the data.'); } }, h('span', {}, sql(`SELECT room, taken_at, back_at FROM keylog\n${q}`)), h('small', { text: small })); return b; });
  const scene = room({ place: 'rack', name: 'The empty hook', who: 'heron-hook', lede: 'It’s midnight. 72 hooks, 71 keys. One key was taken and never came back. Ask the key log which one it is.', inside: h('div', { class: 'hh-two' }, rack, h('div', {}, h('div', { class: 'hh-asks no-voice' }, btns), out)) });
  scene.says('Two ways to ask. Try both, and look at the difference.'); return scene;
}

const LAMPS = [['true', 'True', '#6fe0a0'], ['false', 'False', '#e0566b'], ['unknown', 'Unknown', '#ffc75a']];
const CLAIMS = [["312 = 312", 'true', 'Two known numbers, and they’re equal.'], ["312 = NULL", 'unknown', 'Is 312 the same as something we don’t know? Nobody can say.'], ["NULL = NULL", 'unknown', 'Two empty fields. Maybe the same thing was forgotten twice, maybe not.'], ["NULL IS NULL", 'true', '`IS NULL` doesn’t compare values. It only asks if the field is empty. That has a clear answer.'], ["'Oslo' <> NULL", 'unknown', '“Not equal” doesn’t help either. Unknown stays unknown.'], ["0 = NULL", 'unknown', 'Zero is a number that somebody wrote down. NULL isn’t.'], ["'' IS NULL", 'false', 'An empty text is still a text. Somebody wrote it down.'], ["NULL IS NOT NULL", 'false', 'The field is empty, so “is not empty” is false.']];
function play3(api) {
  const r = rounds(api, 3), claims = shuffle(CLAIMS.slice(1)).slice(0, 5).concat([CLAIMS[0]]); let got = 0;
  const one = () => {
    r.part(1, 'Which lamp goes on? Decide first, then the database answers.'); const list = shuffle(claims);
    const go = (i) => { r.row(); r.tell(i + 1, `of ${list.length}`); const [claim, truth, why] = list[i], lamps = LAMPS.map(([k, t, l]) => h('div', { style: `--l:${l}`, text: t })); r.say('Which lamp goes on?'); const place = h('div'); r.show(h('div', { class: 'hh-slipcard no-voice' }, h('b', { text: 'Is this true?' }), sql(claim)), h('div', { class: 'hh-lamps no-voice', style: 'margin-top:18px' }, lamps), place);
      r.ask(LAMPS.map(([k, t]) => [t, k === truth]), async (ok) => { if (ok) got++; const a = await ask(`SELECT ${claim}`), v = a.rows[0][0]; lamps[v === null ? 2 : v ? 0 : 1].classList.add('on'); r.say(`${ok ? 'Right.' : 'Not quite.'} The database says ${v === null ? 'NULL, which means unknown' : v ? '1, which means true' : '0, which means false'}. ${why}`); r.next(i + 1 < list.length ? 'Next slip' : 'Go on', () => (i + 1 < list.length ? go(i + 1) : two())); }, place, true); }; go(0);
  };
  const two = () => { r.part(2, ''); r.tasks([
    { goal: 'The manager wants to know: which keys are still out, and since when? Show `room` and `taken_at`.', sql: 'SELECT ¦room ¦, ¦taken_at ¦FROM ¦keylog ¦WHERE ¦back_at ¦IS NULL', extra: ['= NULL', 'back_at', 'IS NOT NULL'], hint: 'The field that tells you is `back_at`, and the special form for “empty” has two words.', why: 'Only one key is missing. `IS NULL` is the only way to ask for an empty field.' },
    { goal: 'The post is waiting. For which guests has nobody written down a city? Show only the `name`.', sql: 'SELECT ¦name ¦FROM ¦guests ¦WHERE ¦city ¦IS NULL', extra: ["= ''", "= 'NULL'", 'IS NOT NULL', 'city'], hint: 'NULL is a mark, not a word, so it never stands in quotes.', why: '27 guests without a city. One of them will still matter tonight.' },
    { goal: 'A letter goes to everybody who is not from Vienna, also to those whose city we don’t know. Show `name` and `city`.', sql: "SELECT ¦name ¦, ¦city ¦FROM ¦guests ¦WHERE ¦city ¦<> ¦'Vienna' ¦OR ¦city ¦IS NULL", extra: ['AND', '='], hint: 'Two conditions, joined by OR: the city is different, or it is empty.', why: 'Without the second half, everybody without a city would have dropped out, and nobody would have noticed.' },
  ], three); };
  const three = () => { r.part(3, ''); several(r, [
    [() => code("SELECT COUNT(*), COUNT(city)\nFROM guests"), 'Why does this give two different numbers?', [['One counts rows, the other counts filled-in cities', true], ['One of them is wrong', false], ['The second one counts each city once', false]], '`COUNT(*)` counts every row. `COUNT(city)` skips the rows where the city is NULL.'],
    [() => code("SELECT name FROM guests\nWHERE city = 'Paris' OR city <> 'Paris'"), 'From Paris or not from Paris: is that everybody?', [['No, guests without a city are missing', true], ['Yes, there’s nothing else', false], ['No, only guests from Paris come out', false]], 'Both halves are unknown for them, and unknown OR unknown stays unknown.'],
  ], 'Finish the round', () => r.end(14, 'Not a hook escapes you!', 'The round is done.', 'NULL means “we don’t know”. It’s never equal to anything, not even to itself, so ask for it with IS NULL.')); };
  one();
}
