// Context engineering, level 5: a system prompt between rigid and vague. "Right altitude": Anthropic, Effective context engineering for AI agents (2025). Our own test: tools/context_prompts.py
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, slider, load } from '../parts.js';
import { play5 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  const d = await load('rightlevel'), n = (k) => `${[...d.a[k][2]].filter((m) => m === 'r').length} of 8`;
  root.append(top('rightlevel', { lede: 'Before every conversation, the model reads your instructions. If they’re too strict, it becomes stubborn. If they’re too loose, it starts to invent things.', inside: tryit(d) }), sheet(
    movie('rightlevel', 'The system prompt', 47),
    newWords('system prompt', 'instruction altitude', 'edge case', 'context token'),
    block('What belongs in a system prompt', ['The **system prompt** stands at the beginning of the context. Four things belong there, and each one in a few sentences:'], props('Four parts of a system prompt', [
      ['seal', 'The job', 'Who is the model here, and what should be different after its answer?', 'After your answer, every guest should know what to do next.'],
      ['book', 'The limits', 'What may it not do or promise? What does it do when it doesn’t know?', 'If something isn’t in the notes, say so, and offer to ask a colleague.'],
      ['sheet', 'The form', 'Length, tone, language, format.', 'Two or three short, friendly sentences. No lists.'],
      ['drawer', 'The facts it always needs', 'Only what counts for every conversation. Everything else is loaded when it’s needed.', 'Today’s date, the opening hours'],
    ])),
    block('What we measured', ['Llama 3.1 (8B) had a handbook with all the facts. Eight guests wrote to it. Only the instructions changed:'], table(['System prompt', 'Good answers'], [['Fixed answers: “If the message contains the word ticket, answer: …”', `**${n('rigid')}**`], ['A friendly wish: “Do whatever makes the guest happy.”', `**${n('vague')}**`], ['No instructions at all', n('')], ['Only the limits', `**${n('limits')}**`], ['Goal, limits and form', `**${n('goal+limits+form')}**`]]), P('With the fixed answers, somebody asked for the opening hours and was told to go to the box office. With the friendly wish, the model invented a “Hotel Europa” and offered a discount that doesn’t exist. Each prompt was only tried once per guest, so one more or less can be chance.')),
    block('Between rigid and vague', ['Anthropic calls it the **right altitude**. Too low: you write an if-then rule for every case, and the first unusual question breaks it. Too high: “be helpful” says nothing that the model could follow.', 'In between, you explain the goal and the limits, and trust the model with the rest. That works even for cases nobody thought of.']),
    block('How you get there', null, table(['Step', 'What you do'], [['1. **Start short**', 'The job in two or three sentences, with a good model'], ['2. **Read real answers**', 'Twenty real messages, not the three you had in mind'], ['3. **One mistake, one instruction**', 'Add a sentence for each kind of mistake, with a reason'], ['4. **Tidy up**', 'After a while, test which sentences you can take out again']]), code({ py: PY, ts: TS }, 'A system prompt')),
    play5(),
    block('Three quick questions', null, questions('rightlevel', [
      { q: 'Your prompt says: “If the user is angry, answer with text 14.” What’s the problem?', pic: svg('The machine with a sealed roll', robot(80, 164, 148, 'puzzled'), thing('seal', 222, 160, 92), sign(222, 44, 'Text 14', 96, false)), o: ['Real messages don’t fit into fixed cases', 'It should be text 15', 'Angry people don’t write'], a: 0, why: 'Somebody can be angry and ask something important at the same time. Describe the goal, and let the model find the words.' },
      { q: 'What does “Be as helpful as possible” do as the only instruction?', pic: svg('The machine speaks friendly', robot(88, 164, 150, 'speak'), sign(222, 76, 'Of course!', 124, false)), o: ['It makes every answer correct', 'It leaves open what the model may promise', 'It saves the most tokens'], a: 1, why: 'The model may promise discounts or invent hotels, just to be helpful. Say where the limits are.' },
      { q: 'Refunds over 100 euros need a manager. Where does this rule belong?', pic: svg('A book and a table', thing('book', 92, 162, 100), thing('desk', 226, 162, 88)), o: ['Only in the system prompt, in capital letters', 'Nowhere, the model knows it', 'In the code that pays the money, and also in the prompt'], a: 2, why: 'The prompt tells the model how to behave. The code makes sure that nothing happens when it doesn’t.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, one run for each prompt and message, December 2026. Claude read all 256 answers and marked them. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: from rigid to vague */
function tryit(d) {
  const S = stage(), AT = [['rigid', 'Too rigid', 'seal', 'Fixed answers'], ['goal+limits+form', 'The right height', 'book', 'Goal, limits, form'], ['vague', 'Too vague', 'oldscroll', 'A friendly wish']], says = h('p', { class: 'ce-says' }), head = h('span', { class: 'ce-verdict' }), user = h('p', { class: 'ce-says' }), prompt = h('p', { class: 'ce-prompt' }); let at = 0, g = 4;
  const show = () => { const [k] = AT[at], [n, answers, marks] = d.a[k], ok = marks[g] === 'r'; AT.forEach(([x, , p, t], i) => S.put(x, i === at, { pic: p, name: t, place: 1 })); S.count(`${n} tokens`); S.pose(ok ? 'speak' : at ? 'speak' : 'stand'); prompt.textContent = k.split('+').map((x) => d.lines[x]).join(' '); user.textContent = d.guests[g]; says.textContent = answers[g]; head.className = `ce-verdict ${ok ? 'r' : 'w'}`; head.textContent = ok ? 'Good' : at === 2 ? 'Made up or promised' : 'No help'; tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.g === g))); };
  const tabs = [[4, 'A hotel for dogs?'], [0, 'Opening hours?'], [5, 'A free ticket!']].map(([i, t]) => { const b = h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => { g = i; show(); } }); b.g = i; return b; }), dial = slider('System prompt', 0, 2, 1, 0, (v) => AT[v][1], (v) => { at = v; show(); });
  show(); return [S, h('div', { class: 'ce-panel' }, dial, prompt, h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'What does a guest ask?' }), h('div', {}, tabs)), h('div', { class: 'ce-letter' }, h('small', { text: 'A guest writes' }), user), h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says, head))];
}

const PY = `SYSTEM = """You answer messages for the Lantern Theatre.
After your answer, every guest should know what to do next.

Never promise a refund, a discount or a free ticket that isn't in the notes.
If something isn't in the notes, say so, and offer to ask a colleague.

Write two or three short, friendly sentences. No lists."""

answer = client.messages.create(
    model=MODEL, max_tokens=300, system=SYSTEM,
    messages=[{"role": "user", "content": message}])`;
const TS = `const SYSTEM = \`You answer messages for the Lantern Theatre.
After your answer, every guest should know what to do next.

Never promise a refund, a discount or a free ticket that isn't in the notes.
If something isn't in the notes, say so, and offer to ask a colleague.

Write two or three short, friendly sentences. No lists.\`;

const answer = await client.messages.create({
  model: MODEL, max_tokens: 300, system: SYSTEM,
  messages: [{ role: "user", content: message }] });`;
