// Drawings for station 9: the in → what happens → out strip, and the three questions at the end.
const INK = '#0f3b36', RED = '#d42f4a', GOLD = '#f2b51d', LINE = '#7fa39b';
const svg = (alt, inside, w = 320, h = 170) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}" font-family="Barlow, sans-serif" font-weight="600" font-size="16" text-anchor="middle">${inside}</svg>`;
const bead = (x, y, w, t, fill = INK, ink = '#fff') => `<rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="32" rx="16" fill="${fill}"/><text x="${x}" y="${y + 5.5}" fill="${ink}">${t}</text>`;
const bars = (x, y, vals, labels, w = 150) => vals.map((v, i) => `<text x="${x - 8}" y="${y + i * 26 + 14}" text-anchor="end" font-size="14" fill="${INK}">${labels[i]}</text><rect x="${x}" y="${y + i * 26}" width="${v * w}" height="18" rx="9" fill="${i ? INK : RED}"/>`).join('');
// A wheel with slices in proportion to the chances.
const wheel = (cx, cy, r, parts, cols) => { let a = -Math.PI / 2; const total = parts.reduce((s, p) => s + p, 0); return parts.map((p, i) => { const b = a + (p / total) * Math.PI * 2, large = b - a > Math.PI ? 1 : 0, d = `M${cx},${cy}L${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}A${r},${r} 0 ${large} 1 ${(cx + r * Math.cos(b)).toFixed(1)},${(cy + r * Math.sin(b)).toFixed(1)}Z`; a = b; return `<path d="${d}" fill="${cols[i % cols.length]}" stroke="#fff" stroke-width="2"/>`; }).join('') + `<path d="M${cx},${cy - r - 12}l-8,-12h16z" fill="${INK}"/>`; };

export const FLOW = [
  { title: 'In: a score for every token', text: 'After all the layers, GPT-2 scores all 50,257 tokens for the gap. These are its real top four.', pic: svg('GPT-2’s scores: scared −117.5, close −118.2, dangerous −118.2, far −118.4', [['scared', '−117.5'], ['close', '−118.2'], ['dangerous', '−118.2'], ['far', '−118.4']].map(([w, s], i) => `<text x="150" y="${44 + i * 30}" text-anchor="end" fill="${INK}">${w}</text><text x="170" y="${44 + i * 30}" text-anchor="start" fill="${i ? INK : RED}" font-weight="800">${s}</text>`).join('')) },
  { title: 'What happens: softmax, then a spin', text: 'Softmax makes chances. Then one token is picked at random, following the chances.', pic: svg('A wheel with one big red slice and many smaller ones', wheel(160, 95, 62, [15, 7, 7, 6, 6, 59], [RED, INK, '#2a5c55', '#4b3f74', LINE, '#d3e8e0'])) },
  { title: 'Out: one more piece, then again', text: 'The picked piece joins the sentence, and GPT-2 runs again for the next one.', pic: svg('The sentence end with a new bead: too scared, then a question mark', `<path d="M10,85H310" stroke="${RED}" stroke-width="4"/>` + bead(70, 85, 60, 'was') + bead(140, 85, 58, 'too') + bead(222, 85, 86, 'scared', RED) + bead(290, 85, 40, '?', GOLD, INK)) },
];

export const QUESTIONS = [
  { q: 'How many tokens does GPT-2 score before each word it writes?', a: 2,
    pic: svg('Many small bars, too many to count', Array.from({ length: 60 }, (_, i) => `<rect x="${12 + i * 5}" y="${140 - (i === 7 ? 110 : 10 + ((i * 37) % 40))}" width="3" height="${i === 7 ? 110 : 10 + ((i * 37) % 40)}" fill="${i === 7 ? RED : INK}"/>`).join('')),
    o: ['Just the 5 most likely', 'Only the words that fit the grammar', 'All 50,257, every single time'],
    why: 'Every token gets a score, every time, even ones that make no sense. Softmax then gives each a chance, and most are tiny.' },
  { q: 'A chatbot keeps repeating itself. Which change could help?', a: 0,
    pic: svg('A sentence that repeats: very very very very', `<path d="M10,85H310" stroke="${RED}" stroke-width="4"/>` + [0, 1, 2, 3].map((i) => bead(50 + i * 74, 85, 64, 'very')).join('')),
    o: ['Raise the temperature a little', 'Lower the temperature to 0.1', 'Use fewer tokens'],
    why: 'Low temperature makes the favourite win almost every time, which can loop. A bit more heat lets other words through.' },
  { q: 'GPT-2 writes “too scared to do so”. How did “so” get picked?', a: 1,
    pic: svg('Four beads: scared, to, do, so', `<path d="M10,85H310" stroke="${RED}" stroke-width="4"/>` + [['scared', 80], ['to', 40], ['do', 42], ['so', 42]].map(([t, w], i) => bead([62, 140, 198, 262][i], 85, w, t, i === 3 ? RED : INK)).join('')),
    o: ['GPT-2 planned the whole sentence first', 'One piece at a time: each run of GPT-2 chose the next piece', 'It looked up the sentence in a book'],
    why: 'GPT-2 has no plan. It ran once for “to”, again for “do”, again for “so”, each time with everything before as its context.' },
];
