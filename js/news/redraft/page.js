// LangChain & LangGraph, level 12: loops with a way out. The drafts are real: Llama 3.1 wrote them on our computer, plain code checked them (tools/make_news_runs.py).
// The real LangGraph decides whether the headline goes round once more.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, T, play, flutterAt, press, tremble, act } from '../parts.js';
import { board, codeOf, lib } from '../board.js';
import { pic, room, pipe, tag, lever } from '../draw.js';

const load = () => (load.once ||= fetch('data/news.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { load.once = null; throw e; }));
const DOOR = { id: 'start', name: 'START', pic: 'desk', kind: 'start' }, PRESS = { id: 'end', name: 'END: printed', pic: 'boss', kind: 'end' };
const CRIT = { long: (t, d) => `${t.length} characters, only ${d.wide} fit`, place: () => 'the place is missing', shout: () => 'no “!”, please' };

/* ---------- the metal frame, and the drafts that were tried ---------- */
function frame(d) {
  const list = h('ol', { class: 'nw-drafts' }), root = h('div', { class: 'nw-framebox no-voice' }, list);
  return { root, clear() { list.replaceChildren(); }, get n() { return list.children.length; }, async add(text, bad) {
    const n = list.children.length + 1, cells = [...text].map((c, i) => h('i', { class: i >= d.wide ? 'over' : '', text: c === ' ' ? '\u00a0' : c })), row = h('li', { class: bad.length ? '' : 'good', 'aria-label': `Draft ${n}: ${text}` }, h('b', { text: String(n) }), h('div', { class: 'type', style: `--wide:${d.wide}` }, h('span', {}, cells)), h('p', {}, bad.length ? bad.map((x) => CRIT[x](text, d)).join(', ') : 'fits!')); list.append(row); await press(row.querySelector('.type span'), 0); play(bad.length ? 'bad' : 'good'); if (bad.length && cells.length > d.wide) await tremble(row.querySelector('.type'), 4, 4);
  } };
}
// what the rooms do with a recorded run: the writer takes the next draft, the checker looks at it. After the last recorded draft it stays with that one
const crew = (run, F) => ({ pockets: { draft: null, bad: null, tries: { reducer: (a, b) => a + b, default: () => 0 } }, write: { work: (s) => { const [text] = run()[Math.min(s.tries || 0, run().length - 1)]; return { draft: text, tries: 1 }; } }, check: { work: async (s) => { const bad = run()[Math.min(s.tries - 1, run().length - 1)][1]; await F.add(s.draft, bad); return { bad }; } } });
const at = (r, wide, tall, more = {}) => ({ ...r, wide, tall, ...more });

export async function build(root) {
  lib().catch(() => {}); const d = await load(), runs = d.redraft.flatMap((t) => t.runs.map((r) => ({ ...t, run: r }))), good = runs.filter((r) => !r.run.at(-1)[1].length), first = runs.filter((r) => !r.run[0][1].length).length;
  root.append(top('redraft', { title: ['Loops', 'that stop'], lede: 'An edge can also lead back to an earlier step. That way your app can improve a result until it’s good enough.', who: ['folio', 'The model'], quote: 'Thirty characters at most. And don’t try it forty times.', brief: [
    ['What does it do?', 'One node writes something, and a second node checks it. If it’s not good enough, a conditional edge leads **back** to the first node, together with the criticism.'],
    ['Why do we use it?', 'A model often doesn’t get it right the first time. With clear feedback, the next try is usually better. But every try costs money, and some never work out. So a loop needs a way to stop.'],
    ['How do we use it?', 'Count the tries in the state. The conditional edge then has three ways: good, go on. Not good, go back. Three tries, ask a person. For emergencies there’s the `recursion_limit`.'],
  ], tryit: 'A headline may have 30 characters at most. Choose how often the app may try again, and watch what it costs.', inside: tryIt(d) }), sheet(
    newWords('graph loop', 'recursion limit', 'evaluator', 'conditional edge'), movie('redraft', 38),
    block('An edge that leads back', [`Until now, every run only went forward. But an edge may also lead **back**. Then a node can try again, with the criticism in the state. For AI that’s worth a lot: of the ${runs.length} headlines that a real model wrote for us, only ${first} fitted at the first try. In the end it was ${good.length}.`], flow('A loop needs three things', [
      ['One node **does** something, another one **checks** it', pic('Write and check', pipe('M92 84L206 84') + room(56, 84, 'writers', 'write', 78) + room(244, 84, 'check', 'check', 78))],
      ['An edge back, **with the criticism**. Otherwise the next try is just as bad', pic('An edge back to the first node', pipe('M92 66L206 66') + pipe('M244 116C230 158 70 158 56 116') + room(56, 74, 'writers', '', 74) + room(244, 74, 'check', '', 74) + tag(150, 148, 'too long!', true, 19, 0))],
      ['A way **out**, even if the result never gets good', pic('A conditional edge with three ways', pipe('M40 84L150 84') + pipe('M150 84C190 84 200 36 262 36') + pipe('M150 84L262 84') + pipe('M150 84C190 84 200 134 262 134') + lever(150, 84, 20) + tag(236, 36, 'good', false, 17) + tag(236, 84, 'again', false, 17) + tag(228, 134, '3 tries', true, 17))],
    ])),
    game({ id: 'redraft-loop', title: 'Build the loop', how: 'Build the way back, stop a headline that never gets good, and find out how many tries are worth their money. All drafts are real.', start: (api) => loops(api, d, runs) }),
    block('The same thing in code', ['There’s no special command for a loop. It’s a conditional edge, and one of its ways leads back. The number of tries is a field in the state, with a reducer that adds up.'], code({
      py: `class State(TypedDict):
    tip: str
    draft: str
    criticism: str
    tries: Annotated[int, operator.add]      # a field that counts

def write(state):
    return {"draft": ask_model(state["tip"], state.get("criticism")),
            "tries": 1}

def what_now(state):
    if not state["criticism"]:
        return "good"
    if state["tries"] >= 3:                  # the way out
        return "enough"
    return "again"

builder.add_edge("write", "check")
builder.add_conditional_edges("check", what_now, {
    "good": END,
    "again": "write",                        # back, and try again
    "enough": "mrs_bold",
})`,
      ts: `const State = Annotation.Root({
  tip: Annotation<string>(),
  draft: Annotation<string>(),
  criticism: Annotation<string>(),
  tries: Annotation<number>({ reducer: (a, b) => a + b, default: () => 0 }),
});

const write = async (state) =>
  ({ draft: await askModel(state.tip, state.criticism), tries: 1 });

const whatNow = (state) => {
  if (!state.criticism) return "good";
  if (state.tries >= 3) return "enough";     // the way out
  return "again";
};

graph
  .addEdge("write", "check")
  .addConditionalEdges("check", whatNow, {
    good: END,
    again: "write",                          // back, and try again
    enough: "mrsBold",
  });`,
    }, 'loop')),
    block('The recursion limit', ['If you forget the way out, LangGraph stops the loop itself. It counts the rounds, and at the [[recursion limit]] it stops with a `GraphRecursionError`. In the TypeScript version on this page, that’s after 25 rounds. In Python the documentation says 10,007, which can become very expensive. So don’t rely on this limit. It’s an error, and you don’t get the drafts that were written so far.'], table(['How the loop ends', 'What you get'], [
      ['It’s good', 'The finished headline'], ['Your own counter says “enough”', 'The last draft, and you decide what happens with it'], ['The recursion limit', 'An error and no result'],
    ])),
    interviewed('redraft'), block('Three quick questions', null, questions('redraft', [
      { q: 'The checking node only says “no” and never why. What will the model do?', a: 1, pic: pic('Back, without a reason', pipe('M92 66L206 66') + pipe('M244 116C230 158 70 158 56 116') + room(56, 74, 'writers', '', 74) + room(244, 74, 'check', '', 74) + tag(150, 148, 'no.', false, 19, 0)), o: ['Get better each time', 'Guess, and often write nearly the same again', 'Stop by itself'], why: 'Send the criticism along: what’s wrong, and how much. Even then our model sometimes wrote the same headline three times.' },
      { q: 'Your loop counts its tries, but the field has no reducer. Every round returns 1. What does the field say after five rounds?', a: 0, pic: pic('A field that counts', tag(150, 84, 'tries: ?', true, 38)), o: ['1', '5', 'It causes an error'], why: 'In a simple field the last value wins, and that’s always 1. So the loop never ends. The field needs a reducer that adds up.' },
      { q: 'After three tries the headline still doesn’t fit. What’s a good way out?', a: 2, pic: pic('A desk', room(150, 80, 'signature', 'Mrs. Bold', 120)), o: ['A hundred more tries', 'Print it anyway', 'Give it to a person'], why: 'Some things a person solves in ten seconds. In level 14, “Ask a person first”, you’ll build exactly that.' },
    ])),
    source(`The tips are made up. The ${runs.length} runs are real: ${d.model} wrote on our own computer, plain code counted the letters, and the model got the criticism back, up to ${d.rounds} times.`)));
}

const LOOP = (c, more = {}) => [at(DOOR, [90, 200], [300, 100]), at({ id: 'write', name: 'Write it', pic: 'writers', ...c.write }, [340, 200], [300, 360]), at({ id: 'check', name: 'Check length', pic: 'frame', ...c.check, ...more }, [620, 200], [300, 660]), at(PRESS, [890, 200], [300, 980])];
function tryIt(d) {
  const get = (id, k) => ({ ...d.redraft.find((t) => t.id === id), k }), longest = (id) => d.redraft.find((t) => t.id === id).runs.map((r, i) => [r.length + (r.at(-1)[1].length ? 99 : 0), i]).sort((a, b) => b[0] - a[0])[0][1], three = (id, n) => Math.max(0, d.redraft.find((t) => t.id === id).runs.findIndex((r) => r.length === n)), TIPS = [get('gold', three('gold', 4)), get('ladder', three('ladder', 3)), get('kite', three('kite', 2))]; void longest; let pick = 0, busy = false;
  const F = frame(d), c = crew(() => TIPS[pick].runs[TIPS[pick].k], F), rooms = LOOP(c, { cases: [['good', 'It fits'], ['again', 'Not yet']], fixed: true, asks: (s) => (s.bad.length ? 'again' : 'good') });
  const b = board({ rooms, links: [{ from: 'start', to: 'write' }, { from: 'write', to: 'check' }, { from: 'check', to: 'end', when: 'good' }, { from: 'check', to: 'write', when: 'again' }], switches: ['check'], pockets: c.pockets, pace: 0.55, label: 'Write, check, and back again' }), says = h('p', { class: 'nw-says', role: 'status' }), say = (t) => says.replaceChildren(...T(t).childNodes);
  const picks = TIPS.map((t, i) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(i === 0), onclick: () => { if (busy) return; pick = i; picks.forEach((p, k) => p.setAttribute('aria-pressed', String(k === i))); play('tap'); F.clear(); b.clean(); say(`The tip: “${t.tip}”`); } }, ['The gold paper', 'The ladder', 'The kite'][i]));
  const go = btn('Run the loop', async () => { if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => { p.disabled = true; }); F.clear(); say('The model writes, then the length is checked …'); const x = await b.send({}, { limit: 30 }); if (!b.root.isConnected) return; busy = false; go.disabled = false; picks.forEach((p) => { p.disabled = false; }); if (x.error) { console.error(x.error); return say('LangGraph didn’t load. Please reload the page.'); } flutterAt(b.tiles.end, 9, 0.8); say(`${F.n} ${F.n === 1 ? 'draft' : 'drafts'}, then it fitted. Nobody told LangGraph how many rounds it would be. The switch decided anew each time.`); }, 'go'); say(`The tip: “${TIPS[0].tip}”`);
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': 'What’s the headline about?' }, h('small', { text: 'What’s the headline about?' }), h('div', {}, picks)), b.root, h('div', { class: 'row', style: 'margin:0' }, go), F.root, says);
}

/* ---------- the game ---------- */
function loops(api, d, runs) {
  const r = rounds(api, 3), by = (id) => d.redraft.find((t) => t.id === id), WHAT = [['good', 'It fits'], ['again', 'Not yet']];
  const build_ = ({ n, title, text, run, rooms, away = [], ask, cases, check, limit, tip, wire }) => {
    r.part(n, title, text); const F = frame(d), hint = h('p', { class: 'nw-hint', role: 'status' }), slip = h('div', { class: 'nw-slip', hidden: true }), page = code({ py: '', ts: '' }, 'What you’re building'), c = crew(() => run, F); let falls = 0, busy = false;
    const b = board({ rooms: rooms(c, { cases, asks: ask, rule: ['what_now', 'whatNow'] }), away, pockets: c.pockets, edit: true, pace: 0.45, label: title, change: () => { slip.hidden = true; page.show(codeOf(b)); } }); b.hint = (t) => { hint.textContent = t; }; if (wire) b.set(...wire);
    const tell = (small, head, t) => { slip.hidden = false; slip.replaceChildren(h('small', { text: small }), h('code', { text: head }), T(t)); press(slip, -0.5); };
    const send = async () => { if (busy) return; busy = true; go.disabled = again.disabled = true; b.root.inert = true; b.hint(''); slip.hidden = true; F.clear(); const x = await b.send({}, { limit }); if (!b.root.isConnected) return; busy = false; b.root.inert = false; go.disabled = again.disabled = false; const res = check(x, { b, F, tell, falls }); if (res === true) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(b.tiles.end, 9, 0.9); return; } if (res !== 'free') falls++; r.wrong(); };
    const go = btn('Run the graph', send, 'go'), again = btn('Remove all edges', () => { b.clean(); F.clear(); b.set([]); b.hint(''); }, 'quiet'); page.show(codeOf(b)); r.show(h('div', { class: 'nw-lay' }, h('p', { class: 'nw-tipline no-voice' }, h('small', { text: 'The tip' }), `“${tip}”`), b.root, hint, h('div', { class: 'row' }, go, again), slip, F.root, page)); b.hint('Tap a node, then tap the node where the edge should end.'); r.stage.solve = (l, sw) => { b.set(l, sw); return send(); }; return b;
  };
  const why = (x, { tell }) => { const m = x.error.message.split('\n')[0]; tell('LangGraph says', m, x.lost ? 'One node has no edge that leads to it.' : /Recursion/.test(m) ? 'It ran in circles until the recursion limit stopped it. There’s no headline at all, not even a bad one.' : 'The conditional edge found no fitting way.'); };
  // 1: the way back
  const one = () => { const t = by('ladder'), run = t.runs.find((x) => x.length === 3) || t.runs[0]; build_({ n: 1, title: 'Part 1: the way back', text: 'A model writes a headline, the next node checks its length. If it fits, go to `END`. If not, go **back** to “Write it”. Connect the nodes, and don’t forget the conditional edge.', tip: t.tip, run, limit: 20, cases: WHAT, ask: (s) => (s.bad.length ? 'again' : 'good'), rooms: (c, more) => LOOP(c, more),
    check: (x, k) => { if (x.error) { why(x, k); return false; } if (!x.ends.includes('end')) { k.tell('No error, but', 'Nothing reached `END`.', 'Where should a headline go that fits?'); return false; } if (x.state.bad.length) { k.tell('No error, but', `“${x.state.draft}” was printed.`, 'It’s too long. With a normal edge, everything goes on to `END`.'); return false; } if (k.F.n < run.length || x.way.length > run.length * 2) { k.tell('No error, but', 'It went two ways at once.', 'Two normal edges mean that both next nodes run. You need a conditional edge.'); return false; } r.say(`${k.F.n} drafts, and the last one fits. You’ve built your first loop.`); r.next('Next part', two); return true; } }); };
  // 2: it never gets good
  const two = () => { const t = by('scissors'), run = t.runs.find((x) => x.at(-1)[1].length) || t.runs.reduce((a, x) => (x.length > a.length ? x : a)); let stage = 0; build_({ n: 2, title: 'Part 2: it never gets good', text: 'The same graph, another headline. This run is real, too: ten drafts, and not one of them fits. Run it and see what happens.', tip: t.tip, run, limit: 13, cases: [...WHAT, ['enough', '3 tries are enough']], ask: (s) => (!s.bad.length ? 'good' : s.tries >= 3 ? 'enough' : 'again'), away: ['bold'],
    rooms: (c, more) => [...LOOP(c, { ...more, asks: (s) => (!s.bad.length ? 'good' : stage && s.tries >= 3 ? 'enough' : 'again') }).map((x) => (x.id === 'check' ? { ...x, wide: [600, 170], tall: [330, 620] } : x.id === 'write' ? { ...x, wide: [330, 170], tall: [330, 340] } : x.id === 'start' ? { ...x, wide: [90, 170] } : { ...x, wide: [890, 170], tall: [160, 1000] })), at({ id: 'bold', name: 'Mrs. Bold', pic: 'signature', work: () => ({ draft: 'Who needs such scissors?', bad: [] }) }, [745, 420], [455, 860])],
    wire: [[{ from: 'start', to: 'write' }, { from: 'write', to: 'check' }, { from: 'check', to: 'end', when: 'good' }, { from: 'check', to: 'write', when: 'again' }], ['check']],
    check: (x, k) => { if (x.error) { why(x, k); if (/Recursion/.test(x.error.message) && !stage) { stage = 1; k.b.bring('bold'); r.say('Six drafts, not one of them good, and then LangGraph stopped it with the recursion limit. We’ve added a node, **Mrs. Bold**, a person. Give the conditional edge a third way: after three tries, ask her.'); k.tell('LangGraph says', x.error.message.split('\n')[0], 'It counts every node it starts. We’ve set the limit to 13 here, so that you don’t have to wait.'); return 'free'; } return false; } if (!x.way.includes('bold')) { k.tell('No error, but', `“${x.state.draft}” was printed.`, 'Look at the names on your conditional edge.'); return false; } if (!x.ends.includes('end')) { k.tell('No error, but', 'Mrs. Bold has a headline, but nothing happens with it.', 'She has written a good one. Draw an edge from her to `END`.'); return false; } r.say('Three tries, then a person took over: “Who needs such scissors?” That fits. Every loop needs a way out that you’ve chosen yourself.'); r.next('Next part', three); return true; } }); };
  // 3: how many tries are worth it?
  const three = () => {
    const N = runs.length, done = (k) => runs.filter((x) => x.run.length <= k && !x.run.at(-1)[1].length).length, calls = (k) => runs.reduce((a, x) => a + Math.min(k, x.run.length), 0), WANT = 0.85, best = Array.from({ length: d.rounds }, (_, i) => i + 1).find((k) => done(k) / N >= WANT), MONEY = Math.ceil((calls(best) + calls(best + 1)) / 2 / 5) * 5; let k = 1, falls = 0, busy = false;
    r.part(3, 'Part 3: how many tries?', `Here are all ${N} runs of our model. Every draft costs a coin. Mrs. Bold wants at least ${Math.round(WANT * 100)} of 100 headlines finished by the AI, and she pays **${MONEY} coins** for all of them. How many tries do you allow?`);
    const bars = Array.from({ length: d.rounds }, (_, i) => h('li', { 'aria-label': `${i + 1} tries` }, h('div', {}, h('i')), h('b', { text: String(i + 1) }))), out = h('output', { text: '1' }), sum = h('p', { class: 'nw-sum no-voice' }), dial = h('input', { type: 'range', min: 1, max: d.rounds, step: 1, value: 1, 'aria-label': 'Tries allowed', oninput: () => { k = +dial.value; out.textContent = String(k); play('tap'); mark(); } }), mark = () => bars.forEach((x, i) => x.classList.toggle('in', i < k));
    const go = btn('Run them all', async () => {
      if (busy) return; busy = true; go.disabled = dial.disabled = true; bars.forEach((x) => { x.querySelector('i').style.height = '0'; }); for (let i = 0; i < k; i++) { await act(4, (q) => { bars[i].querySelector('i').style.height = `${(done(i + 1) / N) * 100 * q}%`; const c = calls(i) + Math.round((calls(i + 1) - calls(i)) * q); sum.replaceChildren(h('b', { text: `${done(i + 1)} of ${N}` }), ' headlines finished, ', h('b', { text: `${i ? c : Math.round(N * q)} coins` }), ' spent'); }); play('tap'); if (!sum.isConnected) return; } busy = false; go.disabled = dial.disabled = false; const p = done(k) / N, m = calls(k);
      if (p >= WANT && m <= MONEY) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(sum, 9, 0.8); r.say(`${k} tries: ${Math.round(p * 100)} of 100 are good, for ${m} coins. More tries would hardly bring anything. Look how the bars get flatter: the first retry helps most, the last ones almost nothing.`); go.disabled = dial.disabled = true; return r.next('Finish', () => r.end(9, 'Your loops always end!', 'Every headline is finished', 'A loop is a conditional edge that leads back. Send the criticism along, count the tries, and always have a way out.')); }
      falls++; r.wrong(); r.say(p < WANT ? `Only ${Math.round(p * 100)} of 100 are good. Mrs. Bold wants at least ${Math.round(WANT * 100)}. Allow more tries.` : `Enough good headlines, but ${m} coins. That’s more than ${MONEY}. The last tries cost a lot and bring very little.`);
    }, 'go'); mark(); sum.textContent = 'Move the slider, then run it.'; r.show(h('div', { class: 'nw-pack' }, h('label', { class: 'nw-dial' }, h('span', { text: 'Tries allowed for each headline' }), out, dial), h('ol', { class: 'nw-bars no-voice', 'aria-hidden': 'true' }, bars), sum, h('div', { class: 'row', style: 'margin:0' }, go))); r.stage.solve = (n) => { dial.value = n; dial.dispatchEvent(new Event('input')); go.click(); }; r.stage.best = best; r.stage.facts = { best, MONEY, done: Array.from({ length: d.rounds }, (_, i) => done(i + 1)), calls: Array.from({ length: d.rounds }, (_, i) => calls(i + 1)) };
  };
  one();
}
