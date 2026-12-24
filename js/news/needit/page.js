// LangChain & LangGraph, level 1: which kit for which job? What each kit is for comes from docs.langchain.com (Runtimes, frameworks, and harnesses), December 2026.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, carry, press, tremble } from '../parts.js';
import { says, bar, pieces } from '../bits.js';
import { pic, room, pipe, tag, cross } from '../draw.js';

const PART = { fixed: 'steps in a fixed order', call: 'one question to a model', models: 'one way to talk to every model', tools: 'the loop with tools', checks: 'checks before and after the model', map: 'your own map of rooms', copies: 'copies after every step', people: 'waiting for a person', plan: 'a to-do list of its own', files: 'files for notes', helpers: 'helpers it can send out', light: 'light through every step' };
const KITS = { code: { name: 'Plain code', line: 'functions, if and for', has: ['fixed', 'call'] }, chain: { name: 'LangChain', line: 'a ready-made helper with tools', has: ['fixed', 'call', 'models', 'tools', 'checks', 'copies', 'people'] }, graph: { name: 'LangGraph', line: 'rooms and tubes that you lay yourself', has: ['fixed', 'call', 'map', 'copies', 'people'] }, deep: { name: 'Deep Agents', line: 'a whole workshop, already set up', has: ['fixed', 'call', 'models', 'tools', 'checks', 'copies', 'people', 'plan', 'files', 'helpers'] }, smith: { name: 'LangSmith', line: 'a lamp to look inside, online', has: ['light'] } };
const box = (id, cls = '') => h('div', { class: `nw-kit ${id} ${cls}` }, h('div', { class: 'lid' }), h('div', { class: 'body' }, h('b', { text: KITS[id].name }), h('small', { text: KITS[id].line })));

export async function build(root) {
  root.append(top('needit', { title: ['Do you need', 'it at all?'], lede: 'It’s 23:12, and the newsroom wants an AI helper. A salesman is at the door with a very big box. Look inside before you buy it.', who: ['bold', 'Mrs. Bold'], quote: 'I don’t want the biggest box. I want a newspaper.', inside: unpack() }), sheet(
    newWords('framework', 'llm agent', 'graph app', 'tracing'), movie('needit', 26),
    block('Four names, four jobs', ['One company makes four things with similar names, and that’s confusing. They’re built on top of each other. You can use the upper one without knowing the lower one.'], flow('From the ground up', [
      ['**LangGraph** is the house: rooms, tubes, copies of the folder. You lay everything yourself', pic('Rooms with tubes', pipe('M60 86L150 50L240 86') + pipe('M60 86L150 126L240 86') + room(60, 86, 'desk', '', 58) + room(150, 48, 'tubes', '', 58) + room(150, 126, 'column', '', 58) + room(240, 86, 'boss', '', 58))],
      ['**LangChain** stands on it: a helper that’s nearly finished. You give it a model, tools and rules', pic('One helper', room(150, 78, 'puppet', 'create_agent', 122))],
      ['**Deep Agents** stands on LangChain: a helper with a to-do list, files and helpers of its own, for long jobs', pic('A big workshop', room(70, 58, 'writers', '', 66) + room(150, 58, 'archive', '', 66) + room(230, 58, 'runners', '', 66) + tag(150, 134, 'to-do list, files, helpers', true, 17, 0))],
    ]), table(['', 'Take it when', 'You don’t need it when'], [
      ['Plain code', 'The steps are always the same, or you only ask a model one question', 'The AI has to decide by itself what comes next'], ['`LangChain`', 'You want a helper with tools, today. You may want to change the model later', 'You have your own fixed order of steps'], ['`LangGraph`', 'You want to decide yourself what comes after what, and nothing may get lost', 'A ready-made helper does the job'], ['`Deep Agents`', 'The job takes long and nobody knows the steps beforehand', 'One or two tools are enough'], ['`LangSmith`', 'You want to see what your app does. It’s an online service and works with all of them, and also without them', 'A few printed lines are enough'],
    ])),
    game({ id: 'needit-kits', title: 'The smallest box', how: 'Put every job on the smallest box that can still do it. Then watch the work: a missing part leaves a hole, and unused parts are weight you carry around.', start: jobs }),
    block('The same question, without and with a framework', ['One question to a model needs no framework at all. As soon as the AI should look things up by itself, you’d have to write a loop, and that’s what `create_agent` is.'], code({
      py: `# One question: the library of the model is enough
import ollama

answer = ollama.chat("llama3.1", messages=[
    {"role": "user", "content": "Thank Paula for her letter."},
])

# A helper that looks things up by itself: LangChain
from langchain.agents import create_agent

helper = create_agent(
    model="ollama:llama3.1",
    tools=[search_archive, call_reader],
    system_prompt="You help the newspaper The Early Bird.",
)`,
      ts: `// One question: the library of the model is enough
import ollama from "ollama";

const answer = await ollama.chat({
  model: "llama3.1",
  messages: [{ role: "user", content: "Thank Paula for her letter." }],
});

// A helper that looks things up by itself: LangChain
import { createAgent } from "langchain";

const helper = createAgent({
  model: "ollama:llama3.1",
  tools: [searchArchive, callReader],
  systemPrompt: "You help the newspaper The Early Bird.",
});`,
    }, 'Two sizes')),
    block('Old names in old tutorials', ['LangChain changed a lot in version 1. If you find one of these names in a tutorial or in the answer of an AI, the text is older than October 2025. Look for a newer one.'], table(['If you read this', 'it’s this today'], [['`initialize_agent`, `AgentExecutor`', '`create_agent`'], ['`create_react_agent` from `langgraph.prebuilt`', '`create_agent` from `langchain.agents`'], ['`LLMChain`, `SequentialChain`', 'Plain function calls, or LangGraph'], ['`ConversationBufferMemory`', 'A checkpointer. You’ll build one in level 13']])),
    block('Three quick questions', null, questions('needit', [
      { q: 'Your app has three steps, always in the same order. Only the second one asks a model. What do you take?', a: 0, pic: pic('Three steps', tag(60, 84, 'read', false, 24) + tag(150, 84, 'ask AI', true, 24) + tag(242, 84, 'save', false, 24)), o: ['Plain code', 'LangChain with an agent', 'Deep Agents'], why: 'Nobody has to decide anything here. Three function calls are easier to read, to test and to repair.' },
      { q: 'You use LangChain, and now you want your own order of steps with a switch in it. Do you have to throw everything away?', a: 1, pic: pic('One on top of the other', room(150, 60, 'puppet', 'LangChain', 76) + room(150, 132, 'tubes', '', 60)), o: ['Yes, they don’t fit together', 'No, a LangChain helper can be one room in a LangGraph house', 'No, LangChain can’t do anything else anyway'], why: 'LangChain runs on LangGraph. A finished helper fits into a room like any other function.' },
      { q: 'A friend’s app gives a strange answer now and then. What helps first?', a: 2, pic: pic('A page and a question mark', tag(150, 60, 'undefined?', true, 32) + cross(150, 122, 0.8)), o: ['A bigger framework', 'Another model', 'Looking at every single step of one run'], why: 'Nobody can repair what nobody can see. In level 21 you’ll hold a run up to the light.' },
    ])), source('What each kit is for comes from docs.langchain.com, read in December 2026.')));
}

/* ---------- the salesman's box ---------- */
function unpack() {
  const CHAIN = [['deep', ['plan', 'files', 'helpers'], '**Deep Agents**: a to-do list, files and helpers. That’s for jobs that take hours. And there’s another box inside.'], ['chain', ['models', 'tools', 'checks'], '**LangChain**: one way to talk to every model, the loop with tools, and checks. And one more box inside.'], ['graph', ['map', 'copies', 'people'], '**LangGraph**: a map of rooms, copies after every step, and waiting for people. Something small is still rattling in there …'], ['code', ['fixed', 'call'], '**Plain code**. Functions, `if` and `for`. That was at the very bottom, and it’s all you need for many jobs.']]; let at = 0, busy = false;
  const table_ = h('div', { class: 'nw-unbox no-voice' }), spot = h('div', { class: 'spot' }), out = h('ol', { class: 'out' }), s = says('The salesman says: “Everything’s included!” Open it.'); table_.append(spot, out); const put = (i) => { const b = box(CHAIN[i][0], `size${i}`); spot.replaceChildren(b); return b; }; put(0);
  const open = async () => {
    if (busy) return; if (at === CHAIN.length) { at = 0; out.replaceChildren(); put(0); go.textContent = 'Open the box'; s.say('Packed again. Open it.'); return; } busy = true; go.disabled = true; const [id, parts, text] = CHAIN[at], b = spot.firstChild, lid = b.querySelector('.lid'); play('tap'); await tremble(b, 4, 3); await carry(lid, [0, 0, 0], [70, -64, 38], { pictures: 6, high: 30, stay: true }); lid.style.visibility = 'hidden';
    const row = h('li', { class: id }, h('b', { text: KITS[id].name }), h('div', {}, parts.map((p) => h('span', { text: PART[p] })))); out.append(row); for (const e of row.querySelectorAll('span')) { play('tap'); await press(e, 0); } if (!table_.isConnected) return; s.say(text); at++; if (at < CHAIN.length) { const n = put(at); await press(n, 0); } else { spot.replaceChildren(); flutterAt(spot, 10, 0.8); go.textContent = 'Pack it up again'; } busy = false; go.disabled = false;
  };
  const go = btn('Open the box', open, 'go'); return h('div', { class: 'nw-desk' }, table_, bar(go), s.root);
}

/* ---------- the game ---------- */
const JOBS = {
  sort: ['Put every letter on the pile of its street.', ['fixed'], 'code'], thanks: ['Have a model write one friendly sentence for every letter.', ['fixed', 'call'], 'code'],
  search: ['Answer the readers. Look into the archive as often as you like, and decide yourself what to look for.', ['call', 'tools'], 'chain'], night: ['Check, write, get two signatures, print. Always in this order, even if the lights go out in between.', ['map', 'people', 'copies'], 'graph'],
  week: ['Find out who cut out the sun. That may take days: make a plan, keep notes, send out helpers.', ['tools', 'plan', 'files', 'helpers'], 'deep'], worse: ['Since yesterday the helper’s answers are strange. Find out in which step it goes wrong.', ['light'], 'smith'], swap: ['Answer readers with tools. On Mondays with one model, on Tuesdays with another one.', ['tools', 'models'], 'chain'],
};
function jobs(api) {
  const r = rounds(api, 3), NIGHTS = [['Job 1: the letters', 'Two jobs are on the table. Drag each one onto a box, or tap it and then tap the box.', ['sort', 'thanks'], ['code', 'chain', 'graph', 'deep']], ['Job 2: the helper and the night', 'Now it gets harder. One of these jobs has to decide something by itself. The other one has your own order.', ['search', 'night'], ['code', 'chain', 'graph', 'deep']], ['Job 3: three at once', 'The lamp, LangSmith, is now on the table, too. Three jobs, and every one belongs somewhere else.', ['week', 'worse', 'swap'], ['code', 'chain', 'graph', 'deep', 'smith']]];
  const night = (n) => {
    const [name, text, ids, kits] = NIGHTS[n]; r.part(n + 1, name, text); let falls = 0, busy = false; const home = h('div', { class: 'nw-jobs' }), shelf = kits.map((k) => ({ id: k, el: h('div', { class: 'on' }), max: 3, label: KITS[k].name })), rows = shelf.map((s) => h('div', { class: 'nw-bench' }, box(s.id), s.el)), out = h('div', { class: 'nw-needs' });
    rows.forEach((row, i) => row.firstChild.addEventListener('click', () => shelf[i].el.click())); const P = pieces({ pieces: ids.map((id) => ({ id, node: JOBS[id][0], cls: 'job' })), slots: shelf, home, change: () => { out.replaceChildren(); go.disabled = ids.some((id) => P.at.get(id) === null); } });
    const go = btn('Do the work', async () => {
      if (busy) return; busy = true; go.disabled = true; P.lock(true); out.replaceChildren(); let good = 0;
      for (const id of ids) {
        const k = P.at.get(id), [t, needs, best] = JOBS[id], kit = KITS[k], line = h('div', { class: 'need' }, h('b', { text: `${kit.name}: ${t}` })), list = h('ul'); line.append(list); out.append(line); let miss = 0; for (const p of needs) { const has = kit.has.includes(p), li = h('li', { class: has ? 'has' : 'hole', text: has ? PART[p] : `${PART[p]} is missing` }); list.append(li); if (!has) miss++; play(has ? 'tap' : 'bad'); await press(li, has ? 0 : 1); if (!has) await tremble(line, 3, 3); }
        const extra = kit.has.length - needs.length, fit = k === best; line.append(h('p', { text: miss ? 'This box can’t do the job.' : fit ? 'That fits. Nothing smaller would have worked.' : `It works. But you carry ${extra} parts around that nobody needs.` })); line.classList.add(miss ? 'no' : fit ? 'yes' : 'big'); if (fit) good++; if (!line.isConnected) return; await hold(3);
      }
      busy = false; if (good === ids.length) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(out, 10, 0.8); r.say(['Two jobs, and no framework at all. That’s often the right answer.', 'The one that decides by itself gets the helper. The one with your own order gets rooms and tubes.', 'Every job has its box now. And the salesman has gone home.'][n]); if (n < 2) r.next('Next job', () => night(n + 1)); else r.next('Finish', () => r.end(9, 'Not one part too many!', 'All the jobs are done', 'Start with plain code. Take LangChain when the AI should decide, LangGraph when you decide the order, and Deep Agents for long jobs.')); return; }
      falls++; r.wrong(); P.lock(false); go.disabled = false; r.say(`${good} of ${ids.length} fit. Read below what’s missing or too much, and move the job.`);
    }, 'go'); go.disabled = true; r.show(h('div', { class: 'nw-lay' }, home, h('div', { class: 'nw-benches' }, rows), bar(go), out)); r.stage.solve = (map) => { for (const [id, k] of Object.entries(map)) P.put(id, k, true); go.disabled = false; go.click(); };
  };
  night(0);
}
