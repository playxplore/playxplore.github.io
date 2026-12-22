// Drawings for station 2: the in → what happens → out strip, and the three questions at the end.
const INK = '#0f3b36', RED = '#d42f4a', GOLD = '#f2b51d', BLUE = '#2b6fd6', PLUM = '#8a3fa0', LINE = '#7fa39b';
const svg = (alt, inside, w = 320, h = 170) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}" font-family="Barlow, sans-serif" font-weight="600" font-size="16" text-anchor="middle">${inside}</svg>`;
const rad = (d) => (d * Math.PI) / 180;

// Arrows from one knot, each a thread ending in a bead. Angles in degrees, 0 = right, 90 = up.
const arrows = (x, y, angles, len = 44, cols = [GOLD, RED, BLUE]) => angles.map((a, i) => {
  const tx = x + Math.cos(rad(a)) * len, ty = y - Math.sin(rad(a)) * len;
  return `<path d="M${x},${y}L${tx.toFixed(1)},${ty.toFixed(1)}" stroke="${cols[i]}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="9" fill="${cols[i]}" stroke="#fff" stroke-width="2"/>`;
}).join('') + `<circle cx="${x}" cy="${y}" r="4" fill="${INK}"/>`;

// Bars standing on a line at height `base`; negative values hang below it. Labels sit on each bar.
const bars = (x, base, vals, labels, w = 22, gap = 8, scale = 1) => vals.map((v, i) => {
  const bx = x + i * (w + gap), hgt = Math.abs(v) * scale, by = v >= 0 ? base - hgt : base;
  const ty = v >= 0 ? by - 6 : base + hgt + 15;
  return `<rect x="${bx}" y="${by}" width="${w}" height="${hgt}" rx="4" fill="${v < 0 ? PLUM : RED}"/>${labels ? `<text x="${bx + w / 2}" y="${ty}" font-size="13" fill="${INK}">${labels[i]}</text>` : ''}`;
}).join('') + `<path d="M${x - 6},${base}H${x + vals.length * (w + gap) - gap + 6}" stroke="${INK}" stroke-width="2"/>`;

export const FLOW = [
  { title: 'In: lists of numbers', text: 'Each word arrives as a list of numbers. With three numbers, you can draw it as an arrow.',
    pic: svg('Three arrows from one knot', arrows(160, 120, [70, 20, 140], 70), 320, 170) },
  { title: 'What happens: compare, then share out', text: 'Multiply and add compares two lists and gives a score. Softmax turns all the scores into shares.',
    pic: svg('Four scores as bars, one of them below zero', bars(100, 105, [60, 24, -26, 10], null, 26, 10), 320, 170) },
  { title: 'Out: shares of 100%', text: 'Every share is above zero, they add up to 100%, and the best fit gets the most.',
    pic: svg('Four shares: 60%, 25%, 5% and 10%', bars(100, 140, [60, 25, 5, 10], ['60%', '25%', '5%', '10%'], 26, 10, 1.6), 320, 170) },
];

export const QUESTIONS = [
  { q: 'Which pair of arrows gets the highest score?', a: 2,
    pic: svg('Three pairs of arrows. A: at a right angle. B: pointing apart. C: nearly the same way.',
      arrows(55, 110, [30, 120], 40, [GOLD, RED]) + arrows(160, 110, [200, 20], 40, [GOLD, RED]) + arrows(265, 110, [50, 72], 40, [GOLD, RED]) +
      `<text x="55" y="158" fill="${INK}">A</text><text x="160" y="158" fill="${INK}">B</text><text x="265" y="158" fill="${INK}">C</text>`),
    o: ['A', 'B', 'C'],
    why: 'C points nearly the same way, so multiply-and-add gives the biggest number. A stands at a right angle (score 0) and B points apart (below zero).' },
  { q: 'These two arrows stand at a right angle. What is their score?', a: 1,
    pic: svg('A gold arrow pointing right and a red arrow pointing straight up, meeting at a right angle', arrows(130, 130, [0, 90], 80, [GOLD, RED]) + `<path d="M130,114h16v16" fill="none" stroke="${LINE}" stroke-width="2"/>`),
    o: ['1', '0', '−1'],
    why: 'At a right angle the two arrows have nothing in common, and multiply-and-add comes to exactly 0. The same way gives 1 and opposite ways −1 (for arrows of length 1).' },
  { q: 'Which of these could have come out of softmax?', a: 2,
    pic: svg('Three bar charts. A has a bar below zero. B adds up to 130%. C adds up to 100%.',
      bars(14, 92, [40, -20, 32, 28], ['50', '−25', '40', '35'], 18, 5, 0.9) + bars(118, 92, [40, 25, 30, 35], ['40', '25', '30', '35'], 18, 5, 1) + bars(222, 92, [55, 25, 12, 8], ['55', '25', '12', '8'], 18, 5, 1) +
      `<text x="50" y="158" fill="${INK}">A</text><text x="154" y="158" fill="${INK}">B</text><text x="258" y="158" fill="${INK}">C</text>`),
    o: ['A', 'B', 'C'],
    why: 'Softmax shares are never below zero and always add up to exactly 100%. A has a share below zero, and B adds up to 130%. Only C (55 + 25 + 12 + 8) makes 100.' },
];
