// LangChain & LangGraph, level 19: subgraphs. A small graph is built once and used as a room in a big one. Both are run by the real LangGraph.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble } from '../parts.js';
import { choice, says, bar, slip, pieces } from '../bits.js';
import { row } from '../carbon/page.js';
import { lib } from '../board.js';
import { pic, room, pipe, tag } from '../draw.js';

const INNER = [['draft', 'Draft it', 'writers'], ['shorten', 'Shorten it', 'puppet'], ['check', 'Check it', 'check']], show = (v) => (v == null || v === '' ? 'nothing' : String(v));
// the small desk. n: what its pockets are called
async function small(n = { topic: 'topic', draft: 'draft', headline: 'headline' }, on = async () => {}) {
  const { StateGraph, Annotation, START, END } = await lib(), names = [...new Set(Object.values(n))], g = new StateGraph(Annotation.Root(Object.fromEntries(names.map((k) => [k, Annotation()]))));
  g.addNode('draft_it', async (s) => { await on('draft'); return { [n.draft]: `A very long first draft about ${s[n.topic]}, with many words` }; }).addNode('shorten_it', async (s) => { await on('shorten'); const m = /about (.*), with/.exec(String(s[n.draft])); return { [n.headline]: `NEWS: ${(m?.[1] ?? 'undefined').toUpperCase()}` }; }).addNode('check_it', async () => { await on('check'); return {}; }).addEdge(START, 'draft_it').addEdge('draft_it', 'shorten_it').addEdge('shorten_it', 'check_it').addEdge('check_it', END); return g.compile();
}

export async function build(root) {
  lib().catch(() => {});
  root.append(top('sportsdesk', { title: ['A graph in', 'a graph'], lede: 'A finished graph can be one step in a bigger graph. It’s then called a subgraph.', who: ['otto', 'Otto Block'], quote: 'I built it once. Now I use it three times.', brief: [
    ['What does it do?', 'A compiled graph works like a function: data goes in, a result comes out. So you can use it as a **node** in another graph. The big graph doesn’t see the steps inside.'],
    ['Why do we use it?', 'You don’t build the same steps three times, and you only repair them once. The big graph stays easy to read. And somebody else can build and test the small one.'],
    ['How do we use it?', 'If both have the same field names: `add_node("sport", small_graph)`. If not, write a small function that calls `small_graph.invoke(...)` and translates the names.'],
  ], tryit: 'The node “Sports desk” is a whole graph of its own, with three steps inside. Send a message through, with the inside hidden and then with it open.', inside: tryIt() }), sheet(
    newWords('subgraph', 'graph state', 'partial update', 'streaming'), movie('sportsdesk', 37),
    block('A finished graph can be a node', ['A compiled graph works like a function: something goes in, something comes out. So you can put it into another graph as a node. The big graph doesn’t need to know what goes on inside.'], flow('Why you’d do that', [
      ['**Build once, use often.** If you improve the small graph, it gets better everywhere', pic('Three times the same', [58, 150, 242].map((x, i) => room(x, 74, 'sportsdesk', ['sport', 'weather', 'music'][i], 78)).join(''))],
      ['**Its own fields.** Drafts stay in the small graph, and the big state stays small', pic('Own fields', room(84, 78, 'folder', 'big state', 96) + pipe('M140 78L186 78') + room(238, 78, 'sportsdesk', 'own notes', 84))],
      ['**Its own team.** Somebody else can build and test it, as long as input and output are clear', pic('In and out', tag(56, 78, 'tip', false, 26) + pipe('M88 78L212 78') + room(150, 78, 'sportsdesk', '', 78) + tag(248, 78, 'title', true, 26))],
    ])),
    game({ id: 'sportsdesk-plugs', title: 'One small graph, three times', how: 'Connect the small graph with the big one: which field goes in, which one comes out? Then use it three times at once, and keep its drafts out of the big state.', start: plugs }),
    block('The same thing in code', ['There are two ways. If the fields of both have **the same names**, you add the small graph directly. If they’re named differently, you write a small function around it that translates.'], code({
      py: `small = small_builder.compile()          # the small graph, with its own fields

# way 1: same field names. Whatever has the same name is shared
builder.add_node("sport", small)

# way 2: other names. A small function translates
def sport(state):
    result = small.invoke({"topic": state["sport_tip"]})     # in
    return {"sport_title": result["headline"]}              # out

builder.add_node("sport", sport)

# look into the small graph while it runs
for where, step in graph.stream(tip, stream_mode="updates", subgraphs=True):
    print(where, step)`,
      ts: `const small = smallBuilder.compile();      // the small graph, with its own fields

// way 1: same field names. Whatever has the same name is shared
builder.addNode("sport", small);

// way 2: other names. A small function translates
const sport = async (state) => {
  const result = await small.invoke({ topic: state.sportTip });  // in
  return { sportTitle: result.headline };                       // out
};

builder.addNode("sport", sport);

// look into the small graph while it runs
for await (const [where, step] of await graph.stream(tip, { streamMode: "updates", subgraphs: true })) {
  console.log(where, step);
}`,
    }, 'A graph in a graph')),
    block('What you should know about it', null, table(['Question', 'Answer'], [
      ['Does the small graph remember its last run?', 'No. By default it starts fresh every time. With `compile(checkpointer=True)` it remembers within one thread'], ['Can it stop and ask a person?', 'Yes. `interrupt` inside stops the big graph, too. Only the big graph needs a checkpointer'], ['Is an agent from `create_agent` a graph as well?', 'Yes. You can use it as a node, and that’s how several agents work together. More about that in the next level'], ['When isn’t it worth it?', 'When there are only two nodes that are used once. Then it’s just one more thing to look into'],
    ])),
    interviewed('sportsdesk'), block('Three quick questions', null, questions('sportsdesk', [
      { q: 'The small graph has a field `notes` for drafts. The big state also has a field `notes`. You add the graph directly. What happens?', a: 1, pic: pic('Same name', tag(84, 84, 'notes', false, 32) + tag(218, 84, 'notes', true, 32)), o: ['Nothing, they’re two different fields', 'Both are the same field, and the drafts end up in the big state', 'LangGraph renames one'], why: 'Same name, same field. Either name it differently, or translate with a small function.' },
      { q: 'You use the small graph in three places. You find a mistake in “shorten”. How often do you repair it?', a: 0, pic: pic('One graph', room(150, 78, 'sportsdesk', '1 ×', 112)), o: ['Once', 'Three times', 'Never, it can’t be changed'], why: 'All three places use the same small graph.' },
      { q: 'Your app shows finished steps on a screen. Now one node is a small graph, and nothing moves for ten seconds. What helps?', a: 2, pic: pic('A silent screen', tag(150, 84, 'sport …', false, 34)), o: ['A faster model', 'A bigger screen', '`subgraphs=True` when streaming'], why: 'Without it you only see that the big node is finished. With it, you also get the steps inside.' },
    ])), source('The small graph doesn’t ask a model, it only plays with words. That it runs inside the big graph, what it shares and what it doesn’t is all done by the real LangGraph.')));
}

/* ---------- try it: open the wall of the desk ---------- */
function tryIt() {
  const BIG = row([['read', 'Read it', 'folder'], ['desk', 'Sports desk', 'sportsdesk'], ['press', 'Print it', 'boss']]), IN = row(INNER), lens = h('div', { class: 'nw-lens no-voice' }, h('b', { text: 'Inside the subgraph' }), IN.root), look = choice('Look inside the node?', [['no', 'No, only the big graph'], ['yes', 'Yes, show the subgraph']], 'no', () => { lens.classList.toggle('open', look.value === 'yes'); }), tape = h('ol', { class: 'nw-events no-voice' }), s = says('Send a message about the football match through the big graph.'); let busy = false;
  const go = btn('Run the graph', async () => {
    if (busy) return; busy = true; go.disabled = true; look.lock(true); BIG.clear(); IN.clear(); tape.replaceChildren(); const { StateGraph, Annotation, START, END } = await lib(), inside = look.value === 'yes', desk = await small(undefined, async (id) => { IN.on(id); await hold(8); IN.off(id); }); let title = '';
    const g = new StateGraph(Annotation.Root({ tip: Annotation(), title: Annotation() })).addNode('read', async () => { BIG.on('read'); await hold(7); BIG.off('read'); return { tip: 'the football match in the dark' }; }).addNode('desk', async (st, c) => { BIG.on('desk'); const r = await desk.invoke({ topic: st.tip }, c); BIG.off('desk'); return { title: r.headline }; }).addNode('press', async (st) => { BIG.on('press'); await hold(6); BIG.off('press'); title = st.title; return {}; }).addEdge(START, 'read').addEdge('read', 'desk').addEdge('desk', 'press').addEdge('press', END).compile();
    for await (const [where, x] of await g.stream({}, { streamMode: 'updates', subgraphs: true })) { if (!tape.isConnected) return; if (where.length && !inside) continue; const k = Object.keys(x)[0], li = h('li', { class: where.length ? 'in' : '', text: `${where.length ? 'subgraph →' : ''}${k}` }); tape.append(li); play('tap'); await press(li, 0); } busy = false; go.disabled = false; look.lock(false);
    s.say(inside ? `Now you saw all six steps. Out came: “${title}”. The long draft stayed in the subgraph.` : `Three steps, as far as the big graph knows. Out came: “${title}”. It doesn’t see how the subgraph did it.`);
  }, 'go'); return h('div', { class: 'nw-desk' }, look.root, bar(go), BIG.root, lens, tape, s.root);
}

/* ---------- the game ---------- */
function plugs(api) {
  const r = rounds(api, 3), PN = ['topic', 'draft', 'headline'];
  const socket = (title, list) => { const boxes = list.map(([id, t]) => ({ id, max: 1, label: t, el: h('div', { class: 'hole' }), t })); return { boxes, root: h('div', { class: 'nw-sockets' }, h('b', { text: title }), h('ul', {}, boxes.map((b) => h('li', {}, h('code', { text: b.t }), b.el)))) }; };
  // 1: what goes in, what comes out
  const one = () => {
    r.part(1, 'Part 1: input and output', 'The big state has the field `tip`, and it needs a `title`. The small graph has three fields with other names. Put **IN** next to the field where the tip goes, and **OUT** next to the field where the finished headline comes from.'); let falls = 0, busy = false; const home = h('div', { class: 'nw-jobs' }), S = socket('Fields of the small graph', PN.map((p) => [p, p])), out = slip(), R = row(INNER), P = pieces({ pieces: [{ id: 'in', node: ['IN: ', h('code', { text: 'tip →' })], cls: 'cable' }, { id: 'out', node: ['OUT: ', h('code', { text: '→ title' })], cls: 'cable red' }], slots: S.boxes, home, change: () => { out.hide(); go.disabled = !P.at.get('in') || !P.at.get('out'); } });
    const go = btn('Run the graph', async () => { if (busy) return; busy = true; go.disabled = true; P.lock(true); out.hide(); R.clear(); const { StateGraph, Annotation, START, END } = await lib(), desk = await small(undefined, async (id) => { R.on(id); await hold(5); R.off(id); }), i = P.at.get('in'), o = P.at.get('out'); const g = new StateGraph(Annotation.Root({ tip: Annotation(), title: Annotation() })).addNode('sport', async (s) => ({ title: (await desk.invoke({ [i]: s.tip }))[o] })).addEdge(START, 'sport').addEdge('sport', END).compile(), res = await g.invoke({ tip: 'football in the dark' }); if (!home.isConnected) return;
      if (res.title === 'NEWS: FOOTBALL IN THE DARK') { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(R.root, 9, 0.8); r.say(`“${res.title}”. The big graph doesn’t know anything about drafts.`); return r.next('Next part', two); } falls++; r.wrong(); await tremble(R.root, 3, 4); out.show('In the big state: title =', `“${show(res.title)}”`, i !== 'topic' ? 'The small graph didn’t find the tip. It looks for it in the field `topic`.' : 'That’s not the finished headline. Which field is filled by “Shorten it”?'); busy = false; go.disabled = false; P.lock(false); }, 'go'); go.disabled = true;
    r.show(h('div', { class: 'nw-lay' }, home, S.root, R.root, bar(go), out.root)); r.stage.solve = (i, o) => { P.put('in', i, true); P.put('out', o, true); go.disabled = false; go.click(); };
  };
  // 2: three at once, each with its own pocket
  const two = () => {
    r.part(2, 'Part 2: three times at once', 'Now the same small graph works for sport, weather and music, **at the same time**. Each one returns a title. Decide into which field of the big state it goes.'); let falls = 0, busy = false; const USES = [['sport', 'Sport', 'football in the dark'], ['weather', 'Weather', 'clear night, no moon'], ['music', 'Music', 'the orchestra plays on']], POCK = [['title', 'title'], ['sport_title', 'sport_title'], ['weather_title', 'weather_title'], ['music_title', 'music_title']], picks = USES.map(([id, t]) => choice(`${t}: the title goes into …`, POCK, 'title', () => out.hide())), out = slip(), res_ = h('dl', { class: 'nw-open no-voice' }), D = row(USES.map(([id, t]) => [id, t, 'sportsdesk']));
    const go = btn('Run all three', async () => { if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => p.lock(true)); out.hide(); res_.replaceChildren(); D.clear(); const { StateGraph, Annotation, START, END } = await lib(), desk = await small(), g = new StateGraph(Annotation.Root(Object.fromEntries(POCK.map(([k]) => [k, Annotation()])))); USES.forEach(([id, , tip], i) => { g.addNode(id, async () => { D.on(id); const x = await desk.invoke({ topic: tip }); await hold(6 + i * 3); D.off(id); return { [picks[i].value]: x.headline }; }); g.addEdge(START, id); g.addEdge(id, END); }); let x = null, err = null; try { x = await g.compile().invoke({}); } catch (e) { err = e; } if (!D.root.isConnected) return;
      const right = !err && picks.every((p, i) => p.value === `${USES[i][0]}_title`); if (x) res_.replaceChildren(...POCK.map(([k]) => h('div', { class: x[k] ? '' : 'none' }, h('dt', { text: k }), h('dd', { text: show(x[k]) })))); if (right) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(D.root, 9, 0.8); r.say('One small graph, three uses, three fields. And you only built three nodes instead of nine.'); return r.next('Next part', three); } falls++; r.wrong(); if (err) out.show('LangGraph says', err.message.split('\n')[0].slice(0, 190), 'You know this one from level 9: several nodes write to the same field at once. Give each its own.'); else out.show('Nothing crashed, but', picks.map((p, i) => `${USES[i][1]} → ${p.value}`).join(', '), 'A title is in the wrong field.'); busy = false; go.disabled = false; picks.forEach((p) => p.lock(false)); }, 'go');
    r.show(h('div', { class: 'nw-lay' }, D.root, picks.map((p) => p.root), bar(go), res_, out.root)); r.stage.solve = (l) => { l.forEach((v, i) => picks[i].set(v)); go.click(); };
  };
  // 3: the desk is added directly, and same names are the same pocket
  const three = () => {
    r.part(3, 'Part 3: the same names', 'This time the small graph is added **directly**, without a function around it. Then only fields with **the same name** are connected. The big state has: `tip`, `notes` (important!) and `title`. Name the three fields of the small graph.'); let falls = 0, busy = false; const Q = [choice('Here it reads what it’s about', [['topic', 'topic'], ['tip', 'tip'], ['notes', 'notes']], 'topic', () => out.hide()), choice('Here it keeps its long draft', [['notes', 'notes'], ['title', 'title'], ['scribbles', 'scribbles']], 'notes', () => out.hide()), choice('Here it puts the finished headline', [['headline', 'headline'], ['title', 'title'], ['tip', 'tip']], 'headline', () => out.hide())], out = slip(), box = h('dl', { class: 'nw-open no-voice' }), draw = (v) => box.replaceChildren(...['tip', 'notes', 'title'].map((k) => h('div', { class: v[k] ? '' : 'none' }, h('dt', { text: k }), h('dd', { text: show(v[k]) })))), START_ = { tip: 'football in the dark', notes: 'Mrs. Bold: no names!', title: '' };
    const go = btn('Run the graph', async () => { if (busy) return; const [t, d, hl] = Q.map((q) => q.value); if (new Set([t, d, hl]).size < 3) { r.say('Two fields of the small graph have the same name. That can’t work.'); return; } busy = true; go.disabled = true; Q.forEach((q) => q.lock(true)); out.hide(); const { StateGraph, Annotation, START, END } = await lib(), desk = await small({ topic: t, draft: d, headline: hl }), g = new StateGraph(Annotation.Root({ tip: Annotation(), notes: Annotation(), title: Annotation() })).addNode('sport', desk).addEdge(START, 'sport').addEdge('sport', END).compile(), x = await g.invoke(START_); if (!box.isConnected) return; draw(x); play('tap'); await press(box, 0);
      if (x.title === 'NEWS: FOOTBALL IN THE DARK' && x.notes === START_.notes && x.tip === START_.tip) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(box, 9, 0.8); r.say('`tip` and `title` are shared, the draft stays inside. The names alone decide it.'); return r.next('Finish', () => r.end(9, 'One graph, used three times!', 'The subgraph works', 'A subgraph is a node like any other. Make clear what goes in and what comes out, and watch out for equal names.')); } falls++; r.wrong(); await tremble(box, 3, 4); out.show('In the big state afterwards', x.notes !== START_.notes ? `notes: “${show(x.notes).slice(0, 60)}”` : `title: “${show(x.title)}”`, x.notes !== START_.notes ? 'The important note is gone! The small graph replaced it, because its field had the same name.' : !x.title ? 'The headline didn’t get out. The big state has no field with that name.' : /UNDEFINED/.test(x.title) ? 'The tip didn’t get in. The big state has no field with that name.' : 'Look at the names again.'); busy = false; go.disabled = false; Q.forEach((q) => q.lock(false)); }, 'go');
    draw(START_); r.show(h('div', { class: 'nw-lay' }, box, Q.map((q) => q.root), bar(go), out.root)); r.stage.solve = (l) => { l.forEach((v, i) => Q[i].set(v)); go.click(); };
  };
  one();
}
