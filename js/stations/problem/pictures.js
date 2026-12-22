// The three questions at the end, with their drawings.
const INK = '#0f3b36', RED = '#d42f4a', GOLD = '#f2b51d';
const svg = (alt, inside) => `<svg viewBox="0 0 320 170" role="img" aria-label="${alt}" font-family="Barlow, sans-serif" font-weight="600" font-size="16" text-anchor="middle">${inside}</svg>`;
const bead = (x, y, w, t, fill = INK, ink = '#fff', o = 1) => `<g opacity="${o}"><rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="17" fill="${fill}"/><text x="${x}" y="${y + 5.5}" fill="${ink}">${t}</text></g>`;
const thread = (d, w = 4, c = RED) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

export const QUESTIONS = [
  { q: 'What does a language model do?', a: 1,
    pic: svg('Three word beads on a thread and a golden bead with a question mark', thread('M0,85H320') + bead(52, 85, 66, 'Once') + bead(128, 85, 66, 'upon') + bead(190, 85, 38, 'a') + bead(262, 85, 72, '?', GOLD, INK)),
    o: ['It looks up the answer in a list', 'It guesses what comes next in a text', 'It checks whether a text is true'],
    why: 'It has learned from a lot of text what usually comes next. A chatbot’s answer is many of these guesses in a row.' },
  { q: 'GPT-2 thinks birds live in “water”. Why?', a: 2,
    pic: svg('A bar chart: water is highest, then air, then trees', [['water', 19.47], ['air', 6.14], ['trees', 3.07]].map(([w, v], i) => `<text x="74" y="${49 + i * 42}" text-anchor="end" fill="${INK}">${w}</text><rect x="86" y="${30 + i * 42}" width="${v * 8.6}" height="28" rx="14" fill="${i ? INK : RED}"/><text x="${v * 8.6 + 94}" y="${49 + i * 42}" text-anchor="start" fill="${INK}">${v.toFixed(1)}%</text>`).join('')),
    o: ['Somebody typed in a wrong fact', 'It meant ducks', 'It says what’s likely in a text, not what’s true'],
    why: '“Live in water” stood right before the gap, so “water” looked likely again. A model can sound sure and still be wrong.' },
  { q: 'What did the Transformer change?', a: 0,
    pic: svg('The word too has a thread to four earlier words', [44, 122, 200, 276].map((x) => thread(`M160,132L${x},40`, 4)).join('') + bead(44, 40, 76, 'animal') + bead(122, 40, 66, 'cross') + bead(200, 40, 70, 'street') + bead(276, 40, 60, 'was') + bead(160, 132, 62, 'too', RED)),
    o: ['A word can look straight at every earlier word', 'It only reads the last few words', 'It reads the text twice'],
    why: 'Nothing has to survive a long whisper line any more. How a word decides where to look is called attention. That’s station 6.' },
];
