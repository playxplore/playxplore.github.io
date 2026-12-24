// LangChain & LangGraph, level 20: four ways for several agents to work together. The numbers of model calls and tokens come from docs.langchain.com (Multi-agent, performance comparison), December 2026.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble, carry } from '../parts.js';
import { choice, says, bar, slip } from '../bits.js';
import { pic, room, pipe, tag } from '../draw.js';

const WAYS = { boss: ['One boss', 'Mrs. Bold asks the desks and answers herself'], hand: ['Handing over', 'whoever has the case talks to the reader'], skill: ['Knowledge on demand', 'one helper takes the right book off the shelf'], sign: ['A signpost', 'somebody sorts, the desks answer'] };
const PEOPLE = { reader: ['A reader', 'ida'], main: ['Mrs. Bold', 'bold'], sport: ['Sport', 'otto'], weather: ['Weather', 'fine'], music: ['Music', 'folio'] };
// what is said in which order. [from, to, text, 1: this is a call to a model, group: things with the same group happen at the same time]
const PLAY = {
  one: {
    boss: [['reader', 'main', 'question'], ['main', 'sport', 'please find out', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'main', 'report', 1], ['main', 'reader', 'answer', 1]], hand: [['reader', 'main', 'question'], ['main', 'sport', 'you take over', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'reader', 'answer', 1]],
    skill: [['reader', 'main', 'question'], ['main', 'sport', 'takes the book', 1], ['main', 'main', 'looks it up', 1], ['main', 'reader', 'answer', 1]], sign: [['reader', 'main', 'question'], ['main', 'sport', 'goes to sport', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'reader', 'answer', 1]],
  },
  again: { boss: [['reader', 'main', 'once more'], ['main', 'sport', 'please find out', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'main', 'report', 1], ['main', 'reader', 'answer', 1]], hand: [['reader', 'sport', 'once more'], ['sport', 'sport', 'looks it up', 1], ['sport', 'reader', 'answer', 1]], skill: [['reader', 'main', 'once more'], ['main', 'main', 'looks it up', 1], ['main', 'reader', 'answer', 1]], sign: [['reader', 'main', 'once more'], ['main', 'sport', 'goes to sport', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'reader', 'answer', 1]] },
  three: {
    boss: [['reader', 'main', 'compare all three'], ['main', 'sport', 'you three!', 1, 'a'], ['main', 'weather', '', 0, 'a'], ['main', 'music', '', 0, 'a'], ['sport', 'main', 'report', 1, 'b'], ['weather', 'main', 'report', 1, 'b'], ['music', 'main', 'report', 1, 'b'], ['main', 'reader', 'answer', 1]],
    hand: [['reader', 'main', 'compare all three'], ['main', 'sport', 'you first', 1], ['sport', 'sport', 'looks it up', 1], ['sport', 'weather', 'now you', 1], ['weather', 'weather', 'looks it up', 1], ['weather', 'music', 'now you', 1], ['music', 'music', 'looks it up', 1], ['music', 'reader', 'answer', 1]],
    skill: [['reader', 'main', 'compare all three'], ['main', 'sport', 'three books', 1, 'a'], ['main', 'weather', '', 0, 'a'], ['main', 'music', '', 0, 'a'], ['main', 'main', 'reads all of it', 1], ['main', 'reader', 'answer', 1]],
    sign: [['reader', 'main', 'compare all three'], ['main', 'sport', 'goes to all', 1, 'a'], ['main', 'weather', '', 0, 'a'], ['main', 'music', '', 0, 'a'], ['sport', 'main', 'report', 1, 'b'], ['weather', 'main', 'report', 1, 'b'], ['music', 'main', 'report', 1, 'b'], ['main', 'reader', 'puts it together', 1]],
  },
};
const CALLS = { one: { boss: 4, hand: 3, skill: 3, sign: 3 }, again: { boss: 4, hand: 2, skill: 2, sign: 3 }, three: { boss: 5, hand: 7, skill: 3, sign: 5 } }, TOKENS = { three: { boss: 9, hand: 14, skill: 15, sign: 9 } }, waits = (l) => { let n = 0, was = null; for (const [, , , c, g] of l) if (c) { if (!g || g !== was) n++; was = g; } return n; };

/* ---------- the newsroom ---------- */
function newsroom(busyDesks = ['sport', 'weather', 'music']) {
  const P = Object.fromEntries(Object.entries(PEOPLE).map(([id, [name, art]]) => [id, h('div', { class: `one ${id} ${id === 'sport' || id === 'weather' || id === 'music' ? 'desk' : ''} ${busyDesks.includes(id) || id === 'reader' || id === 'main' ? '' : 'off'}` }, h('img', { src: `art/news/${art}.webp`, alt: '', draggable: 'false' }), h('b', { text: name }))])), num = (t) => h('p', {}, h('b', { text: '0' }), t), N = { calls: num('model calls'), waits: num('waits in a row'), tok: num('thousand tokens') }, root = h('div', { class: 'nw-office no-voice' }, h('div', { class: 'floor' }, Object.values(P)), h('div', { class: 'nums' }, Object.values(N))); let calls = 0, way = 0;
  const me = { root, P, get calls() { return calls; }, reset() { calls = way = 0; for (const x of Object.values(N)) x.firstChild.textContent = '0'; N.tok.hidden = true; }, look(way_) { root.dataset.way = way_; P.main.querySelector('b').textContent = way_ === 'skill' ? 'One helper' : way_ === 'sign' ? 'The signpost' : 'Mrs. Bold'; for (const [id, w] of [['sport', 'Sport'], ['weather', 'Weather'], ['music', 'Music']]) P[id].querySelector('b').textContent = way_ === 'skill' ? `Book: ${w}` : w; }, async say(list) { const F = root.firstChild; await Promise.all(list.map(async ([a, b, t, c]) => { if (c) { calls++; N.calls.firstChild.textContent = String(calls); } const e = h('span', { class: `word ${c ? 'hot' : ''}`, text: t || '…' }); F.append(e); const f = F.getBoundingClientRect(), A = P[a].getBoundingClientRect(), B = P[b].getBoundingClientRect(), W = e.offsetWidth, H = e.offsetHeight, place = (r) => [Math.max(2, Math.min(f.width - W - 2, r.left - f.left + r.width / 2 - W / 2)), r.top - f.top + r.height * 0.34 - H / 2]; P[a].classList.add('talks'); const [x, y] = place(A), [X, Y] = place(B); await carry(e, [x, y, -3], a === b ? [X, Y - 22, 3] : [X, Y, 2], { pictures: a === b ? 6 : 9, high: 14, stay: true }); await hold(3); P[a].classList.remove('talks'); e.remove(); })); }, async run(job, w) { const l = PLAY[job][w]; for (let i = 0; i < l.length;) { const g = l[i][4], part = g ? l.slice(i).filter((x) => x[4] === g) : [l[i]]; if (!root.isConnected) return; if (part.some((x) => x[3])) { way++; N.waits.firstChild.textContent = String(way); play('tap'); } await me.say(part); i += part.length; } if (TOKENS[job]) { N.tok.hidden = false; N.tok.firstChild.textContent = `${TOKENS[job][w]}${w === 'hand' ? '+' : ''}`; } } }; me.reset(); return me;
}

export async function build(root) {
  root.append(top('leader', { title: ['Who runs', 'the newsroom?'], lede: 'One helper for everything soon gets confused: too many tools, too many rules. So you split the work. But who decides who’s next?', who: ['bold', 'Mrs. Bold'], quote: 'I do, of course. But I have to admit: it isn’t always the fastest way.', inside: tryIt() }), sheet(
    newWords('subagent', 'handoff', 'router', 'agent skill'), movie('leader', 21),
    block('First: do you need several?', ['Most of the time, one helper with good tools is enough. Several helpers cost more calls, and they can misunderstand each other. It’s worth it if the knowledge doesn’t fit on one pile, if several things can happen at the same time, or if different teams build their own part.'], flow('Four ways to divide the work', [
      ['**One boss.** She asks the desks like tools and puts the answer together. In the docs it’s called “subagents”', pic('A boss', pipe('M150 44L62 120') + pipe('M150 44L150 120') + pipe('M150 44L238 120') + tag(150, 40, 'boss', true, 26) + tag(62, 126, 'sport', false, 18) + tag(150, 132, 'weather', false, 18) + tag(238, 126, 'music', false, 18))],
      ['**Handing over.** The case wanders from one to the next, and whoever has it talks to the reader', pic('Handing over', pipe('M70 84L230 84') + tag(66, 84, 'sport', false, 22) + tag(152, 84, 'weather', true, 22) + tag(244, 84, 'music', false, 22))],
      ['**Knowledge on demand.** One helper, and a shelf of books it opens when it needs them: “skills”', pic('Books', room(82, 78, 'puppet', 'one helper', 92) + tag(214, 46, 'book: sport', false, 18) + tag(214, 84, 'book: weather', true, 18) + tag(214, 122, 'book: music', false, 18))],
      ['**A signpost.** One quick decision, then the desks answer, also several at once: “router”', pic('A signpost', tag(66, 84, 'sort', true, 26) + pipe('M108 84C150 84 150 36 196 36') + pipe('M108 84L196 84') + pipe('M108 84C150 84 150 132 196 132') + tag(236, 36, 'sport', false, 18) + tag(240, 84, 'weather', false, 18) + tag(236, 132, 'music', false, 18))],
    ])),
    game({ id: 'leader-calls', title: 'Four newsrooms', how: 'For every job, choose how the newsroom works together. Then watch who talks to whom, and count the calls to the model.', start: choose }),
    block('The same thing in code', ['With one boss, the other helpers are simply tools. For handing over, a tool returns a `Command` that changes who’s active.'], code({
      py: `# One boss: the sport desk is a tool for Mrs. Bold
sport_desk = create_agent(model, tools=[search_results], system_prompt="You know sport.")

@tool
def ask_sport_desk(question: str) -> str:
    """Ask the sport desk about matches, results and players."""
    answer = sport_desk.invoke({"messages": [{"role": "user", "content": question}]})
    return answer["messages"][-1].text

boss = create_agent(model, tools=[ask_sport_desk, ask_weather_desk])

# A signpost: one quick decision, then several desks at once
def signpost(state):
    topics = sorter.invoke(state["question"]).topics      # a form, like in level 5
    return [Send(topic, {"question": state["question"]}) for topic in topics]`,
      ts: `// One boss: the sport desk is a tool for Mrs. Bold
const sportDesk = createAgent({ model, tools: [searchResults], systemPrompt: "You know sport." });

const askSportDesk = tool(
  async ({ question }) => {
    const answer = await sportDesk.invoke({ messages: [{ role: "user", content: question }] });
    return answer.messages.at(-1).text;
  },
  { name: "ask_sport_desk", description: "Ask the sport desk about matches, results and players.",
    schema: z.object({ question: z.string() }) },
);
const boss = createAgent({ model, tools: [askSportDesk, askWeatherDesk] });

// A signpost: one quick decision, then several desks at once
const signpost = async (state) => {
  const { topics } = await sorter.invoke(state.question);     // a form, like in level 5
  return topics.map((topic) => new Send(topic, { question: state.question }));
};`,
    }, 'Boss and signpost')),
    block('What each way costs', ['Counted in the documentation of LangChain, for three typical jobs. A call is one question to a model.'], table(['', 'One boss', 'Handing over', 'Knowledge on demand', 'Signpost'], [
      ['One question', '4 calls', '**3**', '**3**', '**3**'], ['The same question again', '4 more', '**2 more**', '**2 more**', '3 more'], ['Three topics at once', '**5 calls**, 9,000 tokens', '7 or more, 14,000 tokens', '3 calls, but 15,000 tokens', '**5 calls**, 9,000 tokens'], ['Desks work at the same time', 'yes', 'no', 'partly', 'yes'], ['The expert talks to the reader', 'hardly', 'yes', 'yes', 'partly'],
    ])),
    block('Three quick questions', null, questions('leader', [
      { q: 'With “one boss”, a single question costs one call more than with the others. Why?', a: 0, pic: pic('One call more', tag(80, 84, 'report', false, 26) + pipe('M126 84L190 84') + tag(232, 84, 'boss', true, 26)), o: ['The answer goes back to the boss, and she writes it once more', 'The boss needs a break', 'The desks argue'], why: 'That’s the price for somebody having the overview and controlling everything.' },
      { q: 'One helper with books on demand needs only three calls for three topics. Why isn’t it the cheapest anyway?', a: 2, pic: pic('Three books', [0, 1, 2].map((i) => tag(150, 46 + i * 38, ['sport', 'weather', 'music'][i], i === 1, 22)).join('')), o: ['Books are expensive', 'It works at night', 'All three books lie on the pile and are read again with every call'], why: 'Few calls, but each with a high pile: 15,000 tokens instead of 9,000.' },
      { q: 'Your one helper with four tools works well. A friend says: “You need a team of agents!” What do you do?', a: 1, pic: pic('One is enough', room(150, 78, 'puppet', 'works well', 120)), o: ['Build a team at once', 'Leave it, and only split it when one pile gets too big', 'Double the tools'], why: 'Every additional helper is one more place where something can be misunderstood.' },
    ])), source('The conversations are played by us. The numbers of calls and tokens come from the performance comparison on docs.langchain.com, read in December 2026.')));
}

/* ---------- try it ---------- */
function tryIt() {
  const way = choice('Who runs the newsroom?', Object.entries(WAYS).map(([k, [t]]) => [k, t]), 'boss', () => { R.reset(); R.look(way.value); s.say(`${WAYS[way.value][0]}: ${WAYS[way.value][1]}.`); }), job = choice('What does the reader want?', [['one', 'who won the match'], ['three', 'sport, weather and music']], 'one', () => R.reset()), R = newsroom(), s = says('One question, four ways to answer it. Red slips are calls to a model.'); let busy = false; R.look('boss');
  const go = btn('The reader calls', async () => { if (busy) return; busy = true; go.disabled = true; way.lock(true); job.lock(true); R.reset(); const w = way.value, j = job.value; await R.run(j, w); if (!R.root.isConnected) return; busy = false; go.disabled = false; way.lock(false); job.lock(false); s.say(`${CALLS[j][w]}${j === 'three' && w === 'hand' ? ' or more' : ''} calls, and the reader waited for ${waits(PLAY[j][w])} of them in a row. ${j === 'one' ? { boss: 'The report goes through Mrs. Bold once more.', hand: 'Sport answered directly and still has the case.', skill: 'Only one helper, with the right book.', sign: 'One decision, then the desk answered.' }[w] : { boss: 'The three desks worked at the same time.', hand: 'One after the other. That takes long.', skill: 'Few calls, but all three books are on the pile.', sign: 'All three at the same time, and in the end somebody puts it together.' }[w]}`); }, 'go');
  return h('div', { class: 'nw-desk' }, way.root, job.root, bar(go), R.root, s.root);
}

/* ---------- the game ---------- */
function choose(api) {
  const r = rounds(api, 3), NIGHTS = [
    { name: 'Night 1: Paula has more questions', text: 'Paula asks about the match. Right after that, she asks **once more**. Both together may cost at most **5 calls**.', jobs: ['one', 'again'], ok: (w, c) => c <= 5, why: (w, c) => [`${c} calls`, w === 'boss' ? 'With each question, everything goes through Mrs. Bold again.' : 'The signpost forgets everything. The second question is sorted all over again.'], good: 'Whoever had the case last still has it, or the book is still lying open. That saves a call.' },
    { name: 'Night 2: three topics, and it’s urgent', text: 'A reader wants to know everything: sport, weather and music. They want to wait for at most **3 calls in a row**, and the piles together may be at most **10,000 tokens**.', jobs: ['three'], ok: (w, c, n) => n <= 3 && TOKENS.three[w] <= 10, why: (w, c, n) => (n > 3 ? [`${n} calls one after the other`, 'Nobody can work at the same time if the case is always with just one of them.'] : [`${TOKENS.three[w]},000 tokens`, 'Few calls, but all three books lie on one pile, and it’s read again and again.']), good: 'Three desks at the same time, each with its own small pile. That’s quick, and the piles stay thin.' },
    { name: 'Night 3: two newspapers', text: 'Set up two newsrooms. **The morning paper:** three teams build their own desks, they work at the same time, and somebody has to keep the overview and may ask several times. **The hotline:** the expert talks to the caller directly, and the case wanders on until it’s solved.', pair: true, good: 'There’s no best way, only one that suits the job. And you may mix them.' },
  ];
  const night = (n) => {
    const N = NIGHTS[n]; r.part(n + 1, N.name, N.text); let falls = 0, busy = false; const out = slip(), opts = Object.entries(WAYS).map(([k, [t, d]]) => [k, [h('b', { text: t }), h('br'), h('small', { text: d })]]);
    if (N.pair) {
      const WISH = { paper: [['Teams can build their own desk', ['boss', 'skill']], ['Desks work at the same time', ['boss', 'sign']], ['Somebody keeps the overview and asks again', ['boss', 'skill', 'hand']]], line: [['The expert talks to the caller', ['hand', 'skill']], ['The case wanders from one expert to the next', ['hand']], ['It remembers who had the case last', ['hand', 'skill']]] }, A = choice('The morning paper', Object.entries(WAYS).map(([k, [t]]) => [k, t]), 'skill', () => out.hide()), B = choice('The hotline', Object.entries(WAYS).map(([k, [t]]) => [k, t]), 'boss', () => out.hide()), list = (id) => h('ul', { class: 'nw-wish no-voice' }, WISH[id].map(([t]) => h('li', { text: t }))), LA = list('paper'), LB = list('line');
      const go = btn('Open both', async () => { if (busy) return; busy = true; go.disabled = true; A.lock(true); B.lock(true); out.hide(); let bad = null; for (const [L, id, c] of [[LA, 'paper', A], [LB, 'line', B]]) for (const [i, li] of [...L.children].entries()) { const ok = WISH[id][i][1].includes(c.value); li.className = ok ? 'yes' : 'no'; play(ok ? 'tap' : 'bad'); await press(li, 0); if (!ok) bad ||= [id === 'paper' ? 'The morning paper' : 'The hotline', WISH[id][i][0], WAYS[c.value]]; if (!li.isConnected) return; } if (!bad) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(LB, 9, 0.8); r.say(N.good); return r.next('Finish', () => r.end(9, 'Mrs. Bold gives you her chair!', 'Both newsrooms are running', 'Start with one helper. If you split the work: a boss for the overview, handing over for conversations, a signpost for many topics at once.')); } falls++; r.wrong(); out.show(bad[0], `${bad[1]}?`, `With “${bad[2][0]}”, ${bad[2][1]}. That doesn’t fit here.`); busy = false; go.disabled = false; A.lock(false); B.lock(false); }, 'go');
      r.show(h('div', { class: 'nw-lay' }, A.root, LA, B.root, LB, bar(go), out.root)); r.stage.solve = (a, b) => { A.set(a); B.set(b); go.click(); }; return;
    }
    const way = choice('How does the newsroom work together?', opts, 'boss', () => { R.reset(); R.look(way.value); out.hide(); }), R = newsroom(N.jobs.includes('three') ? undefined : ['sport']); R.look('boss');
    const go = btn('The reader calls', async () => { if (busy) return; busy = true; go.disabled = true; way.lock(true); out.hide(); R.reset(); const w = way.value; let wait = 0; for (const j of N.jobs) { await R.run(j, w); wait += waits(PLAY[j][w]); if (!R.root.isConnected) return; await hold(4); } const c = N.jobs.reduce((a, j) => a + CALLS[j][w], 0); if (N.ok(w, c, wait)) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(R.root, 9, 0.8); r.say(N.good); return r.next('Next night', () => night(n + 1)); } falls++; r.wrong(); await tremble(R.root, 3, 3); const [a, b] = N.why(w, c, wait); out.show(WAYS[w][0], a, b); busy = false; go.disabled = false; way.lock(false); }, 'go');
    way.root.classList.add('big'); r.show(h('div', { class: 'nw-lay' }, way.root, bar(go), R.root, out.root)); r.stage.solve = (w) => { way.set(w); R.look(w); go.click(); };
  };
  night(0);
}
