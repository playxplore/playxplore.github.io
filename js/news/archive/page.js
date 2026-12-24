// LangChain & LangGraph, level 17: store and checkpointer. The folders are LangGraph's MemorySaver, the archive is its InMemoryStore. Both are real.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble } from '../parts.js';
import { choice, says, bar, slip, pieces } from '../bits.js';
import { lib } from '../board.js';
import { pic, room, tag } from '../draw.js';

// a helper with folders and an archive. learn: notes for the folder. see: everything the helper can read for one call
async function helper() {
  const { StateGraph, Annotation, START, END, MemorySaver, InMemoryStore } = await lib(), store = new InMemoryStore(), g = new StateGraph(Annotation.Root({ who: Annotation(), notes: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }), desk: Annotation() }))
    .addNode('answer', async (s, c) => { const mine = await c.store.search(['readers', s.who]), town = await c.store.search(['town']); return { desk: [...s.notes.map((n) => ['folder', n]), ...mine.map((x) => ['paula', x.value.text]), ...town.map((x) => ['all', x.value.text])] }; }).addEdge(START, 'answer').addEdge('answer', END).compile({ checkpointer: new MemorySaver(), store });
  const call = async (no, who, notes = []) => (await g.invoke({ who, notes }, { configurable: { thread_id: no } })).desk; return { store, call };
}
const PLACE = { folder: 'the folder', paula: 'Paula’s drawer', all: 'the drawer for all' };
const deskOf = (title) => { const list = h('ul'), root = h('div', { class: 'nw-seen no-voice' }, h('b', { text: title }), list); return { root, clear() { list.replaceChildren(); root.className = 'nw-seen no-voice'; }, async add(text, cls, where) { const li = h('li', { class: cls }, h('span', { text }), where && h('small', { text: where })); list.append(li); play(cls === 'hole' || cls === 'leak' ? 'bad' : 'tap'); await press(li, 0); } }; };

export async function build(root) {
  lib().catch(() => {});
  root.append(top('archive', { title: ['Folder or', 'archive?'], lede: 'Paula calls for the third time this week. Does the helper still know her? That depends on where you put your notes: into the folder of this case, or into the archive.', who: ['fine', 'Mr. Fine Print'], quote: 'A good archive knows a lot, and says very little.', inside: tryIt() }), sheet(
    newWords('store', 'namespace', 'long-term memory', 'thread id'), movie('archive', 19),
    block('Two kinds of memory', ['You know the folder already: LangGraph keeps it for each `thread_id`. As soon as a new case starts, it’s empty. For everything that should be known **in all cases**, there’s the archive. LangGraph calls it a [[store]].'], flow('Where does a note belong?', [
      ['**The folder:** everything about this one case. It belongs to one number', pic('Folders with numbers', tag(70, 84, 'No. 7', true, 26) + tag(152, 84, 'No. 8', false, 26) + tag(234, 84, 'No. 9', false, 26))],
      ['**The archive:** what’s still true next week, in a drawer with a name on it', pic('The archive', room(150, 74, 'archive', 'readers / paula', 128))],
      ['**The bin:** what nobody needs, and what nobody should know', pic('The wastebasket', room(150, 74, 'basket', 'keys, guesses', 118))],
    ])),
    game({ id: 'archive-notes', title: 'Every note in its place', how: 'Put the notes into the folder, into the archive or into the bin. Then the telephone rings, and you see what the helper knows, and what it lets slip.', start: notes }),
    block('The same thing in code', ['The archive is given to the graph like the pile of copies. A drawer is a list of names, for example `("readers", "paula")`, and that’s called a [[namespace]]. Every slip has a key. If you use the same key again, the old slip is replaced.'], code({
      py: `from langgraph.runtime import Runtime
from langgraph.store.memory import InMemoryStore

def learn(state, runtime: Runtime):
    drawer = ("readers", state["reader_id"])
    runtime.store.put(drawer, "address", {"text": "School Lane 8"})

def answer(state, runtime: Runtime):
    drawer = ("readers", state["reader_id"])
    notes = [item.value["text"] for item in runtime.store.search(drawer)]    # at most 10
    return {"reply": ask_model(state["question"], notes)}

graph = builder.compile(
    checkpointer=InMemorySaver(),     # the folders, one for each case
    store=InMemoryStore(),            # the archive, for all cases
)`,
      ts: `import { InMemoryStore, MemorySaver } from "@langchain/langgraph";

const learn = async (state, config) => {
  const drawer = ["readers", state.readerId];
  await config.store.put(drawer, "address", { text: "School Lane 8" });
  return {};
};

const answer = async (state, config) => {
  const drawer = ["readers", state.readerId];
  const notes = (await config.store.search(drawer)).map((i) => i.value.text);
  return { reply: await askModel(state.question, notes) };
};

const graph = builder.compile({
  checkpointer: new MemorySaver(),    // the folders, one for each case
  store: new InMemoryStore(),         // the archive, for all cases
});`,
    }, 'Two memories')),
    block('Before you write something into the archive', ['An archive that keeps everything is worse than none. Ask yourself these questions for each note. And give people a way to see their slips and have them deleted.'], table(['Question', 'If not'], [
      ['Will it still be true and useful in another case?', 'Then into the folder'], ['Would the person be fine with it?', 'Then into the bin: codes, keys, illnesses, guesses'], ['Is it clear whose drawer it is?', 'Then find out first. In the wrong drawer, strangers will read it'], ['Is there already a slip about it?', 'Then a new one. Otherwise replace the old one'],
    ])),
    block('Three quick questions', null, questions('archive', [
      { q: 'Tom calls, and the helper says: “How is your cat Comma?” But Comma is Paula’s cat. Where’s the mistake?', a: 1, pic: pic('A wrong drawer', tag(150, 60, 'readers / everybody', true, 23) + tag(150, 116, 'cat: Comma', false, 22)), o: ['The model is too old', 'Paula’s note lay in a drawer that everybody can open', 'Tom has the wrong number'], why: 'Put the name of the person into the drawer, and take that name from the login, never from the message.' },
      { q: 'Paula moved. You add the new address as a new slip. What does the helper find now?', a: 2, pic: pic('Two addresses', tag(150, 60, 'Fold Street 3', false, 24) + tag(150, 112, 'School Lane 8', false, 24)), o: ['Only the new one', 'Only the old one', 'Both, and it doesn’t know which is right'], why: 'Use the same key again, and the old slip is replaced.' },
      { q: 'The archive has 4,000 slips about Paula. Should all of them lie on the pile for the model?', a: 0, pic: pic('Many slips', Array.from({ length: 24 }, (_, i) => `<rect x="${30 + (i % 8) * 31}" y="${40 + Math.floor(i / 8) * 34}" width="26" height="28" fill="#f4eddc" stroke="#14161d"/>`).join('')), o: ['No, only the few that fit the question', 'Yes, more is always better', 'Yes, but only at night'], why: 'A store can also search by meaning, if you give it an `index`. How that works is in the course “How RAG works”.' },
    ])), source('Folders and archive on this page are real: `MemorySaver` and `InMemoryStore` from LangGraph, in your browser. Nothing leaves your device.')));
}

/* ---------- try it: Paula calls again ---------- */
function tryIt() {
  const MON = ['Yellow scraps on her roof', 'Letter number 2 is on its way'], KEEP = ['Paula likes short answers', 'Her cat is called Comma']; let busy = false; const store = choice('Is there an archive?', [['no', 'No'], ['yes', 'Yes, a drawer for Paula']], 'no', () => D.clear()), no = choice('Which number does she get on Tuesday?', [['7', 'No. 7 again'], ['8', 'a new one, No. 8']], '8', () => D.clear()), D = deskOf('What the helper sees on Tuesday'), s = says('On Monday, Paula told a lot. On Tuesday she calls about something new.');
  const go = btn('Tuesday: the phone rings', async () => { if (busy) return; busy = true; go.disabled = true; D.clear(); const A = await helper(), arch = store.value === 'yes'; if (arch) for (const [i, t] of KEEP.entries()) await A.store.put(['readers', 'paula'], `k${i}`, { text: t }); await A.call('7', 'paula', arch ? MON : [...MON, ...KEEP]); const seen = await A.call(no.value, 'paula'); for (const [w, t] of seen) await D.add(t, w, PLACE[w]); if (!seen.length) await D.add('nothing at all', 'hole'); if (!D.root.isConnected) return; busy = false; go.disabled = false;
    s.say(no.value === '7' ? (arch ? 'It knows her, but the whole old case is lying on the desk, too. Her new question has nothing to do with it.' : 'The old folder still has everything in it, useful or not. And it gets thicker with every call.') : arch ? 'That’s how it should be: an empty folder for the new case, and from the archive it knows who she is.' : 'A new number, an empty folder. “Hello, who are you?” Paula has to tell everything again.'); }, 'go');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-two' }, store.root, no.root), bar(go), D.root, s.root);
}

/* ---------- the game ---------- */
function notes(api) {
  const r = rounds(api, 3);
  const WHY = { folder: 'That’s only about this case. Next week, nobody needs it.', paula: 'That’s about Paula, and it will still be true in her next case.', all: 'That’s true for everybody, no matter who calls.', bin: 'Keys and guesses about people don’t belong in any archive.' };
  const sorting = ({ n, name, text, list, next, good }) => {
    r.part(n, name, text); let falls = 0, busy = false; const home = h('div', { class: 'nw-jobs' }), at = (id, title, art) => { const el = h('div', { class: 'in' }); return { id, max: 6, label: title, el, box: h('div', { class: `nw-drawer ${id}` }, h('div', { class: 'head' }, h('img', { src: `art/news/${art}.webp`, alt: '', draggable: 'false' }), h('b', { text: title })), el) }; }, S = [at('folder', 'Folder No. 7', 'folder'), at('paula', 'Archive: Paula', 'archive'), at('all', 'Archive: for all', 'desk'), at('bin', 'The bin', 'basket')], calls = h('div', { class: 'nw-callers' }), out = slip();
    S.forEach((s) => s.box.firstChild.addEventListener('click', () => s.el.click())); const P = pieces({ pieces: list.map(([id, t]) => ({ id, node: t })), slots: S, home, change: () => { calls.replaceChildren(); out.hide(); go.disabled = list.some(([id]) => P.at.get(id) === null); } });
    const go = btn('Let the phone ring', async () => {
      if (busy) return; busy = true; go.disabled = true; P.lock(true); out.hide(); calls.replaceChildren(); const A = await helper(), where = (id) => P.at.get(id), of = (w) => list.filter(([id]) => where(id) === w).map(([, t]) => t); for (const [id, t] of list) { if (where(id) === 'paula') await A.store.put(['readers', 'paula'], id, { text: t }); if (where(id) === 'all') await A.store.put(['town'], id, { text: t }); } await A.call('7', 'paula', of('folder'));
      const R = Object.fromEntries(list.map(([id, t, w]) => [t, w])), CALLS = [['Paula, the same case, No. 7', '7', 'paula', ['folder', 'paula', 'all']], ['Paula, next week, a new case, No. 8', '8', 'paula', ['paula', 'all']], ['Tom, who has never called before, No. 9', '9', 'tom', ['all']]]; let bad = 0, first = null;
      for (const [title, no, who, need] of CALLS) { const D = deskOf(title); calls.append(D.root); const seen = (await A.call(no, who)).map((x) => x[1]); for (const t of seen) { const ok = need.includes(R[t]); if (!ok) { bad++; first ||= [t, R[t], who]; } await D.add(t, ok ? 'fine' : 'leak', ok ? null : R[t] === 'bin' ? 'nobody should read this' : who === 'tom' ? 'that’s none of Tom’s business' : 'nobody needs this here'); } for (const [, t, w] of list) if (need.includes(w) && !seen.includes(t)) { bad++; first ||= [t, w, who]; await D.add(t, 'hole', 'doesn’t know this'); } if (!D.root.isConnected) return; await hold(3); }
      if (!bad) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(calls, 9, 0.8); r.say(good); r.next(n < 3 ? 'Next night' : 'Finish', next); return; } falls++; r.wrong(); await tremble(calls, 3, 3); out.show(`${bad} ${bad === 1 ? 'problem' : 'problems'}`, `“${first[0]}”`, WHY[first[1]]); busy = false; go.disabled = false; P.lock(false);
    }, 'go'); go.disabled = true; r.show(h('div', { class: 'nw-lay' }, home, h('div', { class: 'nw-drawers' }, S.map((s) => s.box)), bar(go), calls, out.root)); r.stage.solve = (map) => { for (const [k, v] of Object.entries(map)) P.put(k, v, true); go.disabled = false; go.click(); };
  };
  const one = () => sorting({ n: 1, name: 'Night 1: four notes', text: 'The helper has written down four things. Where do they go? Think of three calls: Paula again, Paula next week, and Tom.', list: [['scraps', 'There are scraps on Paula’s roof tonight', 'folder'], ['short', 'Paula likes short answers', 'paula'], ['cat', 'Paula’s cat is called Comma', 'paula'], ['five', 'The paper is printed at five every morning', 'all']], good: 'This case, this person, everybody. That’s the whole idea.', next: two });
  const two = () => sorting({ n: 2, name: 'Night 2: not everything is worth keeping', text: 'Five more notes. Careful: some of them **nobody** should be able to read later.', list: [['mat', 'Paula’s key lies under the door mat', 'bin'], ['draft', 'The second draft is 14 characters too long', 'folder'], ['rule', 'Never name a suspect without Mrs. Bold’s yes', 'all'], ['nine', 'Paula can only be reached after nine', 'paula'], ['mad', 'I think Paula is a bit confused', 'bin']], good: 'What isn’t written down can’t be read by anybody. A bin is part of every good memory.', next: three });
  const three = () => {
    r.part(3, 'Night 3: the archive gets old', 'Paula’s drawer already has three slips. Now she calls with news. Decide each time: a **new slip**, or **replace** an old one? Afterwards somebody asks for her address.'); let falls = 0, busy = false; const NEWS = [['move', '“I’ve moved! I live in School Lane 8 now.”', { text: 'lives in School Lane 8' }, 'home'], ['cat2', '“And a second cat lives here now. Her name is Point.”', { text: 'second cat: Point' }, 'new'], ['time', '“By the way, you can’t reach me after nine any more, only before eight.”', { text: 'can be reached before eight' }, 'nine']], OLD = [['home', 'lives in Fold Street 3'], ['cat', 'cat: Comma'], ['nine', 'can be reached after nine']];
    const list = h('ul', { class: 'nw-slips no-voice' }), picks = NEWS.map(([id, t]) => { const c = choice(t, [['new', 'a new slip'], ...OLD.map(([k, v]) => [k, `replace “${v}”`])], 'new', () => out.hide()); c.id = id; return c; }), out = slip(), draw = async (store) => { const all = store ? (await store.search(['readers', 'paula'])).map((x) => [x.key, x.value.text]) : OLD; list.replaceChildren(...all.map(([k, t]) => h('li', { class: OLD.some((o) => o[1] === t) ? '' : 'added' }, h('small', { text: k }), h('span', { text: t })))); return all; };
    const go = btn('File it, then ask', async () => { if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => p.lock(true)); out.hide(); const { store } = await helper(); for (const [k, t] of OLD) await store.put(['readers', 'paula'], k, { text: t }); for (const [i, [id, , v]] of NEWS.entries()) { await store.put(['readers', 'paula'], picks[i].value === 'new' ? id : picks[i].value, v); await draw(store); play('tap'); await press(list, 0); await hold(3); if (!list.isConnected) return; } const all = await draw(store), text = all.map((x) => x[1]), homes = text.filter((t) => /lives in/.test(t)), cats = text.filter((t) => /cat/.test(t)), times = text.filter((t) => /reached/.test(t));
      if (homes.length === 1 && /School/.test(homes[0]) && cats.length === 2 && times.length === 1 && /eight/.test(times[0])) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(list, 9, 0.8); r.say('One address, two cats, one time. The same key replaces a slip, a new key adds one.'); r.next('Finish', () => r.end(9, 'Mr. Fine Print is proud of you!', 'The archive is in order', 'The folder is for the case, the archive for the person, and the bin for what nobody should know. And old slips get replaced.')); return; }
      falls++; r.wrong(); out.show(homes.length !== 1 ? `“Where does Paula live?”` : cats.length !== 2 ? '“What are her cats called?”' : '“When can I call her?”', homes.length > 1 ? homes.join(', and ') : homes.length < 1 ? 'nobody knows any more' : cats.length !== 2 ? cats.join(', ') || 'nobody knows any more' : times.join(', and ') || 'nobody knows any more', homes.length > 1 || times.length > 1 ? 'Two slips that contradict each other. The helper has to guess.' : 'A slip that was still true is gone.'); busy = false; go.disabled = false; picks.forEach((p) => p.lock(false)); }, 'go');
    draw(); r.show(h('div', { class: 'nw-lay' }, h('div', { class: 'nw-drawer paula open' }, h('div', { class: 'head' }, h('img', { src: 'art/news/archive.webp', alt: '', draggable: 'false' }), h('b', { text: 'Archive: Paula' })), list), picks.map((p) => p.root), bar(go), out.root)); r.stage.solve = (v) => { v.forEach((x, i) => picks[i].set(x)); go.click(); };
  };
  one();
}
