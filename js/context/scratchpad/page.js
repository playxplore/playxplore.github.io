// Context engineering, level 14: notes outside the window. Our own test: tools/context_memory.py (notes, later).
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, load, usual } from '../parts.js';
import { play14 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  const d = await load('scratchpad'), k = (key) => [...d.a[key][2]].filter((x) => x === 'r').length, sum = (key) => d.b[key].reduce((s, [, m]) => s + [...m].filter((x) => x === 'r').length, 0);
  root.append(top('scratchpad', { lede: 'A long piece of work doesn’t fit into one context. So an agent does what a night nurse does before going home: it writes a good handover.', inside: tryit(d) }), sheet(
    movie('scratchpad', 'Notes outside the window', 43),
    newWords('agent notes', 'working agent', 'todo list', 'context window'),
    block('Why an agent takes notes', ['An agent that works for hours fills its window again and again. Then the context is shortened, or it starts from zero. What it wrote into a **file** is still there. The model reads the file at the next start, and goes on.', 'There’s a second reason: a **to-do list** that’s updated after each step brings the goal back to the end of the context. That way, it doesn’t get buried under a hundred tool results.']),
    block('What belongs in the notes', null, table(['Part', 'Question', 'Example'], [
      ['**Goal**', 'What’s it for, and until when?', 'Seat list for 30 December, ready by 16:00'],
      ['**State**', 'What’s done, what’s next?', 'Rows A to F are checked. G to M are open'],
      ['**Decisions**', 'What did we decide, and why?', 'G4 and G5 stay empty: a technician needs the place'],
      ['**Places**', 'Where is everything?', 'The list is in seats-30-12.csv. The other file is wrong'],
      ['**Open**', 'What are we waiting for?', 'The teacher calls back at 14:00'],
    ])),
    block('What we measured', ['Llama 3.1 (8B) woke up after an interruption, with nothing but its notes. Five questions:'], table(['Notes', 'Right answers'], [['None', `${k('')} of 5`], ['Diary, mood and weather', `${k('mood+log+weather')} of 5`], ['Goal and state', `${k('goal+done')} of 5`], ['All five parts from the table above', `**${k('goal+done+why+where+open')} of 5**`]]), P(`Then three things changed. With **replaced** notes, ${sum('nnn')} of 9 answers were right, with old and new next to each other ${sum('bbb')}, and with the old ones ${sum('ooo')}.`)),
    block('How it looks in code', ['The notes are an ordinary file. The agent has a tool to replace a part of it.'], code({ py: PY, ts: TS }, 'Notes in a file')),
    play14(),
    block('Three quick questions', null, questions('scratchpad', [
      { q: 'Which note helps most after an interruption?', pic: svg('The machine reads a sheet', robot(90, 164, 150, 'read'), thing('sheet', 224, 160, 88)), o: ['“Worked well today!”', '“Rows A to F are checked, G to M are open.”', '“Opened the file, read a line, closed it.”'], a: 1, why: 'It says what’s done and what comes next, in one line.' },
      { q: 'Something in your notes has changed. What do you do?', pic: svg('An old and a new sheet', thing('oldscroll', 108, 160, 84), thing('sheet', 214, 160, 84)), o: ['Write the new one below', 'Replace the old one', 'Leave it, it was true once'], a: 1, why: 'The agent trusts its notes. If two of them contradict each other, it has to guess.' },
      { q: 'Why does an agent write its to-do list again and again?', pic: svg('The machine with a script', robot(94, 164, 150, 'read'), thing('script', 220, 160, 88)), o: ['So that the goal stands at the end of the context again', 'Because it likes lists', 'To use more tokens'], a: 0, why: 'After many tool results, the goal is far away. The list brings it back.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, December 2026. Each choice of notes was tried once, and the updated notes three times. Claude read the answers. The interruptions in part 3 of the game are a simulation. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: the same agent wakes up, with different notes */
function tryit(d) {
  const S = stage({ sign: 'After the interruption' }), WAYS = [['', 'No notes'], ['mood+log+weather', 'A diary'], ['goal+done+why+where+open', 'A handover']], list = h('ul', { class: 'ce-nowlist no-voice' }), says = h('p', { class: 'ce-says' }), verdict = h('span', { class: 'ce-verdict' }); let w = 0, q = 1, mine = 0;
  const tabs = WAYS.map(([, t], i) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => { w = i; show(); } })), asks = [1, 0, 2].map((i) => h('button', { type: 'button', class: 'ce-way', 'data-q': i, text: ['Where do we go on?', 'Can I sell seat G4?', 'Which file is it?'][i], onclick: () => { q = i; show(); } }));
  const show = async () => { const me = ++mine, [k] = WAYS[w], [, texts, m] = d.a[k]; tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(w === j))); asks.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.q === q))); list.replaceChildren(...(k ? k.split('+').map((i) => h('li', { text: d.notes[i] })) : [h('li', { text: 'Nothing.' })])); S.put('n', !!k, { pic: w === 2 ? 'seal' : 'sheet', name: w === 2 ? 'Handover' : 'Diary', place: 1 }); S.count(k ? `${k.split('+').length} notes` : 'nothing left'); says.textContent = '…'; verdict.textContent = ''; verdict.className = 'ce-verdict'; await S.think(m[q] === 'r' ? 'speak' : 'puzzled', 900); if (me !== mine) return; says.textContent = texts[q]; verdict.textContent = { r: 'Right', m: 'It doesn’t know', w: 'Wrong' }[m[q]]; verdict.className = `ce-verdict ${m[q]}`; };
  show(); return [S, h('div', { class: 'ce-panel' }, h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'What it wrote down before' }), h('div', {}, tabs)), h('div', { class: 'ce-protect' }, list), h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'You ask' }), h('div', {}, asks)), h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says, verdict))];
}

const PY = `NOTES = "notes.json"
PARTS = ["Goal", "State", "Decisions", "Places", "Open"]

def update_note(part, text):
    """Tool for the agent: replaces one part of the notes."""
    if part not in PARTS:
        return f"There's no part {part!r}. The parts are: {', '.join(PARTS)}"
    notes = json.loads(read_file(NOTES))
    notes[part] = text              # replaced, not added below
    write_file(NOTES, json.dumps(notes))
    return f"{part} is saved."

def start_again(task):
    """After an interruption: the notes are the first thing it reads."""
    return run_agent(system=INSTRUCTIONS + "\\n\\nYour notes:\\n" + read_file(NOTES),
                     message=task)`;
const TS = `const NOTES = "notes.json";
const PARTS = ["Goal", "State", "Decisions", "Places", "Open"];

// tool for the agent: replaces one part of the notes
async function updateNote(part, text) {
  if (!PARTS.includes(part)) {
    return \`There's no part "\${part}". The parts are: \${PARTS.join(", ")}\`;
  }
  const notes = JSON.parse(await readFile(NOTES, "utf8"));
  notes[part] = text;               // replaced, not added below
  await writeFile(NOTES, JSON.stringify(notes));
  return \`\${part} is saved.\`;
}

// after an interruption: the notes are the first thing it reads
async function startAgain(task) {
  const notes = await readFile(NOTES, "utf8");
  return runAgent({ system: \`\${INSTRUCTIONS}\\n\\nYour notes:\\n\${notes}\`, message: task });
}`;
