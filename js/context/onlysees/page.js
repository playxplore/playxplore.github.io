// Context engineering, level 1: a model only knows its training and its context.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, letter, answers, typical, load, play } from '../parts.js';
import { play1 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  root.append(top('onlysees', { lede: 'Ask an AI about your tickets, and it answers in perfect sentences. Whether the answer is true depends on what it got to read before.', inside: tryit() }), sheet(
    movie('onlysees', 'What is context engineering?', 45),
    newWords('llm context', 'context window', 'context engineering', 'prompt engineering', 'system prompt'),
    block('What can go into a context?', ['For the model, everything is text, one piece after the other. Your program can put in six kinds of things. You don’t need all of them every time.'], props('Six kinds of things in a context', [
      ['seal', 'System prompt', 'Your instructions: what the job is, and which rules count.', 'You answer messages for a theatre. Use only the notes below.'],
      ['sheet', 'Retrieved data', 'Facts that your program looked up for this question, in a database or in documents.', 'Order 5521: 2 tickets, 28 December, 19:30.'],
      ['script', 'Message history', 'What was said before. The model keeps nothing, so your program sends it again every time.', '“Can I move my tickets?” “Yes, for 6 euros.”'],
      ['drawer', 'Memory', 'Facts from earlier conversations that were saved for later.', 'Mira Sand wants tickets by email.'],
      ['desk', 'Tools', 'Descriptions of functions that the model may ask for, and what they returned.', 'find_order(name): finds a customer’s order'],
      ['oldscroll', 'Examples', 'A few samples of good answers, if the form matters.', 'Question: … Good answer: …'],
    ])),
    block('Why nicer words aren’t enough', ['When an answer is wrong, many people change the wording of their question. That’s **prompt engineering**, and it helps if the model misunderstood the job. But no wording in the world tells the model a price that it has never seen.', '**Context engineering** asks a different question: does the model have what it needs?'], table(['', 'Prompt engineering', 'Context engineering'], [
      ['**What you work on**', 'The instructions', 'Everything the model reads: instructions, data, tools, memory, history'],
      ['**The question**', 'How do I say it?', 'What does the model have to know now, and what gets in the way?'],
      ['**When it happens**', 'Mostly once, while you write the app', 'Before every single call, in your code'],
      ['**A typical mistake**', 'Vague instructions', 'A missing fact, or an outdated one that’s still in there'],
    ])),
    block('How it looks in code', ['A small function builds the context. It looks up what this question needs, and leaves out everything else. The model only sees what this function returns.'], code({ py: PY, ts: TS }, 'Building a context'), P('This example calls Claude. With OpenAI, it’s the same idea: `instructions` for the system prompt, and `input` for the messages.')),
    play1(),
    block('Three quick questions', null, questions('onlysees', [
      { q: 'A model makes up the price of your order. What’s the most likely reason?', pic: svg('The machine scratches its head next to an empty table', robot(96, 164, 150), thing('desk', 224, 164, 84), sign(224, 48, 'Price?', 92)), o: ['The question wasn’t polite enough', 'The price wasn’t in its context', 'The model is broken'], a: 1, why: 'A model knows its training and its context. Your order is in neither, unless your program puts it there.' },
      { q: 'A customer writes a second message. What does the model still know about the first one?', pic: svg('The machine waits. The second message has arrived, and the first one lies tied up at the side.', robot(160, 164, 150, 'stand'), thing('script', 58, 160, 62), sign(58, 72, 'Message 1', 100, false), thing('sheet', 262, 160, 62), sign(262, 72, 'Message 2', 100, false)), o: ['Nothing, unless your program sends it again', 'Everything', 'Only the important parts'], a: 0, why: 'Every call starts from zero. The message history goes into the context again each time.' },
      { q: 'The current rule and last year’s rule are both in the context. What do you do?', pic: svg('Two rules: the current one says 3 euros, the outdated one says free', robot(160, 164, 150, 'puzzled'), thing('book', 54, 160, 74), sign(54, 62, '3 euros', 88, false), thing('oldscroll', 268, 160, 74), sign(268, 62, 'Free', 88, false)), o: ['Leave both in, more is better', 'Ask the model to be careful', 'Take the outdated one out before the call'], a: 2, why: 'Contradicting text leads to mixed-up answers. Your program knows the dates, so it can filter.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, five runs for each context, December 2026. Claude read every answer and decided whether it’s right. Larger models make some of these mistakes less often. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: the same question, three contexts */
function tryit() {
  const S = stage(), out = h('div', { class: 'ce-out', role: 'status' }), says = h('p', { class: 'ce-hint' }), ways = [
    ['', 'Just the question', 'Only the question is in the context. The order and the rules aren’t.', []],
    ['praise', 'Nicer words', 'The instructions sound better now. But the facts are still missing.', [['praise', 'seal', 'Praise', 1]]],
    ['order+rule+seats', 'The facts', 'Order, rule and available seats are in the context. Nothing about the model has changed.', [['order', 'sheet', 'Order', 0], ['rule', 'book', 'Current rule', 1], ['seats', 'seats', 'Seats', 2]]],
  ]; let mine = 0;
  const tabs = ways.map(([key, name], i) => h('button', { type: 'button', class: 'ce-way', 'aria-pressed': 'false', text: name, onclick: () => pick(i) })), user = h('div');
  const pick = async (i, quick) => { const me = ++mine, [key, , hint, hang] = ways[i]; tabs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); if (!quick) play('tap'); try { const d = (await load('onlysees')).rounds.exchange, a = d.a[key]; if (me !== mine) return; if (!user.firstChild) user.append(letter('Mira Sand', d.user)); for (const [, , , w] of ways) for (const [k, ...x] of w) S.put(k, hang.some((y) => y[0] === k), { pic: x[0], name: x[1], place: x[2] }); S.count(`${a[0]} tokens`); says.textContent = hint; if (quick) S.pose(i < 2 ? 'speak' : 'speak'); else { out.classList.add('wait'); await S.think('speak', 1300); if (me !== mine) return; } out.classList.remove('wait'); out.replaceChildren(answers(a, typical(a))); } catch (e) { console.warn('answers', e); out.replaceChildren(P('The answers didn’t load. Please reload the page.')); } };
  pick(0, true); return [S, h('div', { class: 'ce-panel' }, user, h('div', { class: 'ce-ways no-voice', role: 'group', 'aria-label': 'What the model gets to read' }, h('small', { text: 'What the model gets to read' }), h('div', {}, tabs)), says, out)];
}

const PY = `def build_context(message, customer, history):
    order = orders.find(customer)          # only this customer's order
    rule = rules.valid_on(today())         # only the rule that's valid now
    seats = shows.available(order.show)    # looked up a moment ago

    system = f"""You answer messages for a theatre.
Use only the notes. If something is missing, say so.

Notes:
- {order}
- {rule}
- {seats}"""

    return system, history + [{"role": "user", "content": message}]

system, messages = build_context(message, customer, history)
answer = client.messages.create(
    model=MODEL, max_tokens=300, system=system, messages=messages)`;
const TS = `async function buildContext(message, customer, history) {
  const order = await orders.find(customer);        // only this customer's order
  const rule = await rules.validOn(today());        // only the rule that's valid now
  const seats = await shows.available(order.show);  // looked up a moment ago

  const system = \`You answer messages for a theatre.
Use only the notes. If something is missing, say so.

Notes:
- \${order}
- \${rule}
- \${seats}\`;

  return { system, messages: [...history, { role: "user", content: message }] };
}

const { system, messages } = await buildContext(message, customer, history);
const answer = await client.messages.create({
  model: MODEL, max_tokens: 300, system, messages });`;
