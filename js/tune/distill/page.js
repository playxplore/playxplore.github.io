// Level 18: Distillation. A small model learns from the answers of a big one
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { many } from '../model.js';
import { opening, sheet, words, cinema, block, notes, table, T, real, pic, slab, label } from '../kit.js';
import { trial } from '../trial.js';
import { student } from './game.js';

const SAY = ({ last, args }) => (last ? (last.right >= 90 ? `The student has only **${many(last.size)}** numbers, and gets **${last.right} of 100** right. The teacher has ${many(last.all)}. For one narrow job, small is enough.` : `**${last.right} of 100** after ${args.n} answers. ${args.n < 100 ? 'It has learned these by heart. The teacher has to answer more messages.' : 'Better, but not there yet. Let the teacher answer more.'}`) : 'The **teacher** is our tiny model with its ticket LoRA. The **student** is much smaller and begins with random numbers. It learns only from what the teacher answers. Press **Train the student**.');
const CODE = `import json
from openai import OpenAI

teacher = OpenAI(base_url="http://localhost:11434/v1", api_key="none")

with open("messages.txt") as inputs, open("teacher.jsonl", "w") as out:
    for message in inputs:
        reply = teacher.chat.completions.create(
            model="qwen2.5:7b", temperature=0,
            messages=[
                {"role": "system", "content": "Write a ticket."},
                {"role": "user", "content": message.strip()},
            ],
        )
        ticket = reply.choices[0].message.content.strip()
        if ticket.count(":") == 1:
            out.write(json.dumps({"messages": [
                {"role": "user", "content": message.strip()},
                {"role": "assistant", "content": ticket},
            ]}) + "\\n")`;
export async function build(root) {
  root.append(opening({ title: 'Distillation', lede: 'A big model knows how to do the job. A small one can learn it from the big one, and is much cheaper afterwards.', desk: trial({ op: 'distill', says: SAY, steps: 240, button: 'Train the student', ways: [{ name: 'Student', label: 'Student', list: [['7,536', { D: 16 }], ['13,608', { D: 24 }]] }, { name: 'Answers', label: 'Teacher’s answers', list: [['30', { n: 30 }], ['100', { n: 100 }], ['300', { n: 300 }]] }], show: ['hello my lamp is broken please help'], facts: [['Student: tickets', (r) => [`${r.right} of 100 right`, r.right / 100]], ['Teacher: tickets', (r) => [`${r.teacher} of 100 right`, r.teacher / 100]], ['Size of the student', (r) => [`${Math.round(100 * r.size / r.all)}% of the teacher`, r.size / r.all]]], log: (r) => ({ name: `${many(r.size)} numbers, ${r.args.n} answers`, n: r.right, ok: r.right >= 90 }) }) }), sheet(
    words('distillation', 'teacher', 'softlabels'),
    cinema('distill', 'Distillation', 35),
    block('How it works', null, h('ol', { class: 'ft-steps' }, [['Collect real inputs', 'Messages as they really come, without answers.'], ['Let the teacher answer them', 'A big model with a good, long prompt. Speed doesn’t matter, because it happens only once.'], ['Filter the answers', 'The student copies the teacher’s mistakes, too.'], ['Fine-tune the student', 'A small model learns from these answers, with a short prompt or none.'], ['Compare both', 'On inputs with answers that **people** have checked, not the teacher.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', {}, [...T(b).childNodes]))))),
    block('Hard and soft labels', 'Usually, the student only sees the teacher’s final answer: a **hard label**. If you have the weights of the teacher, the student can learn from its **soft labels**: how likely every possible token was. That tells it more, for example that “late” was nearly as likely as “wrong”. In our tiny example, it made no difference, because our teacher is almost always sure.'),
    block('What it changes', 'The numbers are only an example, but the pattern is typical.', table('Teacher and student compared', ['', 'Big teacher', 'Small student'], [['What it can do', 'Nearly everything', 'This one job'], ['Prompt', 'Long, with rules and examples', 'Short'], ['Price for each request', 'High', 'Often many times lower'], ['New kind of task', 'Change the prompt', 'New data and a new training']])),
    block('Let the teacher answer', 'This program writes a training file for the student. The teacher here is an open model that runs on your own computer with Ollama.', notes(CODE, [[6, 'One customer message in each line, without an answer.'], [9, 'Temperature 0: the same answer every time.'], [11, 'The teacher may have a long prompt. The student won’t need it.'], [16, 'A simple filter: a ticket has exactly one colon.']]), T('Read the licence and the terms of your teacher first. Some providers don’t allow you to train other models with its answers.')),
    h('div', { class: 'block' }, student()),
    block('Three quick questions', null, questions('distill', [
      { q: 'Where do the training answers come from?', a: 1, pic: pic('A big box and a small one', slab(34, 40, 130, 'teacher', '#d5e0e2', '#26301f', 100) + label(184, 98, '→', 26) + slab(210, 70, 80, 'student', '#f3cdb6')), o: ['From the student', 'From the teacher', 'From the customers'], why: 'The big model answers real inputs, and the small one is trained with these answers.' },
      { q: 'The teacher makes the same mistake again and again. What does the student do?', a: 0, pic: pic('The same wrong ticket twice', slab(30, 66, 120, 'late: ring', '#f6d9cc') + label(160, 94, '→', 26) + slab(176, 66, 120, 'late: ring', '#f6d9cc')), o: ['It copies the mistake', 'It corrects it', 'It stops learning'], why: 'For the student, the teacher’s answers are the truth. So filter them, and check a sample.' },
      { q: 'When is distillation worth it?', a: 2, pic: pic('Many small letters', Array.from({ length: 15 }, (_, i) => slab(30 + (i % 5) * 54, 34 + Math.floor(i / 5) * 40, 44, '', '#fffaf0', '#fff', 28)).join('')), o: ['For ten requests a day', 'For many different tasks', 'For one narrow task with very many requests'], why: 'The work is done once, and every request gets cheaper. So it needs many of them.' },
    ])), real('Every training on this page is real: the student really starts with random numbers in your browser. The shop and its prices in the game are made up. The program isn’t run here.')));
}
