// Drawings for station 9: the in → what happens → out strip, and the three questions at the end.
import { svg, text, bead, thread, C } from '../../lib/draw.js';

// A wheel with slices in proportion to the chances, and a pointer on top.
const wheel = (cx, cy, r, parts, cols) => {
  let a = -Math.PI / 2; const total = parts.reduce((s, p) => s + p, 0), at = (t) => `${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t)).toFixed(1)}`;
  return `<circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="${C.line}" opacity=".25"/>` + parts.map((p, i) => { const b = a + (p / total) * Math.PI * 2, d = `M${cx},${cy}L${at(a)}A${r},${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${at(b)}Z`; a = b; return `<path d="${d}" fill="${cols[i % cols.length]}" stroke="${C.night}" stroke-width="2"/>`; }).join('') + `<circle cx="${cx}" cy="${cy}" r="9" fill="#fff"/><path d="M${cx},${cy - r + 6}l-9,-19h18z" fill="#fff"/>`;
};
const ending = (list, last) => { let x = 160 - list.reduce((a, [, w]) => a + w + 10, -10) / 2; return thread('M6,85H314') + list.map(([t, w], i) => { const s = bead(x + w / 2, 85, t, { w, f: i === list.length - 1 ? last : C.word }); x += w + 10; return s; }).join(''); };

export const FLOW = [
  { title: 'In: a score for every token', text: 'After all the layers, GPT-2 scores all 50,257 tokens for the gap. These are its real top four.', pic: svg('GPT-2’s scores: scared −117.5, close −118.2, dangerous −118.2, far −118.4', [['scared', '−117.5'], ['close', '−118.2'], ['dangerous', '−118.2'], ['far', '−118.4']].map(([w, s], i) => `${text(158, 46 + i * 31, w, { a: 'end', f: i ? C.text : C.gold })}${text(184, 46 + i * 31, s, { a: 'start', f: i ? C.text : C.gold })}`)) },
  { title: 'What happens: softmax, then a spin', text: 'Softmax makes chances. Then one token is picked at random, following the chances.', pic: svg('A wheel with one golden slice and many smaller ones', wheel(160, 92, 60, [15, 7, 7, 6, 6, 59], [C.gold, C.cyan, C.pink, C.violet, '#4bbfe6', C.pale])) },
  { title: 'Out: one more piece, then again', text: 'The picked piece joins the sentence, and GPT-2 runs again for the next one.', pic: svg('The end of the sentence with a new word: was, too, scared, then a question mark', thread('M6,85H314'), bead(48, 85, 'was'), bead(114, 85, 'too'), bead(194, 85, 'scared', { f: C.cyan }), bead(272, 85, '?', { f: C.gold, w: 50 })) },
];

export const QUESTIONS = [
  { q: 'How many tokens does GPT-2 score before each word it writes?', a: 2,
    pic: svg('Many small bars, too many to count', Array.from({ length: 58 }, (_, i) => { const v = i === 7 ? 108 : 10 + ((i * 37) % 40); return `<rect x="${17 + i * 5}" y="${142 - v}" width="3" height="${v}" rx="1.5" fill="${i === 7 ? C.gold : C.violet}"/>`; })),
    o: ['Just the 5 most likely', 'Only the words that fit the grammar', 'All 50,257, every single time'],
    why: 'Every token gets a score, every time, even ones that make no sense. Softmax then gives each a chance, and most are tiny.' },
  { q: 'A chatbot keeps repeating itself. Which change could help?', a: 0,
    pic: svg('A sentence that repeats: very very very very', ending([['very', 62], ['very', 62], ['very', 62], ['very', 62]], C.word)),
    o: ['Raise the temperature a little', 'Lower the temperature to 0.1', 'Use fewer tokens'],
    why: 'Low temperature makes the favourite win almost every time, which can loop. A bit more heat lets other words through.' },
  { q: 'GPT-2 writes “too scared to do so”. How did “so” get picked?', a: 1,
    pic: svg('Four words on a thread: scared, to, do, so', ending([['scared', 80], ['to', 44], ['do', 46], ['so', 48]], C.gold)),
    o: ['GPT-2 planned the whole sentence first', 'One piece at a time: each run of GPT-2 chose the next piece', 'It looked up the sentence in a book'],
    why: 'GPT-2 has no plan. It ran once for “to”, again for “do”, again for “so”, each time with everything before as its context.' },
];
