// Drawings for station 10: the in → what happens → out strip, and the three questions at the end.
import { svg, text, bead, thread, orb, arrow, C } from '../../lib/draw.js';

const VALLEY = 'M20,40C90,40 110,140 160,140S230,40 300,40';
const valley = `<path d="${VALLEY}V170H20Z" fill="${C.cyan}" opacity=".1"/><path d="${VALLEY}" fill="none" stroke="${C.cyan}" stroke-width="4" stroke-linecap="round"/>`;
const axes = `<path d="M34,18V140H300" fill="none" stroke="${C.line}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
const tick = (y, t, c) => text(222, y, t, { s: 15, f: c });

export const FLOW = [
  { title: 'In: a guess', text: 'The model reads some text and guesses each next piece.', pic: svg('The fox saw the, then a gap. The model guessed wolf, the real word is grapes', bead(66, 62, 'The Fox'), bead(144, 62, 'saw'), bead(222, 62, 'the ?', { f: C.gold, w: 78 }), tick(114, 'guess: wolf', C.pink), tick(138, 'real: grapes', C.cyan)) },
  { title: 'What happens: measure, then nudge', text: 'The loss says how wrong it was. Every number is nudged a little, downhill.', pic: svg('A ball on a slope with an arrow pointing downhill', valley, `<g class="roll">${orb(88, 56, 11, C.gold)}</g>`, arrow(112, 60, 134, 98, C.pink, 4)) },
  { title: 'Out: a slightly better model', text: 'Next time that guess is a little better. Repeat millions of times.', pic: svg('A falling line: the loss goes down over time', axes, thread('M42,28C80,98 120,118 292,130', 4, C.gold), text(166, 160, 'time', { s: 14 }), text(20, 80, 'loss', { s: 14 }).replace('<text', '<text transform="rotate(-90 20 80)"')) },
];

export const QUESTIONS = [
  { q: 'What does a loss of 0 mean?', a: 1,
    pic: svg('A falling line that reaches the bottom', axes, thread('M42,28C80,108 150,137 280,139', 4, C.gold), orb(280, 139, 8, C.gold), text(280, 118, '0')),
    o: ['The model has learned nothing', 'Every guess was exactly right, with full confidence', 'Training has crashed'],
    why: 'Loss measures how wrong the guesses were, so lower is better. Real models never reach 0: text is too unpredictable for that.' },
  { q: 'The loss jumps up and down and never settles. What’s the likely fix?', a: 0,
    pic: svg('A zig-zag line bouncing across a valley', valley, thread('M56,48L262,52L76,66L246,70L94,90L228,94', 3, C.pink), orb(228, 94, 9, C.gold)),
    o: ['A smaller learning rate', 'A bigger learning rate', 'Stop training now'],
    why: 'Bouncing from side to side means each step jumps over the bottom of the valley. Smaller steps let it settle.' },
  { q: 'Who decided GPT-2’s 124 million numbers?', a: 2,
    pic: svg('Many small dials, each turned its own way', Array.from({ length: 24 }, (_, i) => { const x = 41 + (i % 8) * 34, y = 45 + Math.floor(i / 8) * 40; return `<circle cx="${x}" cy="${y}" r="12.5" fill="#ffffff14" stroke="${C.line}" stroke-width="2.4"/><path d="M${x},${y}l${(Math.cos(i * 1.9) * 8.5).toFixed(1)},${(Math.sin(i * 1.9) * 8.5).toFixed(1)}" stroke="${[C.cyan, C.gold, C.pink][i % 3]}" stroke-width="3.4" stroke-linecap="round"/>`; })),
    o: ['Engineers set each one by hand', 'They were copied from a dictionary', 'Training: millions of small nudges, guess after guess'],
    why: 'They started random, like our tiny model at step 0. Every number you’ve seen on this site, from embeddings to attention, was found this way.' },
];
