// LangChain & LangGraph, level 14: interrupt. The real LangGraph pauses here and waits for your stamp, and it starts the room again from the top.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble } from '../parts.js';
import { says, bar, slip, pieces } from '../bits.js';
import { row } from '../carbon/page.js';
import { lib } from '../board.js';
import { pic, room, pipe, tag, stamp } from '../draw.js';

export async function build(root) {
  lib().catch(() => {});
  root.append(top('signature', { title: ['Wait for the', 'signature'], lede: 'Nothing is printed without Mrs. Bold. But Mrs. Bold is at dinner. The app has to stop, wait for hours if it must, and then go on as if nothing had happened.', who: ['bold', 'Mrs. Bold'], quote: 'I read every page before it’s printed. Even if it takes me until four.', inside: desk() }), sheet(
    newWords('human in the loop', 'graph interrupt', 'resume', 'checkpointer'), movie('signature', 20),
    block('Stop, ask, go on', ['Some steps mustn’t happen without a person: paying money, writing to somebody, printing a paper. For that, a room calls `interrupt`. LangGraph puts a copy on the pile and stops. Nothing runs, nothing costs anything, and it can wait for days.'], flow('What happens then', [
      ['The room asks its question and the app **stops**', pic('A question on the desk', room(150, 72, 'signature', '', 112) + tag(150, 138, 'Print it?', true, 24))],
      ['Hours later somebody answers. You hand the answer in with `Command(resume=…)` and **the same number**', pic('A stamp', tag(150, 60, 'Command(resume="yes")', false, 20) + stamp(150, 122, 'YES'))],
      ['The room starts again **from the top**. This time, `interrupt` returns the answer right away', pic('The room again', pipe('M92 78L206 78') + room(60, 78, 'signature', '1st time', 86) + room(238, 78, 'signature', '2nd time', 86, '#d8232a'))],
    ])),
    game({ id: 'signature-letters', title: 'Why did Paula get two letters?', how: 'The jobs of a room lie in front of you as strips. Move them, and cut the room in two if it helps. Then the real LangGraph runs it, with Mrs. Bold’s “yes” and with her “no”.', start: letters }),
    block('The same thing in code', ['`interrupt` needs a pile of copies, or LangGraph wouldn’t know where to go on. What you hand to `interrupt` is shown to the person. What the person answers comes out of it.'], code({
      py: `from langgraph.types import interrupt, Command

def ask_editor(state):
    answer = interrupt({"question": "Print it?", "title": state["title"]})
    if not answer["ok"]:
        return Command(goto=END)
    # everything that must happen only once comes AFTER the interrupt
    return {"title": answer.get("title", state["title"])}

graph = builder.compile(checkpointer=InMemorySaver())
night = {"configurable": {"thread_id": "case-7"}}

result = graph.invoke({"title": "Who cut out the sun?"}, night)
print(result["__interrupt__"])                        # the question

# hours later, maybe on another computer
graph.invoke(Command(resume={"ok": True}), night)`,
      ts: `import { interrupt, Command, MemorySaver } from "@langchain/langgraph";

const askEditor = (state) => {
  const answer = interrupt({ question: "Print it?", title: state.title });
  if (!answer.ok) return new Command({ goto: END });
  // everything that must happen only once comes AFTER the interrupt
  return { title: answer.title ?? state.title };
};

const graph = builder.compile({ checkpointer: new MemorySaver() });
const night = { configurable: { thread_id: "case-7" } };

const result = await graph.invoke({ title: "Who cut out the sun?" }, night);
console.log(result.__interrupt__);                    // the question

// hours later, maybe on another computer
await graph.invoke(new Command({ resume: { ok: true } }), night);`,
    }, 'Stop and go on')),
    block('Four rules', null, table(['Rule', 'Why'], [
      ['What must happen only once goes after `interrupt`, or into a room of its own', 'Everything before it runs again when the answer comes'], ['No `try` around `interrupt`', 'It stops the app with an exception. A `try` would swallow it, and the app would simply run on'], ['Several questions in one room always come in the same order', 'The answers are matched by their order'], ['Show the person what it’s about', 'A “yes” without having seen the page isn’t worth anything'],
    ])),
    block('If you use a ready-made helper', ['With `create_agent` you don’t have to write this yourself. The check `HumanInTheLoopMiddleware` stops before the tools that you name, and the person can approve, change or refuse the call.'], code({ py: `create_agent(
    model=model,
    tools=[search_archive, print_page],
    middleware=[HumanInTheLoopMiddleware(interrupt_on={"print_page": True})],
    checkpointer=InMemorySaver(),
)`, ts: `createAgent({
  model,
  tools: [searchArchive, printPage],
  middleware: [humanInTheLoopMiddleware({ interruptOn: { print_page: true } })],
  checkpointer: new MemorySaver(),
});` }, 'Ready-made')),
    block('Three quick questions', null, questions('signature', [
      { q: 'The app waits for a signature. Meanwhile the computer is restarted. What happens to the question?', a: 0, pic: pic('Off and on', tag(150, 60, 'restart', true, 30) + tag(150, 118, 'still waiting', false, 20)), o: ['It’s still there, if the copies lie in a database', 'It’s lost', 'It’s answered with yes'], why: 'The app isn’t “running and waiting”. It has stopped, and the copy lies on the pile. With `InMemorySaver`, it would be gone, though.' },
      { q: 'Mrs. Bold signs four hours later. In the meantime, the price of paper has changed. What should the room do before it orders paper?', a: 2, pic: pic('Four hours', tag(90, 84, '00:10', false, 30) + tag(214, 84, '04:10', true, 30)), o: ['Nothing, she has signed', 'Ask her once more, always', 'Look at the current price again before it orders'], why: 'The world goes on while your app waits. Read important numbers again after the pause, and only ask again if something has changed.' },
      { q: 'A room first writes “asked for a signature” into a list, then calls `interrupt`. What’s in the list in the end?', a: 1, pic: pic('A list', tag(150, 56, 'asked for a signature', false, 22) + tag(150, 104, 'asked for a signature', false, 22)), o: ['The line once', 'The line twice', 'Nothing'], why: 'The room starts again from the top. Whatever stands before `interrupt` happens a second time.' },
    ])), source('The pauses on this page are real: LangGraph stops with `interrupt` and goes on with your answer.')));
}

/* ---------- try it: Mrs. Bold's desk ---------- */
function desk() {
  const R = row([['write', 'Write it', 'writers'], ['ask', 'Ask Mrs. Bold', 'signature'], ['print', 'Print it', 'boss']]), s = says('Send a page through the house. It will stop at Mrs. Bold’s desk, and you’re Mrs. Bold.'), field = h('input', { type: 'text', value: 'THE SUN IS GONE', maxlength: 26, 'aria-label': 'The headline', disabled: true }), clock = h('b', { text: '23:40' }), paper = h('div', { class: 'nw-desktop no-voice', hidden: true }, h('small', {}, 'On your desk since ', clock), field, h('span', { class: 'mark' })); let graph = null, cfg = null, n = 0, busy = false;
  const start = async () => {
    if (busy) return; busy = true; go.disabled = true; R.clear(); paper.hidden = true; paper.querySelector('.mark').textContent = ''; const { StateGraph, Annotation, START, END, MemorySaver, interrupt, Command } = await lib(); const seen = []; start.seen = seen;
    graph = new StateGraph(Annotation.Root({ title: Annotation(), out: Annotation() })).addNode('write', () => { seen.push('write'); return { title: 'THE SUN IS GONE' }; }).addNode('ask', (st) => { seen.push('ask'); const a = interrupt({ question: 'Print it?', title: st.title }); return a.ok ? new Command({ update: { title: a.title }, goto: 'print' }) : new Command({ goto: END }); }, { ends: ['print', END] }).addNode('print', (st) => { seen.push('print'); return { out: st.title }; }).addEdge(START, 'write').addEdge('write', 'ask').addEdge('print', END).compile({ checkpointer: new MemorySaver() }); cfg = { configurable: { thread_id: `p${++n}` } };
    const res = await graph.invoke({}, cfg); for (const id of seen) { R.on(id); await hold(7); if (id !== 'ask') R.off(id); } if (!R.root.isConnected) return; seen.length = 0; const q = res.__interrupt__[0].value; field.value = q.title; field.disabled = false; paper.hidden = false; await press(paper, -0.6); s.say(`LangGraph has stopped and asks: “${q.question}” Nothing runs now. Stamp it, or change the headline first.`); [yes, no].forEach((b) => { b.disabled = false; });
    for (const t of ['00:35', '01:50', '02:40', '03:55']) { if (!paper.isConnected || yes.disabled) return; await hold(9); if (yes.disabled) return; clock.textContent = t; }
  };
  const sign = async (ok) => {
    [yes, no].forEach((b) => { b.disabled = true; }); const { Command } = await lib(), seen = start.seen, first = 'THE SUN IS GONE', title = field.value.trim() || first; field.disabled = true; const m = paper.querySelector('.mark'); m.textContent = ok ? 'YES' : 'NO'; m.className = `mark ${ok ? 'yes' : 'no'}`; play(ok ? 'good' : 'bad'); await press(m, -9); const res = await graph.invoke(new Command({ resume: { ok, title } }), cfg); for (const id of seen) { R.on(id); await hold(7); R.off(id); } if (!R.root.isConnected) return; if (ok) flutterAt(R.cards.print, 9, 0.8); busy = false; go.disabled = false; go.textContent = 'Another page';
    s.say(ok ? `Printed: “${res.out}”${title !== first ? ', with your change' : ''}. Look at the desk: its room worked **twice**. When the answer came, it started from the top.` : 'Refused. Nothing was printed. The room worked **twice** anyway: once to ask, and once to hear your answer.');
  };
  const go = btn('Send a page', () => start().catch((e) => { console.error(e); s.say('LangGraph didn’t load. Please reload the page.'); }), 'go'), yes = btn('Stamp: YES', () => sign(true), 'go'), no = btn('Stamp: NO', () => sign(false), 'quiet'); [yes, no].forEach((b) => { b.disabled = true; });
  return h('div', { class: 'nw-desk' }, R.root, bar(go), paper, bar(yes, no), s.root);
}

/* ---------- the game: strips, scissors, and the real thing ---------- */
const JOB = { send: ['Send Paula a letter', 'send_letter()'], bold: ['Wait for Mrs. Bold', 'interrupt("Mrs. Bold?")'], otto: ['Wait for Otto', 'interrupt("Otto?")'], print: ['Write it into the page', 'add_to_page()'] };
// runs the strips in the real LangGraph. says: what the people answer. Returns what happened, in order
export async function real(groups, answers) {
  const { StateGraph, Annotation, START, END, MemorySaver, interrupt, Command } = await lib(), log = [], g = new StateGraph(Annotation.Root({ no: Annotation(), k: Annotation() }));
  groups.forEach((list, k) => { g.addNode(`room${k}`, (s) => { if (s.no) return {}; log.push(['room', k]); for (const j of list) { if (j === 'bold' || j === 'otto') { log.push(['ask', j]); const a = interrupt(j); log.push(['heard', j, a]); if (a === 'no') return { no: true }; } else log.push(['do', j]); } return { k }; }); g.addEdge(k ? `room${k - 1}` : START, `room${k}`); }); g.addEdge(`room${groups.length - 1}`, END);
  const G = g.compile({ checkpointer: new MemorySaver() }), c = { configurable: { thread_id: 'x' } }; let res = await G.invoke({}, c), n = 0; while (res.__interrupt__?.length && n++ < 6) { log.push(['pause', res.__interrupt__[0].value]); res = await G.invoke(new Command({ resume: answers[res.__interrupt__[0].value] }), c); } return log;
}
function letters(api) {
  const r = rounds(api, 3), NIGHTS = [
    { name: 'Night 1: two letters', text: 'Paula got the same letter twice. That’s the room. Change the order so that she gets **exactly one letter, and only if Mrs. Bold says yes**.', list: ['send', 'bold', 'print'], people: ['bold'], want: ['One letter if she says yes', 'No letter if she says no'], ok: (yes, no) => [cnt(yes) === 1 && after(yes, 'bold'), cnt(no) === 0], hint: (yes, no) => (cnt(yes) > 1 ? 'The room started again after the signature, and the letter was sent a second time.' : cnt(no) ? 'She said no, and Paula got a letter anyway.' : 'Look at the order again.'), good: 'The letter comes after the signature. The room still starts twice, but the letter only leaves once.' },
    { name: 'Night 2: tell her at once', text: 'Now it’s different: Paula should get a letter **right away** (“We’re checking your story”), **before** Mrs. Bold signs. But still only one. Tap the dashed lines if you want to cut the room.', list: ['bold', 'send', 'print'], people: ['bold'], want: ['One letter if she says yes', 'One letter if she says no', 'It leaves before the signature'], ok: (yes, no) => [cnt(yes) === 1, cnt(no) === 1, before(yes, 'bold') && before(no, 'bold')], hint: (yes, no) => (cnt(yes) > 1 ? 'Two letters! What stands before the question runs again, as long as it’s in the same room.' : !before(yes, 'bold') ? 'The letter only left after the signature.' : 'Look at the order again.'), good: 'A room of its own for the letter. It’s finished and on the pile, so it never runs again.' },
    { name: 'Night 3: two signatures', text: 'Mrs. Bold and Otto both have to sign. Paula’s letter should leave **after Mrs. Bold’s yes** and **before Otto’s**. Exactly once, of course.', list: ['bold', 'otto', 'send', 'print'], people: ['bold', 'otto'], want: ['One letter if both say yes', 'No letter if Mrs. Bold says no', 'It leaves between the two signatures'], ok: (yes, no) => [cnt(yes) === 1, cnt(no) === 0, after(yes, 'bold') && before(yes, 'otto')], hint: (yes) => (cnt(yes) > 1 ? 'Otto’s answer made the whole room start again, with the letter in it.' : 'The letter has to stand between the two questions.'), good: 'After every answer the room starts from the top. The cut protects what’s already done.' },
  ];
  const cnt = (l) => l.filter((x) => x[0] === 'do' && x[1] === 'send').length, at = (l, f) => l.findIndex(f), first = (l) => at(l, (x) => x[0] === 'do' && x[1] === 'send'), after = (l, who) => first(l) > at(l, (x) => x[0] === 'heard' && x[1] === who), before = (l, who) => { const a = at(l, (x) => x[0] === 'heard' && x[1] === who); return first(l) >= 0 && (a < 0 || first(l) < a); };
  const night = (n) => {
    const N = NIGHTS[n]; r.part(n + 1, N.name, N.text); let falls = 0, busy = false; const cuts = new Set(), slots = N.list.map((_, i) => ({ id: `s${i}`, el: h('div', { class: 'spot' }), label: `Place ${i + 1}` })), book = h('ol', { class: 'nw-script no-voice' }), snips = [], out = slip(), wish = h('ul', { class: 'nw-wish no-voice' }, N.want.map((t) => h('li', { text: t }))), tape = h('ol', { class: 'nw-tape no-voice' }), reset = () => { out.hide(); tape.replaceChildren(); [...wish.children].forEach((l) => { l.className = ''; }); };
    slots.forEach((s, i) => { book.append(h('li', { class: 'job' }, s.el)); if (i < slots.length - 1) { const b = h('button', { type: 'button', class: 'snip', 'aria-pressed': 'false', 'aria-label': `Cut the room after place ${i + 1}`, onclick: () => { if (busy) return; if (cuts.has(i)) cuts.delete(i); else cuts.add(i); b.setAttribute('aria-pressed', String(cuts.has(i))); b.parentElement.classList.toggle('cut', cuts.has(i)); b.lastChild.textContent = cuts.has(i) ? 'next room' : 'cut here'; play('tap'); reset(); } }, h('i'), h('em', { text: 'cut here' })); snips.push(b); book.append(h('li', { class: 'line' }, b)); } });
    const P = pieces({ pieces: N.list.map((id) => ({ id, cls: `strip ${id}`, node: [h('span', { text: JOB[id][0] }), h('code', { text: JOB[id][1] })] })), slots, change: reset }); N.list.forEach((id, i) => P.put(id, `s${i}`, true));
    const show = async (title, log) => { const li = h('li', {}, h('b', { text: title })), line = h('div'); li.append(line); tape.append(li); for (const [k, a, b] of log) { const t = k === 'room' ? `room ${a + 1}` : k === 'ask' ? null : k === 'pause' ? 'stops and waits' : k === 'heard' ? `${a === 'bold' ? 'Mrs. Bold' : 'Otto'}: ${b}` : a === 'send' ? 'letter to Paula' : 'into the page'; if (!t) continue; const e = h('span', { class: k === 'do' && a === 'send' ? 'mail' : k, text: t }); line.append(e); play('tap'); await press(e, 0); if (k === 'pause') await hold(3); if (!line.isConnected) return; } };
    const go = btn('Run it twice: yes and no', async () => {
      if (busy) return; busy = true; go.disabled = true; P.lock(true); reset(); const order = P.order(), groups = [[]]; order.forEach((j, i) => { groups.at(-1).push(j); if (cuts.has(i)) groups.push([]); }); const yes = await real(groups, { bold: 'yes', otto: 'yes' }), no = await real(groups, { bold: 'no', otto: 'yes' }); if (!book.isConnected) return; await show(N.people.length > 1 ? 'Both say yes' : 'Mrs. Bold says yes', yes); await show('Mrs. Bold says no', no); if (!book.isConnected) return; const marks = N.ok(yes, no); [...wish.children].forEach((l, i) => { l.className = marks[i] ? 'yes' : 'no'; });
      if (marks.every(Boolean)) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(tape, 9, 0.8); r.say(N.good); if (n < 2) r.next('Next night', () => night(n + 1)); else r.next('Finish', () => r.end(9, 'One letter, always!', 'Paula is happy', 'An answer makes the room start again from the top. What may happen only once goes after the question, or into a room of its own.')); return; }
      falls++; r.wrong(); await tremble(tape, 4, 4); out.show(`${cnt(yes)} ${cnt(yes) === 1 ? 'letter' : 'letters'} with yes, ${cnt(no)} with no`, N.want[marks.indexOf(false)] + '? Not yet.', N.hint(yes, no)); busy = false; go.disabled = false; P.lock(false);
    }, 'go'); r.show(h('div', { class: 'nw-lay' }, wish, book, bar(go), tape, out.root)); r.stage.solve = (order, cut = []) => { order.forEach((id, i) => P.put(id, `s${i}`, true)); snips.forEach((b, i) => { if (cut.includes(i) !== cuts.has(i)) b.click(); }); go.click(); };
  };
  night(0);
}
