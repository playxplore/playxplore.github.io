// Context engineering, level 18: compaction. Our own test: tools/context_room.py (write, after). "First recall, then precision": Anthropic, "Effective context engineering for AI agents", 2025. Ready-made functions: Claude documentation, read on 26 December 2026.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, plain, load } from '../parts.js';
import { play18 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

const count = (m) => [...m].filter((x) => x === 'r').length;
export async function build(root) {
  const d = await load('compaction'), score = (k) => d.a[k].reduce((s, r) => s + count(r[2]), 0), line = (name, k) => [name, `${score(`${k}|s`)} of 15`, `${score(`${k}|l`)} of 15`], all = Object.keys(d.ask).join('+');
  root.append(top('compaction', { lede: 'You take over a case from a colleague. You don’t want to read 200 emails. You want one page with everything that counts.', inside: tryit(d) }), sheet(
    movie('compaction', 'Compaction', 46),
    newWords('compaction step', 'recall and precision', 'context window', 'context token'),
    block('A long history becomes a short summary', ['When the context gets full, the model writes a **summary** of the history so far. Then a new context begins with this summary, and the old messages are gone. That’s called **compaction**. The work goes on, but from now on, the agent only knows what’s in the summary.']),
    block('What has to stay', null, table(['Keep', 'Example', 'Can go'], [
      ['The **goal** and its limits', 'Move 12 tickets to 30 December', 'Greetings, thanks'],
      ['**Decisions** with their reasons', 'No fee, because the mistake was ours', 'Ideas that were dropped long ago'],
      ['The **state**', '9 of 12 are moved', 'Each single step on the way'],
      ['**Exact values**', 'Order 5530, space S2, exchange-log.md', 'The raw text of tool results'],
      ['What’s **open**, and what failed', 'S2: the system was busy, try again after 15:00', 'The weather, the soup'],
    ])),
    block('What we measured', [`An agent had a history of ${d.size} tokens. Llama 3.1 (8B) shortened it with different instructions, and then had to answer five questions with nothing but its own summary. Three runs each:`], table(['Added to the instruction', '60 words', '140 words'], [line('Nothing', ''), line('“Keep all numbers, names, seats and file names exactly”', 'exact'), line('“Keep every decision together with its reason”', 'why'), line('“List what is still open and what went wrong”', 'open'), line('All four sentences', all)]), P(`With the whole history, it was **${d.whole} of 15**. So every summary loses something. A single sentence hardly helped. Only all of them together, with enough room, made a clear difference. And with three runs, two or three answers more or less can be chance.`), P('What got lost was often small and important: the name of the file, the time for the next try, and the reason. The user had written “the mistake was ours”, and some summaries turned that into “the user’s mistake”.')),
    block('First complete, then short', ['Anthropic’s advice for the instruction: first make sure that nothing important is missing (**recall**), and only then take out what isn’t needed (**precision**). The other way round, you don’t notice what’s gone.', 'And test it: ask questions about the time **before** the compaction, and count the right answers, as we did here.']),
    block('How it looks in code', ['Anthropic and OpenAI have ready-made functions for it. Your own version shows what happens inside.'], code({ py: PY, ts: TS }, 'Replace the history with a summary')),
    play18(),
    block('Three quick questions', null, questions('compaction', [
      { q: 'Which sentence must not be missing in a summary?', pic: svg('A sealed scroll', robot(80, 164, 146, 'read'), thing('seal', 216, 158, 80)), o: ['“We had a good conversation.”', '“No fee, because the mistake was ours. Ms Orlow agreed.”', '“The bar has soup today.”'], a: 1, why: 'It’s a decision with its reason. Without it, the agent charges the fee after all.' },
      { q: 'Your summary leaves out that a reservation failed. What happens?', pic: svg('The machine is puzzled', robot(94, 164, 150, 'puzzled'), sign(222, 80, 'S2?', 70, false)), o: ['The agent thinks it’s done, or never tries again', 'Nothing, the agent remembers it', 'The reservation repeats itself'], a: 0, why: 'After the compaction, the summary is all it knows. Open and failed things have to be in there.' },
      { q: 'How do you find out if your compaction is any good?', pic: svg('A thick book becomes a sheet', thing('bigbook', 96, 162, 92, 130), thing('sheet', 236, 160, 80)), o: ['It reads nicely', 'Ask questions about the time before it, and count the right answers', 'It’s as short as possible'], a: 1, why: 'A smooth text can be missing the one thing that counts. Questions show it.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, three summaries for each instruction, December 2026. A small program checked the answers, and Claude read samples of them. The history is made up. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: the same question before and after the compaction */
function tryit(d) {
  const S = stage(), text = h('p'), box = h('div', { class: 'ce-summary' }, h('small'), text), says = h('p', { class: 'ce-says' }), verdict = h('span', { class: 'ce-verdict' }), poor = d.pairs[0][1], good = d.pairs[0][0], WAYS = [['The whole history', 'bigbook', null], ['A smooth summary', 'sheet', poor], ['A careful summary', 'seal', good]], lost = d.after.findIndex((_, q) => good[2][q] === 'r' && poor[2][q] !== 'r'); let mine = 0;
  const tabs = WAYS.map(([t], i) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => show(i) }));
  const show = async (i) => { const me = ++mine, [name, pic, r] = WAYS[i]; tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); WAYS.forEach(([n, p], j) => S.put(n, i === j, { pic: p, name: j ? 'Summary' : 'History', place: 1 })); box.firstChild.textContent = i ? 'All that the agent still knows' : 'The end of the history'; text.textContent = i ? plain(r[0]) : `… ${d.work.split('\n').slice(-3).join(' ')}`; S.count(i ? `about ${Math.round(r[0].split(/\s+/).length * 1.35)} tokens` : `${d.size} tokens`); says.textContent = '…'; verdict.textContent = ''; verdict.className = 'ce-verdict'; const ok = i ? r[2][lost] === 'r' : true; await S.think(ok ? 'speak' : 'puzzled', 900); if (me !== mine) return; says.textContent = i ? r[1][lost] : d.full[lost]; verdict.textContent = ok ? 'Right' : 'It got lost'; verdict.className = `ce-verdict ${ok ? 'r' : 'w'}`; };
  show(1); return [S, h('div', { class: 'ce-panel' }, h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'What’s left in the context' }), h('div', {}, tabs)), box, h('div', { class: 'ce-letter two' }, h('small', { text: 'You ask' }), h('p', { text: d.after[lost] })), h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says, verdict))];
}

const PY = `KEEP = """Write a summary so that another agent can go on without the history.
Keep exactly: the goal and its limits, decisions with their reasons, the current state,
numbers, names, ids and file names, what is open, what failed, and the next step.
Leave out raw tool output and small talk."""

def compact(messages, keep_last=6):
    old, recent = messages[:-keep_last], messages[-keep_last:]
    summary = ask_model(KEEP + "\\n\\nThe history:\\n" + as_text(old))

    save_file("history-full.jsonl", old)      # the original isn't lost
    return [{"role": "user",
             "content": f"Summary of the work so far:\\n{summary}\\n\\n"
                        "The full history is in history-full.jsonl."}] + recent`;
const TS = `const KEEP = \`Write a summary so that another agent can go on without the history.
Keep exactly: the goal and its limits, decisions with their reasons, the current state,
numbers, names, ids and file names, what is open, what failed, and the next step.
Leave out raw tool output and small talk.\`;

async function compact(messages, keepLast = 6) {
  const old = messages.slice(0, -keepLast), recent = messages.slice(-keepLast);
  const summary = await askModel(\`\${KEEP}\\n\\nThe history:\\n\${asText(old)}\`);

  await saveFile("history-full.jsonl", old);   // the original isn't lost
  return [{
    role: "user" as const,
    content: \`Summary of the work so far:\\n\${summary}\\n\\n\` +
      "The full history is in history-full.jsonl.",
  }, ...recent];
}`;
