// LangChain & LangGraph, level 17: store and checkpointer. The folders are LangGraph's MemorySaver, the archive is its InMemoryStore. Both are real.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble } from '../parts.js';
import { choice, says, bar, slip, pieces } from '../bits.js';
import { lib } from '../board.js';
import { pic, room, tag } from '../draw.js';

// a helper with folders and an archive. learn: notes for the folder. see: everything the helper can read for one call
async function helper() {
  const { StateGraph, Annotation, START, END, MemorySaver, InMemoryStore } = await lib(), store = new InMemoryStore(), g = new StateGraph(Annotation.Root({ who: Annotation(), notes: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }), desk: Annotation() }))
    .addNode('answer', async (s, c) => { const mine = await c.store.search(['readers', s.who]), town = await c.store.search(['town']); return { desk: [...s.notes.map((n) => ['folder', n]), ...mine.map((x) => ['paula', x.value.text]), ...town.map((x) => ['all', x.value.text])] }; }).addEdge(START, 'answer').addEdge('answer', END).compile({ checkpointer: new MemorySaver(), store });
  const call = async (no, who, notes = []) => (await g.invoke({ who, notes }, { configurable: { thread_id: no } })).desk; return { store, call };
}
const PLACE = { folder: 'the state', paula: 'the store, for Paula', all: 'the store, for all' };
const deskOf = (title) => { const list = h('ul'), root = h('div', { class: 'nw-seen no-voice' }, h('b', { text: title }), list); return { root, clear() { list.replaceChildren(); root.className = 'nw-seen no-voice'; }, async add(text, cls, where) { const li = h('li', { class: cls }, h('span', { text }), where && h('small', { text: where })); list.append(li); play(cls === 'hole' || cls === 'leak' ? 'bad' : 'tap'); await press(li, 0); } }; };

export async function build(root) {
  lib().catch(() => {});
  root.append(top('archive', { title: ['Memory', 'that lasts'], lede: 'The state belongs to one conversation. What your app should still know next week belongs in the store.', who: ['fine', 'Mr. Fine Print'], quote: 'A new conversation, and the state is empty again.', brief: [
    ['What does it do?', 'LangGraph has two kinds of memory. The **state** is for one conversation and is saved under its `thread_id`. The **store** is for all conversations, for example for what a user likes.'],
    ['Why do we use it?', 'People don’t want to explain everything again each time. But not everything should be kept: some things are only true today, and some are private.'],
    ['How do we use it?', 'Give a store to `compile(store=...)`. In a node, save with `store.put(("users", "paula"), "address", {...})`, and read with `store.search(("users", "paula"))`.'],
  ], tryit: 'On Monday, Paula tells the app a few things. On Tuesday she comes back with a new question. What does it still know?', inside: tryIt() }), sheet(
    newWords('store', 'namespace', 'long-term memory', 'thread id'), movie('archive', 38),
    block('Two kinds of memory', ['You know the state already: LangGraph saves it for each `thread_id`. As soon as a new conversation starts, it’s empty. For everything that should be known **in all conversations**, there’s a second memory. LangGraph calls it a [[store]].'], flow('Where does a fact belong?', [
      ['**The state:** everything about this one conversation. It belongs to one `thread_id`', pic('States with their thread_id', tag(70, 84, 'No. 7', true, 26) + tag(152, 84, 'No. 8', false, 26) + tag(234, 84, 'No. 9', false, 26))],
      ['**The store:** what’s still true next week, saved under the name of the person', pic('The store', room(150, 74, 'archive', 'users / paula', 128))],
      ['**Nowhere:** what nobody needs, and what nobody should know', pic('The wastebasket', room(150, 74, 'basket', 'keys, guesses', 118))],
    ])),
    game({ id: 'archive-notes', title: 'What do you save, and where?', how: 'Put every fact into the state, into the store or into the bin. Then people call, and you see what the app knows, and what it gives away.', start: notes }),
    block('The same thing in code', ['You give the store to the graph once, like the checkpointer. Inside, everything is sorted by a [[namespace]], a list of names such as `("users", "paula")`. Every entry has a key. If you use the same key again, the old entry is replaced.'], code({
      py: `from langgraph.runtime import Runtime
from langgraph.store.memory import InMemoryStore

def learn(state, runtime: Runtime):
    space = ("users", state["user_id"])
    runtime.store.put(space, "address", {"text": "School Lane 8"})

def answer(state, runtime: Runtime):
    space = ("users", state["user_id"])
    notes = [item.value["text"] for item in runtime.store.search(space)]    # at most 10
    return {"reply": ask_model(state["question"], notes)}

graph = builder.compile(
    checkpointer=InMemorySaver(),     # state: one for each conversation
    store=InMemoryStore(),            # store: for all conversations
)`,
      ts: `import { InMemoryStore, MemorySaver } from "@langchain/langgraph";

const learn = async (state, config) => {
  const space = ["users", state.userId];
  await config.store.put(space, "address", { text: "School Lane 8" });
  return {};
};

const answer = async (state, config) => {
  const space = ["users", state.userId];
  const notes = (await config.store.search(space)).map((i) => i.value.text);
  return { reply: await askModel(state.question, notes) };
};

const graph = builder.compile({
  checkpointer: new MemorySaver(),    // state: one for each conversation
  store: new InMemoryStore(),         // store: for all conversations
});`,
    }, 'State and store')),
    block('Before you save something in the store', ['Memory that keeps everything is worse than none. Ask yourself these questions for each fact. And give people a way to see what’s saved about them and to have it deleted.'], table(['Question', 'If not'], [
      ['Will it still be true and useful in another conversation?', 'Then only into the state'], ['Would the person be fine with it?', 'Then don’t save it: codes, keys, illnesses, guesses'], ['Is it clear who it’s about?', 'Then find out first. In the wrong namespace, strangers will read it'], ['Is there already an entry about it?', 'Then a new one. Otherwise replace the old one'],
    ])),
    interviewed('archive'), block('Three quick questions', null, questions('archive', [
      { q: 'Tom calls, and the app asks: “How is your cat Comma?” But Comma is Paula’s cat. Where’s the mistake?', a: 1, pic: pic('A wrong namespace', tag(150, 60, 'users / everybody', true, 23) + tag(150, 116, 'cat: Comma', false, 22)), o: ['The model is too old', 'Paula’s fact was saved in a namespace that’s used for everybody', 'Tom has the wrong number'], why: 'Put the ID of the person into the namespace, and take that ID from the login, never from the message.' },
      { q: 'Paula moved. You save the new address under a new key. What does the app find now?', a: 2, pic: pic('Two addresses', tag(150, 60, 'Fold Street 3', false, 24) + tag(150, 112, 'School Lane 8', false, 24)), o: ['Only the new one', 'Only the old one', 'Both, and it doesn’t know which is right'], why: 'Use the same key again, and the old entry is replaced.' },
      { q: 'The store has 4,000 entries about Paula. Should all of them be sent to the model?', a: 0, pic: pic('Many entries', Array.from({ length: 24 }, (_, i) => `<rect x="${30 + (i % 8) * 31}" y="${40 + Math.floor(i / 8) * 34}" width="26" height="28" fill="#f4eddc" stroke="#14161d"/>`).join('')), o: ['No, only the few that fit the question', 'Yes, more is always better', 'Yes, but only at night'], why: 'A store can also search by meaning, if you give it an `index`. How that works is in the course “How RAG works”.' },
    ])), source('State and store on this page are real: `MemorySaver` and `InMemoryStore` from LangGraph, in your browser. Nothing leaves your device.')));
}

/* ---------- try it: Paula calls again ---------- */
function tryIt() {
  const MON = ['Yellow scraps on her roof', 'Letter number 2 is on its way'], KEEP = ['Paula likes short answers', 'Her cat is called Comma']; let busy = false; const store = choice('Does the app have a store?', [['no', 'No'], ['yes', 'Yes, one for facts about people']], 'no', () => D.clear()), no = choice('Which thread_id on Tuesday?', [['7', 'the same as on Monday'], ['8', 'a new one']], '8', () => D.clear()), D = deskOf('What the app knows on Tuesday'), s = says('On Monday, Paula told the app a lot. On Tuesday she asks something new.');
  const go = btn('Tuesday: Paula calls', async () => { if (busy) return; busy = true; go.disabled = true; D.clear(); const A = await helper(), arch = store.value === 'yes'; if (arch) for (const [i, t] of KEEP.entries()) await A.store.put(['readers', 'paula'], `k${i}`, { text: t }); await A.call('7', 'paula', arch ? MON : [...MON, ...KEEP]); const seen = await A.call(no.value, 'paula'); for (const [w, t] of seen) await D.add(t, w, PLACE[w]); if (!seen.length) await D.add('nothing at all', 'hole'); if (!D.root.isConnected) return; busy = false; go.disabled = false;
    s.say(no.value === '7' ? (arch ? 'It knows her, but Monday’s whole conversation is still in the state, too. Her new question has nothing to do with it.' : 'The old state still has everything in it, useful or not. And it gets longer with every message.') : arch ? 'That’s how it should be: an empty state for the new conversation, and the store tells it who she is.' : 'A new `thread_id`, an empty state. “Hello, who are you?” Paula has to explain everything again.'); }, 'go');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-two' }, store.root, no.root), bar(go), D.root, s.root);
}

/* ---------- the game ---------- */
function notes(api) {
  const r = rounds(api, 3);
  const WHY = { folder: 'That’s only about this conversation. Next week, nobody needs it.', paula: 'That’s about Paula, and it will still be true next time.', all: 'That’s true for everybody, no matter who calls.', bin: 'Keys and guesses about people shouldn’t be saved anywhere.' };
  const sorting = ({ n, name, text, list, next, good }) => {
    r.part(n, name, text); let falls = 0, busy = false; const home = h('div', { class: 'nw-jobs' }), at = (id, title, art) => { const el = h('div', { class: 'in' }); return { id, max: 6, label: title, el, box: h('div', { class: `nw-drawer ${id}` }, h('div', { class: 'head' }, h('img', { src: `art/news/${art}.webp`, alt: '', draggable: 'false' }), h('b', { text: title })), el) }; }, S = [at('folder', 'State of this conversation', 'folder'), at('paula', 'Store: Paula', 'archive'), at('all', 'Store: for all', 'desk'), at('bin', 'The bin', 'basket')], calls = h('div', { class: 'nw-callers' }), out = slip();
    S.forEach((s) => s.box.firstChild.addEventListener('click', () => s.el.click())); const P = pieces({ pieces: list.map(([id, t]) => ({ id, node: t })), slots: S, home, change: () => { calls.replaceChildren(); out.hide(); go.disabled = list.some(([id]) => P.at.get(id) === null); } });
    const go = btn('Let people call', async () => {
      if (busy) return; busy = true; go.disabled = true; P.lock(true); out.hide(); calls.replaceChildren(); const A = await helper(), where = (id) => P.at.get(id), of = (w) => list.filter(([id]) => where(id) === w).map(([, t]) => t); for (const [id, t] of list) { if (where(id) === 'paula') await A.store.put(['readers', 'paula'], id, { text: t }); if (where(id) === 'all') await A.store.put(['town'], id, { text: t }); } await A.call('7', 'paula', of('folder'));
      const R = Object.fromEntries(list.map(([id, t, w]) => [t, w])), CALLS = [['Paula, the same conversation', '7', 'paula', ['folder', 'paula', 'all']], ['Paula, next week, a new conversation', '8', 'paula', ['paula', 'all']], ['Tom, who has never called before', '9', 'tom', ['all']]]; let bad = 0, first = null;
      for (const [title, no, who, need] of CALLS) { const D = deskOf(title); calls.append(D.root); const seen = (await A.call(no, who)).map((x) => x[1]); for (const t of seen) { const ok = need.includes(R[t]); if (!ok) { bad++; first ||= [t, R[t], who]; } await D.add(t, ok ? 'fine' : 'leak', ok ? null : R[t] === 'bin' ? 'nobody should read this' : who === 'tom' ? 'that’s none of Tom’s business' : 'nobody needs this here'); } for (const [, t, w] of list) if (need.includes(w) && !seen.includes(t)) { bad++; first ||= [t, w, who]; await D.add(t, 'hole', 'doesn’t know this'); } if (!D.root.isConnected) return; await hold(3); }
      if (!bad) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(calls, 9, 0.8); r.say(good); r.next(n < 3 ? 'Next part' : 'Finish', next); return; } falls++; r.wrong(); await tremble(calls, 3, 3); out.show(`${bad} ${bad === 1 ? 'problem' : 'problems'}`, `“${first[0]}”`, WHY[first[1]]); busy = false; go.disabled = false; P.lock(false);
    }, 'go'); go.disabled = true; r.show(h('div', { class: 'nw-lay' }, home, h('div', { class: 'nw-drawers' }, S.map((s) => s.box)), bar(go), calls, out.root)); r.stage.solve = (map) => { for (const [k, v] of Object.entries(map)) P.put(k, v, true); go.disabled = false; go.click(); };
  };
  const one = () => sorting({ n: 1, name: 'Part 1: four facts', text: 'The app has learned four things. Where do they go? Think of three calls: Paula again, Paula next week, and Tom.', list: [['scraps', 'There are scraps on Paula’s roof tonight', 'folder'], ['short', 'Paula likes short answers', 'paula'], ['cat', 'Paula’s cat is called Comma', 'paula'], ['five', 'The paper is printed at five every morning', 'all']], good: 'This conversation, this person, everybody. That’s the whole idea.', next: two });
  const two = () => sorting({ n: 2, name: 'Part 2: not everything is worth keeping', text: 'Five more facts. Careful: some of them **nobody** should be able to read later.', list: [['mat', 'Paula’s key lies under the door mat', 'bin'], ['draft', 'The second draft is 14 characters too long', 'folder'], ['rule', 'Never name a suspect without Mrs. Bold’s yes', 'all'], ['nine', 'Paula can only be reached after nine', 'paula'], ['mad', 'I think Paula is a bit confused', 'bin']], good: 'What isn’t saved can’t be read by anybody. Leaving things out is part of every good memory.', next: three });
  const three = () => {
    r.part(3, 'Part 3: old entries', 'The store already has three entries about Paula. Now she calls with news. Decide each time: a **new entry**, or **replace** an old one? Afterwards somebody asks for her address.'); let falls = 0, busy = false; const NEWS = [['move', '“I’ve moved! I live in School Lane 8 now.”', { text: 'lives in School Lane 8' }, 'home'], ['cat2', '“And a second cat lives here now. Her name is Point.”', { text: 'second cat: Point' }, 'new'], ['time', '“By the way, you can’t reach me after nine any more, only before eight.”', { text: 'can be reached before eight' }, 'nine']], OLD = [['home', 'lives in Fold Street 3'], ['cat', 'cat: Comma'], ['nine', 'can be reached after nine']];
    const list = h('ul', { class: 'nw-slips no-voice' }), picks = NEWS.map(([id, t]) => { const c = choice(t, [['new', 'a new entry'], ...OLD.map(([k, v]) => [k, `replace “${v}”`])], 'new', () => out.hide()); c.id = id; return c; }), out = slip(), draw = async (store) => { const all = store ? (await store.search(['readers', 'paula'])).map((x) => [x.key, x.value.text]) : OLD; list.replaceChildren(...all.map(([k, t]) => h('li', { class: OLD.some((o) => o[1] === t) ? '' : 'added' }, h('small', { text: k }), h('span', { text: t })))); return all; };
    const go = btn('Save it, then ask', async () => { if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => p.lock(true)); out.hide(); const { store } = await helper(); for (const [k, t] of OLD) await store.put(['readers', 'paula'], k, { text: t }); for (const [i, [id, , v]] of NEWS.entries()) { await store.put(['readers', 'paula'], picks[i].value === 'new' ? id : picks[i].value, v); await draw(store); play('tap'); await press(list, 0); await hold(3); if (!list.isConnected) return; } const all = await draw(store), text = all.map((x) => x[1]), homes = text.filter((t) => /lives in/.test(t)), cats = text.filter((t) => /cat/.test(t)), times = text.filter((t) => /reached/.test(t));
      if (homes.length === 1 && /School/.test(homes[0]) && cats.length === 2 && times.length === 1 && /eight/.test(times[0])) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(list, 9, 0.8); r.say('One address, two cats, one time. The same key replaces an entry, a new key adds one.'); r.next('Finish', () => r.end(9, 'Your app has a good memory!', 'The memory is in order', 'The state is for the conversation, the store is for the person, and some things aren’t saved at all. And old entries get replaced.')); return; }
      falls++; r.wrong(); out.show(homes.length !== 1 ? `“Where does Paula live?”` : cats.length !== 2 ? '“What are her cats called?”' : '“When can I call her?”', homes.length > 1 ? homes.join(', and ') : homes.length < 1 ? 'nobody knows any more' : cats.length !== 2 ? cats.join(', ') || 'nobody knows any more' : times.join(', and ') || 'nobody knows any more', homes.length > 1 || times.length > 1 ? 'Two entries that contradict each other. The app has to guess.' : 'An entry that was still true is gone.'); busy = false; go.disabled = false; picks.forEach((p) => p.lock(false)); }, 'go');
    draw(); r.show(h('div', { class: 'nw-lay' }, h('div', { class: 'nw-drawer paula open' }, h('div', { class: 'head' }, h('img', { src: 'art/news/archive.webp', alt: '', draggable: 'false' }), h('b', { text: 'Store: Paula' })), list), picks.map((p) => p.root), bar(go), out.root)); r.stage.solve = (v) => { v.forEach((x, i) => picks[i].set(x)); go.click(); };
  };
  one();
}
