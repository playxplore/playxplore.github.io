// Context engineering, level 20: subagents. Our own test: tools/context_room.py (side, main). The 1,000 to 2,000 tokens: "Effective context engineering for AI agents"; four and fifteen times as many tokens, and the parts of a task: "How we built our multi-agent research system". Both Anthropic, 2025.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, meter, plain, load } from '../parts.js';
import { play20 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  const d = await load('ownroom'), r = (k) => [...d.a[k][3]].filter((x) => x === 'r').length, line = (name, k) => [name, d.a[k][0].toLocaleString('en'), `${r(k)} of 2`];
  root.append(top('ownroom', { lede: 'You don’t read all 60 letters yourself. You ask somebody to do it, and get half a page back.', inside: tryit(d) }), sheet(
    movie('ownroom', 'Subagents', 46),
    newWords('subagent room', 'orchestrator agent', 'delegation task', 'context window'),
    block('A context of its own', ['A **subagent** is a second run of a model, with its own empty context window. It gets one task, reads as much as it needs, and returns only its **result**. Everything it read on the way is thrown away. The **main agent** (or orchestrator) sees only the result, so its context stays small.', 'According to Anthropic, a subagent may read tens of thousands of tokens, and often returns only 1,000 to 2,000.']),
    block('What a good task has in it', null, table(['Part', 'Question', 'Example'], [
      ['**Goal**', 'What’s it for?', 'We’re comparing four plays'],
      ['**What to look for**', 'Which facts exactly?', 'Evenings, tickets, most common complaint'],
      ['**Form**', 'What should come back, and how long?', 'One line, in this order'],
      ['**Limits**', 'What if something is missing? What’s not part of it?', 'Write “not found” instead of guessing'],
    ]), P('The subagent knows nothing about your conversation. What isn’t in its task, it can’t know.')),
    block('What we measured', [`Four reports with ${d.docs.toLocaleString('en')} tokens together, and a question that needs all four. Llama 3.1 (8B) was the helpers and the main agent:`], table(['The task for the helpers', 'Tokens sent back', 'Right answers'], [line('Only “read this document”', ''), line('With the goal', 'goal'), line('What to look for', 'want'), line('Goal, what to look for, and form', 'goal+want+form'), line('The same, and “write ‘not found’ instead of guessing”', Object.keys(d.brief).join('+'))]), P(`For comparison: one agent read all four reports itself. It always found the right play, but in ${6 - d.one} of 6 runs, it took the complaint from another report.`), P('And a surprise: the sentence about “not found” made it worse. The helpers wrote “not found” although the number was in the text. Small models sometimes take such a sentence as an invitation. So test every sentence of a task.')),
    block('When it’s worth it, and when not', null, table(['Good for subagents', 'Better in one context'], [
      ['A lot to read, and a short result', 'Little to read'],
      ['Tasks that don’t depend on each other, and can run side by side', 'Each step needs the details of the one before'],
      ['Research, searching, checking', 'Decisions with a long story behind them'],
    ]), P('And it costs more: according to Anthropic, agents need about four times as many tokens as a chat, and systems with several agents about fifteen times as many.')),
    block('How it looks in code', ['The helpers run at the same time. Each one gets the same clear task and its own document.'], code({ py: PY, ts: TS }, 'Four helpers side by side')),
    play20(),
    block('Three quick questions', null, questions('ownroom', [
      { q: 'A subagent has read 30,000 tokens. How many of them are in the main context?', pic: svg('Two machines', robot(70, 164, 140, 'read'), robot(250, 164, 140, 'speak'), thing('sheet', 160, 156, 56)), o: ['All 30,000', 'Only its result', 'Half of them'], a: 1, why: 'It read them in its own window. Only what it sends back gets into the main context.' },
      { q: 'Your helper sends back a nice story, but no numbers. What do you change?', pic: svg('The machine with a script', robot(90, 164, 150, 'puzzled'), thing('script', 222, 160, 86)), o: ['The task: say what to look for, and in which form', 'The model: a bigger one', 'Send out ten helpers'], a: 0, why: 'It can’t know what you need. A clear task helps more than more helpers.' },
      { q: 'Which task do you rather keep yourself?', pic: svg('A pile of books and a sealed scroll', thing('bigbook', 96, 162, 90, 130), thing('seal', 232, 158, 72)), o: ['Search 25 websites', 'Read 60 letters', 'Decide something that depends on the whole conversation'], a: 2, why: 'The helper would decide without the background. Explaining everything takes longer than doing it.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, two runs for each task, December 2026. A small program checked the answers, and Claude read them. The reports are made up. Part 2 of the game is a simulation. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: one agent reads everything, or four helpers do */
function tryit(d) {
  const S = stage({ sign: 'Main context' }), M = meter(3000, 'A window of 3,000 tokens'), list = h('div', { class: 'ce-reports small' }), says = h('p', { class: 'ce-hint', role: 'status' }), best = 'goal+want+form', WAYS = [['one', 'It reads everything itself'], ['', 'Helpers without a clear task'], [best, 'Helpers with a clear task']];
  const tabs = WAYS.map(([, t], i) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => show(i) }));
  const show = (i) => { const [w] = WAYS[i], one = w === 'one', t = one ? d.docs : d.a[w][0]; tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); [0, 1, 2, 3].forEach((j) => { S.put(`b${j}`, one, { pic: 'bigbook', name: `Report ${j + 1}`, place: [0, 1, 3, 4][j] }); S.put(`s${j}`, !one, { pic: 'sheet', name: `Helper ${j + 1}`, place: [0, 1, 3, 4][j] }); }); S.pose(one ? 'puzzled' : 'read'); S.count(`${t.toLocaleString('en')} tokens`); M.set([['data', one ? 'Four whole reports' : 'What the helpers sent back', t]]); const rep = one ? null : Object.entries(d.a[w][1])[2]; list.replaceChildren(h('div', { class: 'ce-report' }, h('code', { text: one ? 'report-paper-moon.md' : `Helper 3, about ${rep[0]}` }), h('p', { text: one ? d.sample : plain(rep[1]) }))); says.textContent = one ? `${d.one} of 6 answers were right. The numbers are somewhere between curtains, soup and light bulbs, and the complaints get mixed up.` : `${[...d.a[w][3]].filter((x) => x === 'r').length} of 2 answers were right.`; };
  show(0); return [S, h('div', { class: 'ce-panel' }, h('div', { class: 'ce-letter' }, h('small', { text: 'The question' }), h('p', { text: d.goal })), h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'Who reads the four reports?' }), h('div', {}, tabs)), list, M, says)];
}

const PY = `TASK = """Goal: we want to compare four plays.
Find: the number of evenings, the number of tickets, the most common complaint.
Answer in one line: play; evenings; tickets; complaint. Nothing else."""

async def read_one(name):
    # a new context for each helper: only the task and one document
    return await ask_model(f"{TASK}\\n\\n<document>\\n{read_file(name)}\\n</document>")

async def compare(names):
    results = await asyncio.gather(*(read_one(n) for n in names))   # side by side

    # the main agent sees four lines, not four reports
    return await ask_model("Which play sold the most tickets per evening?\\n\\n"
                           + "\\n".join(results))`;
const TS = `const TASK = \`Goal: we want to compare four plays.
Find: the number of evenings, the number of tickets, the most common complaint.
Answer in one line: play; evenings; tickets; complaint. Nothing else.\`;

// a new context for each helper: only the task and one document
const readOne = async (name) =>
  askModel(\`\${TASK}\\n\\n<document>\\n\${await readFile(name, "utf8")}\\n</document>\`);

async function compare(names) {
  const results = await Promise.all(names.map(readOne));   // side by side

  // the main agent sees four lines, not four reports
  return askModel("Which play sold the most tickets per evening?\\n\\n" + results.join("\\n"));
}`;
