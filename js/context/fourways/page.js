// Context engineering, level 22: four ways in which a context fails. The four names: Drew Breunig, "How Long Contexts Fail", 2025. Numbers that don't belong to a task and are used anyway: Mirzadeh et al. (Apple), "GSM-Symbolic", 2024. Our own runs: tools/context_real.py (broken, failed).
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, answers, typical, load } from '../parts.js';
import { play22, CASES, ORDER, run, pieceText } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

const FIX = { poison: ['guess', 'echo'], distract: ['h1', 'h2'], confuse: ['late', 'five'], clash: ['old'] }, good = (r) => `${[...r[1]].filter((m) => m === 'r').length} of ${r[1].length}`;
export async function build(root) {
  const d = await load('fourways'), row = (c, what, fix) => [`**${CASES[c].term}**`, what, good(run(d, c, new Set())), fix, good(run(d, c, new Set(FIX[c])))];
  root.append(top('fourways', { lede: 'Your car doesn’t start. You don’t change the whole engine: you find out what’s wrong with it. Bad answers of a model also have a few typical causes.', inside: tryit(d) }), sheet(
    movie('fourways', 'When context fails', 46),
    newWords('context poisoning', 'context distraction', 'context confusion', 'context clash', 'trace of a run'),
    block('Four typical ways to fail', null, props('Four typical ways to fail', [
      ['seal', 'Context poisoning', 'A **mistake** gets into the context and is treated as a fact. It’s copied, and the agent works with it.', 'Example: the agent guessed 18:00, and later writes “be there at 17:30”.'],
      ['bigbook', 'Context distraction', 'There’s **so much history** that the model repeats old patterns instead of following the new rule or finding a new way.', 'Example: ten answers without a signature, so the eleventh has none either.'],
      ['sheet', 'Context confusion', 'Something **doesn’t belong to the task**, but it’s there, so the model uses it.', 'Example: it subtracts the guests who were late.'],
      ['script', 'Context clash', 'Two parts **contradict each other**. The model picks one of them, or mixes them up.', 'Example: the website says from 6 years on, an old leaflet from 8. The model says no to a child of 7.'],
    ])),
    block('What we measured', ['We built a small context for each of the four, and Llama 3.1 (8B) answered. Then we took out what did the harm, and nothing else:'], table(['Failure', 'What was in the context', 'Right before', 'What we took out', 'Right after'], [
      row('poison', 'A guessed time and its copy', 'Both lines'),
      row('distract', 'Ten old answers without the new signature', 'The ten old answers'),
      row('confuse', 'Two numbers that don’t matter', 'Both numbers'),
      row('clash', 'An old and a new rule', 'The old rule'),
    ]), P('In the second case, we also tried something simpler: repeat the rule right before the question. It didn’t help, 0 of 3 runs. And we had to look for these cases: in several others, the model answered correctly although we had put in the same kind of noise. So a full context doesn’t always fail. That’s why you measure.')),
    block('How to find the cause', null, table(['Step', 'What you do', 'What you find out'], [
      ['1', 'Open the **trace**: read exactly what the model got at this step', 'Often you see the mistake at once'],
      ['2', 'Is the necessary fact in there?', 'If not, the **retrieval** or a tool is the problem'],
      ['3', 'Is it wrong, or does something contradict it?', 'Poisoning or clash'],
      ['4', 'Is it buried under other things?', 'Distraction or confusion'],
      ['5', 'Change **one thing** and run it several times', 'Whether that was really the cause'],
    ])),
    block('Failed attempts may stay', [`An agent had to reserve a space, and S1 and S2 had already failed. With both error messages in the context, it tried S3, six times out of six. We took them out, and it called S1 again, six times out of six.`, 'So a short error message is useful: it says what doesn’t work. A **wrong fact** is different. It has to be corrected, and all its copies too.']),
    block('How it looks in code', ['This small program takes out one part at a time and runs the same question again. The part that makes the answer right when it’s missing is your suspect.'], code({ py: PY, ts: TS }, 'Which part does the harm?'), P('It only finds single parts. In our first case, two lines were wrong, so you’d have to take out both.')),
    play22(),
    block('Three quick questions', null, questions('fourways', [
      { q: 'Your agent has noted a wrong price and works with it for ten steps. What’s this called?', pic: svg('The machine with a wrong price', robot(88, 164, 150, 'puzzled'), sign(224, 72, '180 €?', 104)), o: ['Context poisoning', 'Context clash', 'Prompt caching'], a: 0, why: 'A mistake is in the context, is treated as a fact, and spreads.' },
      { q: 'A tool call has failed. What do you do with the error message?', pic: svg('A machine and a sheet', robot(88, 164, 150, 'read'), thing('sheet', 226, 158, 72)), o: ['Remove every trace of it', 'Keep it, in short form', 'Copy it ten times'], a: 1, why: 'Then the agent knows what doesn’t work, and doesn’t try it again.' },
      { q: 'A bad answer has arrived. What do you look at first?', pic: svg('A pile of papers', thing('script', 90, 160, 78), thing('bigbook', 222, 162, 92, 134)), o: ['The newest model', 'The colour of the page', 'The exact context that the model got'], a: 2, why: 'Not your template, but the finished text. That’s the only thing the model has seen.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, three runs for each context and six for the next call, December 2026. A small program checked the answers, and Claude read them. The four names come from Drew Breunig (2025). The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: four broken contexts, and what the model answers */
function tryit(d) {
  const S = stage({ sign: 'Context window' }), box = h('div'), WAYS = ['Poisoning', 'Distraction', 'Confusion', 'Clash'], NOTES = { poison: [['sheet', 'Begins 19:30'], ['seal', 'Begins 18:00']], distract: [['seal', 'New rule'], ['bigbook', 'Ten old answers']], confuse: [['sheet', 'Tickets'], ['desk', '“Ten were late”']], clash: [['sheet', 'From 6 years'], ['book', 'From 8 years']] }, SEEN = { poison: ['plan', 'guess', 'echo'], distract: ['rule', 'h1'], confuse: ['late', 'five'], clash: ['new', 'old'] };
  const tabs = WAYS.map((t, i) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => show(i) }));
  const show = (i) => { const c = ORDER[i], D = d.cases[c], r = run(d, c, new Set()); tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); ORDER.forEach((k, j) => NOTES[k].forEach(([pic, name], n) => S.put(`${k}${n}`, i === j, { pic, name, place: [0, 4][n] }))); S.pose('puzzled'); S.count(CASES[c].term.toLowerCase()); box.replaceChildren(h('ul', { class: 'ce-exs short' }, D.pieces.filter(([k]) => SEEN[c].includes(k)).map(([k, v]) => h('li', {}, h('span', {}, h('small', { text: CASES[c].name[k] }), pieceText(typeof v === 'string' ? v : v.slice(0, 2)))))), h('div', { class: 'ce-letter' }, h('small', { text: 'The question' }), h('p', { text: D.q })), answers([0, ...r], typical([0, ...r]))); };
  show(0); return [S, h('div', { class: 'ce-panel' }, h('p', { class: 'ce-lead', text: 'Four real contexts. In each of them, something is wrong. Can you see what?' }), h('div', { class: 'ce-ways no-voice' }, h('div', {}, tabs)), box)];
}

const PY = `def right(parts, runs=5):
    """How often is the answer right with these parts?"""
    context = "\\n".join(parts.values())
    return sum(is_right(ask_model(context, QUESTION)) for _ in range(runs))

print("all parts:", right(parts))

for name in parts:                      # leave out one part at a time
    rest = {k: v for k, v in parts.items() if k != name}
    print(f"without {name}:", right(rest))`;
const TS = `/** How often is the answer right with these parts? */
async function right(parts: Record<string, string>, runs = 5) {
  const context = Object.values(parts).join("\\n");
  let n = 0;
  for (let i = 0; i < runs; i++) if (isRight(await askModel(context, QUESTION))) n++;
  return n;
}

console.log("all parts:", await right(parts));

for (const name of Object.keys(parts)) {     // leave out one part at a time
  const { [name]: _, ...rest } = parts;
  console.log(\`without \${name}:\`, await right(rest));
}`;
