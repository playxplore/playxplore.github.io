// The sentence's journey: our sentence through every step of GPT-2, one step at a time, with the real numbers.
import { h, P, btn } from '../../lib/ui.js';

const num = (x) => x.toFixed(3).replace('-', '−');
const nums = (xs, more) => h('span', { class: 'nums6' }, xs.map((x) => h('i', { text: num(x) })), h('i', { class: 'more', text: `… ${more} more` }));
const bead = (t, cls = '') => h('span', { class: `jbead ${cls}`, text: t });

export function journey(j) {
  const n = j.tokens.length, more = j.width - j.embedding.length;
  const STEPS = [
    ['Text', 'It starts as text, exactly as you’d type it.', () => h('p', { class: 'jline', text: 'The animal didn’t cross the street because it was too' })],
    ['Tokens', `The [[tokenizer]] cuts it into ${n} [[token|tokens]] and swaps each one for its number in GPT-2’s list. (Station 3)`,
      () => h('div', { class: 'jrow' }, j.tokens.map((t) => h('span', { class: 'jtok' }, bead(t.text.trim()), h('small', { text: String(t.id) }))))],
    ['Embeddings and position', `Each number becomes a list of ${j.width} numbers, its [[embedding]]. Then the list for its place in the sentence is added. Here are the first 6 for “too”, the last token. (Stations 4 and 5)`,
      () => h('div', { class: 'jsum' }, h('span', {}, h('b', { text: '“too”' }), nums(j.embedding, more)), h('span', {}, h('b', { text: '+ place 11' }), nums(j.position, more)), h('span', { class: 'eq' }, h('b', { text: '=' }), nums(j.together, more)))],
    ['Twelve floors', `Now the lists climb 12 [[block|blocks]]. On each floor, attention lets every token take in the ones before it, and a small network works on each. On floor 5, one head sends ${j.it_to_animal}% of “it”’s attention to “animal”. Here is what GPT-2 would guess after each floor. (Stations 6, 7 and 8)`,
      () => h('ol', { class: 'jfloors' }, j.floors.map(([w, v], i) => h('li', { class: i === 11 ? 'last' : null }, h('small', { text: `floor ${i + 1}` }), bead(w), h('b', { text: `${v.toFixed(0)}%` }))))],
    ['Scores, then chances', 'At the top, every one of GPT-2’s 50,257 tokens gets a score. [[softmax|Softmax]] turns them into chances. (Stations 2 and 9)',
      () => h('ol', { class: 'jbars' }, j.top.map((t) => h('li', {}, h('span', { text: t.word }), h('i', { style: `--w:${t.chance / j.top[0].chance}` }), h('b', { text: `${t.chance.toFixed(1)}%` }), h('small', { text: `score ${num(t.score).slice(0, -1)}` }))))],
    ['Pick, and go again', 'One piece is picked, following the chances. It joins the sentence, and everything above runs again for the next piece. (Station 9)',
      () => h('p', { class: 'jline' }, 'The animal didn’t cross the street because it was too ', bead(j.top[0].word, 'gold'), ' …')],
  ];
  let at = 0;
  const dots = h('ol', { class: 'jdots', 'aria-hidden': 'true' }, STEPS.map(() => h('li'))), head = h('h3', { class: 'jhead', tabindex: -1 }), say = h('div'), stage = h('div', { class: 'jstage' });
  const back = btn('Back', () => go(at - 1)), next = btn('Next step', () => go(at + 1), 'go');
  const go = (i) => {
    at = Math.max(0, Math.min(STEPS.length - 1, i));
    const [title, text, show] = STEPS[at];
    head.textContent = `${at + 1}. ${title}`; say.replaceChildren(P(text)); stage.replaceChildren(show());
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k <= at));
    back.disabled = at === 0; next.disabled = at === STEPS.length - 1;
  };
  go(0);
  const card = h('div', { class: 'journey' }, dots, head, say, stage, h('div', { class: 'btns' }, back, next));
  next.addEventListener('click', () => head.focus({ preventScroll: true }));
  return [card, P(`That’s one piece. GPT-2 small did all of this with about ${(j.params / 1e6).toFixed(0)} million learned numbers, and it does it all again for every piece it writes.`, 'small')];
}
