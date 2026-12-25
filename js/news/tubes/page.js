// LangChain & LangGraph, level 8: nodes, edges and conditional edges. Every trip of the capsule is a real run of LangGraph (js/news/board.js).
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, wait, T, P, strip, play, flutterAt } from '../parts.js';
import { board, codeOf, lib } from '../board.js';
import { pic, room, pipe, capsule, lever, tag, stamp, cross, C } from '../draw.js';

const DOOR = { id: 'start', name: 'START', pic: 'desk', kind: 'start' }, PRESS = { id: 'end', name: 'END: printed', pic: 'boss', kind: 'end' };
const TRUE = [['yes', 'It’s true'], ['no', 'It’s not true']];
// the rooms of the first two boards. wide and tall: where they stand on a PC and on a phone
export const LINE = [{ ...DOOR, wide: [85, 270], tall: [300, 88] }, { id: 'read', name: 'Read it', pic: 'backlight', wide: [290, 270], tall: [300, 304] }, { id: 'check', name: 'Check it', pic: 'check', wide: [497, 270], tall: [300, 592], cases: TRUE, asks: 'ok', rule: ['is_it_true', 'isItTrue'] }, { id: 'write', name: 'Write it', pic: 'writers', wide: [706, 128], tall: [150, 838] }, { id: 'basket', name: 'Wastebasket', pic: 'basket', wide: [740, 424], tall: [450, 838] }, { ...PRESS, wide: [913, 128], tall: [150, 1052] }];
const WAY = [{ from: 'start', to: 'read' }, { from: 'read', to: 'check' }, { from: 'check', to: 'write', when: 'yes' }, { from: 'check', to: 'basket', when: 'no' }, { from: 'write', to: 'end' }];
const TIPS = [{ text: 'The hole is perfectly round.', ok: 'yes', want: 'end' }, { text: 'The moon ate the sun. I saw it.', ok: 'no', want: 'basket' }, { text: 'I found a strip of gold paper on my balcony.', ok: 'yes', want: 'end' }];

export async function build(root) {
  lib().catch(() => {});      // 370 KB, on its way while you read
  root.append(top('tubes', { title: ['Nodes', 'and edges'], lede: 'An app in LangGraph is a graph. **Nodes** are its steps, and **edges** say which step comes next.', who: ['ida', 'Ida Italic'], quote: 'First check it, then decide. Not everything belongs in the paper.', brief: [
    ['What does it do?', 'A **node** is one step, written as a normal function. An **edge** leads from one node to the next. A **conditional edge** looks at the state and chooses the next node, like an `if`.'],
    ['Why do we use it?', 'You see at a glance what your app does and in which order. You can change the order without touching the steps. And LangGraph always knows where it is, so it can save and go on.'],
    ['How do we use it?', '`add_node` for every step, `add_edge` for a fixed connection, `add_conditional_edges` for a choice. It begins at `START` and stops at `END`. Then `compile()` it and call `invoke()`.'],
  ], tryit: 'Three messages come in, and one of them is nonsense. After the node “Check it” there are two edges: one to “Write it”, one to the wastebasket. Who decides which one is used?', inside: tryIt() }), sheet(
    newWords('graph app', 'graph node', 'graph edge', 'conditional edge', 'graph state'), movie('tubes', 35),
    block('Your app as a plan', ['With LangGraph you don’t write one long program. You write small steps, called [[graph node|nodes]], and connect them with [[graph edge|edges]]. LangGraph starts one node after the other and hands each one the state, which is everything the app knows so far. The whole plan is called a [[graph app|graph]]. In our pictures, a node is a room and an edge is a tube.'], flow('The three parts of a graph', [
      ['A **node** does one thing. It’s a normal function', pic('A node', room(150, 78, 'writers', 'write', 128))],
      ['An **edge** always leads to the same node', pic('An edge between two nodes', pipe('M96 80C140 80 160 80 206 80') + room(62, 80, 'desk', 'read', 78) + room(240, 80, 'writers', 'write', 78) + capsule(152, 80))],
      ['A **conditional edge** looks at the state first, then it chooses the next node', pic('A conditional edge with two ways', pipe('M92 86C140 86 150 42 212 42') + pipe('M92 86C140 86 150 130 212 130') + room(58, 86, 'check', 'check', 74) + room(246, 42, 'writers', '', 66) + room(246, 130, 'basket', '', 66) + lever(136, 82) + tag(172, 30, 'true', false, 15) + tag(170, 146, 'not true', false, 15))],
    ])),
    game({ id: 'tubes-lay', title: 'Connect the nodes', how: 'Three parts, three graphs. Connect the nodes so that every message ends up in the right place. Then the real LangGraph runs exactly what you built.', start: lay }),
    block('The same thing in code', ['Every node is a normal function. It gets the state and returns what it changed. A conditional edge uses a function too, a [[routing function]]: it changes nothing, it only returns the name of the next node.'], code({
      py: `from langgraph.graph import StateGraph, START, END

# a node: does one thing
def check(state):
    return {"true": looks_true(state["tip"])}

# a switch: only says which way
def is_it_true(state):
    return "yes" if state["true"] else "no"

builder = StateGraph(State)
builder.add_node("check", check)
builder.add_node("write", write)
builder.add_node("basket", basket)

builder.add_edge(START, "check")
builder.add_conditional_edges("check", is_it_true, {
    "yes": "write",
    "no": "basket",
})
builder.add_edge("write", END)

# checks the plan and makes it runnable
graph = builder.compile()
graph.invoke({"tip": "The hole is perfectly round."})`,
      ts: `import { StateGraph, START, END } from "@langchain/langgraph";

// a node: does one thing
const check = (state) =>
  ({ true: looksTrue(state.tip) });

// a switch: only says which way
const isItTrue = (state) =>
  state.true ? "yes" : "no";

const graph = new StateGraph(State)
  .addNode("check", check)
  .addNode("write", write)
  .addNode("basket", basket)
  .addEdge(START, "check")
  .addConditionalEdges("check", isItTrue, {
    yes: "write",
    no: "basket",
  })
  .addEdge("write", END)
  .compile();

await graph.invoke({ tip: "The hole is perfectly round." });`,
    }, 'newsroom'), T('`START` is where the graph begins, and `END` is where it stops. [[compile|`compile()`]] checks your plan and makes it runnable. There’s also a second way to choose: a node can return `Command(goto="write")`. That’s handy if the node that knows the answer should also decide where to go.')),
    block('What LangGraph notices, and what it doesn’t', ['These are real messages from the version that runs on this page. Look at the last but one: two normal edges from one node are allowed, so nobody warns you.'], table(['What you built', 'What LangGraph does'], [
      ['A node that no edge leads to', 'Stops at once: `Node "write" is not reachable.`'], ['A conditional edge returns a name that doesn’t exist', 'Stops in the middle of the run: `Branch condition returned unknown or null destination`'], ['A loop without a way out', 'Runs until the limit, then stops: `Recursion limit … reached without hitting a stop condition.`'], ['Two normal edges from one node', 'Runs **both** next nodes. No error'], ['A node without an edge that leads on', 'The run simply ends there. No error'],
    ])),
    interviewed('tubes'), block('Three quick questions', null, questions('tubes', [
      { q: 'Two normal edges leave a node. There’s no conditional edge. What happens?', a: 2, pic: pic('Two edges', pipe('M92 86C140 86 150 42 212 42') + pipe('M92 86C140 86 150 130 212 130') + room(58, 86, 'check', 'check', 74) + room(246, 42, 'writers', '', 66) + room(246, 130, 'basket', '', 66) + capsule(150, 60, -34) + capsule(150, 112, 34)), o: ['LangGraph picks the better one', 'It takes the first edge', 'Both next nodes run'], why: 'A normal edge is always used. If only one way is right, you need a conditional edge.' },
      { q: 'What does the function behind a conditional edge return?', a: 0, pic: pic('A conditional edge with a name', lever(112, 100, 34) + tag(196, 74, 'no', true, 34) + pipe('M20 140C100 140 180 140 280 140')), o: ['The name of the next node', 'The finished article', 'The whole state'], why: 'It only decides where to go. The nodes do the work.' },
      { q: 'Your conditional edge knows two kinds: tips and adverts. Now a greeting card comes in. What saves you?', a: 1, pic: pic('A message that fits nowhere', room(62, 84, 'desk', 'sort', 78) + tag(150, 60, 'postcard?', false, 20) + stamp(222, 112, 'NO EDGE') + cross(262, 40, 0.8)), o: ['A bigger model', 'A third way for “anything else”', 'A second `END`'], why: 'Sooner or later something comes that nobody thought of. Give it a way, even if it only leads to the wastebasket.' },
    ])),
    source('In this level it’s fixed which messages are true. In a real app, a person, a search or a language model would find out. Every run is a real run of LangGraph in your browser.')));
}

/* the first board: one house, three ways to set the fork */
function tryIt() {
  const b = board({ rooms: LINE, links: WAY, switches: ['check'], label: 'The edges from START to END' }), says = h('p', { class: 'nw-says', role: 'status' }), say = (t) => says.replaceChildren(...T(t).childNodes); let mode = 'both', busy = false; const seen = new Set();
  const MODES = [['both', 'Nobody: two normal edges'], ['one', 'Always “Write it”'], ['look', 'A conditional edge']], set = () => { b.clean(); b.set(mode === 'one' ? WAY.filter((l) => l.to !== 'basket') : WAY, mode === 'look' ? ['check'] : [], mode === 'one' ? ['basket'] : []); cards.forEach((c) => c.querySelector('.nw-stamp')?.remove()); };
  const picks = MODES.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(k === mode), onclick: () => { if (busy) return; mode = k; picks.forEach((p, i) => p.setAttribute('aria-pressed', String(MODES[i][0] === k))); play('tap'); set(); say('Now send a message.'); } }, t));
  const cards = TIPS.map((tip, i) => h('button', { type: 'button', class: 'nw-tip', onclick: () => send(i) }, h('small', { text: `Tip ${i + 1}` }), h('span', { text: `“${tip.text}”` })));
  const send = async (i) => {
    if (busy) return; busy = true; const tip = TIPS[i], c = cards[i]; c.querySelector('.nw-stamp')?.remove(); cards.forEach((x) => { x.disabled = true; }); picks.forEach((x) => { x.disabled = true; }); say('LangGraph is running …'); const r = await b.send(tip); if (!b.root.isConnected) return; busy = false; cards.forEach((x) => { x.disabled = false; }); picks.forEach((x) => { x.disabled = false; });
    if (r.error) { console.error(r.error); return say(`LangGraph didn’t load or stopped: ${r.error.message.split('\n')[0]}`); } const printed = r.ends.includes('end'), thrown = r.ends.includes('basket'), good = r.ends.length === 1 && r.ends[0] === tip.want; c.append(h('em', { class: `nw-stamp ${good ? '' : 'bad'}`, text: printed && thrown ? 'Both!' : printed ? 'Printed' : 'Thrown away' })); play(good ? 'good' : 'bad'); if (good) flutterAt(b.tiles[tip.want], 8, 0.8); seen.add(`${mode}${i}`);
    say(printed && thrown ? '**Both** nodes ran. The message gets printed, and it’s in the wastebasket. LangGraph doesn’t mind: two normal edges mean that both next nodes run.' : mode === 'one' ? (good ? 'Printed, and it’s true. But this edge prints everything. Try message 2.' : 'Nonsense on the front page! A normal edge never looks at the state.') : `${tip.ok === 'yes' ? 'It’s true, so the conditional edge chose “Write it”.' : 'It’s nonsense, so the conditional edge chose the wastebasket.'} ${[0, 1, 2].every((k) => seen.has(`look${k}`)) ? 'All three are where they belong. That’s what a conditional edge is for.' : 'The conditional edge looked at the state first.'}`);
  };
  set(); say('Two edges leave the node “Check it”. At the moment both are used. Send a message and watch.');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': 'Which edges leave “Check it”?' }, h('small', { text: 'Which edges leave “Check it”?' }), h('div', {}, picks)), b.root, h('div', { class: 'nw-tips' }, cards), says);
}

/* the game: three houses */
const R1 = [{ ...DOOR, wide: [110, 270], tall: [300, 110] }, { id: 'read', name: 'Read it', pic: 'backlight', wide: [370, 170], tall: [180, 390] }, { id: 'write', name: 'Write it', pic: 'writers', wide: [630, 370], tall: [420, 690] }, { ...PRESS, wide: [885, 250], tall: [300, 1000] }];
const R3 = [{ ...DOOR, wide: [95, 270], tall: [300, 100] }, { id: 'sort', name: 'Sort it', pic: 'folder', wide: [330, 270], tall: [300, 362], cases: [['tip', 'A tip'], ['ad', 'An advert'], ['other', 'Anything else']], asks: 'kind', rule: ['what_kind', 'whatKind'] }, { id: 'write', name: 'Write it', pic: 'writers', wide: [615, 100], tall: [112, 660] }, { id: 'ads', name: 'Do adverts', pic: 'frame', wide: [640, 270], tall: [316, 700] }, { id: 'basket', name: 'Wastebasket', pic: 'basket', wide: [615, 442], tall: [488, 890] }, { ...PRESS, wide: [893, 180], tall: [170, 1020] }];
function lay(api) {
  const r = rounds(api, 3), NAMES = { end: 'the end', basket: 'the wastebasket' };
  const house = (n, title, text, rooms, letters, { win, after, points, late = [], away = [] }) => {
    r.part(n, title, text); const hint = h('p', { class: 'nw-hint', role: 'status' }), slip = h('div', { class: 'nw-slip', hidden: true }), page = code({ py: '', ts: '' }, 'What you’re building'), post = h('ul', { class: 'nw-post no-voice' }); let falls = 0, list = [...letters], busy = false;
    const b = board({ rooms, edit: true, label: `${title}. Tap a node, then the node the edge should lead to`, away, change: () => { slip.hidden = true; page.show(codeOf(b)); } }); b.hint = (t) => { hint.textContent = t; };
    const cards = () => post.replaceChildren(...list.map((l) => (l.el = h('li', {}, h('small', { text: l.label }), h('span', { text: `“${l.text}”` }), h('b', { text: l.brings ? 'belongs in no paper' : `should reach ${NAMES[l.want]}` }))))), tell = (head, body, bad = true) => { slip.hidden = false; slip.classList.toggle('good', !bad); slip.replaceChildren(h('small', { text: head[0] }), h('code', { text: head[1] }), T(body)); };
    const send = async () => {
      if (busy) return; busy = true; go.disabled = again.disabled = true; b.root.inert = true; b.hint(''); slip.hidden = true; list.forEach((l) => l.el.querySelector('.nw-stamp')?.remove()); let ok = true;
      for (const l of list) { l.el.classList.add('on'); const x = await b.send(l); l.el.classList.remove('on'); if (!b.root.isConnected) return; const good = !x.error && x.ends.length === 1 && x.ends[0] === l.want; l.el.append(h('em', { class: `nw-stamp ${good ? '' : 'bad'}`, text: x.error ? 'Stopped' : good ? 'Right' : 'Wrong' })); if (good) { r.right(); flutterAt(b.tiles[l.want === 'end' ? 'end' : l.want], 6, 0.7); await wait(260); continue; } ok = false; r.wrong(); falls++; why(x, l); if (l.brings) { b.bring(l.brings); r.say(l.then); slip.hidden = false; } break; }
      busy = false; b.root.inert = false; go.disabled = again.disabled = false; if (!ok) return;
      if (late.length) { const [l] = late.splice(0, 1); list = [...list, l]; cards(); l.el.classList.add('new'); r.say(l.says); go.textContent = 'Send all messages again'; return; }
      r.add(Math.max(1, points - Math.max(0, falls - (after ? 1 : 0)))); r.say(win); b.root.inert = true; r.next(n < 3 ? 'Next part' : 'Finish', next[n]);
    };
    const nameOf = (id) => rooms.find((x) => x.id === id)?.name, why = (x, l) => {
      if (x.error) { const m = x.error.message.split('\n')[0], start = !b.links.some((k) => k.from === 'start'); return tell(['LangGraph says', m], x.error.name === 'UnreachableNodeError' ? (start ? 'No edge leaves `START` yet. Tap “START”, then the first node.' : `No edge leads to “${nameOf(x.lost) || 'one room'}”. LangGraph checks that before it starts.`) : /Branch|destination/.test(m) ? 'The conditional edge found no fitting way for this message. Where should it go?' : /Recursion/.test(m) ? 'It ran in circles. Somewhere it needs a way out.' : 'Something in your graph doesn’t fit yet.'); }
      const at = x.ends.map((e) => NAMES[e] || `“${nameOf(e)}”`); if (x.ends.length > 1) return tell(['No error, but', `This letter ended in ${at.join(' and in ')}.`], 'Two normal edges leave the same node, so both next nodes ran. If only one way is right, make it a conditional edge.'); const e = x.ends[0]; if (e !== 'end' && e !== 'basket') return tell(['No error, but', `The trip ended in ${at[0]}.`], 'No edge leads on from there, so the run ended. LangGraph thinks you wanted it that way.'); tell(['No error, but', `This letter ended in ${at[0]}. It should reach ${NAMES[l.want]}.`], b.switches.length ? 'Look at the names on your conditional edge. Tap one to change it.' : 'A normal edge never looks at the state. You need a conditional edge.');
    };
    const go = btn(letters.length > 1 ? 'Send the messages' : 'Send the message', send, 'go'), again = btn('Remove all edges', () => { b.clean(); b.set([]); b.hint(''); }, 'quiet'); cards(); page.show(codeOf(b)); r.show(h('div', { class: 'nw-lay' }, post, b.root, hint, h('div', { class: 'row' }, go, again), slip, page)); b.hint('Tap a node, then tap the node where the edge should end. With a mouse you can also pull.');
    r.stage.solve = (links, sw) => { b.set(links, sw); return send(); };      // for tests
  };
  const next = { 1: () => two(), 2: () => three(), 3: () => r.end(8, 'Your graph runs like clockwork!', 'Every message has arrived', 'Nodes do the work, edges fix the order, and a conditional edge looks at the state before it chooses. And there’s always a way for the message nobody expected.') };
  const one = () => house(1, 'Part 1: a straight line', 'One message, and it’s true. It has to be read, then written up, and then printed. Connect the nodes from `START` to `END` with three edges.', R1, [{ label: 'Letter', text: 'The hole is perfectly round.', ok: 'yes', want: 'end' }], { win: 'It works! Three edges, and LangGraph ran the nodes in your order. Below you see the code you’ve just built.', points: 2 });
  const two = () => house(2, 'Part 2: true or not?', 'Now two messages come in, and only one is true. The node “Check it” finds out which. True messages must reach `END`, all others the wastebasket.', LINE, [{ label: 'Message 1', text: 'I found a strip of gold paper on my balcony.', ok: 'yes', want: 'end' }, { label: 'Message 2', text: 'The sun is in my fridge.', ok: 'no', want: 'basket' }], { win: 'That’s a conditional edge: one node, two ways, and a small function that chooses.', points: 3 });
  const three = () => house(3, 'Part 3: something unexpected', 'Tips and adverts are mixed up. Tips go to “Write it”, adverts to “Do adverts”, and both end at `END`.', R3, [{ label: 'Message 1', text: 'Somebody bought very big scissors yesterday.', kind: 'tip', want: 'end' }, { label: 'Message 2', text: 'Lamps, now half price!', kind: 'ad', want: 'end' }], { win: 'Now your app survives a message that nobody planned for. In real apps, that’s the most important edge of all.', points: 3, after: true, away: ['basket'], late: [{ brings: 'basket', then: 'The card is stuck in “Sort it”. We’ve added a node, the **wastebasket**. Give your conditional edge a third way, for anything else.', label: 'Message 3', text: 'Greetings from the edge of the page!', kind: 'postcard', want: 'basket', says: 'Both are printed! But wait, one more message comes in: a **greeting card**. It’s neither a tip nor an advert. What will your conditional edge do with it?' }] });
  one();
}
