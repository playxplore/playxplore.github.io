// Context engineering, level 8: tool definitions take up room, and overlapping tools confuse. Our own test: tools/context_prompts.py. The numbers about 30 to 50 tools and 55,000 tokens: Claude documentation (tool search), read in December 2026.
import { h, P, top, sheet, newWords, movie, block, props, table, code, questions, source, stage, meter, slider, load } from '../parts.js';
import { play8 } from './game.js';
import { svg, sign, robot, thing } from '../draw.js';

export async function build(root) {
  const d = await load('toolroom'), n = (k) => d.sets[k][1].filter((x, i) => x === d.want[i][1]).length, all = d.names.join('+'), clean = d.names.filter((g) => g !== 'old').join('+');
  root.append(top('toolroom', { lede: 'Tools let a model do things: look up an order, move a ticket, call the caretaker. But each one has to be explained, in every single call.', inside: tryit(d) }), sheet(
    movie('toolroom', 'Tools need room too', 43),
    newWords('tool definition', 'tool search', 'context token', 'context window'),
    block('What a tool costs', ['The model doesn’t see your function. It sees a **tool definition**: a name, a description, and the parameters. This text is in the context of every call, whether the tool is used or not.'], code({ py: DEF, ts: DEF_TS }, 'A tool definition')),
    block('What we measured', ['Llama 3.1 (8B) got six requests, for example “Please move my order 5521 to 30 December.” We changed only which tools it could see:'], table(['Tools in the context', 'Tokens per call', 'Right tool picked'], [['All 24, including 4 of an old system that do nearly the same', d.sets[all][0].toLocaleString('en'), `**${n(all)} of 6**`], ['20, without the old system', d.sets[clean][0].toLocaleString('en'), `${n(clean)} of 6`], ['Only the groups that the requests need', d.few.toLocaleString('en'), '**6 of 6**']]), P('This is one small model with six requests. Bigger models can handle more tools, but not endlessly many: the Claude documentation says that picking the right one gets harder with more than 30 to 50 tools.')),
    block('Three ways to tidy up', null, props('Three ways to tidy up tools', [
      ['oldscroll', 'Merge what overlaps', 'If a person can’t say which of two tools to use, the model can’t either.', '`ticket_change` and `move_tickets`: one of them goes'],
      ['seal', 'Write clear descriptions', 'What does it do, what does it return, when do I use it, and when not?', 'Returns how many seats are still available for a play on a date.'],
      ['drawer', 'Load only what’s needed', 'With **tool search**, the most important tools are always there. The model finds the others with a search.', '“Is there a tool for lost things?”'],
    ].map(([a, b, c, e]) => [a, b, c, e.replaceAll('`', '')]))),
    play8(),
    block('Three quick questions', null, questions('toolroom', [
      { q: 'Your agent has 60 tools and often picks the wrong one. What do you do first?', pic: svg('The machine between many tables', robot(60, 164, 140, 'puzzled'), thing('desk', 150, 146, 56), thing('desk', 216, 164, 62), thing('desk', 278, 146, 56)), o: ['Add a sentence: “Always pick the right tool”', 'Merge overlapping tools and load only the ones that fit the task', 'Give the tools shorter names'], a: 1, why: 'Fewer and clearer choices help more than another instruction.' },
      { q: 'A tool is in the context, but the model doesn’t use it in this call. Does it cost anything?', pic: svg('A table with a feather pen', thing('desk', 160, 164, 104), sign(160, 40, 'Not used', 110, false)), o: ['Yes, its definition takes up tokens', 'No, only used tools cost something', 'Only on weekends'], a: 0, why: 'The whole definition is sent every time. Caching makes it cheaper, but it still takes up room.' },
      { q: 'Which description helps the model most?', pic: svg('Two sheets', thing('sheet', 90, 160, 88), thing('sheet', 230, 160, 88), sign(90, 44, 'Search.', 90, false), sign(230, 44, 'Finds lost things', 150, false)), o: ['“Search.”', '“Module for LPO queries, v2”', '“Looks for a thing in the lost property office and says where it is.”'], a: 2, why: 'It says in normal words what the tool does and what comes back. Abbreviations are only clear to your team.' },
    ])),
    source('Llama 3.1 with 8 billion parameters, six requests for each set of tools, temperature 0, December 2026. A small program compared the picks. The tools are made up and don’t do anything. The pictures were painted with an AI, Nano Banana.')));
}

/* something to try at once: how much room do tools take up? */
function tryit(d) {
  const S = stage(), M = meter(2000, 'A window of 2,000 tokens'), says = h('p', { class: 'ce-hint', role: 'status' }), base = 60, NAMES = d.names;
  const set = (k) => { const key = NAMES.slice(0, k).join('+'), t = k ? d.sets[key][0] - base : 0; M.set([['sys', 'System prompt and request', base], ...(k ? [['tool', `${k * 4} tool definitions`, t]] : [])]); S.count(`${(base + t).toLocaleString('en')} tokens`); NAMES.forEach((g, i) => S.put(g, i < k, { pic: 'desk', name: d.groups[g][0], place: i })); S.pose(k > 4 ? 'puzzled' : 'read'); says.textContent = k ? `${k * 4} tools, and nobody has asked anything yet: ${t.toLocaleString('en')} tokens, in every call.` : 'No tools: the model can only answer with words.'; };
  const dial = slider('How many tools?', 0, 6, 1, 2, (v) => `${v * 4} tools`, set); set(2);
  return [S, h('div', { class: 'ce-panel' }, h('p', { class: 'ce-lead', text: 'Load tools, and watch the window fill up before the first question comes.' }), dial, M, says)];
}

const DEF = `tools = [{
    "name": "free_seats",
    "description": "Returns how many seats are still available "
                   "for a play on a date. Use it before you move tickets.",
    "input_schema": {
        "type": "object",
        "properties": {
            "play": {"type": "string", "description": "name of the play"},
            "date": {"type": "string", "description": "date, YYYY-MM-DD"},
        },
        "required": ["play", "date"],
    },
}]

answer = client.messages.create(
    model=MODEL, max_tokens=500, tools=tools, messages=messages)`;
const DEF_TS = `const tools = [{
  name: "free_seats",
  description: "Returns how many seats are still available " +
    "for a play on a date. Use it before you move tickets.",
  input_schema: {
    type: "object" as const,
    properties: {
      play: { type: "string", description: "name of the play" },
      date: { type: "string", description: "date, YYYY-MM-DD" },
    },
    required: ["play", "date"],
  },
}];

const answer = await client.messages.create({
  model: MODEL, max_tokens: 500, tools, messages });`;
