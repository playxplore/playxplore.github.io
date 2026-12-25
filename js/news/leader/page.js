// LangChain & LangGraph, level 20: four ways for several agents to work together. The numbers of model calls and tokens come from docs.langchain.com (Multi-agent, performance comparison), December 2026.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble, carry } from '../parts.js';
import { choice, says, bar, slip } from '../bits.js';
import { pic, room, pipe, tag } from '../draw.js';

const WAYS = { boss: ['Subagents', 'a main agent asks the others, then answers itself'], hand: ['Handoffs', 'the agents pass the conversation on'], skill: ['Skills', 'one agent loads the knowledge it needs (skills)'], sign: ['Router', 'one decision sends the question to the right agents'] };
const PEOPLE = { reader: ['A reader', 'ida'], main: ['Mrs. Bold', 'bold'], sport: ['Sport', 'otto'], weather: ['Weather', 'fine'], music: ['Music', 'folio'] };
// what is said in which order. [from, to, text, 1: this is a call to a model, group: things with the same group happen at the same time]
const PLAY = {
  one: {
    boss: [['reader', 'main', 'question'], ['main', 'sport', 'please find out', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'main', 'report', 1], ['main', 'reader', 'answer', 1]], hand: [['reader', 'main', 'question'], ['main', 'sport', 'you take over', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'reader', 'answer', 1]],
    skill: [['reader', 'main', 'question'], ['main', 'sport', 'loads the skill', 1], ['main', 'main', 'looks it up', 1], ['main', 'reader', 'answer', 1]], sign: [['reader', 'main', 'question'], ['main', 'sport', 'goes to sport', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'reader', 'answer', 1]],
  },
  again: { boss: [['reader', 'main', 'once more'], ['main', 'sport', 'please find out', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'main', 'report', 1], ['main', 'reader', 'answer', 1]], hand: [['reader', 'sport', 'once more'], ['sport', 'sport', 'looks it up', 1], ['sport', 'reader', 'answer', 1]], skill: [['reader', 'main', 'once more'], ['main', 'main', 'looks it up', 1], ['main', 'reader', 'answer', 1]], sign: [['reader', 'main', 'once more'], ['main', 'sport', 'goes to sport', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'reader', 'answer', 1]] },
  three: {
    boss: [['reader', 'main', 'compare all three'], ['main', 'sport', 'you three!', 1, 'a'], ['main', 'weather', '', 0, 'a'], ['main', 'music', '', 0, 'a'], ['sport', 'main', 'report', 1, 'b'], ['weather', 'main', 'report', 1, 'b'], ['music', 'main', 'report', 1, 'b'], ['main', 'reader', 'answer', 1]],
    hand: [['reader', 'main', 'compare all three'], ['main', 'sport', 'you first', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'weather', 'now you', 1], ['weather', 'weather', 'looks it up', 1], ['weather', 'music', 'now you', 1], ['music', 'music', 'looks it up', 1], ['music', 'reader', 'answer', 1]],
    skill: [['reader', 'main', 'compare all three'], ['main', 'sport', 'three skills', 1, 'a'], ['main', 'weather', '', 0, 'a'], ['main', 'music', '', 0, 'a'], ['main', 'main', 'reads all of it', 1], ['main', 'reader', 'answer', 1]],
    sign: [['reader', 'main', 'compare all three'], ['main', 'sport', 'goes to all', 1, 'a'], ['main', 'weather', '', 0, 'a'], ['main', 'music', '', 0, 'a'], ['sport', 'main', 'report', 1, 'b'], ['weather', 'main', 'report', 1, 'b'], ['music', 'main', 'report', 1, 'b'], ['main', 'reader', 'puts it together', 1]],
  },
};
const CALLS = { one: { boss: 4, hand: 3, skill: 3, sign: 3 }, again: { boss: 4, hand: 2, skill: 2, sign: 3 }, three: { boss: 5, hand: 7, skill: 3, sign: 5 } }, TOKENS = { three: { boss: 9, hand: 14, skill: 15, sign: 9 } }, waits = (l) => { let n = 0, was = null; for (const [, , , c, g] of l) if (c) { if (!g || g !== was) n++; was = g; } return n; };

/* ---------- the newsroom ---------- */
function newsroom(busyDesks = ['sport', 'weather', 'music']) {
  const P = Object.fromEntries(Object.entries(PEOPLE).map(([id, [name, art]]) => [id, h('div', { class: `one ${id} ${id === 'sport' || id === 'weather' || id === 'music' ? 'desk' : ''} ${busyDesks.includes(id) || id === 'reader' || id === 'main' ? '' : 'off'}` }, h('img', { src: `art/news/${art}.webp`, alt: '', draggable: 'false' }), h('b', { text: name }))])), num = (t) => h('p', {}, h('b', { text: '0' }), t), N = { calls: num('model calls'), waits: num('calls in a row'), tok: num('thousand tokens') }, root = h('div', { class: 'nw-office no-voice' }, h('div', { class: 'floor' }, Object.values(P)), h('div', { class: 'nums' }, Object.values(N))); let calls = 0, way = 0;
  const me = { root, P, get calls() { return calls; }, reset() { calls = way = 0; for (const x of Object.values(N)) x.firstChild.textContent = '0'; N.tok.hidden = true; }, look(way_) { root.dataset.way = way_; P.main.querySelector('b').textContent = way_ === 'skill' ? 'One agent' : way_ === 'sign' ? 'The router' : 'Main agent'; for (const [id, w] of [['sport', 'Sport'], ['weather', 'Weather'], ['music', 'Music']]) P[id].querySelector('b').textContent = way_ === 'skill' ? `Book: ${w}` : w; }, async say(list) { const F = root.firstChild; await Promise.all(list.map(async ([a, b, t, c]) => { if (c) { calls++; N.calls.firstChild.textContent = String(calls); } const e = h('span', { class: `word ${c ? 'hot' : ''}`, text: t || '…' }); F.append(e); const f = F.getBoundingClientRect(), A = P[a].getBoundingClientRect(), B = P[b].getBoundingClientRect(), W = e.offsetWidth, H = e.offsetHeight, place = (r) => [Math.max(2, Math.min(f.width - W - 2, r.left - f.left + r.width / 2 - W / 2)), r.top - f.top + r.height * 0.34 - H / 2]; P[a].classList.add('talks'); const [x, y] = place(A), [X, Y] = place(B); await carry(e, [x, y, -3], a === b ? [X, Y - 22, 3] : [X, Y, 2], { pictures: a === b ? 6 : 9, high: 14, stay: true }); await hold(3); P[a].classList.remove('talks'); e.remove(); })); }, async run(job, w) { const l = PLAY[job][w]; for (let i = 0; i < l.length;) { const g = l[i][4], part = g ? l.slice(i).filter((x) => x[4] === g) : [l[i]]; if (!root.isConnected) return; if (part.some((x) => x[3])) { way++; N.waits.firstChild.textContent = String(way); play('tap'); } await me.say(part); i += part.length; } if (TOKENS[job]) { N.tok.hidden = false; N.tok.firstChild.textContent = `${TOKENS[job][w]}${w === 'hand' ? '+' : ''}`; } } }; me.reset(); return me;
}

export async function build(root) {
  root.append(top('leader', { title: ['Several', 'agents'], lede: 'Sometimes one agent isn’t enough. Then several work together, and you decide who asks whom.', who: ['bold', 'Mrs. Bold'], quote: 'Somebody has to decide who does what. But who?', brief: [
    ['What does it do?', 'There are four common ways. A main agent asks the others (**subagents**). They pass the conversation on (**handoffs**). One agent loads extra knowledge when it needs it (**skills**). Or one quick decision sends each question to the right agent (**router**).'],
    ['Why do we use it?', 'An agent with forty tools and long instructions gets slow and makes mistakes. Special agents each know one topic well. But every extra agent costs more calls, so first ask if you need it.'],
    ['How do we use it?', 'The easiest way: build each special agent with `create_agent`, and put it into a tool of the main agent. The main agent then calls it like any other function.'],
  ], tryit: 'Choose one of the four ways and a question. Then watch who asks whom, and count the calls to the model.', inside: tryIt() }), sheet(
    newWords('subagent', 'handoff', 'router', 'agent skill'), movie('leader', 40),
    block('First: do you need several?', ['Most of the time, one agent with good tools is enough. Several agents need more calls, and they can misunderstand each other. It’s worth it if one agent would need too much knowledge at once, if several things can be done at the same time, or if different teams build their own part.'], flow('Four ways to work together', [
      ['**Subagents.** A main agent uses the others like tools. It collects their answers and writes the final one', pic('A boss', pipe('M150 44L62 120') + pipe('M150 44L150 120') + pipe('M150 44L238 120') + tag(150, 40, 'boss', true, 26) + tag(62, 126, 'sport', false, 18) + tag(150, 132, 'weather', false, 18) + tag(238, 126, 'music', false, 18))],
      ['**Handoffs.** One agent passes the whole conversation to the next. From then on, that one talks to the user', pic('Handoffs', pipe('M70 84L230 84') + tag(66, 84, 'sport', false, 22) + tag(152, 84, 'weather', true, 22) + tag(244, 84, 'music', false, 22))],
      ['**Skills.** Only one agent. It loads special instructions when it needs them', pic('Books', room(82, 78, 'puppet', 'one agent', 92) + tag(214, 46, 'book: sport', false, 18) + tag(214, 84, 'book: weather', true, 18) + tag(214, 122, 'book: music', false, 18))],
      ['**Router.** One quick decision, then the right agents answer, also several at once', pic('A router', tag(66, 84, 'sort', true, 26) + pipe('M108 84C150 84 150 36 196 36') + pipe('M108 84L196 84') + pipe('M108 84C150 84 150 132 196 132') + tag(236, 36, 'sport', false, 18) + tag(240, 84, 'weather', false, 18) + tag(236, 132, 'music', false, 18))],
    ])),
    game({ id: 'leader-calls', title: 'Choose the right way', how: 'For every job, choose how the agents work together. Then watch who asks whom, and count the calls to the model.', start: choose }),
    block('The same thing in code', ['With subagents, the other agents are simply tools. For a handoff, a tool returns a `Command` that changes which agent is active.'], code({
      py: `# Subagents: the sport agent is a tool of the main agent
sport_agent = create_agent(model, tools=[search_results], system_prompt="You know sport.")

@tool
def ask_sport_agent(question: str) -> str:
    """Ask the sport agent about matches, results and players."""
    answer = sport_agent.invoke({"messages": [{"role": "user", "content": question}]})
    return answer["messages"][-1].text

main_agent = create_agent(model, tools=[ask_sport_agent, ask_weather_agent])

# Router: one quick decision, then several agents at once
def route(state):
    topics = sorter.invoke(state["question"]).topics      # a form, like in level 5
    return [Send(topic, {"question": state["question"]}) for topic in topics]`,
      ts: `// Subagents: the sport agent is a tool of the main agent
const sportAgent = createAgent({ model, tools: [searchResults], systemPrompt: "You know sport." });

const askSportAgent = tool(
  async ({ question }) => {
    const answer = await sportAgent.invoke({ messages: [{ role: "user", content: question }] });
    return answer.messages.at(-1).text;
  },
  { name: "ask_sport_agent", description: "Ask the sport agent about matches, results and players.",
    schema: z.object({ question: z.string() }) },
);
const mainAgent = createAgent({ model, tools: [askSportAgent, askWeatherAgent] });

// Router: one quick decision, then several agents at once
const route = async (state) => {
  const { topics } = await sorter.invoke(state.question);     // a form, like in level 5
  return topics.map((topic) => new Send(topic, { question: state.question }));
};`,
    }, 'Subagents and router')),
    block('What each way costs', ['Counted in the documentation of LangChain, for three typical jobs. A call is one question to a model.'], table(['', 'Subagents', 'Handoffs', 'Skills', 'Router'], [
      ['One question', '4 calls', '**3**', '**3**', '**3**'], ['The same question again', '4 more', '**2 more**', '**2 more**', '3 more'], ['Three topics at once', '**5 calls**, 9,000 tokens', '7 or more, 14,000 tokens', '3 calls, but 15,000 tokens', '**5 calls**, 9,000 tokens'], ['Agents work at the same time', 'yes', 'no', 'partly', 'yes'], ['The special agent talks to the user', 'hardly', 'yes', 'yes', 'partly'],
    ])),
    interviewed('leader'), block('Three quick questions', null, questions('leader', [
      { q: 'With subagents, a single question costs one call more than with the others. Why?', a: 0, pic: pic('One call more', tag(80, 84, 'report', false, 26) + pipe('M126 84L190 84') + tag(232, 84, 'boss', true, 26)), o: ['The answer goes back to the main agent, and it writes the final answer', 'The main agent needs a break', 'The agents argue'], why: 'That’s the price for one agent having the overview and controlling everything.' },
      { q: 'One agent with skills needs only three calls for three topics. Why isn’t it the cheapest anyway?', a: 2, pic: pic('Three skills', [0, 1, 2].map((i) => tag(150, 46 + i * 38, ['sport', 'weather', 'music'][i], i === 1, 22)).join('')), o: ['Skills cost extra', 'It works at night', 'All three skills are in the messages, and they’re read again with every call'], why: 'Few calls, but each one with a lot of text: 15,000 tokens instead of 9,000.' },
      { q: 'Your one agent with four tools works well. A friend says: “You need a team of agents!” What do you do?', a: 1, pic: pic('One is enough', room(150, 78, 'puppet', 'works well', 120)), o: ['Build a team at once', 'Leave it, and only split it when one agent has too much to do', 'Double the tools'], why: 'Every additional agent is one more place where something can be misunderstood.' },
    ])), source('The conversations are played by us. The numbers of calls and tokens come from the performance comparison on docs.langchain.com, read in December 2026.')));
}

/* ---------- try it ---------- */
function tryIt() {
  const way = choice('How do the agents work together?', Object.entries(WAYS).map(([k, [t]]) => [k, t]), 'boss', () => { R.reset(); R.look(way.value); s.say(`${WAYS[way.value][0]}: ${WAYS[way.value][1]}.`); }), job = choice('What does the user ask?', [['one', 'who won the match'], ['three', 'sport, weather and music']], 'one', () => R.reset()), R = newsroom(), s = says('One question, four ways to answer it. Red slips are calls to a model.'); let busy = false; R.look('boss');
  const go = btn('Ask the question', async () => { if (busy) return; busy = true; go.disabled = true; way.lock(true); job.lock(true); R.reset(); const w = way.value, j = job.value; await R.run(j, w); if (!R.root.isConnected) return; busy = false; go.disabled = false; way.lock(false); job.lock(false); s.say(`${CALLS[j][w]}${j === 'three' && w === 'hand' ? ' or more' : ''} calls, and the reader waited for ${waits(PLAY[j][w])} of them in a row. ${j === 'one' ? { boss: 'The answer goes through the main agent once more.', hand: 'The sport agent answered directly and still has the conversation.', skill: 'Only one agent, with the right skill.', sign: 'One decision, then the sport agent answered.' }[w] : { boss: 'The three agents worked at the same time.', hand: 'One after the other. That takes long.', skill: 'Few calls, but all three skills are in the messages.', sign: 'All three at the same time, and in the end somebody puts it together.' }[w]}`); }, 'go');
  return h('div', { class: 'nw-desk' }, way.root, job.root, bar(go), R.root, s.root);
}

/* ---------- the game ---------- */
function choose(api) {
  const r = rounds(api, 3), NIGHTS = [
    { name: 'Part 1: a second question', text: 'A user asks about the match. Right after that, they ask **once more**. Both together may cost at most **5 calls**.', jobs: ['one', 'again'], ok: (w, c) => c <= 5, why: (w, c) => [`${c} calls`, w === 'boss' ? 'With each question, everything goes through the main agent again.' : 'The router remembers nothing. The second question is sorted all over again.'], good: 'The agent that had the conversation still has it, or the skill is still loaded. That saves a call.' },
    { name: 'Part 2: three topics, and it’s urgent', text: 'A user wants to know everything: sport, weather and music. They want to wait for at most **3 calls in a row**, and everything together may use at most **10,000 tokens**.', jobs: ['three'], ok: (w, c, n) => n <= 3 && TOKENS.three[w] <= 10, why: (w, c, n) => (n > 3 ? [`${n} calls one after the other`, 'Nobody can work at the same time if the conversation is always with just one of them.'] : [`${TOKENS.three[w]},000 tokens`, 'Few calls, but all three skills are in the messages, and they’re read again and again.']), good: 'Three agents at the same time, each with only its own topic. That’s quick, and it doesn’t use many tokens.' },
    { name: 'Part 3: two different apps', text: 'Choose for two apps. **The morning paper:** three teams build their own agents, these work at the same time, and somebody has to keep the overview and may ask several times. **The hotline:** the special agent talks to the caller directly, and the conversation is passed on until it’s solved.', pair: true, good: 'There’s no best way, only one that suits the job. And you may mix them.' },
  ];
  const night = (n) => {
    const N = NIGHTS[n]; r.part(n + 1, N.name, N.text); let falls = 0, busy = false; const out = slip(), opts = Object.entries(WAYS).map(([k, [t, d]]) => [k, [h('b', { text: t }), h('br'), h('small', { text: d })]]);
    if (N.pair) {
      const WISH = { paper: [['Teams can build their own agent', ['boss', 'skill']], ['Agents work at the same time', ['boss', 'sign']], ['Somebody keeps the overview and asks again', ['boss', 'skill', 'hand']]], line: [['The special agent talks to the caller', ['hand', 'skill']], ['The conversation is passed on', ['hand']], ['It remembers who had the case last', ['hand', 'skill']]] }, A = choice('The morning paper', Object.entries(WAYS).map(([k, [t]]) => [k, t]), 'skill', () => out.hide()), B = choice('The hotline', Object.entries(WAYS).map(([k, [t]]) => [k, t]), 'boss', () => out.hide()), list = (id) => h('ul', { class: 'nw-wish no-voice' }, WISH[id].map(([t]) => h('li', { text: t }))), LA = list('paper'), LB = list('line');
      const go = btn('Run both', async () => { if (busy) return; busy = true; go.disabled = true; A.lock(true); B.lock(true); out.hide(); let bad = null; for (const [L, id, c] of [[LA, 'paper', A], [LB, 'line', B]]) for (const [i, li] of [...L.children].entries()) { const ok = WISH[id][i][1].includes(c.value); li.className = ok ? 'yes' : 'no'; play(ok ? 'tap' : 'bad'); await press(li, 0); if (!ok) bad ||= [id === 'paper' ? 'The morning paper' : 'The hotline', WISH[id][i][0], WAYS[c.value]]; if (!li.isConnected) return; } if (!bad) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(LB, 9, 0.8); r.say(N.good); return r.next('Finish', () => r.end(9, 'You know who should talk to whom!', 'Both apps work', 'Start with one agent. If you split the work: subagents for the overview, handoffs for conversations, a router for many topics at once.')); } falls++; r.wrong(); out.show(bad[0], `${bad[1]}?`, `With “${bad[2][0]}”, ${bad[2][1]}. That doesn’t fit here.`); busy = false; go.disabled = false; A.lock(false); B.lock(false); }, 'go');
      r.show(h('div', { class: 'nw-lay' }, A.root, LA, B.root, LB, bar(go), out.root)); r.stage.solve = (a, b) => { A.set(a); B.set(b); go.click(); }; return;
    }
    const way = choice('How do the agents work together?', opts, 'boss', () => { R.reset(); R.look(way.value); out.hide(); }), R = newsroom(N.jobs.includes('three') ? undefined : ['sport']); R.look('boss');
    const go = btn('Ask the question', async () => { if (busy) return; busy = true; go.disabled = true; way.lock(true); out.hide(); R.reset(); const w = way.value; let wait = 0; for (const j of N.jobs) { await R.run(j, w); wait += waits(PLAY[j][w]); if (!R.root.isConnected) return; await hold(4); } const c = N.jobs.reduce((a, j) => a + CALLS[j][w], 0); if (N.ok(w, c, wait)) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(R.root, 9, 0.8); r.say(N.good); return r.next('Next part', () => night(n + 1)); } falls++; r.wrong(); await tremble(R.root, 3, 3); const [a, b] = N.why(w, c, wait); out.show(WAYS[w][0], a, b); busy = false; go.disabled = false; way.lock(false); }, 'go');
    way.root.classList.add('big'); r.show(h('div', { class: 'nw-lay' }, way.root, bar(go), R.root, out.root)); r.stage.solve = (w) => { way.set(w); R.look(w); go.click(); };
  };
  night(0);
}
