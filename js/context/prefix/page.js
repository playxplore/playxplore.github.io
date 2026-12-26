// Context engineering, level 21: prompt caching. Our own measurement: tools/context_real.py (cache). Prices, lifetime, order and minimum length: Claude documentation, "Prompt caching", read on 26 December 2026.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, load } from '../parts.js';
import { play21, requests, chart, legend } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

const sec = (ms) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
export async function build(root) {
  const d = await load('prefix'), line = (name, k) => [name, sec(d.real[k][0]), sec(d.real[k].slice(1).reduce((a, b) => a + b, 0) / 9), `**${sec(d.real[k].reduce((a, b) => a + b, 0))}**`];
  root.append(top('prefix', { lede: 'You read a 300-page book once, and then answer ten questions about it. You wouldn’t read it again for each question. A model does, unless you help it.', inside: tryit(d) }), sheet(
    movie('prefix', 'Prompt caching', 45),
    newWords('prompt cache', 'prompt prefix', 'cache lifetime', 'latency word'),
    block('What the cache keeps', ['Before a model writes the first word, it has to read the whole prompt. With **prompt caching**, the provider keeps the result of this reading. If the next prompt begins with **exactly the same text**, the model goes on from there. The part that’s the same is called the **prefix**.', 'One changed character is enough: from there on, everything is read again. And the cache only saves time and money. The text still takes up its full room in the context window.']),
    block('Stable things first, changing things last', null, table(['Order', 'Part', 'How often it changes'], [
      ['1', '**Tools**', 'Hardly ever'],
      ['2', '**System prompt**', 'Hardly ever'],
      ['3', '**Fixed documents**, examples', 'Now and then'],
      ['4', '**History** of the conversation', 'Grows, but the old part stays'],
      ['5', '**Question**, exact time, data of the moment', 'Every time'],
    ]), P('At Anthropic, tools always stand before the system prompt, and the messages come last.')),
    block('What we measured', [`The same prompt with ${d.total.toLocaleString('en')} tokens, ten requests in a row, on our own computer. Only the **order** changed. This is how long Llama 3.1 (8B) took to read it:`], table(['Order', 'First request', 'Each of the others, on average', 'All ten'], [line('Fixed parts first, then guest, time and question', 'good'), line('The guest stands before the long handbook', 'guest'), line('The exact time stands at the very top', 'clock'), line('Time, guest and question first', 'bad')]), P(`From the cache, a request was read about ${Math.round(d.real.good[0] / d.same / 10) * 10} times faster. One line with the time at the top was enough to lose all of it. These are the times for reading, without writing the answer.`)),
    block('What it costs', null, table(['At Anthropic', 'Price, compared with normal input'], [
      ['Write into the cache, for 5 minutes', '1.25 times'],
      ['Write into the cache, for 1 hour', '2 times'],
      ['Read from the cache', 'A tenth, with some models even less'],
    ]), P('So it pays off from the second use on. Short prompts aren’t cached at all: there’s a minimum length that depends on the model. Other providers have other rules, and some do it automatically. Look it up when you build, because prices change.')),
    block('How it looks in code', ['You mark the last block that stays the same. Then check in the usage numbers whether it worked.'], code({ py: PY, ts: TS }, 'Mark the end of the stable part')),
    play21(),
    block('Three quick questions', null, questions('prefix', [
      { q: 'Your prompt begins with “It’s 15:42:07”. What does the cache do?', pic: svg('The machine with a clock sign', robot(88, 164, 150, 'puzzled'), sign(224, 70, '15:42:07', 116, false)), o: ['It works as usual', 'Nothing: every prompt begins differently', 'It keeps the time'], a: 1, why: 'The very first line is different each time, so nothing after it can be used again.' },
      { q: 'Where does the customer’s question go?', pic: svg('A book, a script and a sheet', thing('bigbook', 74, 162, 86, 120), thing('script', 178, 160, 74), thing('sheet', 264, 160, 62)), o: ['To the very beginning', 'In the middle', 'To the end'], a: 2, why: 'It changes every time. At the end, it doesn’t disturb anything.' },
      { q: 'Does the cache make room in the context window?', pic: svg('A thick book', thing('bigbook', 160, 164, 108, 156)), o: ['No, it only saves time and money', 'Yes, cached text doesn’t count', 'Only on weekends'], a: 0, why: 'The model still uses the whole text for its answer. It just doesn’t have to read it from the beginning again.' },
    ])),
    source('The reading times are measured: Llama 3.1 with 8 billion parameters on a laptop, three rounds with ten requests for each order, December 2026. The table shows the averages. A provider’s computers are much faster, but the ratio works in the same way. Parts 2 and 3 of the game are calculated. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: move one line, and watch ten requests */
function tryit(d) {
  const S = stage({ sign: 'Prompt cache' }), box = h('div'), says = h('p', { class: 'ce-hint', role: 'status' }), WAYS = [['At the very top', ['clock', 'tools', 'rules', 'book', 'guest', 'question']], ['After the handbook', ['tools', 'rules', 'book', 'guest', 'clock', 'question']]];
  const tabs = WAYS.map(([t], i) => h('button', { type: 'button', class: 'ce-way', text: t, onclick: () => show(i) }));
  const show = (i) => { const o = WAYS[i][1], r = requests(d, o), all = r.reduce((s, x) => s + x[2], 0); tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); box.replaceChildren(chart(d, r)); S.put('t', true, { pic: 'desk', name: 'Tools', place: 1 }); S.put('b', true, { pic: 'bigbook', name: 'Handbook', place: 2 }); S.put('c0', i === 0, { pic: 'sheet', name: '15:42:07', place: 0 }); S.put('c1', i === 1, { pic: 'sheet', name: '15:42:07', place: 5 }); S.pose(i ? 'speak' : 'puzzled'); S.count(i ? 'works' : 'useless'); says.textContent = `All ten requests: ${sec(all)} for reading.`; };
  show(0); return [S, h('div', { class: 'ce-panel' }, h('p', { class: 'ce-lead', text: 'Ten requests with a long handbook. Only one short line changes each time: the exact time. Where does it stand?' }), h('div', { class: 'ce-ways no-voice' }, h('div', {}, tabs)), box, legend('from the cache', 'read again'), says)];
}

const PY = `answer = client.messages.create(
    model=MODEL, max_tokens=500,
    tools=TOOLS,                                   # 1. never change
    system=[
        {"type": "text", "text": RULES},           # 2. never change
        {"type": "text", "text": HANDBOOK,         # 3. the last stable block:
         "cache_control": {"type": "ephemeral"}},  #    everything up to here is cached
    ],
    messages=[{                                    # 4. whatever changes comes last
        "role": "user",
        "content": f"Guest: {guest}\\nTime: {now}\\n\\n{question}",
    }])

# is it really used? The numbers say so
print(answer.usage.cache_creation_input_tokens,    # written
      answer.usage.cache_read_input_tokens,        # read from the cache
      answer.usage.input_tokens)                   # new`;
const TS = `const answer = await client.messages.create({
  model: MODEL, max_tokens: 500,
  tools: TOOLS,                                    // 1. never change
  system: [
    { type: "text", text: RULES },                 // 2. never change
    { type: "text", text: HANDBOOK,                // 3. the last stable block:
      cache_control: { type: "ephemeral" } },      //    everything up to here is cached
  ],
  messages: [{                                     // 4. whatever changes comes last
    role: "user",
    content: \`Guest: \${guest}\\nTime: \${now}\\n\\n\${question}\`,
  }],
});

// is it really used? The numbers say so
console.log(answer.usage.cache_creation_input_tokens,   // written
  answer.usage.cache_read_input_tokens,                 // read from the cache
  answer.usage.input_tokens);                           // new`;
