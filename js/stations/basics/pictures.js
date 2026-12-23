// Drawings for station 2: the in → what happens → out strip, and the three questions at the end.
import { svg, text, thread, orb, arrow, C } from '../../lib/draw.js';
const rad = (d) => (d * Math.PI) / 180;

// Arrows from one knot, each a thread of light that ends in a small planet. Angles in degrees, 0 = right, 90 = up.
const arrows = (x, y, angles, len = 44, cols = [C.gold, C.cyan, C.pink]) => angles.map((a, i) => {
  const tx = (x + Math.cos(rad(a)) * len).toFixed(1), ty = (y - Math.sin(rad(a)) * len).toFixed(1);
  return thread(`M${x},${y}L${tx},${ty}`, 4, cols[i]) + orb(+tx, +ty, 8, cols[i]);
}).join('') + `<circle cx="${x}" cy="${y}" r="4.5" fill="#fff"/>`;

// Bars standing on a line at height `base`; negative values hang below it. Labels sit on each bar.
const bars = (x, base, vals, { labels, w = 22, gap = 8, scale = 1 } = {}) => vals.map((v, i) => {
  const bx = x + i * (w + gap), len = Math.abs(v) * scale, up = v >= 0, r = Math.min(4, len / 2);
  const d = up ? `M${bx},${base}v${-(len - r)}q0,${-r} ${r},${-r}h${w - 2 * r}q${r},0 ${r},${r}v${len - r}z` : `M${bx},${base}v${len - r}q0,${r} ${r},${r}h${w - 2 * r}q${r},0 ${r},${-r}v${-(len - r)}z`;
  return `<path d="${d}" fill="${up ? C.cyan : C.pink}"/>${labels ? text(bx + w / 2, up ? base - len - 6 : base + len + 15, labels[i], { s: 13 }) : ''}`;
}).join('') + `<path d="M${x - 6},${base}H${x + vals.length * (w + gap) - gap + 6}" stroke="${C.line}" stroke-width="2"/>`;

// 100% as one long bar, cut into shares
const shares = (vals, y) => { let x = 20; return vals.map((v, i) => { const w = v * 2.8 - 2, s = `<rect x="${x}" y="${y}" width="${w}" height="34" rx="4" fill="${[C.cyan, C.violet, C.pink, C.gold][i]}"/>${text(x + w / 2, v > 9 ? y + 23 : y - 9, `${v}%`, { f: v > 9 ? C.night : C.text, s: 15 })}`; x += w + 2; return s; }).join(''); };

export const FLOW = [
  { title: 'In: lists of numbers', text: 'Each word arrives as a list of numbers. With three numbers, you can draw it as an arrow.',
    pic: svg('Three arrows from one knot', arrows(160, 128, [70, 20, 140], 88)) },
  { title: 'What happens: compare, then share out', text: 'Multiply and add compares two lists and gives a score. Softmax turns all the scores into shares.',
    pic: svg('Two arrows are compared, and out comes a score', arrows(64, 116, [68, 24], 66, [C.gold, C.cyan]), arrow(134, 86, 168, 86), bars(188, 108, [66, 28, -24, 14], { w: 22, gap: 8 })) },
  { title: 'Out: shares of 100%', text: 'Every share is above zero, they add up to 100%, and the best fit gets the most.',
    pic: svg('One long bar, cut into shares of 60%, 25%, 10% and 5%', shares([60, 25, 10, 5], 62), `<path d="M20,112v9H300v-9" fill="none" stroke="${C.line}" stroke-width="2"/>`, text(160, 143, '100%')) },
];

export const QUESTIONS = [
  { q: 'Which pair of arrows gets the highest score?', a: 2,
    pic: svg('Three pairs of arrows. A: at a right angle. B: pointing apart. C: nearly the same way.',
      arrows(55, 104, [30, 120], 44), arrows(160, 90, [200, 20], 40), arrows(262, 104, [50, 74], 50),
      text(55, 154, 'A'), text(160, 154, 'B'), text(265, 154, 'C')),
    o: ['A', 'B', 'C'],
    why: 'C points nearly the same way, so multiply-and-add gives the biggest number. A stands at a right angle (score 0) and B points apart (below zero).' },
  { q: 'These two arrows stand at a right angle. What is their score?', a: 1,
    pic: svg('A gold arrow pointing right and a blue arrow pointing straight up, meeting at a right angle', `<path d="M122,112h18v18" fill="none" stroke="${C.line}" stroke-width="2"/>`, arrows(122, 130, [0, 90], 96)),
    o: ['1', '0', '−1'],
    why: 'At a right angle the two arrows have nothing in common, and multiply-and-add comes to exactly 0. The same way gives 1 and opposite ways −1 (for arrows of length 1).' },
  { q: 'Which of these could have come out of softmax?', a: 2,
    pic: svg('Three bar charts. A has a bar below zero. B adds up to 130%. C adds up to 100%.',
      bars(14, 92, [50, -25, 40, 35], { labels: ['50', '−25', '40', '35'], w: 18, gap: 5, scale: 0.9 }), bars(118, 92, [40, 25, 30, 35], { labels: ['40', '25', '30', '35'], w: 18, gap: 5, scale: 0.9 }), bars(222, 92, [55, 25, 12, 8], { labels: ['55', '25', '12', '8'], w: 18, gap: 5, scale: 0.9 }),
      text(57, 154, 'A'), text(161, 154, 'B'), text(265, 154, 'C')),
    o: ['A', 'B', 'C'],
    why: 'Softmax shares are never below zero and always add up to exactly 100%. A has a share below zero, and B adds up to 130%. Only C (55 + 25 + 12 + 8) makes 100.' },
];
