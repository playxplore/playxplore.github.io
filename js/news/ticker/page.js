// LangChain & LangGraph, level 18: streaming. The real LangGraph sends its updates here with stream(). The words of the article were recorded from a real model, with their real pauses.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, play, flutterAt, press, tremble, calm, carry } from '../parts.js';
import { choice, says, bar, slip, pieces } from '../bits.js';
import { lib } from '../board.js';
import { pic, room, tag } from '../draw.js';

const load = () => (load.once ||= fetch('data/news-ticker.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { load.once = null; throw e; }));
const U = () => (calm() ? 3 : 210), nap = (s) => new Promise((ok) => setTimeout(ok, s * U()));

/* ---------- the crowd outside, and a board ---------- */
const HAT = ['M-13 -16h26v-5h-6v-13h-14v13h-6z', 'M-15 -15c2 -14 28 -14 30 0z', 'M-12 -17c-3 -12 27 -14 25 2l6 2h-31z', 'M-9 -18l9 -15l9 15z'];
function crowd(n = 14) {
  const who = Array.from({ length: n }, (_, i) => { const e = h('i', { class: 'one', style: `--x:${((i + 0.5) / n) * 100}%;--y:${(i * 7) % 9}px` }); e.innerHTML = `<svg viewBox="-24 -40 48 84"><path d="M-22 44c0 -30 8 -40 22 -40s22 10 22 40z" fill="${i % 4 === 1 ? '#d8232a' : i % 3 ? '#14161d' : '#5a5c66'}"/><path d="M-16 20h30M-18 28h34M-19 36h36" stroke="#f4eddc" stroke-width="2.4" opacity=".5"/><circle cy="-8" r="13" fill="#f4eddc"/><path d="${HAT[i % 4]}" fill="${i % 5 === 2 ? '#d8232a' : '#14161d'}"/></svg>`; return e; }), root = h('div', { class: 'nw-crowd no-voice', 'aria-hidden': 'true' }, who); let gone = 0;      // our own drawing
  return { root, get left() { return n - gone; }, reset() { gone = 0; who.forEach((e) => { e.className = 'one'; e.style.transform = ''; }); }, async leave(k = 1) { for (let i = 0; i < k && gone < n - 1; i++) { const e = who[(gone * 5 + 3) % n]; gone++; e.classList.add('away'); carry(e, [0, 0, 0], [gone % 2 ? 260 : -260, 6, gone % 2 ? 8 : -8], { pictures: 12, high: 8, stay: true }).then(() => { e.style.transform = ''; }); } } };
}
function screen(name) { const out = h('div', { class: 'out' }), root = h('div', { class: 'nw-screen no-voice' }, h('b', { text: name }), out); let word = null; return { root, out, clear() { out.replaceChildren(); word = null; root.classList.remove('good', 'bad'); }, word(w, cls = '') { if (!word) { word = h('p', { class: `wordy ${cls}` }); out.append(word); } word.append(w); out.scrollTop = 1e5; }, line(t, cls = '') { word = null; const p = h('p', { class: cls, text: t }); out.append(p); out.scrollTop = 1e5; press(p, 0); play('tap'); return p; }, end() { word = null; } }; }

export async function build(root) {
  lib().catch(() => {}); const d = await load();
  root.append(top('ticker', { title: ['Streaming'], lede: 'Streaming means that your app shows something while it’s still working: which steps are finished, or the answer word by word.', who: ['ida', 'Ida Italic'], quote: 'If nothing happens for ten seconds, people think it’s broken.', brief: [
    ['What does it do?', 'Instead of one result at the end, you get many small pieces on the way: every finished step, every word of the model, or your own messages such as “page 2 of 5”.'],
    ['Why do we use it?', 'An app with a language model often needs ten seconds or more. Streaming doesn’t make it faster. But people see at once that it’s working, and they can start reading.'],
    ['How do we use it?', 'Call `graph.stream(...)` instead of `invoke`. With `stream_mode` you choose what you get: `"updates"` for finished steps, `"messages"` for words, `"custom"` for your own messages.'],
  ], tryit: 'The app needs about eleven seconds, and people are waiting in front of the screen. Choose what they get to see, and watch how many stay.', inside: tryIt(d) }), sheet(
    newWords('streaming', 'stream mode', 'model token', 'graph state'), movie('ticker', 37),
    block('Don’t wait for the end', ['An AI app often works for ten seconds or a whole minute. That isn’t faster with streaming. But people see from the first second that something’s happening, and they can start reading.'], flow('Three things LangGraph can send while it works', [
      ['**Finished steps:** each time a node is done, what it returned (`updates`)', pic('A node is done', room(100, 78, 'check', '', 100) + tag(218, 78, 'check: done', true, 21))],
      ['**Words:** every single word, as the model writes it (`messages`)', pic('Words', tag(60, 60, 'At', false, 21) + tag(118, 60, '23:10', false, 21) + tag(196, 60, 'last', false, 21) + tag(98, 112, 'night,', false, 21) + tag(176, 112, 'a', false, 21) + tag(226, 112, '…', true, 21))],
      ['**Your own messages:** whatever you want to say in the middle of a node (`custom`)', pic('Your own message', tag(150, 84, '3 of 5 pictures glued', true, 25))],
    ])),
    game({ id: 'ticker-board', title: 'What does the screen show?', how: 'Choose the right stream mode for every screen. Then hide what isn’t meant for visitors. And in the end, make sure that it’s never silent for too long.', start: (api) => boards(api, d) }),
    block('The same thing in code', ['Instead of `invoke` you call `stream`, and you say what you’d like to get. Several modes at the same time are fine.'], code({
      py: `from langgraph.config import get_stream_writer

def look_up(state):
    say = get_stream_writer()
    for i, page in enumerate(pages, 1):
        say({"note": f"page {i} of {len(pages)}"})        # your own message
        search(page)
    return {"notes": found}

for kind, data in graph.stream(tip, config, stream_mode=["updates", "messages", "custom"]):
    if kind == "messages":
        piece, about = data
        if about["langgraph_node"] == "write":          # only show this node
            print(piece.text, end="")
    elif kind == "custom":
        print(data["note"])`,
      ts: `const lookUp = async (state, config) => {
  for (const [i, page] of pages.entries()) {
    config.writer?.({ note: \`page \${i + 1} of \${pages.length}\` });   // your own message
    await search(page);
  }
  return { notes: found };
};

const stream = await graph.stream(tip, { ...config, streamMode: ["updates", "messages", "custom"] });
for await (const [kind, data] of stream) {
  if (kind === "messages") {
    const [piece, about] = data;
    if (about.langgraph_node === "write")               // only show this node
      process.stdout.write(piece.text);
  } else if (kind === "custom") {
    console.log(data.note);
  }
}`,
    }, 'Live')),
    block('Which mode for what?', null, table(['`stream_mode`', 'What comes', 'Good for'], [
      ['`values`', 'The whole state after every round', 'Finding mistakes. Too much for visitors, and maybe private'], ['`updates`', 'Only what a node returned', 'A list of steps with check marks'], ['`messages`', 'Every word of the model, and which node it comes from', 'Chats and long texts'], ['`custom`', 'Your own messages', 'Progress inside a slow node'], ['`debug`', 'Everything, with all details', 'Only for you'],
    ])),
    interviewed('ticker'), block('Three quick questions', null, questions('ticker', [
      { q: 'Three nodes of your app call a model: one sorts, one takes notes, one writes the answer. You stream `messages` to the visitor. What do they see?', a: 1, pic: pic('Three nodes', room(60, 70, 'check', 'sorts', 72) + room(150, 70, 'labels', 'notes', 72) + room(240, 70, 'writers', 'answers', 72)), o: ['Only the answer', 'The words of all three, one after the other', 'Nothing, it’s an error'], why: 'Every model call streams. Look at `langgraph_node`, and only let the node through that’s meant for visitors.' },
      { q: 'Your app streams beautifully. Is it finished sooner than before?', a: 2, pic: pic('A clock', room(150, 78, 'bell', '10 seconds', 112)), o: ['Yes, much sooner', 'Yes, but only on phones', 'No. It only feels shorter'], why: 'The work takes just as long. But the first word comes after one second instead of ten.' },
      { q: 'A check after the writing says: “Don’t publish this!” But the words are already on the screen. What do you do?', a: 0, pic: pic('Too late', tag(150, 60, 'It was the …', false, 26) + tag(150, 116, 'STOP', true, 30)), o: ['Check first and stream afterwards, whenever a mistake would be bad', 'Stream faster', 'Delete the words quickly'], why: 'What people have read, they have read. For delicate things, show steps (“is being checked”) instead of words.' },
    ])), source(`The article is real: ${d.model} wrote it on our computer, and we recorded the time of every word. The name in it is invented by the model. On this page, the recorded words travel as our own messages. With a real model, \`messages\` does that by itself.`)));
}

/* ---------- the newsroom that the boards listen to ---------- */
const ROOMS = [['look', 'Look it up', 3], ['notes', 'Take notes', 2.5], ['write', 'Write it', 3.4], ['check', 'Check it', 2.4]];
async function newsroom(d) {
  const { StateGraph, Annotation, START, END } = await lib(), g = new StateGraph(Annotation.Root({ tip: Annotation(), private: Annotation(), article: Annotation(), ok: Annotation() })), work = {
    look: async (s, c) => { for (let i = 1; i <= 3; i++) { c.writer?.({ kind: 'own', room: 'look', text: `box ${i} of 3` }); await nap(1); } return { tip: 'yellow scraps' }; }, notes: async (s, c) => { for (const w of ['Paula, ', 'Fold Street 3, ', 'at home ', 'alone']) { c.writer?.({ kind: 'word', room: 'notes', text: w }); await nap(0.6); } return { private: 'Paula, Fold Street 3' }; },
    write: async (s, c) => { let was = 0; for (const [w, ms] of d.words) { await nap((ms - was) / 1000); was = ms; c.writer?.({ kind: 'word', room: 'write', text: w }); } return { article: d.words.map((x) => x[0]).join('') }; }, check: async (s, c) => { c.writer?.({ kind: 'word', room: 'check', text: 'Hm, who is this Emily? ' }); await nap(1.2); c.writer?.({ kind: 'word', room: 'check', text: 'Nobody knows her.' }); await nap(1.2); return { ok: 'yes' }; },
  }; ROOMS.forEach(([id], i) => { g.addNode(id, work[id]); g.addEdge(i ? ROOMS[i - 1][0] : START, id); }); g.addEdge('check', END); return g.compile();
}
const short = (v) => Object.entries(v).filter(([, x]) => x != null).map(([k, x]) => `${k}: ${String(x).slice(0, 34)}${String(x).length > 34 ? '…' : ''}`).join(' | ');

function tryIt(d) {
  const mode = choice('What does the screen show?', [['none', 'only the end result'], ['updates', 'finished steps'], ['custom', 'own messages'], ['messages', 'every word'], ['values', 'the whole state']], 'none', () => { B.clear(); C.reset(); }), B = screen('THE EARLY BIRD, live'), C = crowd(), s = says('The app needs about eleven seconds. Watch the people in front of the screen.'); let busy = false;
  const go = btn('Start the app', async () => {
    if (busy) return; busy = true; go.disabled = true; mode.lock(true); B.clear(); C.reset(); const g = await newsroom(d), m = mode.value; let last = performance.now(), on = true; const mark = () => { last = performance.now(); }; (async () => { while (on && B.root.isConnected) { await nap(0.5); if ((performance.now() - last) / U() > 3.6) { C.leave(1); if (!calm()) await nap(0.35); } } })();
    for await (const [k, x] of await g.stream({}, { streamMode: ['updates', 'values', 'custom'] })) { if (!B.root.isConnected) { on = false; return; } if (k === 'custom') { if (m === 'custom' && x.kind === 'own') { B.line(x.text); mark(); } if (m === 'messages' && x.kind === 'word' && x.room === 'write') { B.word(x.text); mark(); } } if (k === 'updates' && m === 'updates') { B.line(`✓ ${ROOMS.find((r) => r[0] === Object.keys(x)[0])[1]}`); mark(); } if (k === 'values' && m === 'values' && Object.keys(x).length) { B.line(short(x)); mark(); } }
    if (m === 'none') B.line(d.words.map((x) => x[0]).join('')); mark(); on = false; busy = false; go.disabled = false; mode.lock(false); if (!B.root.isConnected) return;
    s.say(({ none: 'Eleven seconds of nothing, and then everything at once.', updates: 'A check mark after every node. People see that it’s moving.', custom: 'Messages while it was looking things up. But after that, silence again.', messages: 'The words came as they were written. But before the first word there was a long silence.', values: 'The whole state, again and again. And Paula’s address was up there for everybody to read!' })[m] + ` ${C.left} of 14 people are still here.`);
  }, 'go'); return h('div', { class: 'nw-desk' }, mode.root, bar(go), h('div', { class: 'nw-square' }, B.root, C.root), s.root);
}

/* ---------- the game ---------- */
function boards(api, d) {
  const r = rounds(api, 3), KIND = { updates: 'finished steps', custom: 'own messages', messages: 'every word', values: 'the whole state' };
  const one = () => {
    r.part(1, 'Part 1: four people', 'Four people look at the same run, and everybody needs something else. Give each of them one stream mode.'); const WANT = [['crowd', 'A visitor', 'wants to read along while the article is being written', 'messages', 'The words of the article should appear one by one.'], ['bold', 'Mrs. Bold', 'wants a list: which steps are finished?', 'updates', 'She doesn’t want to read. She wants check marks.'], ['otto', 'Otto', 'wants to know how far the search has got: 1 of 3, 2 of 3 …', 'custom', 'What happens **inside** a node only gets out if you send it yourself.'], ['fine', 'Mr. Fine Print', 'looks for a mistake and wants to see everything after every step', 'values', 'He needs the complete state, every time.']]; let falls = 0, busy = false; const home = h('div', { class: 'nw-jobs' }), out = slip(), B = WANT.map(([id, name, w]) => { const b = screen(name), el = h('div', { class: 'plug' }); b.root.prepend(h('p', { class: 'who' }, h('img', { src: `art/news/${id === 'crowd' ? 'ida' : id}.webp`, alt: '', draggable: 'false' }), h('span', { text: w }))); b.root.append(el); return { ...b, id, el }; });
    const P = pieces({ pieces: Object.entries(KIND).map(([id, t]) => ({ id, node: [t, ' ', h('code', { text: id })] })), slots: B.map((b, i) => ({ id: b.id, el: b.el, label: `Board: ${WANT[i][1]}` })), home, change: () => { out.hide(); go.disabled = B.some((b) => !P.get(b.id).length); } });
    const go = btn('Start the app', async () => { if (busy) return; busy = true; go.disabled = true; P.lock(true); out.hide(); B.forEach((b) => b.clear()); const g = await newsroom(d), of = (k) => B.find((b) => P.get(b.id)[0] === k); for await (const [k, x] of await g.stream({}, { streamMode: ['updates', 'values', 'custom'] })) { if (!home.isConnected) return; if (k === 'custom') { if (x.kind === 'own') of('custom').line(x.text); if (x.kind === 'word' && x.room === 'write') of('messages').word(x.text); } if (k === 'updates') of('updates').line(`✓ ${ROOMS.find((q) => q[0] === Object.keys(x)[0])[1]}`); if (k === 'values' && Object.values(x).some((v) => v != null)) of('values').line(short(x)); }
      const bad = WANT.filter((w) => P.get(w[0])[0] !== w[3]); B.forEach((b, i) => b.root.classList.add(P.get(b.id)[0] === WANT[i][3] ? 'good' : 'bad')); if (!bad.length) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(home, 9, 0.8); r.say('One run, four screens, and LangGraph sent all of it at the same time.'); return r.next('Next part', two); } falls++; r.wrong(); out.show(bad[0][1], bad[0][2], bad[0][4]); busy = false; go.disabled = false; P.lock(false); }, 'go'); go.disabled = true;
    r.show(h('div', { class: 'nw-lay' }, home, h('div', { class: 'nw-screens' }, B.map((b) => b.root)), bar(go), out.root)); r.stage.solve = (m) => { for (const [k, v] of Object.entries(m)) P.put(v, k, true); go.disabled = false; go.click(); };
  };
  const two = () => {
    r.part(2, 'Part 2: not for everybody', 'Now the words of **every** node are streamed to visitors. Three nodes use a model. Decide which node may be seen.'); let falls = 0, busy = false; const B = screen('THE EARLY BIRD, live'), C = crowd(), out = slip(), may = { notes: true, write: true, check: true }, NAME = { notes: ['Take notes', 'writes down who called, and from where'], write: ['Write it', 'writes the article'], check: ['Check it', 'comments on the article'] };
    const T_ = Object.keys(may).map((id) => { const b = h('button', { type: 'button', class: 'nw-voice', 'aria-pressed': 'true', onclick: () => { if (busy) return; may[id] = !may[id]; show(); play('tap'); out.hide(); } }), show = () => { b.setAttribute('aria-pressed', String(may[id])); b.replaceChildren(h('b', { text: NAME[id][0] }), h('span', { text: NAME[id][1] }), h('em', { text: may[id] ? 'visitors see it' : 'hidden' })); }; show(); b.show = show; return b; });
    const go = btn('Start the app', async () => { if (busy) return; busy = true; go.disabled = true; out.hide(); B.clear(); C.reset(); const g = await newsroom(d); for await (const x of await g.stream({}, { streamMode: 'custom' })) { if (!B.root.isConnected) return; if (x.kind !== 'word' || !may[x.room]) continue; if (B.now !== x.room) { B.end(); B.now = x.room; } B.word(x.text, x.room === 'write' ? '' : 'leak'); if (x.room !== 'write') play('bad'); } B.now = null;
      if (may.write && !may.notes && !may.check) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(B.root, 9, 0.8); r.say('Only the article. The other nodes work just the same, but visitors don’t see their words.'); return r.next('Next part', three); } falls++; r.wrong(); await tremble(B.root, 4, 4); out.show(may.notes ? 'On the screen, for everybody:' : may.check ? 'Visitors read:' : 'The screen is empty', may.notes ? 'Paula, Fold Street 3, at home alone' : may.check ? 'Hm, who is this Emily? Nobody knows her.' : '…', may.notes ? 'Nobody may read that. Private notes must not be streamed.' : may.check ? 'That’s an honest remark, but it’s only meant for your team.' : 'Now nothing is streamed at all, and people came for the article.'); busy = false; go.disabled = false; }, 'go');
    r.show(h('div', { class: 'nw-lay' }, h('div', { class: 'nw-voices no-voice' }, T_), bar(go), h('div', { class: 'nw-square' }, B.root, C.root), out.root)); r.stage.solve = (m) => { Object.assign(may, m); T_.forEach((b) => b.show()); go.click(); };
  };
  const three = () => {
    const LANE = [['Look it up', 9], ['Call the harbour', 7], ['Write it', 4], ['Check it', 3]], ALL = 23, W0 = 16, W1 = 20, MAX = 5; r.part(3, 'Part 3: no long silence', `This run takes 23 seconds. Words only come while the model is writing. You may send **three** messages of your own. Tap the time line to place them. If nothing new appears for more than **${MAX} seconds**, people leave.`); let falls = 0, busy = false; const pins = new Set(), B = screen('THE EARLY BIRD, live'), C = crowd(), out = slip(), left = h('p', { class: 'nw-count no-voice' });
    const cells = Array.from({ length: ALL }, (_, i) => { const inWrite = i >= W0 && i < W1, b = h('button', { type: 'button', class: inWrite ? 'wordy' : '', disabled: inWrite, 'aria-pressed': 'false', 'aria-label': `Second ${i}`, onclick: () => { if (busy) return; if (pins.has(i)) pins.delete(i); else if (pins.size < 3) pins.add(i); else { tremble(line, 3, 3); return; } play('tap'); draw(); } }); return b; }), line = h('div', { class: 'nw-line no-voice' }, h('div', { class: 'rooms' }, LANE.map(([t, n]) => h('span', { style: `flex:${n}`, text: t }))), h('div', { class: 'cells' }, cells)), draw = () => { cells.forEach((b, i) => { if (!b.disabled) b.setAttribute('aria-pressed', String(pins.has(i))); }); left.textContent = `${3 - pins.size} messages left`; out.hide(); }; draw();
    const SAY = ['Searching, page 1 …', 'Found something about scraps …', 'Calling the harbour …'];
    const go = btn('Start the app', async () => { if (busy) return; busy = true; go.disabled = true; out.hide(); B.clear(); C.reset(); const { StateGraph, Annotation, START, END } = await lib(), spots = [...pins].sort((a, b) => a - b); const g = new StateGraph(Annotation.Root({ x: Annotation() })).addNode('night', async (s, c) => { for (let t = 0; t < ALL; t++) { const k = spots.indexOf(t); if (k >= 0) c.writer?.({ t, text: SAY[k] }); if (t >= W0 && t < W1) c.writer?.({ t, word: d.words.slice((t - W0) * 8, (t - W0) * 8 + 8).map((x) => x[0]).join('') }); c.writer?.({ t, tick: 1 }); await nap(0.55); } return {}; }).addEdge(START, 'night').addEdge('night', END).compile(); let last = 0, worst = [0, 0]; for await (const x of await g.stream({}, { streamMode: 'custom' })) { if (!B.root.isConnected) return; if (x.tick) { cells.forEach((b, i) => b.classList.toggle('now', i === x.t)); if (x.t - last > MAX) C.leave(1); continue; } if (x.t - last > worst[0]) worst = [x.t - last, last]; last = x.t; if (x.word) B.word(x.word); else B.line(x.text); } if (ALL - last > worst[0]) worst = [ALL - last, last]; cells.forEach((b) => b.classList.remove('now'));
      if (worst[0] <= MAX) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(B.root, 9, 0.8); r.say('Three short messages, and nobody went home. The work took exactly as long as before.'); return r.next('Finish', () => r.end(9, 'Nobody went home!', 'The stream is running', 'Stream finished steps, words or messages of your own. Only show the nodes that are meant for visitors, and never stay silent for long.')); } falls++; r.wrong(); out.show(`${worst[0]} seconds of silence`, `after second ${worst[1]}`, `Now there are ${C.left} of 14 people left. Spread your three messages more evenly. While it’s writing, you don’t need any.`); busy = false; go.disabled = false; }, 'go');
    r.show(h('div', { class: 'nw-lay' }, line, left, bar(go), h('div', { class: 'nw-square' }, B.root, C.root), out.root)); r.stage.solve = (list) => { pins.clear(); list.forEach((x) => pins.add(x)); draw(); go.click(); };
  };
  one();
}
