// How supervised and unsupervised learning work, level 11: self-supervised learning. The flowers are guessed live (js/learn/fit.js). The words come from GPT-2 (data/problem.json).
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { flower } from '../flower.js';
import { fill } from '../fit.js';
import { mean } from '../chance.js';
import { pic, at, tag, arrow, flow, words, opening, sheet, cinema, chips, PARTS } from '../kit.js';
import { cover } from './cover.js';

// four boxes with numbers. hide: the column that's covered
export const boxes = (f, hide, open) => h('div', { class: 'gh-boxes' }, PARTS.map((p, i) => h('div', { class: i === hide ? (open ? 'was' : 'hid') : null }, h('span', { text: p }), h('b', { text: i === hide && !open ? '?' : f[i].toFixed(1) }))));
// guess column c of a flower, after learning from all the others
export const guess = (flowers, f, c) => fill(flowers.filter((g) => g !== f), c)(f);

export async function build(root) {
  const [{ flowers }, gpt] = await Promise.all([load('iris'), load('problem')]), c = flowers[120], card = (x, t, dark) => `<rect class="${dark ? 'gh-cover' : 'gh-tag'}" x="${x}" y="64" width="46" height="42" rx="5"/><text class="${dark ? 'gh-ask' : 'gh-tagged'}" x="${x + 23}" y="${dark ? 94 : 91}" text-anchor="middle">${t}</text>`;
  root.append(start(flowers), sheet(
    cinema('hidden', 'The hidden part', 37),
    words('self-supervised', 'label', 'supervised', 'error'),
    block('The data knows the answer', 'Somebody has to write name tags, and that’s a lot of work. Here’s a trick: cover a part of an example, and let the machine guess it. Then look. The answer was there all the time! This is [[self-supervised|self-supervised learning]].',
      flow('Self-supervised learning in three pictures', [
        ['Cover a part', pic('Four boxes, one is covered', card(50, '6.9') + card(108, '3.2') + card(166, '?', true) + card(224, '2.3'))],
        ['The machine guesses it', pic('The machine guesses 6.0', card(74, '?', true) + arrow(134, 86) + tag(244, 86, '6.0 cm?', 104))],
        ['Look, and learn from the error', pic('The real number is 5.7', card(74, '5.7') + arrow(134, 86) + tag(244, 86, 'off by 0.3', 104))],
      ])),
    h('div', { class: 'block' }, cover(flowers, gpt)),
    block('This is how GPT-2 learned', 'It read about 8 million web pages. For each word, it covered what came next, guessed it, and looked. Nobody labelled anything: the next word was the answer. In the course “How a Transformer works”, you can see from the inside how it makes such a guess.'),
    block('The four ways, side by side', null, h('div', { class: 'gh-table' }, h('table', {}, h('thead', {}, h('tr', {}, ['Way of learning', 'What the machine gets', 'Your levels'].map((t) => h('th', { scope: 'col', text: t })))), h('tbody', {}, [['Supervised', 'Examples with the right answers', '3 to 7'], ['Unsupervised', 'Examples without answers', '8 and 9'], ['Reinforcement', 'Points for what it does', '10'], ['Self-supervised', 'Examples with a part covered', '11']].map((r) => h('tr', {}, r.map((t, i) => h(i ? 'td' : 'th', { text: t })))))))),
    block('Three quick questions', null, questions('hidden', [
      { q: 'Where does the right answer come from in self-supervised learning?', a: 2, pic: pic('Four boxes, one is covered', card(50, '6.9') + card(108, '3.2') + card(166, '?', true) + card(224, '2.3')), o: ['A teacher writes it down', 'There is none', 'From the data: it was only covered'], why: 'That’s why the machine can learn from huge amounts of data that nobody has labelled.' },
      { q: 'Why could GPT-2 learn from millions of web pages?', a: 0, pic: pic('A page with a covered word', '<rect class="gh-tag" x="96" y="26" width="128" height="120" rx="6"/><path class="gh-pen" d="M112 50H208M112 74H168M112 98H208M112 122H188"/><rect class="gh-cover" x="174" y="64" width="38" height="20" rx="3"/>'), o: ['Every text already contains the next word', 'People labelled all of them', 'It only looked at the pictures'], why: 'Each word is the answer to the question “what comes after the words before?”' },
      { q: 'You cover the sepal length and guess it from the petals. Why does that work?', a: 1, pic: pic('Two flowers, one small and one big', at(100, 86, flower(flowers[60], 6)) + at(214, 86, flower(c, 8))), o: ['All flowers are the same', 'Big petals usually come with big sepals', 'It’s pure luck'], why: 'The measurements hang together. To guess a hidden part, the machine has to learn how.' },
    ])),
    P(`Real flowers (Edgar Anderson and R. A. Fisher, 1936). For each guess, the machine learns from the other 149 flowers. The word guesses are real results of ${gpt.model}. How it was trained: OpenAI, “Language Models are Unsupervised Multitask Learners”, 2019. The title says unsupervised, because the name self-supervised became common only later.`, 'source')));
}

function start(flowers) {
  const off = [0, 1, 2, 3].map((c) => mean(flowers.map((f) => Math.abs(guess(flowers, f, c) - f[c])))); let c = 2, f = flowers[120], open = false; const draw = h('div', { class: 'gh-plot gh-grow' }), row = h('div'), note = h('p', { class: 'gh-note', role: 'status' });
  const look = btn('Uncover it', () => { open = !open; show(); }, 'go'), show = () => { const g = guess(flowers, f, c), seen = [...f]; if (!open) seen[c] = Math.max(0.1, g); draw.innerHTML = `<svg viewBox="-230 -205 460 385" role="img" aria-label="An iris">${flower(seen, 25, { fine: true })}</svg>`; row.replaceChildren(boxes(f, c, open)); look.textContent = open ? 'Cover it again' : 'Uncover it'; note.replaceChildren('The machine guesses ', h('b', { text: `${g.toFixed(1)} cm` }), open ? `. It’s really ${f[c].toFixed(1)} cm, so it’s off by ${Math.abs(+g.toFixed(1) - f[c]).toFixed(1)}. On all 150 flowers, it’s off by ${off[c].toFixed(2)} cm on average.` : ', and we drew the flower with that. How good is the guess?'); };
  show(); return opening('The hidden part', 'Cover one measurement. The machine looks at the other three and guesses it.', h('div', {}, chips('What to cover', PARTS, c, (i) => { c = i; open = false; show(); }), row, h('div', { class: 'row' }, look, btn('Another flower', () => { f = flowers[Math.floor(Math.random() * 150)]; open = false; show(); }))), [draw, note]);
}
