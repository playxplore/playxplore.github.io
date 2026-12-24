// LangChain & LangGraph, level 13: checkpoints. The real LangGraph runs here with its own MemorySaver: every copy on the pile is one of its checkpoints.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, T, play, flutterAt, hold, press, tremble, wave, glue } from '../parts.js';
import { choice, says, bar, slip } from '../bits.js';
import { lib } from '../board.js';
import { pic, room, pipe, tag, cross } from '../draw.js';

/* ---------- a row of rooms with light, and the pile of copies ---------- */
const ROOMS = [['read', 'Read it', 'folder'], ['check', 'Check it', 'check'], ['write', 'Write it', 'writers'], ['measure', 'Measure it', 'frame'], ['print', 'Print it', 'boss']];
export function row(rooms) {
  const cards = Object.fromEntries(rooms.map(([id, name, art]) => { const img = h('img', { src: `art/news/${art}.webp`, alt: '', draggable: 'false' }), c = h('li', { class: 'nw-lamp', 'data-id': id }, h('div', { class: 'pic' }, img, h('span', { text: name })), h('p', { class: 'times', text: '' })); glue(img, { build: false, life: false, hover: c, many: 22 }); c.n = 0; return [id, c]; })), root = h('ol', { class: 'nw-lamps no-voice', style: `--n:${rooms.length}` }, Object.values(cards));
  return { root, cards, on(id) { const c = cards[id]; c.classList.add('on'); c.n++; c.querySelector('.times').textContent = c.n > 1 ? `${c.n}×` : ''; wave(c.querySelector('img')); play('tap'); }, off(id, cls = 'done') { cards[id].classList.remove('on'); cards[id].classList.add(cls); }, dark(yes) { root.classList.toggle('dark', yes); if (yes) Object.values(cards).forEach((c) => c.classList.remove('on')); }, clear() { root.classList.remove('dark'); Object.values(cards).forEach((c) => { c.n = 0; c.className = 'nw-lamp'; c.querySelector('.times').textContent = ''; }); } };
}
export function pile() {
  const list = h('ol'), root = h('div', { class: 'nw-pile no-voice' }, h('b', { text: 'Carbon copies' }), list); let n = 0;
  return { root, clear() { n = 0; list.replaceChildren(); }, get n() { return n; }, async add(text) { const li = h('li', { style: `--k:${n}` }, h('small', { text: `copy ${++n}` }), h('span', { text })); list.append(li); await press(li, ((n * 17) % 5) - 2); } };
}

export async function build(root) {
  lib().catch(() => {});
  root.append(top('carbon', { title: ['Carbon', 'copies'], lede: 'The wires in this house are old. If the light goes out, everything in people’s heads is gone. Only what’s on paper is still there afterwards.', who: ['otto', 'Otto Block'], quote: 'The light went out twice last night. I just go on where the last copy lies.', inside: plug() }), sheet(
    newWords('checkpoint', 'checkpointer', 'thread id', 'super-step'), movie('carbon', 18),
    block('A copy after every stroke of the bell', ['An AI app often works for minutes or hours, and in that time a lot can happen: a crash, an update, a power cut. That’s why LangGraph can put a copy of the whole folder on a pile after every stroke. It’s called a [[checkpoint]].'], flow('How it goes on after a crash', [
      ['After every stroke, a copy of the folder goes on the pile', pic('Copies after rooms', pipe('M46 60L254 60') + room(60, 58, 'folder', '', 62) + room(150, 58, 'check', '', 62) + room(240, 58, 'writers', '', 62) + tag(105, 132, 'copy 1', false, 18) + tag(195, 132, 'copy 2', false, 18))],
      ['A crash. What the running room had in its head is lost', pic('The light goes out', '<rect width="300" height="170" fill="#0b0c11" opacity=".72"/>' + room(150, 74, 'writers', '', 92) + cross(150, 74, 1.5))],
      ['You start again with **the same number** and nothing new. It goes on with the room that wasn’t finished', pic('It goes on', pipe('M46 74L254 74') + room(60, 72, 'folder', '', 62) + room(150, 72, 'check', '', 62) + room(240, 72, 'writers', 'again', 74, '#d8232a'))],
    ])),
    game({ id: 'carbon-night', title: 'The light goes out', how: 'First you find the right folder for every caller. Then you say where it goes on. In the end you take the scissors and save expensive work from the next power cut.', start: night }),
    block('The same thing in code', ['Two things are new. The pile (`checkpointer`) is given to the graph once. And every call says which folder it’s about, with a `thread_id`. To go on after a crash, you hand in nothing new: `None` in Python, `null` in TypeScript.'], code({
      py: `from langgraph.checkpoint.memory import InMemorySaver

graph = builder.compile(checkpointer=InMemorySaver())

paula = {"configurable": {"thread_id": "case-7"}}
graph.invoke({"tip": "Yellow scraps on my roof"}, paula)

# after a crash: same number, nothing new
graph.invoke(None, paula)

# what lies in the folder now, and which room comes next?
state = graph.get_state(paula)
print(state.values, state.next)`,
      ts: `import { MemorySaver } from "@langchain/langgraph";

const graph = builder.compile({ checkpointer: new MemorySaver() });

const paula = { configurable: { thread_id: "case-7" } };
await graph.invoke({ tip: "Yellow scraps on my roof" }, paula);

// after a crash: same number, nothing new
await graph.invoke(null, paula);

// what lies in the folder now, and which room comes next?
const state = await graph.getState(paula);
console.log(state.values, state.next);`,
    }, 'Copies')),
    block('A pile that survives', ['`InMemorySaver` only keeps the copies in the memory of the program. That’s fine for trying things out, and useless in a real power cut. For a real app you take a pile that lies in a database, for example `PostgresSaver` or `SqliteSaver`. Only that one line changes.'], table(['How often is a copy written?', 'What it means'], [
      ['`durability="sync"`', 'First the copy, then the next room. Safest, and a little slower'], ['`durability="async"`', 'The copy is written while the next room is already working. If it crashes at the wrong moment, the last copy can be missing'], ['`durability="exit"`', 'Only at the end. Fastest, but if the power goes in the middle, nothing is there'],
    ])),
    block('Three quick questions', null, questions('carbon', [
      { q: 'A room asks an expensive model, and right after that it saves a file. It crashes while saving. What happens when you go on?', a: 1, pic: pic('One room, two jobs', room(150, 78, 'writers', 'ask + save', 120)), o: ['Only the file is saved', 'The whole room starts again, and the model costs money a second time', 'The room is skipped'], why: 'There are only copies between rooms, never in the middle of one. Expensive work gets a room of its own.' },
      { q: 'Two rooms worked at the same time. Ida’s was finished, Otto’s crashed. What runs when you go on?', a: 0, pic: pic('Two at once', room(90, 76, 'column', 'Ida', 90) + room(212, 76, 'bell', 'Otto', 90) + cross(212, 70, 1.1)), o: ['Only Otto’s room', 'Both rooms', 'The room after them'], why: 'LangGraph has also noted what Ida’s finished room handed back. You’ve seen it in the game.' },
      { q: 'You give every reader the same `thread_id`, "main". What goes wrong?', a: 2, pic: pic('One folder for all', tag(150, 60, 'thread_id: main', true, 24) + tag(80, 122, 'Paula', false, 20) + tag(150, 128, 'Tom', false, 20) + tag(222, 122, 'Ada', false, 20)), o: ['Nothing, that’s how it’s meant', 'It gets slower, nothing else', 'All of them share one folder, and strangers read each other’s notes'], why: 'One number, one folder. Take a new number for each case, and check that somebody may only open their own.' },
    ])), source('The copies on this page are real checkpoints: LangGraph writes them with its `MemorySaver`, in your browser.')));
}

/* ---------- try it: pull the plug ---------- */
async function house(work, saver) { const { StateGraph, Annotation, START, END, MemorySaver } = await lib(), g = new StateGraph(Annotation.Root({ tip: Annotation(), notes: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }) })); ROOMS.forEach(([id], i) => { g.addNode(id, () => work(id)); g.addEdge(i ? ROOMS[i - 1][0] : START, id); }); g.addEdge('print', END); return { g: g.compile(saver ? { checkpointer: saver } : {}), MemorySaver }; }
function plug() {
  const R = row(ROOMS), P = pile(), s = says('Start the night, and pull the plug whenever you like.'); let running = false, cut = false, saver = null, thread = 0, worked = 0, stopped = false; const mode = choice('Copies after every room?', [['yes', 'Carbon copies'], ['no', 'No copies']], 'yes', () => { reset(); s.say(mode.value === 'yes' ? 'After every room, a copy goes on the pile.' : 'Nobody writes anything down tonight. Let’s hope the light stays on.'); });
  const reset = () => { R.clear(); P.clear(); saver = null; stopped = false; worked = 0; go.textContent = 'Start the night'; };
  const work = async (id) => { R.on(id); worked++; for (let i = 0; i < 9; i++) { await hold(1); if (cut) throw new Error('dark'); } R.off(id); return { notes: [id] }; };
  const run = async (input) => {
    running = true; go.disabled = true; pull.disabled = false; mode.lock(true); cut = false; R.dark(false); const { MemorySaver } = await lib(); if (mode.value === 'yes') saver ||= new MemorySaver(); const { g } = await house(work, saver), c = saver ? { configurable: { thread_id: `n${thread}` } } : {};
    try { for await (const x of await g.stream(input, { ...c, streamMode: 'updates' })) { if (saver) await P.add(ROOMS.find(([k]) => k === Object.keys(x)[0])[1]); } if (!R.root.isConnected) return; flutterAt(R.cards.print, 9, 0.8); s.say(worked > 5 ? `The paper is printed. The rooms worked ${worked} times for 5 steps${saver ? ', so only the interrupted room had to start again.' : '. Without copies, everything started from the top.'}` : 'The paper is printed, and nobody pulled the plug. Try it again, and be mean this time.'); stopped = false; saver = null; thread++; go.textContent = 'Once more'; worked = 0; } catch (e) {
      if (e.message !== 'dark') { console.error(e); s.say('LangGraph didn’t load. Please reload the page.'); } else { stopped = true; R.dark(true); play('bad'); go.textContent = 'Power’s back: go on'; s.say(saver ? `Dark! ${P.n} ${P.n === 1 ? 'copy lies' : 'copies lie'} on the pile. What the room was just doing is lost.` : 'Dark! And nobody has written anything down.'); }
    } running = false; go.disabled = false; pull.disabled = true; mode.lock(false);
  };
  const go = btn('Start the night', () => { if (running) return; if (!stopped) { R.clear(); P.clear(); saver = null; worked = 0; run({ tip: 'A hole in the sky' }); } else if (saver) run(null); else { Object.values(R.cards).forEach((c) => c.classList.remove('done')); run({ tip: 'A hole in the sky' }); } }, 'go'), pull = btn('Pull the plug!', () => { if (running) cut = true; }, 'quiet'); pull.disabled = true;
  return h('div', { class: 'nw-desk' }, mode.root, R.root, bar(go, pull), P.root, s.root);
}

/* ---------- the game ---------- */
function night(api) {
  const r = rounds(api, 3);
  // 1: the right folder, and the right thing to put into it
  const one = async () => {
    r.part(1, 'Night 1: whose folder is it?', 'The light went out while three cases were open. It’s back now, and the telephone rings. For every call, choose the **number** of the folder and what you **put in**.'); const { StateGraph, Annotation, START, END, MemorySaver } = await lib(); let fail = null, falls = 0, at = 0, busy = false;
    const S = Annotation.Root({ who: Annotation(), notes: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }) }), step = (id) => (s) => { if (fail === id) throw new Error('dark'); return { notes: [`${id}: ${s.who}`] }; }, g = new StateGraph(S).addNode('read', step('read')).addNode('check', step('check')).addNode('write', step('write')).addEdge(START, 'read').addEdge('read', 'check').addEdge('check', 'write').addEdge('write', END).compile({ checkpointer: new MemorySaver() }), cfg = (n) => ({ configurable: n ? { thread_id: n } : {} });
    for (const [n, who, stop] of [['7', 'Paula', 'check'], ['8', 'Tom', 'write']]) { fail = stop; await g.invoke({ who }, cfg(n)).catch(() => {}); } fail = null; if (!r.stage.isConnected) return;
    const CALLS = [['Tom', '“Here’s **Tom**. What about my story? The light went out!”', '8', 'none', 'Tom’s folder was still there, and LangGraph went on with the room “write”. Nothing else ran again.'], ['Ada', '“Good evening, my name is **Ada**. I found a scrap in my soup!”', '9', 'tip', 'A new caller, a new number. Her folder starts empty.'], ['Paula', '“**Paula** again. My case can go on now.”', '7', 'none', 'Paula’s folder went on with “check”, and then with “write”.']];
    const number = choice('Which number?', [['7', 'No. 7'], ['8', 'No. 8'], ['9', 'No. 9'], ['', 'no number']], '9'), put = choice('What do you put in?', [['tip', 'what the caller says'], ['none', 'nothing, just go on']], 'tip'), call = h('p', { class: 'nw-tipline no-voice' }), out = slip(), shelf = h('ul', { class: 'nw-shelf no-voice' }), draw = async () => { shelf.replaceChildren(...await Promise.all(['7', '8', '9'].map(async (n) => { const st = await g.getState(cfg(n)), v = st.values.notes || []; return h('li', { class: st.next?.length ? 'open' : v.length ? 'done' : '' }, h('b', { text: `No. ${n}` }), h('span', { text: v.length ? v.join(', ') : 'empty' }), h('small', { text: st.next?.length ? `next room: ${st.next[0]}` : v.length ? 'finished' : 'not used yet' })); }))); };
    const ring = () => { const c = CALLS[at]; call.replaceChildren(h('small', { text: `Call ${at + 1} of ${CALLS.length}` }), ...T(c[1]).childNodes); }, go = btn('Off you go', async () => {
      if (busy) return; busy = true; go.disabled = true; out.hide(); const [who, , n, what, good] = CALLS[at], num = number.value, inp = put.value, before = num ? (await g.getState(cfg(num))).values.notes || [] : []; let err = null, res = null; if (num === n && inp === what) { res = await g.invoke(inp === 'tip' ? { who } : null, cfg(num)); } else { try { const probe = new StateGraph(S).addNode('read', step('read')).addNode('check', step('check')).addNode('write', step('write')).addEdge(START, 'read').addEdge('read', 'check').addEdge('check', 'write').addEdge('write', END).compile({ checkpointer: new MemorySaver() }); if (num && before.length) { const w = num === '7' ? ['Paula', 'check'] : num === '8' ? ['Tom', 'write'] : ['Ada', null]; fail = w[1]; await probe.invoke({ who: w[0] }, cfg(num)).catch(() => {}); fail = null; } res = await probe.invoke(inp === 'tip' ? { who } : null, cfg(num)); } catch (e) { err = e; fail = null; } }
      if (!r.stage.isConnected) return; await draw(); if (num === n && inp === what) { r.right(); await tremble(shelf.children['789'.indexOf(n)], 4, 3); out.show(`Folder No. ${n}`, res.notes.join(', '), good); at++; if (at === CALLS.length) { r.add(Math.max(1, 3 - falls)); flutterAt(shelf, 9, 0.8); r.say('Every caller has the right folder. The number is all LangGraph needs to find the pile of copies.'); return r.next('Next night', two); } ring(); busy = false; go.disabled = false; return; }
      falls++; r.wrong(); if (err) out.show('LangGraph says', err.message.split('.')[0] + '.', !num ? 'Without a number it doesn’t know on which pile the copy belongs.' : 'There’s nothing in this folder yet. Who has never started can’t go on.'); else out.show('That’s what would be in the folder', res.notes.join(', '), num === n ? 'You put something new in, so it starts from the first room again. The case only wanted to go on.' : before.length ? 'Two people in one folder! That was the wrong number.' : 'This number is new, so nobody knows anything about the case.'); busy = false; go.disabled = false;
    }, 'go'); ring(); await draw(); r.show(h('div', { class: 'nw-lay' }, shelf, call, number.root, put.root, bar(go), out.root)); r.stage.solve = (n, w) => { number.set(n); put.set(w); go.click(); };
  };
  // 2: where does it go on?
  const two = () => {
    const CASES = [{ rooms: ROOMS.slice(0, 4), links: [['read'], ['check'], ['write'], ['measure']], stop: ['write'], text: 'The light goes out **while “Write it” is working**.' }, { rooms: [['read', 'Read it', 'folder'], ['ida', 'Ida', 'column'], ['otto', 'Otto', 'bell'], ['print', 'Print it', 'boss']], links: [['read'], ['ida', 'otto'], ['print']], stop: ['otto'], text: 'Ida and Otto work **at the same time**. Ida is finished, then Otto’s room crashes.' }, { rooms: [['read', 'Read it', 'folder'], ['ida', 'Ida', 'column'], ['otto', 'Otto', 'bell'], ['print', 'Print it', 'boss']], links: [['read'], ['ida', 'otto'], ['print']], stop: ['print'], text: 'Both are finished, and the light goes out **while “Print it” is working**.' }]; let at = 0, falls = 0;
    r.part(2, 'Night 2: where does it go on?', 'The light goes out, and comes back. **Tap the room that has to work again.** Then the real LangGraph shows whether you’re right.');
    const show = () => {
      const c = CASES[at], R = row(c.rooms), s = says(), out = slip(); let busy = true; s.say(c.text); r.show(h('div', { class: 'nw-lay' }, R.root, s.root, out.root));
      const start = async () => {
        const { StateGraph, Annotation, START, END, MemorySaver } = await lib(); let dark = true; const ran = [], g = new StateGraph(Annotation.Root({ n: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }) }));
        for (const [id] of c.rooms) g.addNode(id, async () => { ran.push(id); if (!R.root.isConnected) return {}; R.on(id); await hold(id === 'otto' ? 11 : 6); if (dark && c.stop.includes(id)) throw new Error('dark'); R.off(id); return { n: [id] }; }); c.links.forEach((row_, i) => row_.forEach((id) => { if (!i) g.addEdge(START, id); })); c.links.forEach((row_, i) => { const nxt = c.links[i + 1]; if (!nxt) g.addEdge(row_.length > 1 ? row_ : row_[0], END); else nxt.forEach((n) => g.addEdge(row_.length > 1 ? row_ : row_[0], n)); });
        const G = g.compile({ checkpointer: new MemorySaver() }), k = { configurable: { thread_id: 'x' } }; await G.invoke({}, k).catch((e) => { if (e.message !== 'dark') throw e; }); if (!R.root.isConnected) return; R.dark(true); play('bad'); busy = false; for (const e of Object.values(R.cards)) e.classList.add('ask'); s.say(`${c.text} The power’s back. Which room has to work again **first**?`);
        const guess = async (id) => { if (busy) return; busy = true; dark = false; ran.length = 0; for (const e of Object.values(R.cards)) e.classList.remove('ask'); R.dark(false); R.cards[id].classList.add('mine'); await G.invoke(null, k); if (!R.root.isConnected) return; const ok = ran[0] === id; const name = c.rooms.find(([x]) => x === ran[0])[1]; if (ok) r.right(); else { r.wrong(); falls++; } out.show(ok ? 'Exactly' : 'Not quite', `It went on with “${name}”.`, ['The copy after “Check it” was there. The half-finished work of “Write it” wasn’t.', 'Ida’s room didn’t run again. LangGraph had already noted what it handed back, although the stroke wasn’t over.', 'Everything before it lies on the pile. Only the printing starts again.'][at]); at++; if (at < CASES.length) r.next('Next power cut', () => { r.row(); show(); }); else { r.add(Math.max(1, 3 - falls)); r.say('It always goes on with what wasn’t finished. Finished rooms never work twice.'); r.next('Next night', three); } };
        for (const [id] of c.rooms) { const e = R.cards[id]; e.tabIndex = 0; e.setAttribute('role', 'button'); e.addEventListener('click', () => guess(id)); e.addEventListener('keydown', (x) => { if (x.key === 'Enter') guess(id); }); } r.stage.solve = guess;
      }; start().catch((e) => { console.error(e); s.say('LangGraph didn’t load. Please reload the page.'); });
    }; show();
  };
  // 3: scissors. One big room does five jobs, and every cut costs a copy
  const three = () => {
    const JOBS = [['read the letter', 1], ['ask the big model', 30], ['count the letters', 1], ['draw the picture', 25], ['write it into the page', 2]], CUTS = [2, 4, 4], BUDGET = 67; let cuts = new Set(), falls = 0, busy = false; r.part(3, 'Night 3: the scissors', `Somebody has put five jobs into **one** room. If the light goes out, the whole room starts again. Cut it into smaller rooms: tap the dashed lines. Every cut costs 1 coin for the copy. The light will go out **three times** tonight. Stay under **${BUDGET} coins**.`);
    const paper = h('ol', { class: 'nw-cut no-voice' }), sum = h('p', { class: 'nw-sum no-voice', text: 'No cuts yet: one big room.' }), log = h('ol', { class: 'nw-log no-voice' }), out = slip(), items = [], lines = [];
    JOBS.forEach(([t, c], i) => { const li = h('li', {}, h('span', { text: t }), h('b', { text: `${c} ${c === 1 ? 'coin' : 'coins'}` })); items.push(li); paper.append(li); if (i < JOBS.length - 1) { const b = h('button', { type: 'button', class: 'snip', 'aria-pressed': 'false', 'aria-label': `Cut after “${t}”`, onclick: () => { if (busy) return; if (cuts.has(i)) cuts.delete(i); else cuts.add(i); b.setAttribute('aria-pressed', String(cuts.has(i))); b.parentElement.classList.toggle('cut', cuts.has(i)); play('tap'); tremble(paper, 3, 3); sum.textContent = `${cuts.size + 1} ${cuts.size ? 'rooms' : 'room'}`; } }, h('i')); lines.push(b); paper.append(h('li', { class: 'line' }, b)); } });
    const go = btn('Let the night begin', async () => {
      if (busy) return; busy = true; go.disabled = true; out.hide(); log.replaceChildren(); const { StateGraph, Annotation, START, END, MemorySaver } = await lib(), groups = []; let g0 = []; JOBS.forEach((_, i) => { g0.push(i); if (cuts.has(i) || i === JOBS.length - 1) { groups.push(g0); g0 = []; } }); let paid = 0, copies = 0; const dark = [...CUTS], g = new StateGraph(Annotation.Root({ n: Annotation() })), count = () => { sum.replaceChildren(h('b', { text: `${paid} coins` }), ' spent'); };
      groups.forEach((list, k) => { g.addNode(`room${k}`, async () => { for (const i of list) { if (!paper.isConnected) return {}; items[i].classList.add('on'); play('tap'); await hold(JOBS[i][1] > 5 ? 5 : 3); paid += JOBS[i][1]; count(); items[i].classList.remove('on'); if (dark.length && dark[0] === i) { dark.shift(); throw new Error('dark'); } items[i].classList.add('done'); } return { n: k }; }); g.addEdge(k ? `room${k - 1}` : START, `room${k}`); }); g.addEdge(`room${groups.length - 1}`, END); const G = g.compile({ checkpointer: new MemorySaver() }), c = { configurable: { thread_id: 'cut' } };
      let input = {}, tries = 0; while (tries++ < 9) { try { await G.invoke(input, c); break; } catch (e) { if (e.message !== 'dark') { console.error(e); break; } if (!paper.isConnected) return; paper.classList.add('dark'); play('bad'); const next = Number((await G.getState(c)).next[0]?.slice(4) ?? 0), at = groups[next][0]; log.append(h('li', { text: `Dark! It goes on with “${JOBS[at][0]}”.` })); await hold(6); items.forEach((e, i) => { if (i >= at) e.classList.remove('done'); }); paper.classList.remove('dark'); input = null; } }
      copies = cuts.size; paid += copies; count(); if (!paper.isConnected) return; if (paid <= BUDGET) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(sum, 9, 0.8); r.say(`${paid} coins, with ${copies} for the copies. After the expensive jobs there’s a cut, so their work is never lost. That’s how you find good rooms: **cut where repeating would hurt.**`); r.next('Finish', () => r.end(9, 'Nothing gets lost tonight', 'The night is saved', 'A copy after every room, a number for every case, and expensive work in a room of its own.')); return; }
      falls++; r.wrong(); out.show('In the morning', `${paid} coins, but only ${BUDGET} were allowed.`, cuts.size === 4 ? 'Very safe! But every copy costs a coin. After which cheap jobs is it not worth it?' : cuts.size ? 'Look at the list: which expensive job had to be done again? Put a cut right after it.' : 'One big room, and it started from the top every time.'); busy = false; go.disabled = false; items.forEach((e) => e.classList.remove('done', 'on'));
    }, 'go'); r.show(h('div', { class: 'nw-lay' }, paper, bar(go), sum, log, out.root)); r.stage.solve = (list) => { lines.forEach((b, i) => { if (list.includes(i) !== cuts.has(i)) b.click(); }); go.click(); };
  };
  one();
}

