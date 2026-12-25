// LangChain & LangGraph, level 1: which kit for which job? What each kit is for comes from docs.langchain.com (Runtimes, frameworks, and harnesses), December 2026.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, T, play, flutterAt, hold, press, tremble } from '../parts.js';
import { says, bar, pieces, choice } from '../bits.js';
import { pic, room, pipe, tag, cross } from '../draw.js';

const PART = { fixed: 'steps in a fixed order', call: 'one question to a model', models: 'the same code for every model', tools: 'a model that can call your functions', checks: 'checks before and after the model', map: 'your own steps and connections', copies: 'saving after every step', people: 'waiting for a person', plan: 'a to-do list', files: 'files for notes', helpers: 'helper agents', light: 'a record of every step' };
const KITS = { code: { name: 'Plain code', line: 'your own functions, if and for', has: ['fixed', 'call'] }, chain: { name: 'LangChain', line: 'a ready-made agent that uses your functions', has: ['fixed', 'call', 'models', 'tools', 'checks', 'copies', 'people'] }, graph: { name: 'LangGraph', line: 'your own steps, saved after each one', has: ['fixed', 'call', 'map', 'copies', 'people'] }, deep: { name: 'Deep Agents', line: 'an agent for long jobs, with a plan and files', has: ['fixed', 'call', 'models', 'tools', 'checks', 'copies', 'people', 'plan', 'files', 'helpers'] }, smith: { name: 'LangSmith', line: 'shows you every step of a run', has: ['light'] } };
const box = (id, cls = '') => h('div', { class: `nw-kit ${id} ${cls}` }, h('div', { class: 'lid' }), h('div', { class: 'body' }, h('b', { text: KITS[id].name }), h('small', { text: KITS[id].line })));

export async function build(root) {
  root.append(top('needit', { title: ['LangChain or', 'LangGraph?'], lede: 'Both are free code libraries for Python and TypeScript. You use them to build apps that work with a language model, such as GPT, Claude or Llama.', who: ['bold', 'Mrs. Bold'], quote: 'I run a small newspaper. I need an app that answers my readers. What do I build it with?', brief: [
    ['What does it do?', '**LangChain** connects a language model with your own functions. The model can then look something up or do something, and not only write text.', '**LangGraph** runs your app as a series of steps. It knows which step comes next, and it saves after each one.'],
    ['Why do we use it?', 'A model alone turns text into text, and that’s all. It can’t open your database, do several steps in order, or go on after a crash.', 'You could write all of that yourself. LangChain and LangGraph have already done it, and thousands of people have tested it.'],
    ['How do we use it?', '**LangChain:** give `create_agent` a model, your functions and some instructions. Then ask it something.', '**LangGraph:** write each step as a function, connect the steps with `add_edge`, and start it with `invoke`.'],
  ], tryit: 'A reader asks the newspaper: “When was the harbour clock repaired?” The answer is in an old article. Build the app in three ways, and watch what happens inside.', inside: ways() }), sheet(
    movie('needit', 49), newWords('framework', 'llm agent', 'graph app', 'tracing'),
    block('What’s the problem they solve?', ['A language model can do exactly one thing: you send it text, and it sends text back. It can’t open your database, it doesn’t remember the last question, and it doesn’t do step two after step one. Everything around it is your job.', 'You can write all of that yourself. LangChain and LangGraph are for not having to.'], table(['Your app should …', 'Without a library', 'With one'], [
      ['look something up before it answers', 'You send the question, read which function the model wants, run it, send the result back, and repeat that until it’s done', '**LangChain**: `create_agent` does this loop for you'],
      ['work with another model tomorrow', 'Every company has its own library, so you rewrite your calls', '**LangChain**: you change one line'],
      ['do five steps in your own order', 'Functions with more and more `if`, and variables that you pass along', '**LangGraph**: steps and connections that you can see and change'],
      ['survive a crash in step four', 'You save everything yourself, and find out where to go on', '**LangGraph**: it saves after every step and goes on there'],
      ['wait two hours for somebody’s OK', 'You save, stop, and build a way back in', '**LangGraph**: `interrupt()` stops it, and later it goes on'],
    ])),
    block('LangChain: you give it parts, it runs the loop', ['Here’s a complete agent. You give it three things: a **model**, your **functions** (called tools), and **instructions**. Then the model decides by itself whether it needs to search, and when it’s done.'], code({
      py: `from langchain.agents import create_agent

def search_archive(query: str) -> str:
    """Search old articles of the newspaper."""
    return archive.find(query)

agent = create_agent(
    model="ollama:llama3.1",                 # which model
    tools=[search_archive],                  # what it may use
    system_prompt="You answer readers of a newspaper.",
)

question = {"role": "user", "content": "When was the harbour clock repaired?"}
result = agent.invoke({"messages": [question]})
print(result["messages"][-1].text)`,
      ts: `import { createAgent, tool } from "langchain";
import { z } from "zod";

const searchArchive = tool(({ query }) => archive.find(query), {
  name: "search_archive",
  description: "Search old articles of the newspaper.",
  schema: z.object({ query: z.string() }),
});

const agent = createAgent({
  model: "ollama:llama3.1",                  // which model
  tools: [searchArchive],                    // what it may use
  systemPrompt: "You answer readers of a newspaper.",
});

const question = { role: "user", content: "When was the harbour clock repaired?" };
const result = await agent.invoke({ messages: [question] });
console.log(result.messages.at(-1).text);`,
    }, 'An agent with LangChain')),
    block('LangGraph: you write the steps, it runs them safely', ['Here you decide the order: first look it up, then write, then stop until an editor says yes. Every step is a normal function. LangGraph calls a step a **node** and a connection an **edge**. Together they’re the **graph** in its name.'], code({
      py: `from langgraph.graph import StateGraph, START, END

builder = StateGraph(State)                  # State: the data that all steps share

builder.add_node("look_up", look_up)         # three steps …
builder.add_node("write", write)
builder.add_node("ask_editor", ask_editor)

builder.add_edge(START, "look_up")           # … and their order
builder.add_edge("look_up", "write")
builder.add_edge("write", "ask_editor")
builder.add_edge("ask_editor", END)

app = builder.compile(checkpointer=saver)    # saves after every step`,
      ts: `import { StateGraph, START, END } from "@langchain/langgraph";

const app = new StateGraph(State)            // State: the data that all steps share
  .addNode("look_up", lookUp)                // three steps …
  .addNode("write", write)
  .addNode("ask_editor", askEditor)
  .addEdge(START, "look_up")                 // … and their order
  .addEdge("look_up", "write")
  .addEdge("write", "ask_editor")
  .addEdge("ask_editor", END)
  .compile({ checkpointer: saver });         // saves after every step`,
    }, 'Three steps with LangGraph'), T('You don’t have to understand every line yet. Levels 2 to 6 are about LangChain, and from level 7 on you build with LangGraph.')),
    block('Which one do you need?', ['The same company makes two more things. **Deep Agents** is an agent for long jobs. **LangSmith** is an online service that records what your app did. And often you need none of them.'], table(['', 'Take it when', 'You don’t need it when'], [
      ['Plain code', 'The steps are always the same, or you ask a model just one question', 'The AI has to decide by itself what to do next'], ['`LangChain`', 'The model should decide which of your functions it uses', 'You want your own fixed order of steps'], ['`LangGraph`', 'You want to decide the steps, and nothing may get lost in between', 'A ready-made agent does the job'], ['`Deep Agents`', 'The job takes hours, and nobody knows the steps beforehand', 'One or two functions are enough'], ['`LangSmith`', 'You want to see what your app did. It works with all of them', 'A few printed lines are enough'],
    ])),
    game({ id: 'needit-kits', title: 'Which one fits?', how: 'Give every job to the smallest tool that can do it. Then you’ll see what the job needs, and whether something’s missing or too much.', start: jobs }),
    block('Old names in old tutorials', ['LangChain changed a lot in version 1. If you find one of these names in a tutorial or in the answer of an AI, the text is older than October 2025. Look for a newer one.'], table(['If you read this', 'it’s this today'], [['`initialize_agent`, `AgentExecutor`', '`create_agent`'], ['`create_react_agent` from `langgraph.prebuilt`', '`create_agent` from `langchain.agents`'], ['`LLMChain`, `SequentialChain`', 'Plain function calls, or LangGraph'], ['`ConversationBufferMemory`', 'A checkpointer. You’ll build one in level 13']])),
    interviewed('needit'), block('Three quick questions', null, questions('needit', [
      { q: 'What does LangChain’s `create_agent` do for you?', a: 2, pic: pic('Three parts and a loop', room(150, 78, 'puppet', 'create_agent', 122)), o: ['It trains a new language model', 'It stores your data in the cloud', 'It lets a model call your functions, again and again, until it has an answer'], why: 'The model says which function it wants, your code runs it, and the model reads the result. LangChain runs that loop for you.' },
      { q: 'An article must always be checked, then written, then approved by an editor. After a crash, the app should go on where it was. What do you take?', a: 1, pic: pic('Three steps', tag(60, 84, 'check', false, 24) + tag(150, 84, 'write', true, 24) + tag(246, 84, 'approve', false, 24)), o: ['Plain code', 'LangGraph', 'A bigger model'], why: 'You decide the order, and it has to be saved in between. That’s what LangGraph is for.' },
      { q: 'You only want a model to write one friendly sentence under every letter. What do you take?', a: 0, pic: pic('One question to a model', tag(150, 60, 'one question', true, 30) + tag(150, 122, 'one answer', false, 26)), o: ['Plain code with one call to the model', 'LangGraph with five steps', 'Deep Agents'], why: 'Nothing has to be looked up, decided or saved. One call in a loop is easier to read and to repair.' },
    ])), source('What each kit is for comes from docs.langchain.com, read in December 2026.')));
}

/* ---------- one question, three ways to build the app ---------- */
const WAYS = {
  model: [[['user', 'Reader', '“When was the harbour clock repaired?”'], ['model', 'The model', 'It has never read this newspaper. So it guesses.'], ['bad', 'Answer', '“Probably in the spring of last year.” Nobody knows if that’s true.']], '**Only a model:** it sends text back, and that’s all. It couldn’t look into the old articles, so it made something up.'],
  chain: [[['user', 'Reader', '“When was the harbour clock repaired?”'], ['model', 'The model', 'Decides: “I need to look that up. Please call `search_archive("harbour clock")`.”'], ['lib', 'LangChain', 'Runs your function and gives the result to the model.'], ['code', 'Your function', 'Finds the article: “… repaired on 12 May.”'], ['model', 'The model', 'Reads the result and decides: “That’s enough. I can answer.”'], ['good', 'Answer', '“It was repaired on 12 May.”']], '**LangChain:** the model decided to search, and LangChain did everything in between. You only wrote the function `search_archive`.'],
  graph: [[['user', 'Reader', '“When was the harbour clock repaired?”'], ['code', 'Step 1: look up', 'Always runs first, because you said so. Finds the article. LangGraph saves.'], ['model', 'Step 2: write', 'A model writes the answer from the article. LangGraph saves.'], ['lib', 'Step 3: ask the editor', 'LangGraph stops here and waits. Two minutes or two days, nothing gets lost.'], ['good', 'Answer', 'The editor says yes: “It was repaired on 12 May.”']], '**LangGraph:** this time you decided the steps, not the model. Every step was saved, and nothing was sent before a person said yes.'],
};
function ways() {
  const list = h('ol', { class: 'nw-way' }), s = says('Choose a way, then run it.'); let busy = false; const way = choice('How do you build it?', [['model', 'Only a model'], ['chain', 'With LangChain'], ['graph', 'With LangGraph']], 'model', () => { list.replaceChildren(); s.say('Run it, and watch every step.'); });
  const line = ([kind, name, text]) => h('li', { class: kind }, h('b', { text: name }), h('span', {}, [...T(text).childNodes])); list.append(line(WAYS.model[0][0]));
  const go = btn('Run it', async () => {
    if (busy) return; busy = true; go.disabled = true; way.lock(true); list.replaceChildren(); const [steps, text] = WAYS[way.value];
    for (const step of steps) { const li = line(step); list.append(li); play('tap'); await press(li, 0); if (!list.isConnected) return; await hold(9); }
    s.say(text); busy = false; go.disabled = false; way.lock(false);
  }, 'go');
  return h('div', { class: 'nw-desk nw-ways' }, way.root, bar(go), list, s.root, h('p', { class: 'meta', text: 'A simple example, made up to show the steps.' }));
}

/* ---------- the game ---------- */
const JOBS = {
  sort: ['Sort all letters by street name.', ['fixed'], 'code'], thanks: ['Have a model write one friendly sentence under every letter.', ['fixed', 'call'], 'code'],
  search: ['Answer readers’ questions. The model decides itself what to search for, and how often.', ['call', 'tools'], 'chain'], night: ['Check, write, wait for the editor’s OK, print. Always in this order, and it must survive a crash.', ['map', 'people', 'copies'], 'graph'],
  week: ['Research a big story for days: make a plan, take notes, start helper agents.', ['tools', 'plan', 'files', 'helpers'], 'deep'], worse: ['Since yesterday the answers are strange. Find out in which step it goes wrong.', ['light'], 'smith'], swap: ['Answer readers with your functions. On Mondays with one model, on Tuesdays with another.', ['tools', 'models'], 'chain'],
};
function jobs(api) {
  const r = rounds(api, 3), NIGHTS = [['Part 1: two simple jobs', 'Drag each job to a tool, or tap the job and then the tool.', ['sort', 'thanks'], ['code', 'chain', 'graph', 'deep']], ['Part 2: who decides?', 'In one of these jobs, the **model** decides what to do next. In the other one, **you** have decided the order already.', ['search', 'night'], ['code', 'chain', 'graph', 'deep']], ['Part 3: three jobs', 'Now LangSmith is there, too. Three jobs, and each one needs a different tool.', ['week', 'worse', 'swap'], ['code', 'chain', 'graph', 'deep', 'smith']]];
  const night = (n) => {
    const [name, text, ids, kits] = NIGHTS[n]; r.part(n + 1, name, text); let falls = 0, busy = false; const home = h('div', { class: 'nw-jobs' }), shelf = kits.map((k) => ({ id: k, el: h('div', { class: 'on' }), max: 3, label: KITS[k].name })), rows = shelf.map((s) => h('div', { class: 'nw-bench' }, box(s.id), s.el)), out = h('div', { class: 'nw-needs' });
    rows.forEach((row, i) => row.firstChild.addEventListener('click', () => shelf[i].el.click())); const P = pieces({ pieces: ids.map((id) => ({ id, node: JOBS[id][0], cls: 'job' })), slots: shelf, home, change: () => { out.replaceChildren(); go.disabled = ids.some((id) => P.at.get(id) === null); } });
    const go = btn('Check it', async () => {
      if (busy) return; busy = true; go.disabled = true; P.lock(true); out.replaceChildren(); let good = 0;
      for (const id of ids) {
        const k = P.at.get(id), [t, needs, best] = JOBS[id], kit = KITS[k], line = h('div', { class: 'need' }, h('b', { text: `${kit.name}: ${t}` })), list = h('ul'); line.append(list); out.append(line); let miss = 0; for (const p of needs) { const has = kit.has.includes(p), li = h('li', { class: has ? 'has' : 'hole', text: has ? PART[p] : `${PART[p]} is missing` }); list.append(li); if (!has) miss++; play(has ? 'tap' : 'bad'); await press(li, has ? 0 : 1); if (!has) await tremble(line, 3, 3); }
        const extra = kit.has.length - needs.length, fit = k === best; line.append(h('p', { text: miss ? 'This one can’t do the job.' : fit ? 'That fits. Nothing smaller would have worked.' : `It works. But it brings ${extra} things that this job doesn’t need.` })); line.classList.add(miss ? 'no' : fit ? 'yes' : 'big'); if (fit) good++; if (!line.isConnected) return; await hold(3);
      }
      busy = false; if (good === ids.length) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(out, 10, 0.8); r.say(['Two jobs, and no library at all. That’s often the right answer.', 'The model decides: LangChain. You decide the order, and it has to be saved: LangGraph.', 'Every job has the right tool now.'][n]); if (n < 2) r.next('Next part', () => night(n + 1)); else r.next('Finish', () => r.end(9, 'You always took the smallest one!', 'All jobs are done', 'Start with plain code. Take LangChain when the model should decide what to do next. Take LangGraph when you decide the steps and nothing may get lost.')); return; }
      falls++; r.wrong(); P.lock(false); go.disabled = false; r.say(`${good} of ${ids.length} fit. Read below what’s missing or too much, and move the job.`);
    }, 'go'); go.disabled = true; r.show(h('div', { class: 'nw-lay' }, home, h('div', { class: 'nw-benches' }, rows), bar(go), out)); r.stage.solve = (map) => { for (const [id, k] of Object.entries(map)) P.put(id, k, true); go.disabled = false; go.click(); };
  };
  night(0);
}
