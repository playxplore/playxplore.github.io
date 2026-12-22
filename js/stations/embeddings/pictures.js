// Drawings for station 4: the in → what happens → out strip, and the three questions at the end.
const INK = '#0f3b36', RED = '#d42f4a', GOLD = '#f2b51d', BLUE = '#2b6fd6', LINE = '#7fa39b';
const svg = (alt, inside, w = 320, h = 170) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}" font-family="Barlow, sans-serif" font-weight="600" font-size="16" text-anchor="middle">${inside}</svg>`;
const bead = (x, y, w, t, fill = INK, ink = '#fff') => `<rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="32" rx="16" fill="${fill}"/><text x="${x}" y="${y + 5.5}" fill="${ink}">${t}</text>`;
const dot = (x, y, t, fill, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><text x="${x + 13}" y="${y + 5}" text-anchor="start" font-size="14" fill="${INK}">${t}</text>`;
const column = (x, y, nums) => nums.map((n, i) => `<rect x="${x - 34}" y="${y + i * 22}" width="68" height="20" rx="4" fill="#fff" stroke="${LINE}"/><text x="${x}" y="${y + 15 + i * 22}" font-size="13" fill="${INK}">${n}</text>`).join('');

export const FLOW = [
  { title: 'In: a token’s number', text: 'Just a label, like a locker number. It says nothing about meaning.', pic: svg('A bead labelled scared with the number 12008', bead(160, 70, 100, 'scared') + `<text x="160" y="125" font-size="24" fill="${INK}">12008</text>`) },
  { title: 'What happens: look up its list', text: 'GPT-2 keeps one list of 768 numbers for every token, and swaps the number for its list.', pic: svg('The number 12008 turns into a column of numbers', `<text x="80" y="90" font-size="22" fill="${INK}">12008</text><path d="M120,84h40" stroke="${RED}" stroke-width="4"/><path d="M152,76l10,8l-10,8" fill="none" stroke="${RED}" stroke-width="4"/>` + column(215, 20, ['−0.041', '−0.168', '0.252', '−0.012', '…', '768 in all'].slice(0, 6))) },
  { title: 'Out: a place among words', text: 'Similar words got similar lists, so they sit close together.', pic: svg('Dots on a map: scared near frightened and afraid, cat far away', dot(110, 70, 'scared', RED) + dot(150, 95, 'afraid', RED) + dot(90, 112, 'frightened', RED) + dot(235, 45, 'cat', BLUE) + dot(250, 120, 'bread', GOLD)) },
];

export const QUESTIONS = [
  { q: 'Who wrote GPT-2’s 768 numbers for “cat”?', a: 2,
    pic: svg('A bead labelled cat with a column of numbers next to it', bead(100, 85, 70, 'cat') + column(220, 30, ['0.03', '−0.11', '0.27', '…'])),
    o: ['A team of language experts', 'They come from a dictionary', 'Nobody: GPT-2 learned them from reading text'],
    why: 'They start out random. During training they are nudged, again and again, until words used in similar places end up with similar lists.' },
  { q: 'On GPT-2’s map, which word sits closest to “scared”?', a: 0,
    pic: svg('A red dot labelled scared with three unlabelled dots around it', dot(160, 85, 'scared', RED, 12) + `<circle cx="100" cy="50" r="8" fill="${LINE}"/><circle cx="235" cy="60" r="8" fill="${LINE}"/><circle cx="200" cy="135" r="8" fill="${LINE}"/>`),
    o: ['frightened', 'street', 'happy'],
    why: 'Of all the whole words GPT-2 knows, “frightened” is the closest to “scared”, with a closeness of 0.82 out of 1. “happy” is a feeling too, but it’s used in very different places.' },
  { q: 'Why squeeze 768 numbers into a 3D map at all?', a: 1,
    pic: svg('Many arrows squeezed into three axes', [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M160,90L${160 + Math.cos(i * 0.8) * 70},${90 + Math.sin(i * 0.8) * 55}" stroke="${LINE}" stroke-width="2"/>`).join('') + `<path d="M160,90H250M160,90V20M160,90L110,140" stroke="${INK}" stroke-width="4"/>`),
    o: ['GPT-2 only uses 3 of them', 'So people can see it; the map loses most of the detail', 'Because 3 numbers are more accurate'],
    why: 'We can only picture 3 directions. Our map keeps only about a fifth of the differences, which is why the closest words are worked out from all 768 numbers.' },
];
