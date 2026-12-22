// Drawings for station 3: the in → what happens → out strip, and the three questions at the end.
const INK = '#0f3b36', RED = '#d42f4a', GOLD = '#f2b51d', CLOTH = '#fffaf0';
const svg = (alt, inside, w = 320, h = 170) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}" font-family="Barlow, sans-serif" font-weight="600" font-size="16" text-anchor="middle">${inside}</svg>`;
const bead = (x, y, w, t, fill = INK, ink = '#fff') => `<rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="32" rx="16" fill="${fill}"/><text x="${x}" y="${y + 5.5}" fill="${ink}">${t}</text>`;
const thread = (y, x1 = 0, x2 = 320) => `<path d="M${x1},${y}H${x2}" stroke="${RED}" stroke-width="4"/>`;
const row = (y, items, gap = 8) => { const total = items.reduce((a, [, w]) => a + w + gap, -gap); let x = 160 - total / 2; return items.map(([t, w, f, i]) => { const s = bead(x + w / 2, y, w, t, f, i); x += w + gap; return s; }).join(''); };
const ribbon = (y, text) => `<rect x="20" y="${y - 20}" width="280" height="40" rx="6" fill="${CLOTH}" stroke="${INK}" stroke-width="2"/><text x="160" y="${y + 6}" fill="${INK}">${text}</text>`;
const scissors = (x, y) => `<g transform="translate(${x},${y})" fill="none" stroke="${INK}" stroke-width="3"><circle cx="-8" cy="12" r="6"/><circle cx="8" cy="12" r="6"/><path d="M-4,7L6,-14M4,7L-6,-14"/></g>`;

export const FLOW = [
  { title: 'In: text', text: 'Letters, spaces and signs, as you’d type them.', pic: svg('A ribbon of text: didn’t cross', ribbon(85, 'didn’t cross the street')) },
  { title: 'What happens: cut into tokens', text: 'The tokenizer cuts the text into pieces from GPT-2’s fixed list.', pic: svg('Scissors cutting the ribbon into pieces', ribbon(70, 'didn | ’t | cross | the') + scissors(118, 128) + scissors(200, 128)) },
  { title: 'Out: numbers', text: 'Each piece becomes its number in the list. That’s all GPT-2 ever sees.', pic: svg('Four beads with numbers under them: 1422, 470, 3272, 262', thread(70) + row(70, [['didn', 62], ['’t', 40], ['cross', 66], ['the', 50]]) + [[1422, 70], [470, 129], [3272, 190], [262, 256]].map(([n, x]) => `<text x="${x}" y="120" fill="${INK}" font-size="15">${n}</text>`).join('')) },
];

export const QUESTIONS = [
  { q: 'How many tokens does GPT-2 cut “unbelievably” into?', a: 0,
    pic: svg('The word unbelievably on a ribbon, with a question mark', ribbon(85, 'unbelievably') + `<text x="290" y="48" font-size="34" fill="${RED}">?</text>`),
    o: ['One: it’s a single token', 'Three: un, believ, ably', 'Twelve: one per letter'],
    why: 'It’s long, but common enough in GPT-2’s training text to get a token of its own (number 48,943). “Photosynthesis”, about as long, breaks in two.' },
  { q: 'Why does GPT-2 use pieces of words, not only whole words?', a: 1,
    pic: svg('A made-up word cut into three beads: Ed, ul, ater', thread(85) + row(85, [['Ed', 50], ['ul', 44], ['ater', 60]], 10)),
    o: ['Pieces are faster to type', 'So it can handle any word, even new or made-up ones', 'Because it doesn’t know any whole words'],
    why: 'No list can hold every word ever written. With pieces, even a brand-new name like “Edulater” can be built: Ed, ul, ater.' },
  { q: 'What does a token’s number tell GPT-2?', a: 1,
    pic: svg('A bead labelled street with the number 4675 under it', thread(70) + row(70, [['street', 90]]) + `<text x="160" y="122" fill="${INK}" font-size="22">4675</text>`),
    o: ['What the word means', 'Which piece it is, like a locker number', 'How many letters it has'],
    why: 'The number is only a label. “street” is 4675 and “road” is 2975, but nothing in those numbers says they mean similar things. Meaning comes next, in station 4.' },
];
