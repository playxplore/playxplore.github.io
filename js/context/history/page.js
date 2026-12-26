// Context engineering, level 13: the history of a conversation. Our own test: tools/context_memory.py (history, facts).
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, load, usual } from '../parts.js';
import { play13 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

const rights = (m) => m.reduce((n, x) => n + ([...x].filter((r) => r === 'r').length * 2 > x.length), 0);
export async function build(root) {
  const d = await load('history'), line = (name, k) => [name, String(d.a[k][0]), `**${rights(d.a[k][2])} of 4**`];
  root.append(top('history', { lede: 'You chat with an AI, and it seems to remember everything. It doesn’t. Somebody reads the whole conversation to it again, each time.', inside: tryit(d) }), sheet(
    movie('history', 'The history of a conversation', 43),
    newWords('stateless model', 'sliding history', 'context token', 'context window'),
    block('The model starts from zero each time', ['A language model is **stateless**: after an answer, nothing is left of the conversation. The application keeps the messages, and sends all of them again with the next question. So each call gets longer, and message 50 pays for the 49 before it.']),
    block('Three ways to keep it short', null, props('Three ways to shorten a history', [
      ['script', 'Sliding window', 'Only the last messages go out. Simple and predictable, but the beginning is gone.', 'the last 10 messages'],
      ['sheet', 'Summary', 'An older part is replaced with a short text. The topics stay, details often get lost.', '“They talked about prices and seats.”'],
      ['drawer', 'A sheet with facts', 'Names, numbers and limits are kept separately, and always go along.', 'Name: Ida Wells. 40 euros at most.'],
    ])),
    block('What we measured', ['Ten exchanges with a guest, then four questions about what was said. Three runs each, and the majority counts:'], table(['What goes out again', 'Tokens', 'Right answers'], [line('Nothing', '0|'), line('The last 3 exchanges', '3|'), line('The last 8 exchanges', '8|'), line('All 10', '10|'), line('The last 3, and a summary', '3|sum'), line('The last 3, and a sheet with facts', '3|facts')]), P('The summary had everything that was talked about: prices, parking, the cloakroom. But the name and the 40 euros weren’t in it. We wrote it ourselves to show this. How to write a good one is the topic of level 18.'), P('One pitfall with the sheet: in our first try, it only said “Ida Wells can’t hear well”. The model answered: “You mentioned that someone else, Ida Wells, has trouble hearing on her left side.” It didn’t know that Ida Wells is the person writing. So the sheet has to say **whom** it’s about.')),
    block('Which one, and when?', null, table(['Situation', 'Good choice'], [
      ['Short conversations', 'Send everything. Don’t build what you don’t need'],
      ['Long small talk, only the last question counts', 'A sliding window'],
      ['Long work with decisions', 'A summary of the old part, and the last messages word for word'],
      ['Facts that must never get lost', 'A separate sheet, or long-term memory (level 15)'],
    ])),
    block('How it looks in code', ['The application puts the messages together again for each call.'], code({ py: PY, ts: TS }, 'Facts, and the last messages')),
    play13(),
    block('Three quick questions', null, questions('history', [
      { q: 'You close a chat window and write to the same model from a new program. What does it know?', pic: svg('The machine alone on the stage', robot(160, 164, 150, 'puzzled')), o: ['Everything from before', 'Nothing, unless the program sends it along', 'Only the last sentence'], a: 1, why: 'The conversation was in the application, not in the model.' },
      { q: 'Your chatbot forgets the customer’s name after 20 messages. Why?', pic: svg('Sheets, and the first one is gone', thing('sheet', 130, 160, 70), thing('sheet', 200, 160, 70), thing('sheet', 270, 160, 70), sign(54, 60, 'Name?', 84, false)), o: ['It has fallen out of the window', 'The model is tired', 'Names are too hard'], a: 0, why: 'Only the last messages are sent, and the name was in the first one. Keep it on a separate sheet.' },
      { q: 'Why does each message in a long chat cost more than the one before?', pic: svg('The machine with a thick book', robot(84, 164, 146, 'read'), thing('bigbook', 226, 162, 96, 140)), o: ['The questions get harder', 'All earlier messages are sent again', 'It’s a fee for regulars'], a: 1, why: 'The input grows with each exchange. Prompt caching makes the repeated part cheaper, but it still takes up room.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, three runs for each setting, December 2026. In part 3 of the game, sheets with fewer than three of the important facts were tried once. The conversation is made up. A small program checked the answers, and Claude read them. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: the same question, with and without the conversation */
function tryit(d) {
  const S = stage(), says = h('p', { class: 'ce-says' }), verdict = h('span', { class: 'ce-verdict' }), WAYS = [['0|', 'Nothing'], ['3|', 'The last 3'], ['10|', 'Everything'], ['3|facts', 'The last 3, and facts']]; let mine = 0;
  const tabs = WAYS.map(([, t], i) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => show(i) }));
  const show = async (i) => { const me = ++mine, [k] = WAYS[i], [t, texts, m] = d.a[k]; tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); S.count(`${t} tokens`); S.put('first', i === 2, { pic: 'sheet', name: 'The first ones', place: 0 }); S.put('last', i > 0, { pic: 'script', name: 'The last ones', place: 1 }); S.put('facts', i === 3, { pic: 'seal', name: 'Facts', place: 0 }); says.textContent = '…'; verdict.textContent = ''; verdict.className = 'ce-verdict'; const ok = [...m[0]].filter((x) => x === 'r').length > 1; await S.think(ok ? 'speak' : 'puzzled', 900); if (me !== mine) return; says.textContent = usual(texts[0], m[0]); verdict.textContent = ok ? 'Right' : 'It doesn’t know'; verdict.className = `ce-verdict ${ok ? 'r' : 'w'}`; };
  show(0); return [S, h('div', { class: 'ce-panel' }, h('div', { class: 'ce-letter' }, h('small', { text: 'Message 1, twenty minutes ago' }), h('p', { text: d.talk[0][0] })), h('div', { class: 'ce-letter two' }, h('small', { text: 'Message 11, now' }), h('p', { text: d.later[0] })), h('div', { class: 'ce-ways no-voice' }, h('small', { text: 'What the program sends again' }), h('div', {}, tabs)), h('div', { class: 'ce-talk' }, h('small', { text: 'The AI model answers' }), says, verdict))];
}

const PY = `def build_messages(chat, question, last=6):
    # facts that must never fall out of the window
    facts = "\\n".join(f"- {name}: {value}" for name, value in chat.facts.items())
    system = f"{INSTRUCTIONS}\\n\\nWhat we know about this customer:\\n{facts}"

    # the last messages word for word, and then the new question
    recent = chat.messages[-last:]
    return system, recent + [{"role": "user", "content": question}]

system, messages = build_messages(chat, question)
answer = client.messages.create(
    model=MODEL, max_tokens=500, system=system, messages=messages)
chat.messages += [messages[-1], {"role": "assistant", "content": answer.content}]`;
const TS = `function buildMessages(chat, question, last = 6) {
  // facts that must never fall out of the window
  const facts = Object.entries(chat.facts).map(([n, v]) => \`- \${n}: \${v}\`).join("\\n");
  const system = \`\${INSTRUCTIONS}\\n\\nWhat we know about this customer:\\n\${facts}\`;

  // the last messages word for word, and then the new question
  const recent = chat.messages.slice(-last);
  return { system, messages: [...recent, { role: "user" as const, content: question }] };
}

const { system, messages } = buildMessages(chat, question);
const answer = await client.messages.create({
  model: MODEL, max_tokens: 500, system, messages });
chat.messages.push(messages.at(-1), { role: "assistant", content: answer.content });`;
