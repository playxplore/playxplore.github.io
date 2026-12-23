// Drawings for station 4: the in → what happens → out strip, and the three questions at the end.
import { svg, text, bead, thread, arrow, orb, column, C } from '../../lib/draw.js';

const star = (x, y, t, c, r = 8) => `${orb(x, y, r, c)}${text(x + r + 7, y + 5, t, { a: 'start', s: 14 })}`;

export const FLOW = [
  { title: 'In: a token’s number', text: 'Just a label, like a locker number. It says nothing about meaning.', pic: svg('The word scared and its number, 12008', bead(160, 56, 'scared', { f: C.cyan, w: 92 }), arrow(160, 82, 160, 104), text(160, 138, '12008', { s: 26 })) },
  { title: 'What happens: look up its list', text: 'GPT-2 keeps one list of 768 numbers for every token, and swaps the number for its list.', pic: svg('The number 12008 turns into a list of numbers', text(74, 92, '12008', { s: 24 }), arrow(118, 85, 160, 85), column(222, 20, ['−0.041', '−0.168', '0.252', '−0.012', '…', '768 in all'], { w: 86 })) },
  { title: 'Out: a place among words', text: 'Similar words got similar lists, so they sit close together.', pic: svg('A star map: scared near frightened and afraid, cat and bread far away', thread('M74,66L118,96L56,124Z', 2, C.cyan), star(74, 66, 'scared', C.cyan), star(118, 96, 'afraid', C.cyan), star(56, 124, 'frightened', C.cyan), star(232, 42, 'cat', C.pink), star(244, 130, 'bread', C.gold)) },
];

export const QUESTIONS = [
  { q: 'Who wrote GPT-2’s 768 numbers for “cat”?', a: 2,
    pic: svg('The word cat and its list of numbers', bead(84, 85, 'cat', { f: C.pink, w: 66 }), arrow(128, 85, 164, 85), column(224, 42, ['0.03', '−0.11', '0.27', '…'], { w: 86 })),
    o: ['A team of language experts', 'They come from a dictionary', 'Nobody: GPT-2 learned them from reading text'],
    why: 'They start out random. During training they are nudged, again and again, until words used in similar places end up with similar lists.' },
  { q: 'On GPT-2’s map, which word sits closest to “scared”?', a: 0,
    pic: svg('A star labelled scared, with three stars that have no name yet', [[102, 48], [236, 44], [214, 136]].map(([x, y]) => `<path d="M150,88L${x},${y}" stroke="${C.line}" stroke-width="2" stroke-dasharray="4 6" stroke-linecap="round"/>${orb(x, y, 9, C.violet)}${text(x, y + 5, '?', { f: C.night, s: 14 })}`), star(150, 88, 'scared', C.gold, 11)),
    o: ['frightened', 'street', 'happy'],
    why: 'Of all the whole words GPT-2 knows, “frightened” is the closest to “scared”, with a closeness of 0.82 out of 1. “happy” is a feeling too, but it’s used in very different places.' },
  { q: 'Why squeeze 768 numbers into a 3D map at all?', a: 1,
    pic: svg('Many arrows squeezed into three', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => { const a = i * 0.571, x = (76 + Math.cos(a) * 52).toFixed(1), y = (85 + Math.sin(a) * 52).toFixed(1); return `<path d="M76,85L${x},${y}" stroke="${C.violet}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3.4" fill="${C.violet}"/>`; }), arrow(146, 85, 178, 85), arrow(232, 98, 292, 98, C.cyan, 4.5), arrow(232, 98, 232, 32, C.gold, 4.5), arrow(232, 98, 194, 140, C.pink, 4.5)),
    o: ['GPT-2 only uses 3 of them', 'So people can see it; the map loses most of the detail', 'Because 3 numbers are more accurate'],
    why: 'We can only picture 3 directions. Our map keeps only about a fifth of the differences, which is why the closest words are worked out from all 768 numbers.' },
];
