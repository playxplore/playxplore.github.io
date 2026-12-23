// The three questions at the end, with their drawings.
import { svg, bead, thread, chart, C } from '../../lib/draw.js';

export const QUESTIONS = [
  { q: 'What does a language model do?', a: 1,
    pic: svg('Three words on a thread and a golden one with a question mark', thread('M0,85H320'), bead(54, 85, 'Once'), bead(128, 85, 'upon'), bead(190, 85, 'a'), bead(262, 85, '?', { f: C.gold, w: 72 })),
    o: ['It looks up the answer in a list', 'It guesses what comes next in a text', 'It checks whether a text is true'],
    why: 'It has learned from a lot of text what usually comes next. A chatbot’s answer is many of these guesses in a row.' },
  { q: 'GPT-2 thinks birds live in “water”. Why?', a: 2,
    pic: svg('A bar chart: water 19.5%, air 6.1%, trees 3.1%', chart([['water', 19.47, '19.5%'], ['air', 6.14, '6.1%'], ['trees', 3.07, '3.1%']], { x: 78, y: 40, step: 36 })),
    o: ['Somebody typed in a wrong fact', 'It meant ducks', 'It says what’s likely in a text, not what’s true'],
    why: '“Live in water” stood right before the gap, so “water” looked likely again. A model can sound sure and still be wrong.' },
  { q: 'What did the Transformer change?', a: 0,
    pic: svg('The word too has a thread to four earlier words', [46, 126, 204, 278].map((x) => thread(`M${x},44C${x},90 160,80 160,130`, 4, C.cyan)), bead(46, 40, 'animal'), bead(126, 40, 'cross'), bead(204, 40, 'street'), bead(278, 40, 'was'), bead(160, 132, 'too', { f: C.gold, w: 66 })),
    o: ['A word can look straight at every earlier word', 'It only reads the last few words', 'It reads the text twice'],
    why: 'Nothing has to survive a long whisper line any more. How a word decides where to look is called attention. That’s station 6.' },
];
