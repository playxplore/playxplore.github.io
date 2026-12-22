// Drawings for station 10: the in → what happens → out strip, and the three questions at the end.
const INK = '#0f3b36', RED = '#d42f4a', GOLD = '#f2b51d', GREEN = '#1c7a5a', LINE = '#7fa39b';
const svg = (alt, inside, w = 320, h = 170) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}" font-family="Barlow, sans-serif" font-weight="600" font-size="16" text-anchor="middle">${inside}</svg>`;
const bead = (x, y, w, t, fill = INK, ink = '#fff') => `<rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="32" rx="16" fill="${fill}"/><text x="${x}" y="${y + 5.5}" fill="${ink}">${t}</text>`;
const valley = (ball) => `<path d="M20,40C90,40 110,140 160,140S230,40 300,40" fill="none" stroke="${GREEN}" stroke-width="5"/>` + (ball ? `<circle cx="${ball[0]}" cy="${ball[1]}" r="11" fill="${INK}"/>` : '');

export const FLOW = [
  { title: 'In: a guess', text: 'The model reads some text and guesses each next piece.', pic: svg('The fox with a guess bead: wolf, and the right answer: grapes', bead(70, 70, 76, 'The Fox') + bead(140, 70, 56, 'saw') + bead(220, 70, 86, 'the ?', GOLD, INK) + `<text x="220" y="125" font-size="15" fill="${RED}">guessed: wolf</text><text x="220" y="147" font-size="15" fill="${GREEN}">real: grapes</text>`) },
  { title: 'What happens: measure, then nudge', text: 'The loss says how wrong it was. Every number is nudged a little, downhill.', pic: svg('A ball on a slope with an arrow pointing downhill', valley([75, 72]) + `<path d="M95,70L125,108" stroke="${RED}" stroke-width="4"/><path d="M114,106l12,4l-2,-13" fill="none" stroke="${RED}" stroke-width="4"/>`) },
  { title: 'Out: a slightly better model', text: 'Next time that guess is a little better. Repeat millions of times.', pic: svg('A falling line: the loss goes down over time', `<path d="M30,140H300M30,140V20" stroke="${LINE}" stroke-width="2"/><path d="M40,30C80,95 120,115 290,128" fill="none" stroke="${RED}" stroke-width="5"/><text x="60" y="160" font-size="14" fill="${INK}">time →</text><text x="18" y="80" font-size="14" fill="${INK}" transform="rotate(-90 18 80)">loss</text>`) },
];

export const QUESTIONS = [
  { q: 'What does a loss of 0 mean?', a: 1,
    pic: svg('A falling line that reaches the bottom', `<path d="M30,140H300M30,140V20" stroke="${LINE}" stroke-width="2"/><path d="M40,30C80,110 150,138 290,140" fill="none" stroke="${RED}" stroke-width="5"/><text x="300" y="132" text-anchor="end" font-size="15" fill="${INK}">0</text>`),
    o: ['The model has learned nothing', 'Every guess was exactly right, with full confidence', 'Training has crashed'],
    why: 'Loss measures how wrong the guesses were, so lower is better. Real models never reach 0: text is too unpredictable for that.' },
  { q: 'The loss jumps up and down and never settles. What’s the likely fix?', a: 0,
    pic: svg('A zig-zag line bouncing across a valley', valley() + `<path d="M40,46L270,52L60,70L250,74L80,96L232,98" fill="none" stroke="${RED}" stroke-width="3"/>`),
    o: ['A smaller learning rate', 'A bigger learning rate', 'Stop training now'],
    why: 'Bouncing from side to side means each step jumps over the bottom of the valley. Smaller steps let it settle.' },
  { q: 'Who decided GPT-2’s 124 million numbers?', a: 2,
    pic: svg('Many small knobs', Array.from({ length: 24 }, (_, i) => `<circle cx="${40 + (i % 8) * 34}" cy="${45 + Math.floor(i / 8) * 40}" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M${40 + (i % 8) * 34},${45 + Math.floor(i / 8) * 40}l${Math.cos(i) * 9},${Math.sin(i) * 9}" stroke="${RED}" stroke-width="3"/>`).join('')),
    o: ['Engineers set each one by hand', 'They were copied from a dictionary', 'Training: millions of small nudges, guess after guess'],
    why: 'They started random, like our tiny model at step 0. Every number you’ve seen on this site, from embeddings to attention, was found this way.' },
];
