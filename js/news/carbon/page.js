// LangChain & LangGraph, level 13: checkpoints. The real LangGraph runs here with its own MemorySaver: every copy on the pile is one of its checkpoints.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, T, play, flutterAt, hold, press, tremble, wave, glue } from '../parts.js';
import { choice, says, bar, slip } from '../bits.js';
import { lib } from '../board.js';
import { pic, room, pipe, tag, cross } from '../draw.js';

/* ---------- a row of rooms with light, and the pile of copies ---------- */
const ROOMS = [['read', 'Read it', 'folder'], ['check', 'Check it', 'check'], ['write', 'Write it', 'writers'], ['measure', 'Check length', 'frame'], ['print', 'Print it', 'boss']];
export function row(rooms) {
  const cards = Object.fromEntries(rooms.map(([id, name, art]) => { const img = h('img', { src: `art/news/${art}.webp`, alt: '', draggable: 'false' }), c = h('li', { class: 'nw-lamp', 'data-id': id }, h('div', { class: 'pic' }, img, h('span', { text: name })), h('p', { class: 'times', text: '' })); glue(img, { build: false, life: false, hover: c, many: 22 }); c.n = 0; return [id, c]; })), root = h('ol', { class: 'nw-lamps no-voice', style: `--n:${rooms.length}` }, Object.values(cards));
  return { root, cards, on(id) { const c = cards[id]; c.classList.add('on'); c.n++; c.querySelector('.times').textContent = c.n > 1 ? `${c.n}×` : ''; wave(c.querySelector('img')); play('tap'); }, off(id, cls = 'done') { cards[id].classList.remove('on'); cards[id].classList.add(cls); }, dark(yes) { root.classList.toggle('dark', yes); if (yes) Object.values(cards).forEach((c) => c.classList.remove('on')); }, clear() { root.classList.remove('dark'); Object.values(cards).forEach((c) => { c.n = 0; c.className = 'nw-lamp'; c.querySelector('.times').textContent = ''; }); } };
}
export function pile() {
  const list = h('ol'), root = h('div', { class: 'nw-pile no-voice' }, h('b', { text: 'Save after every step?' }), list); let n = 0;
  return { root, clear() { n = 0; list.replaceChildren(); }, get n() { return n; }, async add(text) { const li = h('li', { style: `--k:${n}` }, h('small', { text: `copy ${++n}` }), h('span', { text })); list.append(li); await press(li, ((n * 17) % 5) - 2); } };
}

export async function build(root) {
  lib().catch(() => {});
  root.append(top('carbon', { title: ['Checkpoints'], lede: 'LangGraph can save the state after every step. A saved state is called a checkpoint. After a crash, the app goes on from there.', who: ['otto', 'Otto Block'], quote: 'A power cut! How far had we got?', brief: [
    ['What does it do?', 'A **checkpointer** saves the state after every round. Every run has a number, the `thread_id`. If you use the same number again, LangGraph finds the saved state and goes on.'],
    ['Why do we use it?', 'If your app crashes in step 4, steps 1 to 3 have already cost time and money. With checkpoints, only step 4 runs again. It’s also how a chat remembers what you said before.'],
    ['How do we use it?', '`compile(checkpointer=InMemorySaver())` for trying out, a database for real apps. Give a `thread_id` with every call. After a crash, call `invoke(None, config)` with the same number.'],
  ], tryit: 'Four steps are running. Pull the plug in the middle, switch the power on again, and see which steps have to be repeated: without saving, and with it.', inside: plug() }), sheet(
    newWords('checkpoint', 'checkpointer', 'thread id', 'super-step'), movie('carbon', 36),
    block('LangGraph saves after every round', ['An AI app often works for minutes or hours, and in that time a lot can happen: a crash, an update, a power cut. That’s why LangGraph can save the whole state after every round. Such a saved state is called a [[checkpoint]].'], flow('What happens after a crash', [
      ['After every round, the whole state is saved as a checkpoint', pic('A checkpoint after every node', pipe('M46 60L254 60') + room(60, 58, 'folder', '', 62) + room(150, 58, 'check', '', 62) + room(240, 58, 'writers', '', 62) + tag(105, 132, 'copy 1', false, 18) + tag(195, 132, 'copy 2', false, 18))],
      ['The app crashes. Whatever the running node had not finished is lost', pic('A crash', '<rect width="300" height="170" fill="#0b0c11" opacity=".72"/>' + room(150, 74, 'writers', '', 92) + cross(150, 74, 1.5))],
      ['You start again with **the same `thread_id`** and no new input. LangGraph goes on with the node that wasn’t finished', pic('It goes on', pipe('M46 74L254 74') + room(60, 72, 'folder', '', 62) + room(150, 72, 'check', '', 62) + room(240, 72, 'writers', 'again', 74, '#d8232a'))],
    ])),
    game({ id: 'carbon-night', title: 'Crash and continue', how: 'First you choose the right `thread_id` for every caller. Then you say which node runs again after a crash. In the end you protect expensive work.', start: night }),
    block('The same thing in code', ['Two things are new. You give the `checkpointer` to the graph once. And with every call you send a `thread_id`, which says which run or which conversation it belongs to. To go on after a crash, you send no new input: `None` in Python, `null` in TypeScript.'], code({
      py: `from langgraph.checkpoint.memory import InMemorySaver

graph = builder.compile(checkpointer=InMemorySaver())

paula = {"configurable": {"thread_id": "case-7"}}
graph.invoke({"tip": "Yellow scraps on my roof"}, paula)

# after a crash: same number, nothing new
graph.invoke(None, paula)

# what’s in the state now, and which node comes next?
state = graph.get_state(paula)
print(state.values, state.next)`,
      ts: `import { MemorySaver } from "@langchain/langgraph";

const graph = builder.compile({ checkpointer: new MemorySaver() });

const paula = { configurable: { thread_id: "case-7" } };
await graph.invoke({ tip: "Yellow scraps on my roof" }, paula);

// after a crash: same number, nothing new
await graph.invoke(null, paula);

// what’s in the state now, and which node comes next?
const state = await graph.getState(paula);
console.log(state.values, state.next);`,
    }, 'Checkpoints')),
    block('Where the checkpoints are kept', ['`InMemorySaver` keeps them in the memory of your program. That’s fine for trying things out, but after a real power cut they’re gone. For a real app, take one that writes to a database, for example `PostgresSaver` or `SqliteSaver`. Only that one line changes.'], table(['How often does it save?', 'What it means'], [
      ['`durability="sync"`', 'It saves first, then the next node starts. Safest, and a little slower'], ['`durability="async"`', 'It saves while the next node is already running. If it crashes at the wrong moment, the last checkpoint can be missing'], ['`durability="exit"`', 'Only at the end. Fastest, but if it crashes in the middle, nothing is saved'],
    ])),
    interviewed('carbon'), block('Three quick questions', null, questions('carbon', [
      { q: 'A node calls an expensive model, and right after that it saves a file. It crashes while saving. What happens when you go on?', a: 1, pic: pic('One node, two jobs', room(150, 78, 'writers', 'ask + save', 120)), o: ['Only the file is saved', 'The whole node runs again, and you pay for the model a second time', 'The node is skipped'], why: 'LangGraph saves between nodes, never in the middle of one. So give expensive work a node of its own.' },
      { q: 'Two nodes were running at the same time. A was finished, B crashed. What runs when you go on?', a: 0, pic: pic('Two at once', room(90, 76, 'column', 'Ida', 90) + room(212, 76, 'bell', 'Otto', 90) + cross(212, 70, 1.1)), o: ['Only B', 'A and B', 'The node after them'], why: 'LangGraph has also saved what A returned. You’ve seen that in the game.' },
      { q: 'You use the same `thread_id`, "main", for every user. What goes wrong?', a: 2, pic: pic('One thread for all', tag(150, 60, 'thread_id: main', true, 24) + tag(80, 122, 'Paula', false, 20) + tag(150, 128, 'Tom', false, 20) + tag(222, 122, 'Ada', false, 20)), o: ['Nothing, that’s how it’s meant', 'It gets slower, nothing else', 'All of them share one state, and strangers can read each other’s messages'], why: 'One conversation, one `thread_id`. Also check that people may only open their own.' },
    ])), source('The checkpoints on this page are real: LangGraph writes them with its `MemorySaver`, in your browser.')));
}

/* ---------- try it: pull the plug ---------- */
async function house(work, saver) { const { StateGraph, Annotation, START, END, MemorySaver } = await lib(), g = new StateGraph(Annotation.Root({ tip: Annotation(), notes: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }) })); ROOMS.forEach(([id], i) => { g.addNode(id, () => work(id)); g.addEdge(i ? ROOMS[i - 1][0] : START, id); }); g.addEdge('print', END); return { g: g.compile(saver ? { checkpointer: saver } : {}), MemorySaver }; }
function plug() {
  const R = row(ROOMS), P = pile(), s = says('Start the app, and pull the plug whenever you like.'); let running = false, cut = false, saver = null, thread = 0, worked = 0, stopped = false; const mode = choice('Does LangGraph save?', [['yes', 'Yes, checkpoints'], ['no', 'No']], 'yes', () => { reset(); s.say(mode.value === 'yes' ? 'LangGraph saves the state after every node.' : 'Nothing gets saved this time. Let’s hope it doesn’t crash.'); });
  const reset = () => { R.clear(); P.clear(); saver = null; stopped = false; worked = 0; go.textContent = 'Start the app'; };
  const work = async (id) => { R.on(id); worked++; for (let i = 0; i < 9; i++) { await hold(1); if (cut) throw new Error('dark'); } R.off(id); return { notes: [id] }; };
  const run = async (input) => {
    running = true; go.disabled = true; pull.disabled = false; mode.lock(true); cut = false; R.dark(false); const { MemorySaver } = await lib(); if (mode.value === 'yes') saver ||= new MemorySaver(); const { g } = await house(work, saver), c = saver ? { configurable: { thread_id: `n${thread}` } } : {};
    try { for await (const x of await g.stream(input, { ...c, streamMode: 'updates' })) { if (saver) await P.add(ROOMS.find(([k]) => k === Object.keys(x)[0])[1]); } if (!R.root.isConnected) return; flutterAt(R.cards.print, 9, 0.8); s.say(worked > 5 ? `Finished. The nodes ran ${worked} times for 5 steps${saver ? ', so only the interrupted node had to run again.' : '. Without copies, everything started from the top.'}` : 'It’s finished, and nobody pulled the plug. Try it again, and pull it in the middle.'); stopped = false; saver = null; thread++; go.textContent = 'Once more'; worked = 0; } catch (e) {
      if (e.message !== 'dark') { console.error(e); s.say('LangGraph didn’t load. Please reload the page.'); } else { stopped = true; R.dark(true); play('bad'); go.textContent = 'Power’s back: go on'; s.say(saver ? `Crash! ${P.n} ${P.n === 1 ? 'checkpoint is' : 'checkpoints are'} saved. What the running node was doing is lost.` : 'Crash! And nothing was saved.'); }
    } running = false; go.disabled = false; pull.disabled = true; mode.lock(false);
  };
  const go = btn('Start the app', () => { if (running) return; if (!stopped) { R.clear(); P.clear(); saver = null; worked = 0; run({ tip: 'A hole in the sky' }); } else if (saver) run(null); else { Object.values(R.cards).forEach((c) => c.classList.remove('done')); run({ tip: 'A hole in the sky' }); } }, 'go'), pull = btn('Pull the plug!', () => { if (running) cut = true; }, 'quiet'); pull.disabled = true;
  return h('div', { class: 'nw-desk' }, mode.root, R.root, bar(go, pull), P.root, s.root);
}

/* ---------- the game ---------- */
function night(api) {
  const r = rounds(api, 3);
  // 1: the right folder, and the right thing to put into it
  const one = async () => {
    r.part(1, 'Part 1: the right thread_id', 'Three conversations were running when the app crashed. Now it’s back, and people call again. For every call, choose the `thread_id` and what you **send as input**.'); const { StateGraph, Annotation, START, END, MemorySaver } = await lib(); let fail = null, falls = 0, at = 0, busy = false;
    const S = Annotation.Root({ who: Annotation(), notes: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }) }), step = (id) => (s) => { if (fail === id) throw new Error('dark'); return { notes: [`${id}: ${s.who}`] }; }, g = new StateGraph(S).addNode('read', step('read')).addNode('check', step('check')).addNode('write', step('write')).addEdge(START, 'read').addEdge('read', 'check').addEdge('check', 'write').addEdge('write', END).compile({ checkpointer: new MemorySaver() }), cfg = (n) => ({ configurable: n ? { thread_id: n } : {} });
    for (const [n, who, stop] of [['7', 'Paula', 'check'], ['8', 'Tom', 'write']]) { fail = stop; await g.invoke({ who }, cfg(n)).catch(() => {}); } fail = null; if (!r.stage.isConnected) return;
    const CALLS = [['Tom', '“Here’s **Tom**. What about my story? You were cut off!”', '8', 'none', 'Tom’s checkpoint was still there, and LangGraph went on with the node “write”. Nothing else ran again.'], ['Ada', '“Good evening, my name is **Ada**. I found a scrap in my soup!”', '9', 'tip', 'A new conversation, a new `thread_id`. It starts with an empty state.'], ['Paula', '“**Paula** again. My case can go on now.”', '7', 'none', 'Paula’s run went on with “check”, and then with “write”.']];
    const number = choice('Which thread_id?', [['7', 'No. 7'], ['8', 'No. 8'], ['9', 'No. 9'], ['', 'none']], '9'), put = choice('What do you send as input?', [['tip', 'what the caller says'], ['none', 'nothing (`None`), just go on']], 'tip'), call = h('p', { class: 'nw-tipline no-voice' }), out = slip(), shelf = h('ul', { class: 'nw-shelf no-voice' }), draw = async () => { shelf.replaceChildren(...await Promise.all(['7', '8', '9'].map(async (n) => { const st = await g.getState(cfg(n)), v = st.values.notes || []; return h('li', { class: st.next?.length ? 'open' : v.length ? 'done' : '' }, h('b', { text: `No. ${n}` }), h('span', { text: v.length ? v.join(', ') : 'empty' }), h('small', { text: st.next?.length ? `next node: ${st.next[0]}` : v.length ? 'finished' : 'not used yet' })); }))); };
    const ring = () => { const c = CALLS[at]; call.replaceChildren(h('small', { text: `Call ${at + 1} of ${CALLS.length}` }), ...T(c[1]).childNodes); }, go = btn('Off you go', async () => {
      if (busy) return; busy = true; go.disabled = true; out.hide(); const [who, , n, what, good] = CALLS[at], num = number.value, inp = put.value, before = num ? (await g.getState(cfg(num))).values.notes || [] : []; let err = null, res = null; if (num === n && inp === what) { res = await g.invoke(inp === 'tip' ? { who } : null, cfg(num)); } else { try { const probe = new StateGraph(S).addNode('read', step('read')).addNode('check', step('check')).addNode('write', step('write')).addEdge(START, 'read').addEdge('read', 'check').addEdge('check', 'write').addEdge('write', END).compile({ checkpointer: new MemorySaver() }); if (num && before.length) { const w = num === '7' ? ['Paula', 'check'] : num === '8' ? ['Tom', 'write'] : ['Ada', null]; fail = w[1]; await probe.invoke({ who: w[0] }, cfg(num)).catch(() => {}); fail = null; } res = await probe.invoke(inp === 'tip' ? { who } : null, cfg(num)); } catch (e) { err = e; fail = null; } }
      if (!r.stage.isConnected) return; await draw(); if (num === n && inp === what) { r.right(); await tremble(shelf.children['789'.indexOf(n)], 4, 3); out.show(`Thread ${n}`, res.notes.join(', '), good); at++; if (at === CALLS.length) { r.add(Math.max(1, 3 - falls)); flutterAt(shelf, 9, 0.8); r.say('Everybody is in the right thread. The `thread_id` is all LangGraph needs to find the checkpoints.'); return r.next('Next part', two); } ring(); busy = false; go.disabled = false; return; }
      falls++; r.wrong(); if (err) out.show('LangGraph says', err.message.split('.')[0] + '.', !num ? 'Without a `thread_id`, it doesn’t know where to save.' : 'There’s no checkpoint for this `thread_id` yet. What has never started can’t go on.'); else out.show('That’s what would be in the state', res.notes.join(', '), num === n ? 'You sent a new input, so it starts again from the first node. But this run only had to go on.' : before.length ? 'Two people in one thread! That was the wrong `thread_id`.' : 'This `thread_id` is new, so there’s no saved state.'); busy = false; go.disabled = false;
    }, 'go'); ring(); await draw(); r.show(h('div', { class: 'nw-lay' }, shelf, call, number.root, put.root, bar(go), out.root)); r.stage.solve = (n, w) => { number.set(n); put.set(w); go.click(); };
  };
  // 2: where does it go on?
  const two = () => {
    const CASES = [{ rooms: ROOMS.slice(0, 4), links: [['read'], ['check'], ['write'], ['measure']], stop: ['write'], text: 'The app crashes **while “Write it” is running**.' }, { rooms: [['read', 'Read it', 'folder'], ['ida', 'Ida', 'column'], ['otto', 'Otto', 'bell'], ['print', 'Print it', 'boss']], links: [['read'], ['ida', 'otto'], ['print']], stop: ['otto'], text: 'A and B run **at the same time**. One of them is finished, then the other one crashes.' }, { rooms: [['read', 'Read it', 'folder'], ['ida', 'Ida', 'column'], ['otto', 'Otto', 'bell'], ['print', 'Print it', 'boss']], links: [['read'], ['ida', 'otto'], ['print']], stop: ['print'], text: 'Both are finished, and the app crashes **while “Print it” is running**.' }]; let at = 0, falls = 0;
    r.part(2, 'Part 2: which node runs again?', 'The app crashes and is started again. **Tap the node that has to run again.** Then the real LangGraph shows whether you’re right.');
    const show = () => {
      const c = CASES[at], R = row(c.rooms), s = says(), out = slip(); let busy = true; s.say(c.text); r.show(h('div', { class: 'nw-lay' }, R.root, s.root, out.root));
      const start = async () => {
        const { StateGraph, Annotation, START, END, MemorySaver } = await lib(); let dark = true; const ran = [], g = new StateGraph(Annotation.Root({ n: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }) }));
        for (const [id] of c.rooms) g.addNode(id, async () => { ran.push(id); if (!R.root.isConnected) return {}; R.on(id); await hold(id === 'otto' ? 11 : 6); if (dark && c.stop.includes(id)) throw new Error('dark'); R.off(id); return { n: [id] }; }); c.links.forEach((row_, i) => row_.forEach((id) => { if (!i) g.addEdge(START, id); })); c.links.forEach((row_, i) => { const nxt = c.links[i + 1]; if (!nxt) g.addEdge(row_.length > 1 ? row_ : row_[0], END); else nxt.forEach((n) => g.addEdge(row_.length > 1 ? row_ : row_[0], n)); });
        const G = g.compile({ checkpointer: new MemorySaver() }), k = { configurable: { thread_id: 'x' } }; await G.invoke({}, k).catch((e) => { if (e.message !== 'dark') throw e; }); if (!R.root.isConnected) return; R.dark(true); play('bad'); busy = false; for (const e of Object.values(R.cards)) e.classList.add('ask'); s.say(`${c.text} It’s started again. Which node has to run again **first**?`);
        const guess = async (id) => { if (busy) return; busy = true; dark = false; ran.length = 0; for (const e of Object.values(R.cards)) e.classList.remove('ask'); R.dark(false); R.cards[id].classList.add('mine'); await G.invoke(null, k); if (!R.root.isConnected) return; const ok = ran[0] === id; const name = c.rooms.find(([x]) => x === ran[0])[1]; if (ok) r.right(); else { r.wrong(); falls++; } out.show(ok ? 'Exactly' : 'Not quite', `It went on with “${name}”.`, ['The checkpoint after “Check it” was there. The half-finished work of “Write it” wasn’t.', 'The finished node didn’t run again. LangGraph had already saved its result, although the round wasn’t over.', 'Everything before it is saved. Only the printing starts again.'][at]); at++; if (at < CASES.length) r.next('Next crash', () => { r.row(); show(); }); else { r.add(Math.max(1, 3 - falls)); r.say('It always goes on with what wasn’t finished. Finished nodes don’t run again.'); r.next('Next part', three); } };
        for (const [id] of c.rooms) { const e = R.cards[id]; e.tabIndex = 0; e.setAttribute('role', 'button'); e.addEventListener('click', () => guess(id)); e.addEventListener('keydown', (x) => { if (x.key === 'Enter') guess(id); }); } r.stage.solve = guess;
      }; start().catch((e) => { console.error(e); s.say('LangGraph didn’t load. Please reload the page.'); });
    }; show();
  };
  // 3: scissors. One big room does five jobs, and every cut costs a copy
  const three = () => {
    const JOBS = [['read the letter', 1], ['ask the big model', 30], ['count the letters', 1], ['draw the picture', 25], ['write it into the page', 2]], CUTS = [2, 4, 4], BUDGET = 67; let cuts = new Set(), falls = 0, busy = false; r.part(3, 'Part 3: protect expensive work', `Somebody has put five jobs into **one** node. If it crashes, the whole node starts again. Split it into smaller nodes: tap the dashed lines. Every split costs 1 coin for the checkpoint. The app will crash **three times**. Stay under **${BUDGET} coins**.`);
    const paper = h('ol', { class: 'nw-cut no-voice' }), sum = h('p', { class: 'nw-sum no-voice', text: 'Everything is in one big node.' }), log = h('ol', { class: 'nw-log no-voice' }), out = slip(), items = [], lines = [];
    JOBS.forEach(([t, c], i) => { const li = h('li', {}, h('span', { text: t }), h('b', { text: `${c} ${c === 1 ? 'coin' : 'coins'}` })); items.push(li); paper.append(li); if (i < JOBS.length - 1) { const b = h('button', { type: 'button', class: 'snip', 'aria-pressed': 'false', 'aria-label': `Cut after “${t}”`, onclick: () => { if (busy) return; if (cuts.has(i)) cuts.delete(i); else cuts.add(i); b.setAttribute('aria-pressed', String(cuts.has(i))); b.parentElement.classList.toggle('cut', cuts.has(i)); play('tap'); tremble(paper, 3, 3); sum.textContent = `${cuts.size + 1} ${cuts.size ? 'rooms' : 'room'}`; } }, h('i')); lines.push(b); paper.append(h('li', { class: 'line' }, b)); } });
    const go = btn('Run it', async () => {
      if (busy) return; busy = true; go.disabled = true; out.hide(); log.replaceChildren(); const { StateGraph, Annotation, START, END, MemorySaver } = await lib(), groups = []; let g0 = []; JOBS.forEach((_, i) => { g0.push(i); if (cuts.has(i) || i === JOBS.length - 1) { groups.push(g0); g0 = []; } }); let paid = 0, copies = 0; const dark = [...CUTS], g = new StateGraph(Annotation.Root({ n: Annotation() })), count = () => { sum.replaceChildren(h('b', { text: `${paid} coins` }), ' spent'); };
      groups.forEach((list, k) => { g.addNode(`room${k}`, async () => { for (const i of list) { if (!paper.isConnected) return {}; items[i].classList.add('on'); play('tap'); await hold(JOBS[i][1] > 5 ? 5 : 3); paid += JOBS[i][1]; count(); items[i].classList.remove('on'); if (dark.length && dark[0] === i) { dark.shift(); throw new Error('dark'); } items[i].classList.add('done'); } return { n: k }; }); g.addEdge(k ? `room${k - 1}` : START, `room${k}`); }); g.addEdge(`room${groups.length - 1}`, END); const G = g.compile({ checkpointer: new MemorySaver() }), c = { configurable: { thread_id: 'cut' } };
      let input = {}, tries = 0; while (tries++ < 9) { try { await G.invoke(input, c); break; } catch (e) { if (e.message !== 'dark') { console.error(e); break; } if (!paper.isConnected) return; paper.classList.add('dark'); play('bad'); const next = Number((await G.getState(c)).next[0]?.slice(4) ?? 0), at = groups[next][0]; log.append(h('li', { text: `Crash! It goes on with “${JOBS[at][0]}”.` })); await hold(6); items.forEach((e, i) => { if (i >= at) e.classList.remove('done'); }); paper.classList.remove('dark'); input = null; } }
      copies = cuts.size; paid += copies; count(); if (!paper.isConnected) return; if (paid <= BUDGET) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(sum, 9, 0.8); r.say(`${paid} coins, with ${copies} for the checkpoints. After the expensive jobs, the state is saved, so their work is never lost. That’s how you find good nodes: **split where repeating would hurt.**`); r.next('Finish', () => r.end(9, 'Nothing gets lost now', 'The work is saved', 'A checkpoint after every node, a `thread_id` for every conversation, and expensive work in a node of its own.')); return; }
      falls++; r.wrong(); out.show('When everything was done', `${paid} coins, but only ${BUDGET} were allowed.`, cuts.size === 4 ? 'Very safe! But every checkpoint costs a coin. After which cheap jobs is it not worth it?' : cuts.size ? 'Look at the list: which expensive job had to be done again? Make a cut right after it.' : 'One big node, and it started from the top every time.'); busy = false; go.disabled = false; items.forEach((e) => e.classList.remove('done', 'on'));
    }, 'go'); r.show(h('div', { class: 'nw-lay' }, paper, bar(go), sum, log, out.root)); r.stage.solve = (list) => { lines.forEach((b, i) => { if (list.includes(i) !== cuts.has(i)) b.click(); }); go.click(); };
  };
  one();
}

