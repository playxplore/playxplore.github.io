// LangChain & LangGraph, level 19: subgraphs. A small graph is built once and used as a room in a big one. Both are run by the real LangGraph.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, play, flutterAt, hold, press, tremble } from '../parts.js';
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
  root.append(top('sportsdesk', { title: ['A room in', 'the room'], lede: 'Sport, weather and music: three desks, and all of them do the same thing. Draft, shorten, check. Do you really want to build that three times?', who: ['otto', 'Otto Block'], quote: 'I built one desk. Then I put it into the house three times.', inside: tryIt() }), sheet(
    newWords('subgraph', 'graph state', 'partial update', 'streaming'), movie('sportsdesk', 18),
    block('A finished graph is a room, too', ['A compiled graph can do the same as any function: something goes in, something comes out. So you can put it into another graph like a room. The big house doesn’t need to know what goes on inside.'], flow('Why you’d do that', [
      ['**Build once, use often.** If the desk gets better, it gets better everywhere', pic('Three times the same', [58, 150, 242].map((x, i) => room(x, 74, 'sportsdesk', ['sport', 'weather', 'music'][i], 78)).join(''))],
      ['**Its own pockets.** Drafts and scribbles stay in the small desk, and the big folder stays thin', pic('Own pockets', room(84, 78, 'folder', 'big folder', 96) + pipe('M140 78L186 78') + room(238, 78, 'sportsdesk', 'own notes', 84))],
      ['**Its own team.** Somebody else can build and test it, as long as in and out are clear', pic('In and out', tag(56, 78, 'tip', false, 26) + pipe('M88 78L212 78') + room(150, 78, 'sportsdesk', '', 78) + tag(248, 78, 'title', true, 26))],
    ])),
    game({ id: 'sportsdesk-plugs', title: 'One desk, three times', how: 'Plug the small desk into the big house: what goes in, what comes out? Then use it three times at once, and keep its scribbles out of the big folder.', start: plugs }),
    block('The same thing in code', ['There are two ways. If the pockets of both have **the same names**, you add the small graph directly. If they’re named differently, you write a small function around it that translates.'], code({
      py: `desk = desk_builder.compile()          # the small graph, with its own pockets

# way 1: same pocket names. Whatever has the same name is shared
builder.add_node("sport", desk)

# way 2: other names. A small function translates
def sport(state):
    result = desk.invoke({"topic": state["sport_tip"]})     # in
    return {"sport_title": result["headline"]}              # out

builder.add_node("sport", sport)

# look into the small room while it works
for where, step in graph.stream(tip, stream_mode="updates", subgraphs=True):
    print(where, step)`,
      ts: `const desk = deskBuilder.compile();      // the small graph, with its own pockets

// way 1: same pocket names. Whatever has the same name is shared
builder.addNode("sport", desk);

// way 2: other names. A small function translates
const sport = async (state) => {
  const result = await desk.invoke({ topic: state.sportTip });  // in
  return { sportTitle: result.headline };                       // out
};

builder.addNode("sport", sport);

// look into the small room while it works
for await (const [where, step] of await graph.stream(tip, { streamMode: "updates", subgraphs: true })) {
  console.log(where, step);
}`,
    }, 'A graph in a graph')),
    block('What you should know about it', null, table(['Question', 'Answer'], [
      ['Does the small desk remember its last job?', 'No. By default it starts fresh every time. With `compile(checkpointer=True)` it remembers within one case'], ['Can it wait for a signature?', 'Yes. `interrupt` inside stops the big graph, too. The pile of copies only has to be given to the big one'], ['Is a helper from `create_agent` a graph as well?', 'Yes. You can put it in as a room, and that’s how several agents work together. More about that in the next level'], ['When isn’t it worth it?', 'When there are only two rooms that are used once. Then it’s just one more box to look into'],
    ])),
    block('Three quick questions', null, questions('sportsdesk', [
      { q: 'The small desk has a pocket `notes` for scribbles. The big folder also has a pocket `notes`. You add the desk directly. What happens?', a: 1, pic: pic('Same name', tag(84, 84, 'notes', false, 32) + tag(218, 84, 'notes', true, 32)), o: ['Nothing, they’re two different pockets', 'Both are the same pocket, and the scribbles end up in the big folder', 'LangGraph renames one'], why: 'Same name, same pocket. Either name it differently, or translate with a small function.' },
      { q: 'The desk stands in the house three times. You find a mistake in “shorten”. How often do you repair it?', a: 0, pic: pic('One desk', room(150, 78, 'sportsdesk', '1 ×', 112)), o: ['Once', 'Three times', 'Never, it can’t be changed'], why: 'All three places use the same small graph.' },
      { q: 'Your app shows finished rooms on a board. Now one room is a small graph, and nothing moves on the board for ten seconds. What helps?', a: 2, pic: pic('A silent board', tag(150, 84, 'sport …', false, 34)), o: ['A faster model', 'A bigger board', '`subgraphs=True` when streaming'], why: 'Without it you only see that the big room is finished. With it, you also hear the steps inside.' },
    ])), source('The small desk doesn’t ask a model, it only plays with words. That it runs inside the big graph, what it shares and what it doesn’t is all done by the real LangGraph.')));
}

/* ---------- try it: open the wall of the desk ---------- */
function tryIt() {
  const BIG = row([['read', 'Read it', 'folder'], ['desk', 'Sports desk', 'sportsdesk'], ['press', 'Print it', 'boss']]), IN = row(INNER), lens = h('div', { class: 'nw-lens no-voice' }, h('b', { text: 'Inside the sports desk' }), IN.root), look = choice('Look inside the desk?', [['no', 'No, only the big house'], ['yes', 'Yes, open the wall']], 'no', () => { lens.classList.toggle('open', look.value === 'yes'); }), tape = h('ol', { class: 'nw-events no-voice' }), s = says('Send a tip about the football match through the house.'); let busy = false;
  const go = btn('Send the tip', async () => {
    if (busy) return; busy = true; go.disabled = true; look.lock(true); BIG.clear(); IN.clear(); tape.replaceChildren(); const { StateGraph, Annotation, START, END } = await lib(), inside = look.value === 'yes', desk = await small(undefined, async (id) => { IN.on(id); await hold(8); IN.off(id); }); let title = '';
    const g = new StateGraph(Annotation.Root({ tip: Annotation(), title: Annotation() })).addNode('read', async () => { BIG.on('read'); await hold(7); BIG.off('read'); return { tip: 'the football match in the dark' }; }).addNode('desk', async (st, c) => { BIG.on('desk'); const r = await desk.invoke({ topic: st.tip }, c); BIG.off('desk'); return { title: r.headline }; }).addNode('press', async (st) => { BIG.on('press'); await hold(6); BIG.off('press'); title = st.title; return {}; }).addEdge(START, 'read').addEdge('read', 'desk').addEdge('desk', 'press').addEdge('press', END).compile();
    for await (const [where, x] of await g.stream({}, { streamMode: 'updates', subgraphs: true })) { if (!tape.isConnected) return; if (where.length && !inside) continue; const k = Object.keys(x)[0], li = h('li', { class: where.length ? 'in' : '', text: `${where.length ? 'desk → ' : ''}${k}` }); tape.append(li); play('tap'); await press(li, 0); } busy = false; go.disabled = false; look.lock(false);
    s.say(inside ? `Now you saw all six steps. Out came: “${title}”. The long draft stayed in the small desk.` : `Three steps, as far as the big house knows. Out came: “${title}”. How the desk did it is its own business.`);
  }, 'go'); return h('div', { class: 'nw-desk' }, look.root, bar(go), BIG.root, lens, tape, s.root);
}

/* ---------- the game ---------- */
function plugs(api) {
  const r = rounds(api, 3), PN = ['topic', 'draft', 'headline'];
  const socket = (title, list) => { const boxes = list.map(([id, t]) => ({ id, max: 1, label: t, el: h('div', { class: 'hole' }), t })); return { boxes, root: h('div', { class: 'nw-sockets' }, h('b', { text: title }), h('ul', {}, boxes.map((b) => h('li', {}, h('code', { text: b.t }), b.el)))) }; };
  // 1: what goes in, what comes out
  const one = () => {
    r.part(1, 'Night 1: in and out', 'The big folder has the pocket `tip`, and it waits for a `title`. The small desk has three pockets with other names. Put the plug **IN** where the tip goes, and the plug **OUT** where the finished headline comes from.'); let falls = 0, busy = false; const home = h('div', { class: 'nw-jobs' }), S = socket('Pockets of the small desk', PN.map((p) => [p, p])), out = slip(), R = row(INNER), P = pieces({ pieces: [{ id: 'in', node: ['IN: ', h('code', { text: 'tip →' })], cls: 'cable' }, { id: 'out', node: ['OUT: ', h('code', { text: '→ title' })], cls: 'cable red' }], slots: S.boxes, home, change: () => { out.hide(); go.disabled = !P.at.get('in') || !P.at.get('out'); } });
    const go = btn('Send the tip', async () => { if (busy) return; busy = true; go.disabled = true; P.lock(true); out.hide(); R.clear(); const { StateGraph, Annotation, START, END } = await lib(), desk = await small(undefined, async (id) => { R.on(id); await hold(5); R.off(id); }), i = P.at.get('in'), o = P.at.get('out'); const g = new StateGraph(Annotation.Root({ tip: Annotation(), title: Annotation() })).addNode('sport', async (s) => ({ title: (await desk.invoke({ [i]: s.tip }))[o] })).addEdge(START, 'sport').addEdge('sport', END).compile(), res = await g.invoke({ tip: 'football in the dark' }); if (!home.isConnected) return;
      if (res.title === 'NEWS: FOOTBALL IN THE DARK') { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(R.root, 9, 0.8); r.say(`“${res.title}”. The big house doesn’t know anything about drafts.`); return r.next('Next night', two); } falls++; r.wrong(); await tremble(R.root, 3, 4); out.show('In the big folder: title =', `“${show(res.title)}”`, i !== 'topic' ? 'The desk didn’t find the tip. It looks for it in the pocket `topic`.' : 'That’s not the finished headline. Which pocket is filled by “Shorten it”?'); busy = false; go.disabled = false; P.lock(false); }, 'go'); go.disabled = true;
    r.show(h('div', { class: 'nw-lay' }, home, S.root, R.root, bar(go), out.root)); r.stage.solve = (i, o) => { P.put('in', i, true); P.put('out', o, true); go.disabled = false; go.click(); };
  };
  // 2: three at once, each with its own pocket
  const two = () => {
    r.part(2, 'Night 2: three times at once', 'Now the same desk works for sport, weather and music, **at the same time**. Each one brings back a title. Decide into which pocket of the big folder it goes.'); let falls = 0, busy = false; const USES = [['sport', 'Sport', 'football in the dark'], ['weather', 'Weather', 'clear night, no moon'], ['music', 'Music', 'the orchestra plays on']], POCK = [['title', 'title'], ['sport_title', 'sport_title'], ['weather_title', 'weather_title'], ['music_title', 'music_title']], picks = USES.map(([id, t]) => choice(`${t}: the title goes into …`, POCK, 'title', () => out.hide())), out = slip(), res_ = h('dl', { class: 'nw-open no-voice' }), D = row(USES.map(([id, t]) => [id, t, 'sportsdesk']));
    const go = btn('Send all three', async () => { if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => p.lock(true)); out.hide(); res_.replaceChildren(); D.clear(); const { StateGraph, Annotation, START, END } = await lib(), desk = await small(), g = new StateGraph(Annotation.Root(Object.fromEntries(POCK.map(([k]) => [k, Annotation()])))); USES.forEach(([id, , tip], i) => { g.addNode(id, async () => { D.on(id); const x = await desk.invoke({ topic: tip }); await hold(6 + i * 3); D.off(id); return { [picks[i].value]: x.headline }; }); g.addEdge(START, id); g.addEdge(id, END); }); let x = null, err = null; try { x = await g.compile().invoke({}); } catch (e) { err = e; } if (!D.root.isConnected) return;
      const right = !err && picks.every((p, i) => p.value === `${USES[i][0]}_title`); if (x) res_.replaceChildren(...POCK.map(([k]) => h('div', { class: x[k] ? '' : 'none' }, h('dt', { text: k }), h('dd', { text: show(x[k]) })))); if (right) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(D.root, 9, 0.8); r.say('One desk, three jobs, three pockets. And you only built three small rooms instead of nine.'); return r.next('Next night', three); } falls++; r.wrong(); if (err) out.show('LangGraph says', err.message.split('\n')[0].slice(0, 190), 'You know this one from level 9: several write into the same pocket at once. Give each its own.'); else out.show('Nothing crashed, but', picks.map((p, i) => `${USES[i][1]} → ${p.value}`).join(', '), 'A title is lying in somebody else’s pocket.'); busy = false; go.disabled = false; picks.forEach((p) => p.lock(false)); }, 'go');
    r.show(h('div', { class: 'nw-lay' }, D.root, picks.map((p) => p.root), bar(go), res_, out.root)); r.stage.solve = (l) => { l.forEach((v, i) => picks[i].set(v)); go.click(); };
  };
  // 3: the desk is added directly, and same names are the same pocket
  const three = () => {
    r.part(3, 'Night 3: the same names', 'This time the desk is added **directly**, without a function around it. Then only pockets with **the same name** are connected. The big folder has: `tip`, `notes` (important!) and `title`. Name the three pockets of the desk.'); let falls = 0, busy = false; const Q = [choice('Here the desk reads what it’s about', [['topic', 'topic'], ['tip', 'tip'], ['notes', 'notes']], 'topic', () => out.hide()), choice('Here it scribbles its long draft', [['notes', 'notes'], ['title', 'title'], ['scribbles', 'scribbles']], 'notes', () => out.hide()), choice('Here it puts the finished headline', [['headline', 'headline'], ['title', 'title'], ['tip', 'tip']], 'headline', () => out.hide())], out = slip(), box = h('dl', { class: 'nw-open no-voice' }), draw = (v) => box.replaceChildren(...['tip', 'notes', 'title'].map((k) => h('div', { class: v[k] ? '' : 'none' }, h('dt', { text: k }), h('dd', { text: show(v[k]) })))), START_ = { tip: 'football in the dark', notes: 'Mrs. Bold: no names!', title: '' };
    const go = btn('Send the tip', async () => { if (busy) return; const [t, d, hl] = Q.map((q) => q.value); if (new Set([t, d, hl]).size < 3) { r.say('Two pockets of the desk have the same name. That can’t work.'); return; } busy = true; go.disabled = true; Q.forEach((q) => q.lock(true)); out.hide(); const { StateGraph, Annotation, START, END } = await lib(), desk = await small({ topic: t, draft: d, headline: hl }), g = new StateGraph(Annotation.Root({ tip: Annotation(), notes: Annotation(), title: Annotation() })).addNode('sport', desk).addEdge(START, 'sport').addEdge('sport', END).compile(), x = await g.invoke(START_); if (!box.isConnected) return; draw(x); play('tap'); await press(box, 0);
      if (x.title === 'NEWS: FOOTBALL IN THE DARK' && x.notes === START_.notes && x.tip === START_.tip) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(box, 9, 0.8); r.say('`tip` and `title` are shared, the scribbles stay inside. The names alone decide it.'); return r.next('Finish', () => r.end(9, 'One desk for everything!', 'The desk stands three times', 'A small graph is a room like any other. Make clear what goes in and what comes out, and watch out for equal names.')); } falls++; r.wrong(); await tremble(box, 3, 4); out.show('In the big folder afterwards', x.notes !== START_.notes ? `notes: “${show(x.notes).slice(0, 60)}”` : `title: “${show(x.title)}”`, x.notes !== START_.notes ? 'Mrs. Bold’s note is gone! The desk scribbled over it, because its pocket had the same name.' : !x.title ? 'The headline didn’t get out. No pocket of the big folder has that name.' : /UNDEFINED/.test(x.title) ? 'The tip didn’t get in. No pocket of the big folder has that name.' : 'Look at the names again.'); busy = false; go.disabled = false; Q.forEach((q) => q.lock(false)); }, 'go');
    draw(START_); r.show(h('div', { class: 'nw-lay' }, box, Q.map((q) => q.root), bar(go), out.root)); r.stage.solve = (l) => { l.forEach((v, i) => Q[i].set(v)); go.click(); };
  };
  one();
}
