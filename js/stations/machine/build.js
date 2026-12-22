// Game: build the full Transformer, from text in to the next piece out. Tap the parts in the right order.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';

// [name, what it does, true if the name is plural ("come later", not "comes later")]
const PARTS = [
  ['Tokenizer', 'cuts the text into tokens, and swaps each for its number'],
  ['Embeddings', 'turn each number into a list of 768 numbers', true],
  ['Position numbers', 'are added, so the order of the words isn’t lost', true],
  ['12 blocks', 'of attention and a small network: words take in what matters from earlier words', true],
  ['Final normalising', 'brings the numbers back to a steady size'],
  ['Scores', 'for every one of the 50,257 tokens', true],
  ['Softmax', 'turns the scores into chances'],
  ['Pick a piece', 'add it to the text, and run everything again'],
];

export const builder = () => game({
  id: 'machine-build', title: 'Build the full Transformer',
  how: 'Text goes in at the bottom and the next piece comes out at the top. Tap the parts in the order the text meets them.',
  start({ body, right, wrong, finish }) {
    const placed = [], tower = h('ol', { class: 'mtower' }), out = h('div', { class: 'after', role: 'status' }), hud = h('p', { class: 'hud' });
    let slips = 0;
    const draw = () => {
      hud.textContent = `${placed.length} of ${PARTS.length} parts · ${slips} ${slips === 1 ? 'slip' : 'slips'}`;
      tower.replaceChildren(h('li', { class: 'base', text: 'Text in: “The animal didn’t cross the street because it was too”' }), ...placed.map((i) => h('li', {}, h('b', { text: PARTS[i][0] }), ` ${PARTS[i][1]}`)));
    };
    const parts = shuffle(PARTS.map((_, i) => i)).map((i) => h('button', { type: 'button', class: 'chip light', text: PARTS[i][0], onclick: (e) => pick(i, e.currentTarget) }));
    const pick = (i, b) => {
      if (i === placed.length) {
        right(); placed.push(i); b.disabled = true; draw();
        out.replaceChildren(P(`**${PARTS[i][0]}:** ${PARTS[i][1]}.`));
        if (placed.length === PARTS.length) {
          const go = btn('See how you did', () => finish(slips <= 1 ? 3 : slips <= 4 ? 2 : 1, slips ? `Built, with ${slips} ${slips === 1 ? 'slip' : 'slips'}` : 'Built without a slip',
            'That’s the whole machine: text to tokens, tokens to lists, twelve floors, scores, chances, one piece. Then all of it again, for every piece a chatbot writes.'), 'go');
          out.append(go); go.focus({ preventScroll: true });
        }
      } else {
        wrong(); slips++; draw();
        out.replaceChildren(P(`**Not yet.** ${PARTS[i][0]} ${PARTS[i][2] ? 'come' : 'comes'} later. What does the text need ${placed.length ? `after “${PARTS[placed.length - 1][0]}”` : 'first'}?`));
      }
    };
    draw();
    body.replaceChildren(hud, tower, h('div', { class: 'mparts' }, parts), out);
  },
});
