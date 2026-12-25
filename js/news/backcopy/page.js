// LangChain & LangGraph, level 15: history, replay and branches. Every copy on this page is a real checkpoint of LangGraph, and the branches are made with updateState.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble } from '../parts.js';
import { choice, says, bar, slip } from '../bits.js';
import { lib } from '../board.js';
import { pic, pipe, room, tag } from '../draw.js';

const drafts = () => (drafts.once ||= fetch('data/news.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((d) => { const t = d.redraft.find((x) => x.id === 'kite'); return { model: d.model, tip: t.tip, list: [...new Set(t.runs.flatMap((r) => r.map((x) => x[0])))] }; }).catch((e) => { drafts.once = null; throw e; }));
const ROOMS = [['read', 'Read it'], ['where', 'Find the place'], ['when', 'Find the time'], ['head', 'Headline'], ['make', 'Make the page']], NAME = Object.fromEntries(ROOMS), COST = { read: 1, where: 5, when: 5, head: 20, make: 10 };
async function house(work) { const { StateGraph, Annotation, START, END, MemorySaver } = await lib(), g = new StateGraph(Annotation.Root({ tip: Annotation(), place: Annotation(), time: Annotation(), title: Annotation(), page: Annotation() })); ROOMS.forEach(([id], i) => { g.addNode(id, async (s) => work(id, s)); g.addEdge(i ? ROOMS[i - 1][0] : START, id); }); g.addEdge('make', END); return g.compile({ checkpointer: new MemorySaver() }); }
const history = async (g, c) => { const out = []; for await (const s of g.getStateHistory(c)) out.push(s); return out.reverse().filter((s) => s.metadata.step >= 0 || s.metadata.source !== 'input'); };

/* ---------- the strip of copies ---------- */
function film(pick) {
  const list = h('ol'), root = h('div', { class: 'nw-film no-voice', tabindex: 0 }, list); let on = null;
  const me = { root, list, clear() { list.replaceChildren(); on = null; }, get on() { return on; }, select(li) { [...list.children].forEach((x) => { x.classList.toggle('sel', x === li); x.querySelector('button').setAttribute('aria-pressed', String(x === li)); }); on = li?.copy ?? null; }, async add(copy, n, text, cls = '') { const b = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { if (me.locked) return; me.select(li); play('tap'); pick(copy, li); } }, h('small', { text: `checkpoint ${n}` }), h('b', { text: copy.next.length ? `next: ${NAME[copy.next[0]]}` : 'finished' }), h('span', { text })), li = h('li', { class: cls }, b); li.copy = copy; list.append(li); root.scrollLeft = 1e5; play('tap'); await press(b, 0); return li; } }; return me;
}
const folder = () => { const root = h('dl', { class: 'nw-open no-voice' }); return { root, show(v, mark) { root.replaceChildren(...['tip', 'place', 'time', 'title', 'page'].map((k) => h('div', { class: k === mark ? 'mark' : v?.[k] == null ? 'none' : '' }, h('dt', { text: k }), h('dd', { text: v?.[k] ?? 'empty' })))); } }; };
const added = (copy, before) => { const k = Object.keys(copy.values).find((x) => copy.values[x] !== before?.values[x]); return k ? `${k}: ${String(copy.values[k]).slice(0, 42)}` : 'the empty state'; };

export async function build(root) {
  lib().catch(() => {}); const d = await drafts();
  root.append(top('backcopy', { title: ['Go back', 'in time'], lede: 'LangGraph keeps every saved state of a run. You can look at each one, and go on from an older one. This is called time travel.', who: ['fine', 'Mr. Fine Print'], quote: 'The result is wrong. So let’s see when it was still right.', brief: [
    ['What does it do?', 'You get a list of all checkpoints of a run, from the first to the last. You can start again from any of them, with the same data or with one value changed.'],
    ['Why do we use it?', 'When something goes wrong, you see the exact data after every step. You repair the one wrong value and don’t have to run everything again. And the old run stays as it was.'],
    ['How do we use it?', '`get_state_history(config)` gives you the list. `update_state(old.config, {"place": "Fold Street"})` changes a value there. Then `invoke(None, ...)` goes on from that point.'],
  ], tryit: 'Let the app run once. Every step leaves a checkpoint. Tap one to see its data, and go on from there.', inside: tryIt(d) }), sheet(
    newWords('state history', 'replay', 'fork', 'checkpoint'), movie('backcopy', 37),
    block('Every checkpoint is a place to start from', ['The checkpoints from level 13 aren’t only there for crashes. You can look through them, start again from any of them, and even change something before you go on.'], flow('Three things you can do with old checkpoints', [
      ['**Look:** what was in the state after every node?', pic('Checkpoints in a row', [40, 95, 150, 205, 260].map((x, i) => tag(x, 84, String(i + 1), i === 2, 30, (i % 2) * 3 - 1)).join(''))],
      ['**Replay:** go on from checkpoint 3 as it is. All nodes after it run again', pic('Replay', tag(60, 84, '3', true, 34) + pipe('M92 84L206 84') + room(236, 80, 'writers', 'again', 84))],
      ['**Fork:** change a value in checkpoint 3 and go on. The old run stays, and a second one starts beside it', pic('A fork', tag(56, 60, '3', true, 34) + pipe('M88 60L262 60') + pipe('M88 64C130 70 130 126 170 126L262 126') + tag(222, 60, 'Harbour', false, 18) + tag(222, 126, 'Fold Street', true, 18))],
    ])),
    game({ id: 'backcopy-find', title: 'Where did it go wrong?', how: 'Three finished pages, three mistakes. Look through the checkpoints, find the last good one, change one value and go on from there. Every node that runs again costs coins.', start: find }),
    block('The same thing in code', ['`get_state_history` gives you all checkpoints, the newest first. Each one has its own number. If you give that to `invoke`, LangGraph goes on from there.'], code({
      py: `config = {"configurable": {"thread_id": "case-7"}}

history = list(graph.get_state_history(config))        # newest first
before = next(c for c in history if c.next == ("headline",))

# replay: go on from there, everything after it runs again
graph.invoke(None, before.config)

# fork: change one value first
branch = graph.update_state(before.config, {"place": "Fold Street"})
result = graph.invoke(None, branch)
print(result["title"])`,
      ts: `const config = { configurable: { thread_id: "case-7" } };

const history = [];
for await (const c of graph.getStateHistory(config)) history.push(c);  // newest first
const before = history.find((c) => c.next[0] === "headline");

// replay: go on from there, everything after it runs again
await graph.invoke(null, before.config);

// fork: change one value first
const branch = await graph.updateState(before.config, { place: "Fold Street" });
const result = await graph.invoke(null, branch);
console.log(result.title);`,
    }, 'Back and on')),
    block('What you have to know before you travel', null, table(['', 'What happens'], [
      ['Nodes **before** the checkpoint', 'Don’t run. Their results are in the state'], ['Nodes **after** the checkpoint', 'Really run again: models cost money again, and a letter is sent again'], ['A model that’s called again', 'May write something else. A replay isn’t a recording'], ['The old run', 'Stays. `update_state` never deletes anything, it adds a new checkpoint'], ['A field with a reducer', 'Your change goes through the reducer, too. In a list, it’s added and doesn’t replace anything'],
    ])),
    interviewed('backcopy'), block('Three quick questions', null, questions('backcopy', [
      { q: 'You replay from checkpoint 3. After it comes a node that sends an email. What happens?', a: 1, pic: pic('A letter again', tag(80, 84, '3', true, 34) + pipe('M112 84L190 84') + tag(236, 84, 'email!', false, 26)), o: ['Nothing, it’s only a replay', 'The email is really sent once more', 'LangGraph asks first'], why: 'A replay really runs the nodes. If you only want to look, read the checkpoints and start nothing.' },
      { q: 'The headline names a wrong place. You change `place` in the last checkpoint, where everything is finished. What does the headline say then?', a: 0, pic: pic('The last checkpoint', tag(150, 60, 'place: Fold Street', true, 22) + tag(150, 116, 'title: HOLE OVER HARBOUR', false, 18)), o: ['Still the wrong place', 'The right place', 'Nothing, it’s deleted'], why: 'The headline was written long ago. You have to go back to a checkpoint **before** the node that used the wrong place.' },
      { q: 'What’s this really good for in everyday work?', a: 2, pic: pic('Old checkpoints', [70, 150, 230].map((x, i) => tag(x, 84, `run ${i + 1}`, i === 1, 24)).join('')), o: ['To save memory', 'To make the app faster', 'To find mistakes, and to try “what if” without starting from zero'], why: 'You keep the expensive first half and try three different second halves.' },
    ])), source(`The headlines in the first part are real drafts by ${d.model}. In the game, the nodes are small functions of ours, and the checkpoints and forks are real.`)));
}

/* ---------- try it: leaf, and go on from any copy ---------- */
function tryIt(d) {
  let g = null, c = null, n = 0, k = 0, busy = false; const O = folder(), s = says('Let it run once. Then tap a checkpoint.'), A = film((copy) => { O.show(copy.values); again.disabled = !copy.next.length; s.say(copy.next.length ? `That’s what was in the state before “${NAME[copy.next[0]]}”. You can go on from here.` : 'The last checkpoint. Everything is finished, there’s nothing left to run.'); }), B = h('div', { class: 'nw-branches' }), ran = [];
  const work = (id, st) => { ran.push(id); return id === 'read' ? { tip: d.tip } : id === 'where' ? { place: 'school' } : id === 'when' ? { time: '23:20' } : id === 'head' ? { title: d.list[k++ % d.list.length] } : { page: `${st.title} (${st.time})` }; };
  const go = btn('Run it', async () => { if (busy) return; busy = true; go.disabled = again.disabled = true; A.clear(); B.replaceChildren(); O.root.replaceChildren(); g ||= await house(work); c = { configurable: { thread_id: `t${++n}` } }; await g.invoke({}, c); const H = await history(g, c); for (const [i, x] of H.entries()) { if (!A.root.isConnected) return; await A.add(x, i + 1, added(x, H[i - 1])); await hold(2); } A.root.scrollLeft = 0; O.show(H.at(-1).values); s.say(`${H.length} checkpoints. Tap one in the middle, and look what was in the state at that moment.`); busy = false; go.disabled = false; go.textContent = 'A new run'; }, 'go');
  const again = btn('Go on from this checkpoint', async () => { if (busy || !A.on) return; busy = true; go.disabled = again.disabled = true; ran.length = 0; const copy = A.on, r = await g.invoke(null, copy.config), line = h('p', { class: 'nw-branch no-voice' }, h('b', { text: `from checkpoint ${[...A.list.children].findIndex((x) => x.copy === copy) + 1}:` }), ran.map((x) => h('span', { text: NAME[x] })), h('em', { text: r.page })); B.append(line); for (const e of line.children) { play('tap'); await press(e, 0); } if (!line.isConnected) return; s.say(ran.includes('head') ? 'The headline was written again, and it came out differently. The model doesn’t know that it has already written one.' : `Only ${ran.length === 1 ? 'one room' : `${ran.length} rooms`} ran. The headline was already in the state, so it stayed the same.`); busy = false; go.disabled = false; again.disabled = false; }, 'quiet'); again.disabled = true;
  return h('div', { class: 'nw-desk' }, bar(go, again), A.root, O.root, B, s.root);
}

/* ---------- the game ---------- */
function find(api) {
  const r = rounds(api, 3), CASES = [
    { name: 'Page 1: the wrong street', letter: '“The hole is right over **Fold Street**. I saw it at 23:10.” (Paula)', first: { tip: 'Hole over Fold Street, 23:10', place: 'Harbour', time: '23:10' }, title: (v) => `HOLE OVER ${v.place.toUpperCase()}`, want: 'HOLE OVER FOLD STREET', limit: 30, slips: [['place', 'Fold Street'], ['place', 'School'], ['time', '22:10'], ['title', 'HOLE IN THE SKY']], hint: 'Which node used the wrong place? Go back to the checkpoint right before it.', good: 'The node for the time didn’t have to run again. It had nothing to do with the mistake.' },
    { name: 'Page 2: a silly headline', letter: '“The town clock stopped at **23:05**.” (the clockmaker)', first: { tip: 'Town clock stopped, 23:05', place: 'Town clock', time: '23:05' }, title: () => 'TICK TOCK, WHO CARES?', want: 'TOWN CLOCK STOPPED AT 23:05', limit: 10, slips: [['title', 'TOWN CLOCK STOPPED AT 23:05'], ['time', '23:05'], ['place', 'Tower'], ['tip', 'Clock is fine']], hint: 'Place and time were right. The headline itself is the problem. Is there a checkpoint in which it’s already written, but not used yet?', good: 'You changed the headline itself, and only the page was made again. The cheapest way of all.' },
    { name: 'Page 3: misread from the start', letter: '“Somebody took my **ladder**, at the fire station, at 21:00!” (the fire chief)', first: { tip: 'Somebody took my letter', place: 'Post office', time: '21:00' }, derive: (v) => (/ladder/.test(v.tip) ? { place: 'Fire station' } : { place: 'Post office' }), title: (v) => `${/ladder/.test(v.tip) ? 'LADDER' : 'LETTER'} GONE: ${v.place.toUpperCase()}`, want: 'LADDER GONE: FIRE STATION', limit: 40, slips: [['tip', 'Somebody took my ladder'], ['place', 'Fire station'], ['title', 'WHERE IS THE LETTER?'], ['time', '20:00']], hint: 'The place is wrong, and so is the headline. What do they have in common? Something that both nodes read.', good: 'The mistake was in the very first value, so nearly everything had to run again. That’s why the first nodes deserve the most care.' },
  ];
  const night = async (n) => {
    const C = CASES[n]; r.part(n + 1, C.name, `The reader’s letter: ${C.letter} Find the checkpoint, choose the right value, and let it go on. At most **${C.limit} coins**.`); let falls = 0, busy = true, first = true; const ran = [], O = folder(), out = slip(), sum = h('p', { class: 'nw-sum no-voice' }), A = film((copy) => { out.hide(); O.show(copy.values); }), B = film(() => {}), branch = h('div', { class: 'nw-second', hidden: true }, h('small', { text: 'The second run' }), B.root);
    const g = await house((id, s) => { ran.push(id); if (id === 'read') return { tip: C.first.tip }; if (id === 'where') return C.derive ? C.derive(s) : { place: C.first.place }; if (id === 'when') return { time: C.first.time }; if (id === 'head') return { title: C.title(s) }; return { page: s.title }; }), c = { configurable: { thread_id: 'case' } }; if (!r.stage.isConnected) return; await g.invoke({}, c); const H = await history(g, c), put = choice('Which value do you change?', C.slips.map(([k, v], i) => [String(i), `${k}: ${v}`]), '0');
    const go = btn('Change it here and go on', async () => {
      if (busy) return; if (!A.on) { r.say('First tap a checkpoint in the strip.'); return; } busy = A.locked = true; go.disabled = true; put.lock(true); out.hide(); const copy = A.on, [k, v] = C.slips[put.value], at = H.indexOf(copy); ran.length = 0; const cfg = await g.updateState(copy.config, { [k]: v }), res = await g.invoke(null, cfg), H2 = []; for await (const x of g.getStateHistory(cfg.configurable.checkpoint_id ? { configurable: { thread_id: 'case' } } : c)) { H2.push(x); if (x.config.configurable.checkpoint_id === cfg.configurable.checkpoint_id) break; } H2.reverse(); if (!A.root.isConnected) return; branch.hidden = false; B.clear(); let coins = 0; sum.textContent = ''; for (const [i, x] of H2.entries()) { await B.add(x, `${at + 1}${i ? ` + ${i}` : ' b'}`, i ? added(x, H2[i - 1]) : `${k}: ${v}`, i ? '' : 'changed'); if (i) { coins += COST[ran[i - 1]]; sum.replaceChildren(h('b', { text: `${coins} coins` }), ` of ${C.limit}`); } await hold(2); } if (!A.root.isConnected) return;
      const right = res.page === C.want, cheap = coins <= C.limit; O.show(res, 'page'); if (right && cheap) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(branch, 9, 0.8); r.say(C.good); if (n < 2) r.next('Next page', () => night(n + 1)); else r.next('Finish', () => r.end(9, 'You can travel in time!', 'All three pages are right', 'Look through the checkpoints, find the first wrong one, change it there and go on. The old run stays.')); return; }
      falls++; r.wrong(); await tremble(branch, 3, 3); out.show(right ? 'The page is right, but …' : 'The page says', right ? `${coins} coins, and only ${C.limit} were allowed.` : `“${res.page || '(nothing new: everything was already finished)'}”`, right ? 'A later checkpoint would have done, too. Which nodes ran again although nothing had changed for them?' : C.hint); busy = A.locked = false; go.disabled = false; put.lock(false);
    }, 'go'); r.show(h('div', { class: 'nw-lay' }, A.root, O.root, put.root, bar(go), sum, branch, out.root)); O.show(H.at(-1).values, 'page'); r.stage.solve = (i, s) => { const li = A.list.children[i - 1]; A.select(li); O.show(li.copy.values); put.set(String(s)); busy = false; go.click(); };
    for (const [i, x] of H.entries()) { if (!A.root.isConnected) return; await A.add(x, i + 1, added(x, H[i - 1]), !x.next.length && first ? 'wrong' : ''); } A.root.scrollLeft = 0; busy = false;
  };
  night(0).catch((e) => { console.error(e); r.say('LangGraph didn’t load. Please reload the page.'); });
}
