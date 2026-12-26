// Level 4: Training examples. One JSON object in each line, with the answer that you want
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, table, two, T, real, pic, slab, label } from '../kit.js';
import { check } from './check.js';
import { chats } from './game.js';

const START = '{"messages": [\n  {"role": "system", "content": "Write a ticket."},\n  {"role": "user", "content": "My new lamp is broken!"},\n  {"role": "assistant", "content": "broken: lamp"}\n]}', TASKS = ['This is one training example. Change it as you like: the checker reads along. First, delete the **last comma or bracket** and see what happens.', 'One broken line can stop a whole training. Repair it, then change the role `assistant` to `bot`.', 'A trainer only knows three roles. Repair it, and write an example of your own.', 'That’s how each line of the file looks. In the real file, one example stands in **one** line.'];
function editor() {
  let step = 0; const says = h('div', { class: 'ft-task', 'aria-live': 'polite' }, T(TASKS[0])), area = h('textarea', { class: 'ft-edit', rows: 8, spellcheck: 'false', autocapitalize: 'off', 'aria-label': 'A training example as JSON' }), out = h('p', { class: 'ft-verdict', role: 'status' }), view = h('div', { class: 'ft-talk' }); area.value = START;
  const draw = () => { const r = check(area.value); out.className = `ft-verdict ${r.ok ? 'yes' : 'no'}`; out.replaceChildren(...T(r.why).childNodes); view.replaceChildren(...(r.messages || []).map((m) => h('p', { class: `r-${m.role}` }, h('b', { text: m.role }), m.content))); const want = [!r.ok, !r.ok && /role/.test(r.why), r.ok && area.value.replace(/\s/g, '') !== START.replace(/\s/g, '')][step]; if (want) { step++; says.replaceChildren(T(TASKS[step])); } };
  area.addEventListener('input', draw); draw(); return h('div', { class: 'ft-bench no-voice' }, says, h('div', { class: 'ft-pane' }, area, out, view, h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', text: 'Put the example back', onclick: () => { area.value = START; draw(); } }))));
}
const PY = `import json

examples = [
    ("My new lamp is broken!", "broken: lamp"),
    ("Where's my clock?", "late: clock"),
]

with open("tickets.jsonl", "w") as file:
    for message, answer in examples:
        line = {"messages": [
            {"role": "user", "content": message},
            {"role": "assistant", "content": answer},
        ]}
        file.write(json.dumps(line, ensure_ascii=False) + "\\n")`;
const CHECK = `import json

with open("tickets.jsonl") as file:
    for number, line in enumerate(file, start=1):
        messages = json.loads(line)["messages"]
        assert messages[-1]["role"] == "assistant", number
        for message in messages:
            assert message["content"].strip(), number

print("All lines are fine")`;
const TS = `import { writeFileSync } from "node:fs";

const examples = [
  ["My new lamp is broken!", "broken: lamp"],
  ["Where's my clock?", "late: clock"],
];

const lines = examples.map(([message, answer]) =>
  JSON.stringify({
    messages: [
      { role: "user", content: message },
      { role: "assistant", content: answer },
    ],
  }),
);
writeFileSync("tickets.jsonl", lines.join("\\n") + "\\n");`;
export async function build(root) {
  root.append(opening({ title: 'Training examples', lede: 'The model learns from examples that you write. This is what a single one looks like.', desk: editor() }), sheet(
    words('example', 'jsonl', 'role', 'completion', 'edgecase'),
    cinema('pairdata', 'Training examples', 35),
    block('Three roles', 'Each message says who is speaking. The model learns to write what stands under **assistant**.', table('The three roles', ['Role', 'Who that is', 'In a training example'], [['`system`', 'You, the developer', 'The same short instruction that you’ll use later. You can leave it out, but then leave it out later, too'], ['`user`', 'The person who writes', 'A real input, with its typing mistakes'], ['`assistant`', 'The model', 'The perfect answer, exactly as you want it later']])),
    block('Which examples do you need?', 'A good data set looks like the inputs that will really come.', h('ol', { class: 'ft-steps' }, [['The normal ones', 'Most inputs are ordinary, so most examples are, too.'], ['Every kind', 'If a kind of problem never occurs, the model can’t know it.'], ['The strange ones', 'Empty messages, two questions at once, another language, a lot of anger.'], ['The ones with a “no”', 'Show what the right answer is when there’s nothing to do, or when the model shouldn’t help.']].map(([a, b]) => h('li', {}, h('b', { text: a }), h('span', { text: b }))))),
    block('Write the file', 'You don’t type JSON by hand. A small program writes it, so quotes and line breaks are always right.', two(['Python', PY], ['TypeScript', TS, true])),
    block('Check it before you train', null, notes(CHECK, [[4, 'It counts along, so you know which line is broken.'], [5, 'Is this line valid JSON, and does it have `messages`?'], [6, 'The last message has to be the answer.'], [8, 'No message may be empty.']])),
    h('div', { class: 'block' }, chats()),
    block('Three quick questions', null, questions('pairdata', [
      { q: 'Which part does the model learn to write?', a: 2, pic: pic('Three messages: system, user, assistant', slab(50, 24, 160, 'system', '#fffaf0') + slab(50, 70, 160, 'user', '#fffaf0') + slab(110, 116, 160, 'assistant', '#f3cdb6')), o: ['The system message', 'The user’s message', 'The assistant’s message'], why: 'The other two are the situation. The assistant’s message is the answer that it should learn.' },
      { q: 'What does one line of a JSONL file contain?', a: 0, pic: pic('A file with four lines', [0, 1, 2, 3].map((i) => slab(50, 22 + i * 36, 220, '{ … }', '#fffaf0', '#26301f', 30)).join('')), o: ['One complete example', 'One word', 'The whole data set'], why: 'JSONL means JSON lines: each line is one complete JSON object. So a program can read one example after the other.' },
      { q: 'Later, many customers will write with typing mistakes. What about your examples?', a: 1, pic: pic('A message with typing mistakes', slab(46, 66, 228, 'my lmap is brokn', '#fffaf0', '#26301f', 48)), o: ['Correct them all first', 'Keep some with mistakes in the user’s messages', 'Put mistakes into the answers, too'], why: 'The inputs should look like the real ones. The answers should be perfect, because the model copies them.' },
    ])), real('The checker on this page really reads your JSON, with rules like those of a real trainer. In part 3 of the game, the tiny model really trains with the examples that you choose. The shop and its chats are made up. The programs aren’t run here.')));
}
