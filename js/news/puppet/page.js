// LangChain & LangGraph, level 4: an agent is a model, tools, instructions and a loop. All runs are real: ten for every way to build it (tools/make_news_talk.py), plain code checked the answers.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble, calm } from '../parts.js';
import { choice, says, bar, slip } from '../bits.js';
import { pic, room, pipe, tag } from '../draw.js';

const load = () => (load.once ||= fetch('data/news-puppet.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { load.once = null; throw e; }));
const HANDS = [[], ['search_archive'], ['search_archive', 'newsroom_clock'], ['search_archive', 'newsroom_clock', 'time_between'], ['search_archive', 'newsroom_clock', 'time_until_print'], ['search_archive', 'time_until_print']], SAY = { search_archive: 'archive', newsroom_clock: 'clock', time_between: 'calculator for times', time_until_print: 'print clock' };
const told = ([kind, a, b]) => (kind === 'asks' ? ['opens', `${a}(${Object.values(b || {}).map((v) => `“${v}”`).join(', ')})`] : kind === 'gets' ? ['reads', a] : ['answers', a.length > 260 ? `${a.slice(0, 250).replace(/ \S*$/, '')} …` : a]);

/* ---------- the paper puppet: a head, hands, and a note ---------- */
function figure() {
  const hands = h('ul', { class: 'hands' }), note = h('p', { class: 'rule' }), root = h('div', { class: 'nw-figure no-voice' }, h('div', { class: 'bird' }, h('img', { src: 'art/news/folio.webp', alt: 'the agent, shown as a folded bird', draggable: 'false' }), h('b', { text: 'the model' })), h('div', { class: 'parts' }, h('small', { text: 'its tools' }), hands, h('small', { text: 'its instructions' }), note));
  return { root, set(tools, rule, extra = '') { hands.replaceChildren(...(tools.length ? tools.map((t) => h('li', { 'data-t': t, text: SAY[t] })) : [h('li', { class: 'none', text: 'nothing' })])); note.textContent = [rule ? 'Look things up before you answer. One short sentence.' : '', extra].filter(Boolean).join(' ') || 'nothing'; note.classList.toggle('none', !rule && !extra); }, use(t) { [...hands.children].forEach((x) => x.classList.toggle('on', x.dataset.t === t)); } };
}
const tape = () => { const list = h('ol', { class: 'nw-steps2 no-voice' }); return { root: list, clear() { list.replaceChildren(); }, async add(step, cls = '') { const [k, t] = told(step), li = h('li', { class: `${step[0]} ${cls}` }, h('small', { text: k }), h('span', { text: t })); list.append(li); play(step[0] === 'says' ? 'good' : 'tap'); await press(li, 0); return li; } }; };

/* ---------- a crank that you really turn ---------- */
function crank(turn) {
  let a = 0, total = 0, last = null, locked = false; const arm = h('i', { class: 'arm' }, h('i', { class: 'knob' })), root = h('button', { type: 'button', class: 'nw-crank', 'aria-label': 'Do one step of the loop' }, h('i', { class: 'wheel' }), arm, h('span', { text: 'turn me' })), show = () => { arm.style.rotate = `${Math.round(a / 15) * 15}deg`; };
  const angle = (e) => { const r = root.querySelector('.wheel').getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; }; let moved = false;
  root.addEventListener('pointerdown', (e) => { if (locked) return; last = angle(e); moved = false; root.setPointerCapture(e.pointerId); }); root.addEventListener('pointermove', (e) => { if (last === null || locked) return; let d = angle(e) - last; if (d > 180) d -= 360; if (d < -180) d += 360; last += d; if (last > 180) last -= 360; if (last < -180) last += 360; a += d; total += d; if (Math.abs(total) > 12) moved = true; show(); if (Math.abs(total) >= 360) { total = 0; play('tap'); turn(); } }); const up = () => { last = null; }; root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  root.addEventListener('click', async () => { if (locked || moved) { moved = false; return; } locked = true; for (let i = 0; i < 8; i++) { a += 45; show(); if (!calm()) await hold(1); } locked = false; turn(); }); return { root, lock(yes) { locked = yes; root.classList.toggle('still', yes); } };
}

export async function build(root) {
  const d = await load(), hit = (k) => d.runs[k].reduce((n, x) => n + x[0], 0);
  root.append(top('puppet', { title: ['Build', 'an agent'], lede: 'An agent is a model with tools that keeps working until the job is done. It decides by itself which tool it needs next.', who: ['folio', 'The agent'], quote: 'I think, I use a tool, I read the result. Then I think again.', brief: [
    ['What does it do?', 'An agent asks the model: “Do you need a tool, or can you answer?” If it wants a tool, LangChain runs it and asks again. That goes on until the answer is ready.'],
    ['Why do we use it?', 'Often one tool call isn’t enough, and nobody knows beforehand which ones are needed. The model decides from step to step, and you don’t have to write that loop yourself.'],
    ['How do we use it?', 'Call `create_agent` with three things: a **model**, a list of **tools**, and a **system prompt** with your instructions. Then ask it with `agent.invoke(...)`.'],
  ], tryit: 'Every turn of the crank is one round of that loop. Choose a question and the tools, then turn it and read what the agent does.', inside: tryIt(d) }), sheet(
    newWords('llm agent', 'agent loop', 'llm tool', 'system message'), movie('puppet', 41),
    block('What happens in the loop', ['You already know the parts: the model from level 2 and the tools from level 3. An [[llm agent|agent]] uses them in a loop, again and again. LangChain runs this loop for you with `create_agent`.'], flow('One step after the other', [
      ['The model reads all messages and decides: **use a tool, or answer?**', pic('The model decides', room(150, 78, 'puppet', 'tool or answer?', 122))],
      ['If it wants a tool, your code runs it and adds the result **to the messages**', pic('A tool', room(76, 78, 'labels', '', 88) + pipe('M128 78L186 78') + tag(236, 78, '32 metres', true, 20))],
      ['The model reads everything again. That goes on until it answers', pic('A loop', pipe('M70 60L230 60') + pipe('M236 74C236 140 64 140 64 74') + tag(66, 56, 'model', true, 21) + tag(234, 56, 'tool', false, 21) + tag(150, 128, 'again', false, 18))],
    ])),
    game({ id: 'puppet-crank', title: 'Build an agent and test it', how: 'Choose the tools and the instructions, then let the agent run ten times. A lamp lights up for every right answer. All runs are real.', start: (api) => pin(api, d) }),
    block('The same thing in code', ['Here’s the whole agent. Inside, `create_agent` is a small LangGraph graph with two steps: one asks the model, the other one runs the tools.'], code({
      py: `from langchain.agents import create_agent

agent = create_agent(
    model="ollama:llama3.1",                          # the model
    tools=[search_archive, time_until_print],         # its tools
    system_prompt="You answer readers of a small newspaper. "
                  "Look things up before you answer. One short sentence.",
)

question = "How long is the longest ladder of our fire station?"
result = agent.invoke({"messages": [{"role": "user", "content": question}]})
print(result["messages"][-1].text)`,
      ts: `import { createAgent } from "langchain";

const agent = createAgent({
  model: "ollama:llama3.1",                           // the model
  tools: [searchArchive, timeUntilPrint],             // its tools
  systemPrompt: "You answer readers of a small newspaper. " +
                "Look things up before you answer. One short sentence.",
});

const question = "How long is the longest ladder of our fire station?";
const result = await agent.invoke({ messages: [{ role: "user", content: question }] });
console.log(result.messages.at(-1).text);`,
    }, 'An agent')),
    block('What ten runs told us', ['We gave the same small model two questions and built the agent in different ways. Look at the second column: more tools didn’t make it better.'], table(['Its tools', 'The ladder', 'How long until five o’clock?'], [
      ['nothing', `${hit('ladder-10')} of 10`, `${hit('time-10')} of 10`], ['archive', `**${hit('ladder-11')} of 10**`, `${hit('time-11')} of 10`], ['archive, clock', `${hit('ladder-12')} of 10`, `${hit('time-12')} of 10`], ['archive, clock, calculator for times', `${hit('ladder-13')} of 10`, `${hit('time-13')} of 10`], ['archive, print clock (does it in one step)', '', `${hit('time-15')} of 10`], ['no tool, but plain code has put the time into the instructions', '', `**${hit('time-note')} of 10**`],
    ]), h('p', {}, 'A larger model would do better. But the rule stays the same: what your own code can look up beforehand is safer than any tool.')),
    interviewed('puppet'), block('Three quick questions', null, questions('puppet', [
      { q: 'The agent answers without having looked anything up, and it’s wrong. What do you check first?', a: 1, pic: pic('No tool', tag(150, 60, '105-foot ladder', true, 28) + tag(150, 116, 'opened: nothing', false, 19)), o: ['Whether the internet works', 'Whether it had the right tool, with a good description', 'Whether the question was polite'], why: 'Without a tool, our model invented a ladder of 105 feet. It sounded very sure.' },
      { q: 'Every request to your agent needs today’s date. What’s the best way?', a: 0, pic: pic('A date', tag(150, 84, '25 December', true, 36)), o: ['Plain code writes it into the system message', 'A tool called `get_date`', 'The model works it out'], why: 'What’s needed every time, and what code knows for sure, belongs in the system message. It saves one round of the loop and can’t go wrong.' },
      { q: 'When does the loop end?', a: 2, pic: pic('The end', tag(150, 84, 'an answer', false, 36)), o: ['After the first tool', 'After ten seconds', 'When the model answers without asking for a tool, or at a limit'], why: 'As long as the model asks for tools, the loop goes on. So set a limit, too. You’ll do that in level 6.' },
    ])), source(`The runs are real: ${d.model} on our own computer, ten times for each way, with some chance in its answers (temperature 0.7). The archive only has made-up articles.`)));
}

/* ---------- try it: turn the crank ---------- */
function tryIt(d) {
  const job = choice('What’s the question?', [['ladder', 'How long is our longest ladder?'], ['time', 'How long until the paper is printed?']], 'ladder', () => reset()), hands = choice('Which tools does it have?', [['0', 'nothing'], ['1', 'the archive'], ['3', 'archive, clock, calculator']], '1', () => reset()), F = figure(), S = tape(), s = says(''); let at = 0, run = 1, busy = false;
  const now = () => d.runs[`${job.value}-1${hands.value}`][run % 10], reset = () => { at = 0; S.clear(); F.set(HANDS[+hands.value], true); F.use(null); s.say('Turn the crank: grab the handle and move it in a circle. Or just tap it. Each turn is one step.'); };
  const C = crank(async () => { if (busy) return; const [ok, steps] = now(); if (at >= steps.length) { run++; reset(); return; } busy = true; const st = steps[at++]; if (st[0] === 'asks') F.use(st[1]); await S.add(st); if (!S.root.isConnected) return; if (st[0] === 'says') { F.use(null); s.say(`${ok ? 'That’s right.' : job.value === 'time' ? '**That’s wrong.** From 23:40 to 05:00, it’s 5 hours and 20 minutes.' : '**That’s wrong or no answer.** The ladder is 32 metres long, that’s in the archive.'} Turn again for the next run.`); } else s.say(st[0] === 'asks' ? 'The model asks for a tool. Your code runs it. Keep turning.' : 'The result is in the messages now, and the model reads it. Keep turning.'); busy = false; });
  reset(); return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-two' }, job.root, hands.root), h('div', { class: 'nw-stagehand' }, F.root, C.root), S.root, s.root);
}

/* ---------- the game ---------- */
function pin(api, d) {
  const r = rounds(api, 3);
  const lampRow = () => { const L = Array.from({ length: 10 }, (_, i) => h('button', { type: 'button', class: 'lamp', disabled: true, 'aria-label': `Run ${i + 1}` }, String(i + 1))); return { L, root: h('div', { class: 'nw-ten no-voice' }, L), clear() { L.forEach((x) => { x.className = 'lamp'; x.disabled = true; x.setAttribute('aria-pressed', 'false'); }); } }; };
  const building = ({ n, name, text, job, opts, noteToo, goal, why, good, next }) => {
    r.part(n, name, text); let falls = 0, busy = false; const F = figure(), T10 = lampRow(), S = tape(), out = slip(), hint = h('p', { class: 'nw-hint', text: '' }), key = () => (nt?.value === 'yes' ? 'time-note' : `${job}-${rule.value}${hands.value}`), fig = () => { F.set(nt?.value === 'yes' ? [] : HANDS[+hands.value], rule.value === '1', nt?.value === 'yes' ? d.note : ''); T10.clear(); S.clear(); out.hide(); hint.textContent = ''; }, hands = choice('Which tools does it get?', opts.map((i) => [String(i), HANDS[i].length ? HANDS[i].map((t) => SAY[t]).join(' + ') : 'nothing']), String(opts[0]), fig), rule = choice('Which instructions?', [['0', 'no note'], ['1', '“Look things up before you answer.”']], '0', fig), nt = noteToo ? choice('Or does your code help first?', [['no', 'no, the agent does everything itself'], ['yes', 'plain code looks at the clock and writes the time into the instructions']], 'no', fig) : null;
    const read = (i) => { if (busy) return; T10.L.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); S.clear(); for (const st of d.runs[key()][i][1]) S.add(st); play('tap'); }; T10.L.forEach((x, i) => x.addEventListener('click', () => read(i)));
    const go = btn('Run it ten times', async () => { if (busy) return; busy = true; go.disabled = true; [hands, rule, nt].forEach((c) => c?.lock(true)); T10.clear(); S.clear(); out.hide(); const runs = d.runs[key()]; let ok = 0; for (const [i, [good_, steps]] of runs.entries()) { if (steps.at(-1)[0] === 'says' && !calm()) F.use(steps[0][1]); await hold(3); if (!T10.root.isConnected) return; T10.L[i].classList.add(good_ ? 'yes' : 'no'); play(good_ ? 'good' : 'bad'); ok += good_; } F.use(null); T10.L.forEach((x) => { x.disabled = false; }); hint.textContent = 'Tap a lamp to read that run.'; busy = false;
      const bad = runs.findIndex((x) => !x[0]); if (ok >= goal) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(T10.root, 9, 0.8); r.say(`**${ok} of 10.** ${good}`); go.disabled = true; read(runs.findIndex((x) => x[0])); return r.next('Next part', next); } falls++; r.wrong(); if (bad >= 0) read(bad); out.show(`${ok} of 10`, told(runs[bad][1].at(-1))[1].slice(0, 130), why(hands.value, rule.value)); go.disabled = false; [hands, rule, nt].forEach((c) => c?.lock(false)); }, 'go');
    fig(); r.show(h('div', { class: 'nw-lay' }, F.root, hands.root, rule.root, nt?.root, bar(go), T10.root, hint, S.root, out.root)); r.stage.solve = (a, b, c) => { hands.set(String(a)); rule.set(String(b)); nt?.set(c ? 'yes' : 'no'); fig(); go.click(); };
  };
  const one = () => building({ n: 1, name: 'Part 1: look something up', text: 'The reader asks: **“How long is the longest ladder of our fire station?”** It’s in the archive: 32 metres. Build the agent so that at least **7 of 10** runs are right.', job: 'ladder', opts: [0, 1, 2, 3], goal: 7, why: (a, b) => (a === '0' ? 'It has no tool to look it up, so it guesses, or it says that it doesn’t know.' : a === '3' && b === '0' ? 'Three tools and no instructions: it often didn’t know what to use them for.' : 'Tap the dark lamps and read what happened.'), good: 'One fitting tool was enough. And two or three runs went wrong all the same. That’s normal for a small model, and it’s why you always try more than once.', next: two });
  const two = () => building({ n: 2, name: 'Part 2: how long until five?', text: 'Harder: **“What time is it now, and how long is it until the paper is printed at 05:00?”** The answer: 5 hours and 20 minutes. This time you need at least **9 of 10**. Read the wrong runs, they’re worth it.', job: 'time', opts: [2, 3, 5], noteToo: true, goal: 9, why: (a) => (a === '2' ? 'It reads the clock correctly, and then it calculates in its head. Language models are bad at that.' : a === '3' ? 'It has a calculator, but it has to put in the right two times itself. Look what it puts in!' : 'One tool that does everything in one step. Better, but the agent still doesn’t always call it. Can your own code do this **before** the model is even asked?'), good: 'Without any tool! Your code looked at the clock, and the model only had to read the result. **What you can look up beforehand, an agent doesn’t have to do.**', next: three });
  const three = () => {
    const RUNS = [['time-03', 2, 2, 'It puts 17:30 and 14:30 into the calculator. Nobody ever named those times. The calculator then did its job properly, with the wrong numbers.'], ['time-13', 5, 2, 'It writes the **name** of the clock into the field instead of the time. The tool complained: “use HH:MM”. A better message would have been: “Put in the time, for example 23:40.”'], ['time-12', 1, 2, 'The clock was read correctly. The mistake is in the answer: it did the sum in its head, and got 1 hour and 20 minutes.']]; let at = 0, falls = 0, busy = false; r.part(3, 'Part 3: find the wrong step', 'Three real runs, all of them wrong. You see every step. **Tap the step in which it goes wrong for the first time.** The right answer would be 5 hours and 20 minutes.'); const S = tape(), out = slip(), num = h('p', { class: 'nw-count no-voice' });
    const show = async () => { const [k, i] = RUNS[at]; num.textContent = `Run ${at + 1} of ${RUNS.length}`; S.clear(); out.hide(); for (const [j, st] of d.runs[k][i][1].entries()) { const li = await S.add(st); if (!S.root.isConnected) return; li.tabIndex = 0; li.setAttribute('role', 'button'); li.classList.add('tap'); li.addEventListener('click', () => pick(j, li)); li.addEventListener('keydown', (e) => { if (e.key === 'Enter') pick(j, li); }); } busy = false; };
    const pick = async (j, li) => { if (busy) return; const [, , want, why] = RUNS[at]; if (j === want) { busy = true; li.classList.add('found'); r.right(); out.show('Here it is', told(d.runs[RUNS[at][0]][RUNS[at][1]][1][j])[1].slice(0, 120), why); at++; if (at < RUNS.length) r.next('Next run', () => { r.row(); show(); }); else { r.add(Math.max(1, 3 - falls)); flutterAt(S.root, 9, 0.8); r.say('Reading the steps is the most important skill with agents. The last sentence tells you little, the step before it tells you why.'); r.next('Finish', () => r.end(9, 'You’ve built a good agent!', 'The agent works', 'An agent is a model, tools, instructions and a loop. Give it few and good tools, look up beforehand what you can, and read its steps.')); } } else { falls++; r.wrong(); await tremble(li, 3, 3); out.show('Not this one', j < want ? 'Everything is still fine here.' : 'It’s already wrong here, but the mistake happened earlier.', ''); } }; busy = true; show(); r.show(h('div', { class: 'nw-lay' }, num, S.root, out.root)); r.stage.solve = (j) => pick(j, S.root.children[j]);
  };
  one();
}
