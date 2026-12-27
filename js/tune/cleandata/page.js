// Level 6: Data quality. The same training with clean and with bad examples
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, table, T, real, pic, slab, label } from '../kit.js';
import { trial, RIGHT } from '../trial.js';
import { cleaning } from './game.js';

const WAYS = [['300 clean ones', { data: { n: 300 } }], ['30% wrong answers', { data: { n: 300, wrong: 0.3 } }], ['30% old style', { data: { n: 300, old: 0.3 } }], ['Only 40 examples', { data: { n: 40 } }]];
const AFTER = { '300 clean ones': 'Clean examples: nearly everything is right. Now spoil the data. Nothing else changes.', '30% wrong answers': 'Again 300 examples, but nearly every third ticket names the wrong problem. The model learns the mistakes together with the rest.', '30% old style': 'Again 300. Some examples answer with a ticket, others politely, to the same kind of message. Two answers that contradict each other are worse than a few wrong ones.', 'Only 40 examples': 'All 40 are perfect, but the model has seen too few things and problems. So quality alone isn’t enough, either.' };
const SAY = ({ runs, last }) => (last ? AFTER[last.name] : runs.length ? 'Press **Train** and compare it with the others.' : 'The same model, the same 100 steps. Only the training data differ. Start with the **clean** ones.');
const CODE = `import json
import random

with open("tickets.jsonl") as file:
    examples = [json.loads(line) for line in file]

def key(example):
    text = example["messages"][0]["content"]
    return " ".join(text.lower().split()).strip(" .!?")

unique = list({key(e): e for e in examples}.values())
random.seed(1)
random.shuffle(unique)

test, train = unique[:100], unique[100:]
print(len(examples), "→", len(unique))`;
export async function build(root) {
  root.append(opening({ title: 'Data quality', lede: 'Train the same model with clean examples, with wrong ones and with contradictions.', desk: trial({ says: SAY, ways: [{ name: 'Training data', list: WAYS }], show: ['hello my lamp is broken please help', 'my jacket is too small'], facts: [RIGHT], first: { right: 0 }, log: (r) => ({ name: r.name, n: r.right, ok: r.right > 85 }) }) }), sheet(
    words('label', 'duplicate', 'testset', 'leakage'),
    cinema('cleandata', 'Data quality', 38),
    block('What to look for', 'Read fifty examples yourself before you train. You nearly always find something.', table('Mistakes in training data', ['Mistake', 'What the model learns', 'How you find it'], [['Wrong answers', 'To make the same mistakes', 'Read a sample, or let a second model check them'], ['Two styles', 'To guess which one you want', 'Sort the answers by length and by their first words'], ['Duplicates', 'That this one case is very important', 'Compare the texts without capital letters and spaces'], ['Missing kinds', 'Nothing about them', 'Count the examples of each kind'], ['Test examples in the training', 'Your test by heart', 'Compare both sets']])),
    block('Set the test aside first', 'Then clean the rest, and compare both sets again at the end.', notes(CODE, [[9, 'Capital letters, spaces and the mark at the end don’t matter for the comparison.'], [11, 'If two have the same key, only one of them stays.'], [13, 'Without mixing, the test would contain only the oldest examples.'], [15, 'These 100 are now locked away. Nothing is trained with them.']])),
    block('How many are enough?', 'There’s no fixed number. In the paper **LIMA** (2023), researchers trained a model with 65 billion parameters on only 1,000 carefully chosen examples, and it followed instructions well. So start with a few hundred good ones, and measure whether more of them still help.'),
    h('div', { class: 'block' }, cleaning()),
    block('Three quick questions', null, questions('cleandata', [
      { q: 'Your test says 98%, but your customers complain. What do you check?', a: 1, pic: pic('Two piles that overlap', slab(50, 50, 130, 'training', '#dfead2', '#26301f', 80) + slab(150, 50, 120, 'test', '#f3cdb6', '#26301f', 80)), o: ['Whether the test is too long', 'Whether test examples are in the training data', 'Whether the model is too big'], why: 'If the model has seen the test before, it only has to remember it. That’s leakage.' },
      { q: 'Half of the answers are short tickets, the other half friendly letters. What do you do?', a: 0, pic: pic('A short ticket and a long letter', slab(40, 70, 100, 'late: bag', '#fffaf0') + slab(170, 40, 120, 'Dear …', '#fffaf0', '#26301f', 100)), o: ['Decide on one style', 'Keep both, variety is good', 'Train twice as long'], why: 'Variety helps in the inputs. In the answers, the model needs one clear example of what you want.' },
      { q: 'One customer sent 30 of your 200 messages. What can go wrong?', a: 2, pic: pic('One tall bar among small ones', [30, 4, 6, 5, 3].map((v, i) => slab(50 + i * 46, 160 - v * 4, 34, '', i ? '#c9bd9f' : '#b4471d', '#fff', v * 4)).join('')), o: ['The file gets too big', 'Nothing, all are real', 'The model learns this customer’s way of writing, and may meet them in the test, too'], why: 'Put all messages of one person into the same set, and don’t let one person count too much.' },
    ])), real('All trainings on this page are real, with our tiny model in your browser. The number of 1,000 examples is from the paper “LIMA: Less Is More for Alignment” by Zhou and others, 2023. The shop is made up. The program isn’t run here.')));
}
