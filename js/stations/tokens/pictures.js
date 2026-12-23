// Drawings for station 3: the in → what happens → out strip, and the three questions at the end.
import { svg, text, bead, thread, arrow, C } from '../../lib/draw.js';

// a row of pieces: [text, width], in turns cyan and gold like the ones in the opening
const row = (y, items, gap = 8, cols = [C.cyan, C.gold]) => { let x = 160 - items.reduce((a, [, w]) => a + w + gap, -gap) / 2; return items.map(([t, w], i) => { const s = bead(x + w / 2, y, t, { w, f: cols[i % cols.length] }); x += w + gap; return s; }).join(''); };
const ribbon = (y, t) => `<rect x="22" y="${y - 21}" width="276" height="42" rx="9" fill="#ffffff12" stroke="${C.line}" stroke-width="2"/>${text(160, y + 6, t, { s: 18 })}`;
// scissors, open and pointing up
const scissors = (x, y) => `<g transform="translate(${x},${y})" fill="none" stroke="${C.pink}" stroke-width="3.4" stroke-linecap="round"><circle cx="-8" cy="13" r="6"/><circle cx="8" cy="13" r="6"/><path d="M-4,8L7,-15M4,8L-7,-15"/></g>`;
const FOUR = [['didn', 58], ['’t', 42], [' cross', 74], [' the', 54]], IDS = [1422, 470, 3272, 262];

export const FLOW = [
  { title: 'In: text', text: 'Letters, spaces and signs, as you’d type them.', pic: svg('A line of text: didn’t cross the', ribbon(85, 'didn’t cross the …')) },
  { title: 'What happens: cut into tokens', text: 'The tokenizer cuts the text into pieces from GPT-2’s fixed list.', pic: svg('Scissors cut the line into four pieces', row(66, FOUR, 14), scissors(102, 122), scissors(158, 122), scissors(238, 122)) },
  { title: 'Out: numbers', text: 'Each piece becomes its number in the list. That’s all GPT-2 ever sees.', pic: svg('Four pieces with numbers under them: 1422, 470, 3272, 262', row(48, FOUR, 14), [57, 121, 193, 271].map((x, i) => arrow(x, 74, x, 98, C.line, 3) + text(x, 126, IDS[i], { s: 18 }))) },
];

export const QUESTIONS = [
  { q: 'How many tokens does GPT-2 cut “unbelievably” into?', a: 0,
    pic: svg('The word unbelievably, with question marks where it could be cut', ribbon(85, 'unbelievably'), [128, 176].map((x) => `<path d="M${x},54V116" stroke="${C.pink}" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round"/>${text(x, 142, '?', { f: C.pink, s: 20 })}`)),
    o: ['One: it’s a single token', 'Three: un, believ, ably', 'Twelve: one per letter'],
    why: 'It’s long, but common enough in GPT-2’s training text to get a token of its own (number 48,943). “Photosynthesis”, about as long, breaks in two.' },
  { q: 'Why does GPT-2 use pieces of words, not only whole words?', a: 1,
    pic: svg('A made-up word built from three pieces: Ed, ul, ater', thread('M40,85H280'), row(85, [['Ed', 54], ['ul', 48], ['ater', 66]], 12)),
    o: ['Pieces are faster to type', 'So it can handle any word, even new or made-up ones', 'Because it doesn’t know any whole words'],
    why: 'No list can hold every word ever written. With pieces, even a brand-new name like “Edulater” can be built: Ed, ul, ater.' },
  { q: 'What does a token’s number tell GPT-2?', a: 1,
    pic: svg('The word street with the number 4675 under it', bead(160, 52, 'street', { f: C.cyan, w: 92 }), arrow(160, 78, 160, 102), text(160, 138, '4675', { s: 26 })),
    o: ['What the word means', 'Which piece it is, like a locker number', 'How many letters it has'],
    why: 'The number is only a label. “street” is 4675 and “road” is 2975, but nothing in those numbers says they mean similar things. Meaning comes next, in station 4.' },
];
