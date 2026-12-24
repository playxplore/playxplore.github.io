// LangChain & LangGraph, level 8: nodes, edges and conditional edges. Every trip of the capsule is a real run of LangGraph (js/news/board.js).
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, wait, T, P, strip, play, flutterAt } from '../parts.js';
import { board, codeOf, lib } from '../board.js';
import { pic, room, pipe, capsule, lever, tag, stamp, cross, C } from '../draw.js';

const DOOR = { id: 'start', name: 'Front door', pic: 'desk', kind: 'start' }, PRESS = { id: 'end', name: 'The press', pic: 'boss', kind: 'end' };
const TRUE = [['yes', 'It’s true'], ['no', 'It’s not true']];
// the rooms of the first two boards. wide and tall: where they stand on a PC and on a phone
export const LINE = [{ ...DOOR, wide: [85, 270], tall: [300, 88] }, { id: 'read', name: 'Read it', pic: 'backlight', wide: [290, 270], tall: [300, 304] }, { id: 'check', name: 'Check it', pic: 'check', wide: [497, 270], tall: [300, 592], cases: TRUE, asks: 'ok', rule: ['is_it_true', 'isItTrue'] }, { id: 'write', name: 'Write it', pic: 'writers', wide: [706, 128], tall: [150, 838] }, { id: 'basket', name: 'Wastebasket', pic: 'basket', wide: [740, 424], tall: [450, 838] }, { ...PRESS, wide: [913, 128], tall: [150, 1052] }];
const WAY = [{ from: 'start', to: 'read' }, { from: 'read', to: 'check' }, { from: 'check', to: 'write', when: 'yes' }, { from: 'check', to: 'basket', when: 'no' }, { from: 'write', to: 'end' }];
const TIPS = [{ text: 'The hole is perfectly round.', ok: 'yes', want: 'end' }, { text: 'The moon ate the sun. I saw it.', ok: 'no', want: 'basket' }, { text: 'I found a strip of gold paper on my balcony.', ok: 'yes', want: 'end' }];

export async function build(root) {
  lib().catch(() => {});      // 370 KB, on its way while you read
  root.append(top('tubes', { title: ['Which', 'tube?'], lede: 'Three readers have sent tips. The house is full of tubes, and at every fork somebody has to decide: to the typewriter, or into the wastebasket?', who: ['ida', 'Ida Italic'], quote: 'One of them is nonsense. Guess what happens if we print it.', inside: tryIt() }), sheet(
    newWords('graph app', 'graph node', 'graph edge', 'conditional edge', 'graph state'), movie('tubes', 19),
    block('An app is a house with tubes', ['With LangGraph you don’t write one long program. You build [[graph node|rooms]] and lay [[graph edge|tubes]] between them. LangGraph carries the capsule from room to room, and in it lies everything the app knows so far. A plan like this is called a [[graph app|graph]].'], flow('The three parts of a graph', [
      ['A room does one thing. That’s a **node**', pic('A room with a typewriter', room(150, 78, 'writers', 'write', 128))],
      ['A tube always leads to the same room. That’s an **edge**', pic('A tube between two rooms', pipe('M96 80C140 80 160 80 206 80') + room(62, 80, 'desk', 'read', 78) + room(240, 80, 'writers', 'write', 78) + capsule(152, 80))],
      ['A switch looks first. That’s a **conditional edge**', pic('A switch between two tubes', pipe('M92 86C140 86 150 42 212 42') + pipe('M92 86C140 86 150 130 212 130') + room(58, 86, 'check', 'check', 74) + room(246, 42, 'writers', '', 66) + room(246, 130, 'basket', '', 66) + lever(136, 82) + tag(172, 30, 'true', false, 15) + tag(170, 146, 'not true', false, 15))],
    ])),
    game({ id: 'tubes-lay', title: 'Lay the tubes', how: 'Three nights, three houses. Lay the tubes so that every letter ends up in the right place. Then LangGraph takes over, and it does exactly what you built.', start: lay }),
    block('The same thing in code', ['Every room is a plain function. It gets the folder and hands back what it changed. The switch is a function too, a [[routing function]]: it doesn’t change anything, it only returns the name of the way.'], code({
      py: `from langgraph.graph import StateGraph, START, END

# a room: does one thing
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

# checks the tubes, then the first capsule starts
graph = builder.compile()
graph.invoke({"tip": "The hole is perfectly round."})`,
      ts: `import { StateGraph, START, END } from "@langchain/langgraph";

// a room: does one thing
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
    }, 'newsroom'), T('`START` is the front door, `END` is the press. [[compile|Compiling]] tests the tubes before the first capsule. There’s also a second way: a room can return `Command(goto="write")` and choose the next room itself. That’s handy when the room that knows the answer should also decide.')),
    block('What LangGraph notices, and what it doesn’t', ['These are real messages from the version that runs on this page. The dangerous line is the last but one: two open tubes are allowed, so nobody warns you.'], table(['What you built', 'What LangGraph does'], [
      ['A room that no tube leads to', 'Stops at once: `Node "write" is not reachable.`'], ['A switch returns a name without a tube', 'Stops in the middle of the trip: `Branch condition returned unknown or null destination`'], ['A circle without a way out', 'Goes round until the limit, then stops: `Recursion limit … reached without hitting a stop condition.`'], ['Two tubes from one room, no switch', 'Sends the capsule through **both**. No error'], ['A room without a tube that leads on', 'The trip simply ends there. No error'],
    ])),
    block('Three quick questions', null, questions('tubes', [
      { q: 'A tip arrives at a room with two open tubes and no switch. What happens?', a: 2, pic: pic('Two open tubes', pipe('M92 86C140 86 150 42 212 42') + pipe('M92 86C140 86 150 130 212 130') + room(58, 86, 'check', 'check', 74) + room(246, 42, 'writers', '', 66) + room(246, 130, 'basket', '', 66) + capsule(150, 60, -34) + capsule(150, 112, 34)), o: ['LangGraph picks the better one', 'It takes the first tube', 'Both rooms get it'], why: 'An edge is always open. If only one way is right, you need a conditional edge.' },
      { q: 'What does the function behind a switch return?', a: 0, pic: pic('A switch with a sign', lever(112, 100, 34) + tag(196, 74, 'no', true, 34) + pipe('M20 140C100 140 180 140 280 140')), o: ['The name of the way', 'The finished article', 'Everything in the folder'], why: 'It only looks and points. The rooms do the work.' },
      { q: 'A postcard arrives, but your switch only knows tips and adverts. What saves you?', a: 1, pic: pic('A postcard in front of a closed switch', room(62, 84, 'desk', 'sort', 78) + tag(150, 60, 'postcard?', false, 20) + stamp(222, 112, 'NO TUBE') + cross(262, 40, 0.8)), o: ['A bigger model', 'A tube for “anything else”', 'A second press'], why: 'Sooner or later something comes that nobody thought of. Give it a way, even if it’s only the wastebasket.' },
    ])),
    source('In this level it’s fixed which tips are true. In a real newsroom, a person, a search or a language model would find out. Every trip of the capsule is a real run of LangGraph in your browser.')));
}

/* the first board: one house, three ways to set the fork */
function tryIt() {
  const b = board({ rooms: LINE, links: WAY, switches: ['check'], label: 'The tubes from the front door to the press' }), says = h('p', { class: 'nw-says', role: 'status' }), say = (t) => says.replaceChildren(...T(t).childNodes); let mode = 'both', busy = false; const seen = new Set();
  const MODES = [['both', 'Leave both tubes open'], ['one', 'Always to the typewriter'], ['look', 'A switch that looks first']], set = () => { b.clean(); b.set(mode === 'one' ? WAY.filter((l) => l.to !== 'basket') : WAY, mode === 'look' ? ['check'] : [], mode === 'one' ? ['basket'] : []); cards.forEach((c) => c.querySelector('.nw-stamp')?.remove()); };
  const picks = MODES.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(k === mode), onclick: () => { if (busy) return; mode = k; picks.forEach((p, i) => p.setAttribute('aria-pressed', String(MODES[i][0] === k))); play('tap'); set(); say('Now send a tip.'); } }, t));
  const cards = TIPS.map((tip, i) => h('button', { type: 'button', class: 'nw-tip', onclick: () => send(i) }, h('small', { text: `Tip ${i + 1}` }), h('span', { text: `“${tip.text}”` })));
  const send = async (i) => {
    if (busy) return; busy = true; const tip = TIPS[i], c = cards[i]; c.querySelector('.nw-stamp')?.remove(); cards.forEach((x) => { x.disabled = true; }); picks.forEach((x) => { x.disabled = true; }); say('LangGraph is on its way …'); const r = await b.send(tip); if (!b.root.isConnected) return; busy = false; cards.forEach((x) => { x.disabled = false; }); picks.forEach((x) => { x.disabled = false; });
    if (r.error) { console.error(r.error); return say(`LangGraph didn’t load or stopped: ${r.error.message.split('\n')[0]}`); } const printed = r.ends.includes('end'), thrown = r.ends.includes('basket'), good = r.ends.length === 1 && r.ends[0] === tip.want; c.append(h('em', { class: `nw-stamp ${good ? '' : 'bad'}`, text: printed && thrown ? 'Both!' : printed ? 'Printed' : 'Thrown away' })); play(good ? 'good' : 'bad'); if (good) flutterAt(b.tiles[tip.want], 8, 0.8); seen.add(`${mode}${i}`);
    say(printed && thrown ? 'It went through **both** tubes. It’s being printed, and it’s in the wastebasket. LangGraph doesn’t mind: two open tubes mean two copies.' : mode === 'one' ? (good ? 'Printed, and it’s true. But this tube prints everything. Try tip 2.' : 'Nonsense on the front page! A fixed tube never looks inside the capsule.') : `${tip.ok === 'yes' ? 'It’s true, so it goes to the typewriter and to the press.' : 'It’s nonsense, so it lands in the wastebasket.'} ${[0, 1, 2].every((k) => seen.has(`look${k}`)) ? 'All three are where they belong. That’s a conditional edge.' : 'The switch looked first.'}`);
  };
  set(); say('Two tubes leave the room “Check it”. At the moment both are open. Send a tip and watch.');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': 'What happens at the fork?' }, h('small', { text: 'What happens at the fork?' }), h('div', {}, picks)), b.root, h('div', { class: 'nw-tips' }, cards), says);
}

/* the game: three houses */
const R1 = [{ ...DOOR, wide: [110, 270], tall: [300, 110] }, { id: 'read', name: 'Read it', pic: 'backlight', wide: [370, 170], tall: [180, 390] }, { id: 'write', name: 'Write it', pic: 'writers', wide: [630, 370], tall: [420, 690] }, { ...PRESS, wide: [885, 250], tall: [300, 1000] }];
const R3 = [{ ...DOOR, wide: [95, 270], tall: [300, 100] }, { id: 'sort', name: 'Sort it', pic: 'folder', wide: [330, 270], tall: [300, 362], cases: [['tip', 'A tip'], ['ad', 'An advert'], ['other', 'Anything else']], asks: 'kind', rule: ['what_kind', 'whatKind'] }, { id: 'write', name: 'Write it', pic: 'writers', wide: [615, 100], tall: [112, 660] }, { id: 'ads', name: 'Advert desk', pic: 'frame', wide: [640, 270], tall: [316, 700] }, { id: 'basket', name: 'Wastebasket', pic: 'basket', wide: [615, 442], tall: [488, 890] }, { ...PRESS, wide: [893, 180], tall: [170, 1020] }];
function lay(api) {
  const r = rounds(api, 3), NAMES = { end: 'the press', basket: 'the wastebasket' };
  const house = (n, title, text, rooms, letters, { win, after, points, late = [], away = [] }) => {
    r.part(n, title, text); const hint = h('p', { class: 'nw-hint', role: 'status' }), slip = h('div', { class: 'nw-slip', hidden: true }), page = code({ py: '', ts: '' }, 'What you’re building'), post = h('ul', { class: 'nw-post no-voice' }); let falls = 0, list = [...letters], busy = false;
    const b = board({ rooms, edit: true, label: `${title}. Tap a room, then the room the tube should lead to`, away, change: () => { slip.hidden = true; page.show(codeOf(b)); } }); b.hint = (t) => { hint.textContent = t; };
    const cards = () => post.replaceChildren(...list.map((l) => (l.el = h('li', {}, h('small', { text: l.label }), h('span', { text: `“${l.text}”` }), h('b', { text: l.brings ? 'belongs in no paper' : `should reach ${NAMES[l.want]}` }))))), tell = (head, body, bad = true) => { slip.hidden = false; slip.classList.toggle('good', !bad); slip.replaceChildren(h('small', { text: head[0] }), h('code', { text: head[1] }), T(body)); };
    const send = async () => {
      if (busy) return; busy = true; go.disabled = again.disabled = true; b.root.inert = true; b.hint(''); slip.hidden = true; list.forEach((l) => l.el.querySelector('.nw-stamp')?.remove()); let ok = true;
      for (const l of list) { l.el.classList.add('on'); const x = await b.send(l); l.el.classList.remove('on'); if (!b.root.isConnected) return; const good = !x.error && x.ends.length === 1 && x.ends[0] === l.want; l.el.append(h('em', { class: `nw-stamp ${good ? '' : 'bad'}`, text: x.error ? 'Stopped' : good ? 'Right' : 'Wrong' })); if (good) { r.right(); flutterAt(b.tiles[l.want === 'end' ? 'end' : l.want], 6, 0.7); await wait(260); continue; } ok = false; r.wrong(); falls++; why(x, l); if (l.brings) { b.bring(l.brings); r.say(l.then); slip.hidden = false; } break; }
      busy = false; b.root.inert = false; go.disabled = again.disabled = false; if (!ok) return;
      if (late.length) { const [l] = late.splice(0, 1); list = [...list, l]; cards(); l.el.classList.add('new'); r.say(l.says); go.textContent = 'Send all letters again'; return; }
      r.add(Math.max(1, points - Math.max(0, falls - (after ? 1 : 0)))); r.say(win); b.root.inert = true; r.next(n < 3 ? 'Next night' : 'Finish', next[n]);
    };
    const nameOf = (id) => rooms.find((x) => x.id === id)?.name, why = (x, l) => {
      if (x.error) { const m = x.error.message.split('\n')[0], start = !b.links.some((k) => k.from === 'start'); return tell(['LangGraph says', m], x.error.name === 'UnreachableNodeError' ? (start ? 'Nothing leads in from the front door yet. Tap “Front door”, then the first room.' : `No tube leads to “${nameOf(x.lost) || 'one room'}”. LangGraph checks that before the first capsule starts.`) : /Branch|destination/.test(m) ? 'The switch looked at this letter and found no tube with a fitting sign. Where should it go?' : /Recursion/.test(m) ? 'The capsule went round and round. Somewhere it needs a way out.' : 'Something in the tubes doesn’t fit yet.'); }
      const at = x.ends.map((e) => NAMES[e] || `“${nameOf(e)}”`); if (x.ends.length > 1) return tell(['No error, but', `This letter ended in ${at.join(' and in ')}.`], 'Two tubes from one room are both open, so a copy goes through each. If only one way is right, add a switch.'); const e = x.ends[0]; if (e !== 'end' && e !== 'basket') return tell(['No error, but', `The trip ended in ${at[0]}.`], 'No tube leads on from there. LangGraph thinks you wanted it that way.'); tell(['No error, but', `This letter ended in ${at[0]}. It should reach ${NAMES[l.want]}.`], b.switches.length ? 'Look at the signs on your switch. Tap a sign to change it.' : 'A fixed tube never looks inside. You need a switch.');
    };
    const go = btn(letters.length > 1 ? 'Send the letters' : 'Send the letter', send, 'go'), again = btn('Take all tubes away', () => { b.clean(); b.set([]); b.hint(''); }, 'quiet'); cards(); page.show(codeOf(b)); r.show(h('div', { class: 'nw-lay' }, post, b.root, hint, h('div', { class: 'row' }, go, again), slip, page)); b.hint('Tap a room, then tap the room where the tube should end. With a mouse you can also pull.');
    r.stage.solve = (links, sw) => { b.set(links, sw); return send(); };      // for tests
  };
  const next = { 1: () => two(), 2: () => three(), 3: () => r.end(8, 'The tubes run like clockwork!', 'Every letter has arrived', 'Rooms do the work, tubes fix the way, and a switch looks before it sends. And there’s always a way for the letter nobody expected.') };
  const one = () => house(1, 'Night 1: a straight way', 'One letter, and it’s true. It has to be read, then written up, and then printed. Lay three tubes from the front door to the press.', R1, [{ label: 'Letter', text: 'The hole is perfectly round.', ok: 'yes', want: 'end' }], { win: 'Printed! Three edges, and LangGraph carried the letter all the way. Below you see the code you’ve just built.', points: 2 });
  const two = () => house(2, 'Night 2: true or not?', 'Now two letters come in, and only one is true. The room “Check it” finds out which. True letters must reach the press, all others the wastebasket.', LINE, [{ label: 'Letter 1', text: 'I found a strip of gold paper on my balcony.', ok: 'yes', want: 'end' }, { label: 'Letter 2', text: 'The sun is in my fridge.', ok: 'no', want: 'basket' }], { win: 'That’s a conditional edge: the same room, two ways, and a small function that decides.', points: 3 });
  const three = () => house(3, 'Night 3: a full letter box', 'Tips and adverts are mixed up. Tips go to “Write it”, adverts to the “Advert desk”, and both get printed.', R3, [{ label: 'Letter 1', text: 'Somebody bought very big scissors yesterday.', kind: 'tip', want: 'end' }, { label: 'Letter 2', text: 'Lamps, now half price!', kind: 'ad', want: 'end' }], { win: 'Now the house survives a letter that nobody planned for. In real apps, that’s the most important tube of all.', points: 3, after: true, away: ['basket'], late: [{ brings: 'basket', then: 'The postcard is stuck in “Sort it”. Otto has just carried a **wastebasket** into the house. Give your switch one more tube, for anything else.', label: 'Letter 3', text: 'Greetings from the edge of the page!', kind: 'postcard', want: 'basket', says: 'Both are printed! But wait, one more letter falls through the slot: a **postcard**. It’s neither a tip nor an advert. What will your switch do with it?' }] });
  one();
}
