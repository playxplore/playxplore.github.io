// Level 8: The loss, and what counts. Only the tokens of the answer should teach the model something
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, T, real, pic, slab, label } from '../kit.js';
import { trial, RIGHT } from '../trial.js';
import { painter } from './game.js';

const WAYS = [['The answer', { data: { count: 'answer' } }], ['Everything', { data: { count: 'all' } }], ['Only the question', { data: { count: 'question' } }], ['No end token', { data: { count: 'noend' } }]];
const AFTER = { 'The answer': 'Only the answer counted, with the token that ends it. That’s the right mask.', Everything: 'The tickets are fine, too. But look at the loss: it stays high, because nobody can guess what a **customer** will write next. With long questions and short answers, most of the training goes into that.', 'Only the question': 'The loss went down, and not one ticket is right. It answers exactly as before, because its answers never counted.', 'No end token': 'It writes the ticket, and then it doesn’t stop. Nobody has taught it the token that means “finished”.' };
const ROW = [['.user', 'q'], ['my', 'q'], ['lamp', 'q'], ['is', 'q'], ['broken', 'q'], ['.shop', 'q'], ['broken', 'a'], [':', 'a'], ['lamp', 'a'], ['.end', 'e']], ON = [['a', 'e'], ['q', 'a', 'e'], ['q'], ['a']];
function row() { const el = h('div', { class: 'ft-toks' }), draw = (i) => el.replaceChildren(...ROW.map(([t, k]) => h('span', { class: `ft-tok ${ON[i].includes(k) ? 'special' : ''}`, text: t }))); draw(0); return { el: h('div', { class: 'ft-pane' }, h('p', { class: 'ft-key2' }, 'Dark tokens count for the loss:'), el), draw }; }
const CODE = `question = tokenizer.encode(prompt)
answer = tokenizer.encode(ticket) + [tokenizer.eos_token_id]

input_ids = question + answer
labels = [-100] * len(question) + answer

for token, label in zip(input_ids, labels):
    print(tokenizer.decode([token]), label)`;
export async function build(root) {
  const r = row();
  root.append(opening({ title: 'The loss, and what counts', lede: 'The model reads the question and the answer. But which of these words should it learn to write?', desk: trial({ says: ({ last }) => (last ? AFTER[last.name] : 'In each step, the model guesses the next token, and the **loss** says how wrong it was. Choose which tokens count, and train.'), ways: [{ name: 'What counts', list: WAYS, go: r.draw }], before: r.el, show: ['hello my lamp is broken please help'], facts: [RIGHT], first: { right: 0 }, log: (x) => ({ name: x.name, n: x.right, ok: x.name === 'The answer' ? true : x.name === 'Everything' ? undefined : false }) }) }), sheet(
    words('loss', 'mask', 'ignore', 'endtoken'),
    cinema('lossmask', 'The loss, and what counts', 34),
    block('What the loss measures', null, h('ol', { class: 'ft-steps' }, [['The model reads “broken :”', 'It gives a probability to every possible next token.'], ['The right one is “lamp”', 'If “lamp” got 90%, the loss is small. If it got 1%, the loss is big.'], ['The weights move a little', 'So that “lamp” becomes more likely the next time.'], ['The same for each token that counts', 'Tokens under the mask are read, but nothing is learned from guessing them.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))))),
    block('In Python', 'Each token has a **label**: the token that should be learned at this place. The value −100 means “ignore this one”.', notes(CODE, [[2, 'The end token belongs to the answer.'], [4, 'The model reads both.'], [5, 'But the question is ignored, one −100 for each of its tokens.'], [7, 'Print one example and look at it. That takes a minute, and it saves whole trainings.']]), T('In a longer conversation, usually **all** answers of the assistant count, and everything else is ignored. The library TRL does it with one setting: `assistant_only_loss=True`.')),
    h('div', { class: 'block' }, painter()),
    block('Three quick questions', null, questions('lossmask', [
      { q: 'What does the label −100 mean?', a: 0, pic: pic('A row of labels', slab(26, 66, 84, '-100') + slab(118, 66, 84, '-100') + slab(210, 66, 84, 'lamp', '#f3cdb6')), o: ['Ignore this token in the loss', 'This token is very wrong', 'Delete this token from the text'], why: 'The model still reads the token. It just isn’t punished or rewarded for guessing it.' },
      { q: 'The loss falls nicely, but the model still answers as before. What do you check?', a: 2, pic: pic('A falling line', '<path d="M40 40Q90 130 280 146" fill="none" stroke="#b4471d" stroke-width="5"/>'), o: ['The number of tokens', 'The name of the model', 'Which tokens count for the loss'], why: 'A falling loss only says that it learns what counts. If the mask is the wrong way round, it learns the questions.' },
      { q: 'Why does the end token have to count?', a: 1, pic: pic('An answer and an end token', slab(50, 66, 130, 'late: bag', '#fffaf0') + slab(190, 66, 76, 'end', '#26301f', '#fffaf0')), o: ['It makes the file shorter', 'So that the model learns to stop', 'It marks the question'], why: 'Without it, the model goes on writing until the limit is reached.' },
    ])), real('All trainings on this page are real, with our tiny model in your browser. Its end token is called `.end`. The shop is made up. The program isn’t run here.')));
}
