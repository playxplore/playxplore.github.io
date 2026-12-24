// LangChain & LangGraph, level 16: retries, time limits, plan B, and doing things twice without harm. LangGraph decides here how often a room runs and what happens afterwards.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, play, flutterAt, act, tremble } from '../parts.js';
import { choice, says, bar, slip, slider } from '../bits.js';
import { lib } from '../board.js';
import { pic, room, pipe, tag, cross } from '../draw.js';

/* ---------- lines that behave badly ---------- */
const KIND = { busy: [1, 'busy'], wrong: [1, 'no such number'], ok: [1, 'answers'], dead: [60, 'nobody picks up'], lost: [1, 'sent, but no receipt'] }, LIMIT = 10, U = 9;
const secs = (n) => `${n} ${n === 1 ? 'second' : 'seconds'}`, nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
// one night with the real LangGraph. rooms: [{ id, script: what happens at each try }], set: { id: { tries, limit, planB, key } }
export async function storm(rooms, set) {
  const { StateGraph, Annotation, START, END, Command } = await lib(), g = new StateGraph(Annotation.Root({ got: Annotation({ reducer: (a, b) => ({ ...a, ...b }), default: () => ({}) }) })), tries = {}, post = []; const log = console.warn, say = console.log; console.warn = console.log = () => {};
  rooms.forEach((r, i) => { const s = set[r.id]; tries[r.id] = []; g.addNode(r.id, async () => {
    const kind = r.script[Math.min(tries[r.id].length, r.script.length - 1)]; tries[r.id].push(kind); if ((kind === 'lost' || kind === 'ok') && r.letter) { if (!s.key || !post.includes(r.id)) post.push(r.id); } await nap(KIND[kind][0] * U); if (kind !== 'ok') { const e = new Error(KIND[kind][1]); e.kind = kind; throw e; } return { got: { [r.id]: 'real' } };
  }, { ...(s.tries > 1 ? { retryPolicy: { maxAttempts: s.tries, initialInterval: U, backoffFactor: 2, jitter: false, logWarning: false, retryOn: (e) => !(s.sort && e.kind === 'wrong') } } : {}), ...(s.limit ? { timeout: LIMIT * U } : {}), ...(s.planB ? { errorHandler: () => new Command({ update: { got: { [r.id]: 'plan B' } }, goto: rooms[i + 1]?.id ?? END }) } : {}) }); g.addEdge(i ? rooms[i - 1].id : START, r.id); }); g.addEdge(rooms.at(-1).id, END);
  let got = {}, error = null; try { got = (await g.compile().invoke({})).got; } catch (e) { error = e; } console.warn = log; console.log = say;
  // how long it took in the story: every try, and the pauses that double
  let t = 0; const lanes = {}; for (const r of rooms) { if (!tries[r.id].length) continue; const L = lanes[r.id] = []; tries[r.id].forEach((k, n) => { if (n) { L.push(['wait', t, 2 ** (n - 1)]); t += 2 ** (n - 1); } const cut = set[r.id].limit && KIND[k][0] > LIMIT, long = cut ? LIMIT : KIND[k][0]; L.push([cut ? 'cut' : k, t, long]); t += long; }); if (got[r.id] === 'plan B') L.push(['planB', t, 1]); } return { got, error, lanes, tries, total: t, letters: post.length };
}
// the lanes of the switchboard: one line of time for each room
export function lanes(rooms) {
  const rows = Object.fromEntries(rooms.map((r) => [r.id, h('div', { class: 'lane' })])), clock = h('b', { text: '0 s' }), root = h('div', { class: 'nw-storm no-voice' }, h('ol', {}, rooms.map((r) => h('li', {}, h('span', { text: r.name }), rows[r.id]))), h('p', {}, clock, ' until now')); let span = 20;
  return { root, clear() { Object.values(rows).forEach((x) => x.replaceChildren()); clock.textContent = '0 s'; }, async show(res) { span = Math.max(14, res.total + 1); const bars = Object.entries(res.lanes).flatMap(([id, L]) => L.map(([k, t, n]) => { const i = h('i', { class: `b-${k}`, style: `left:${(t / span) * 100}%`, title: KIND[k]?.[1] || k }); rows[id].append(i); return [i, t, n, k]; })).sort((a, b) => a[1] - b[1]); let was = -1; await act(Math.min(70, 16 + Math.round(res.total * 1.6)), (q) => { const now = q * res.total; clock.textContent = `${Math.round(now)} s`; bars.forEach(([i, t, n, k], j) => { const w = Math.max(0, Math.min(n, now - t + (k === 'planB' ? 1 : 0))); i.style.width = `${(w / span) * 100}%`; if (w > 0 && j > was) { was = j; play(k === 'ok' ? 'good' : k === 'wait' ? 'tap' : 'bad'); } }); }, () => root.isConnected); } };
}
const legend = () => h('ul', { class: 'nw-legend no-voice' }, [['busy', 'didn’t work'], ['wait', 'pause'], ['cut', 'cut off after 10 s'], ['ok', 'worked'], ['planB', 'plan B']].map(([c, t]) => h('li', {}, h('i', { class: `b-${c}` }), t)));

export async function build(root) {
  lib().catch(() => {});
  root.append(top('badline', { title: ['A bad', 'line'], lede: 'There’s a storm over the town. Half of all lines are busy, one is dead, and one swallows the answer. The paper has to come out anyway.', who: ['ida', 'Ida Italic'], quote: 'Three rings, then I hang up. I haven’t got all night.', inside: tryIt() }), sheet(
    newWords('retry policy', 'timeout', 'error handler', 'idempotent'), movie('badline', 20),
    block('Not every mistake is the same', ['Everything outside your app fails now and then: models, databases, other people’s services. The question isn’t whether, but **what then**. For every room you decide three things.'], flow('What you can do when a room fails', [
      ['**Try again**, after a pause that gets longer each time. Good for a busy line, useless for a wrong number', pic('Three tries', tag(60, 84, 'busy', false, 20) + tag(142, 84, 'busy', false, 20) + tag(236, 84, 'hello!', true, 24))],
      ['**Hang up**, if it takes too long. Without a limit, one dead line stops the whole house', pic('A time limit', room(110, 78, 'badline', '', 110) + tag(232, 78, '10 s', true, 32))],
      ['**Plan B**, when nothing works: go on with less, and say so', pic('Another way', pipe('M40 60L140 60') + cross(172, 60, 0.9) + pipe('M110 66C120 120 150 126 262 126') + tag(214, 126, 'plan B', true, 22))],
    ])),
    game({ id: 'badline-storm', title: 'Stormy night', how: 'You sit at the switchboard and set every line: how many tries, when to hang up, and what if nothing helps? Then the storm comes.', start: night }),
    block('The same thing in code', ['All of it is set when you add the room. The room itself stays a plain function that simply raises its error.'], code({
      py: `from langgraph.types import RetryPolicy, Command

def without_answer(state, error):                       # plan B
    return Command(update={"notes": ["The factory didn't answer."]},
                   goto="write")

builder.add_node(
    "call_factory", call_factory,                       # an async function
    retry_policy=RetryPolicy(max_attempts=3, retry_on=LineBusy),
    timeout=10,                                         # seconds, for each try
    error_handler=without_answer,
)

def send_letter(state):
    # the same case always gets the same key, also at the second try
    post.send(to=state["reader"], text=state["answer"],
              idempotency_key=f"letter:{state['case']}")`,
      ts: `import { Command } from "@langchain/langgraph";

const withoutAnswer = (state, { error }) =>             // plan B
  new Command({ update: { notes: ["The factory didn't answer."] },
                goto: "write" });

builder.addNode("callFactory", callFactory, {
  retryPolicy: { maxAttempts: 3, retryOn: (e) => e instanceof LineBusy },
  timeout: 10_000,                                      // milliseconds, for each try
  errorHandler: withoutAnswer,
});

const sendLetter = async (state) => {
  // the same case always gets the same key, also at the second try
  await post.send({ to: state.reader, text: state.answer,
                    idempotencyKey: \`letter:\${state.case}\` });
};`,
    }, 'Prepared for the storm')),
    block('In which order it happens', ['First the time limit cuts off a try. Then the retry policy decides whether there’s another one. Only when no try is left, plan B gets its turn. And without a plan B, the error stops the whole run.', 'Watch out: plan B has to say **where it goes on**, with `goto`. If you leave that out, the run ends right there, without any error, and you wonder why nothing was printed.'], table(['What went wrong', 'What helps', 'What doesn’t'], [
      ['Busy, overloaded, connection lost', 'Try again, with pauses', 'Trying again at once, a hundred times'], ['Wrong number, wrong key, no permission', 'Stop at once and say it', 'Trying again: it will never work'], ['No answer at all', 'A time limit, then plan B', 'Waiting'], ['The model returned nonsense', 'Send the criticism back to the model, like in level 12', 'The same question once more, word for word'], ['Something that costs money or goes to people', 'A key that stays the same, so that it counts only once', 'Hoping that it won’t run twice'],
    ])),
    block('Three quick questions', null, questions('badline', [
      { q: 'A room pays an invoice. The payment works, but the answer gets lost on the way. LangGraph tries again. What happens without a key?', a: 1, pic: pic('Paid twice', tag(90, 84, '50 coins', true, 26) + tag(214, 84, '50 coins', true, 26)), o: ['Nothing, it has already been paid', 'It’s paid twice', 'LangGraph notices it'], why: 'LangGraph only sees that the room failed. What it did outside, nobody knows. A key that’s the same at every try lets the bank notice the second one.' },
      { q: 'Why does the pause get longer after every try?', a: 0, pic: pic('Pauses', tag(50, 84, '1 s', false, 22) + tag(130, 84, '2 s', false, 26) + tag(230, 84, '4 s', true, 32)), o: ['So that an overloaded service gets time to recover', 'So that it costs less', 'Because the model has to think'], why: 'If thousands of apps knock again at the same second, it stays overloaded. That’s also why a little chance is added to the pauses (`jitter`).' },
      { q: 'You set five tries for everything. What’s the drawback?', a: 2, pic: pic('Five tries', Array.from({ length: 5 }, (_, i) => cross(50 + i * 50, 84, 0.8)).join('')), o: ['There is none', 'LangGraph allows only three', 'A real mistake shows up five times later, and you’ve paid five times'], why: 'Tries only help against bad luck. Everything else should fail quickly and loudly.' },
    ])), source('The storm is made up. How often a room runs, when it’s cut off, and when plan B starts is decided by the real LangGraph. One second of the story is a few milliseconds in your browser.')));
}

/* ---------- try it: one line ---------- */
function tryIt() {
  const LINES = { busy: ['busy', 'busy', 'ok'], dead: ['dead'], wrong: ['wrong'] }, line = choice('What’s wrong with the line?', [['busy', 'busy, the third call works'], ['dead', 'nobody picks up'], ['wrong', 'this number doesn’t exist']], 'busy', () => { L.clear(); }), tries = slider('How many tries?', { min: 1, max: 5, value: 1 }), limit = choice('Hang up after 10 seconds?', [['no', 'no, let it ring'], ['yes', 'yes, hang up']], 'no'), plan = choice('If nothing helps?', [['no', 'stop everything'], ['yes', 'plan B: write without it']], 'no'), rooms = [{ id: 'call', name: 'Glue factory' }], L = lanes(rooms), s = says('Ida calls the glue factory. Try it out.'); let busy = false;
  const go = btn('Call', async () => { if (busy) return; busy = true; go.disabled = true; L.clear(); const r = await storm([{ id: 'call', script: LINES[line.value] }], { call: { tries: tries.value, limit: limit.value === 'yes', planB: plan.value === 'yes' } }); await L.show(r); if (!L.root.isConnected) return; const n = r.tries.call.length, times = n === 1 ? 'One try' : `${n} tries`; busy = false; go.disabled = false;
    s.say(r.got.call === 'real' ? `${times}, ${secs(r.total)}, and somebody answered. The pauses doubled each time.` : r.got.call === 'plan B' ? `${times}, ${secs(r.total)}, no answer. But plan B ran, and the paper goes on: “The factory couldn’t be reached.”` : `${times}, ${secs(r.total)}. LangGraph stops the whole run with the error “${r.error.message.slice(0, 60)}”. ${line.value === 'wrong' && n > 1 ? 'A wrong number doesn’t get better when you call it again.' : line.value === 'dead' && limit.value === 'no' ? 'It rang for a whole minute each time.' : 'Nobody told it what to do then.'}`); }, 'go');
  return h('div', { class: 'nw-desk' }, line.root, h('div', { class: 'nw-two' }, tries.root, limit.root), plan.root, bar(go), L.root, legend(), s.root);
}

/* ---------- the game ---------- */
function night(api) {
  const r = rounds(api, 3), NIGHTS = [
    { name: 'Night 1: busy', text: 'The glue factory’s line is **busy**. Somebody answers at the third call. Set the line so that the call works, in at most **8 seconds**.', most: 8, rooms: [{ id: 'glue', name: 'Glue factory', note: 'busy, answers at the third call', script: ['busy', 'busy', 'ok'] }], open: ['tries'], check: (x) => (x.error ? ['The run has stopped', `“${x.error.message}”. Without more tries, the first mistake ends everything.`] : x.total > 8 ? [secs(x.total), 'Too slow.'] : null), good: 'Three tries, with a pause of one and then two seconds. Bad luck is over quickly.' },
    { name: 'Night 2: dead and wrong', text: 'Two calls. At the harbour **nobody picks up**, it would ring for a minute. And the number of the school **doesn’t exist**. The paper has to come out in at most **15 seconds**, with a sentence like “couldn’t be reached”.', most: 15, rooms: [{ id: 'harbour', name: 'Harbour', note: 'rings and rings', script: ['dead'] }, { id: 'school', name: 'School', note: 'this number doesn’t exist', script: ['wrong'] }], open: ['tries', 'limit', 'planB'], check: (x) => (x.error ? ['The run has stopped', `“${x.error.message.slice(0, 70)}”. Which line has no plan B?`] : x.total > 15 ? [secs(x.total), x.tries.school.length > 1 ? 'You called a number that doesn’t exist again and again. And the harbour doesn’t get better either.' : x.total > 50 ? 'It rang for a minute. Hang up earlier.' : 'More tries don’t help with a dead line. They only take time.'] : null), good: 'Hang up once, plan B for both, and no useless tries. Eleven seconds.' },
    { name: 'Night 3: the storm', text: 'All at once. The factory is busy, the harbour is dead, and Paula’s letter is sent, but **the receipt gets lost**. You need: a real answer from the factory, **exactly one** letter for Paula, and the paper in at most **25 seconds**.', most: 25, rooms: [{ id: 'glue', name: 'Glue factory', note: 'busy, answers at the third call', script: ['busy', 'busy', 'ok'] }, { id: 'harbour', name: 'Harbour', note: 'rings and rings', script: ['dead'] }, { id: 'letter', name: 'Letter to Paula', note: 'sent, but the first receipt gets lost', script: ['lost', 'ok'], letter: true }], open: ['tries', 'limit', 'planB', 'key'], check: (x) => (x.error ? ['The run has stopped', `“${x.error.message.slice(0, 70)}”. One line wasn’t prepared.`] : x.letters !== 1 ? [`Paula got ${x.letters} letters`, 'The first letter had arrived long ago, only the receipt was missing. How can the post office tell that it’s the same letter?'] : x.got.glue !== 'real' ? ['Nothing from the factory', 'Plan B jumped in too early. Somebody would have answered at the third call.'] : x.got.letter !== 'real' ? ['No receipt for the letter', 'One more try, and you’d know that it has arrived.'] : x.total > 25 ? [secs(x.total), 'Where did the time go? Look at the longest bar.'] : null), good: 'Every line got what it needs: tries against bad luck, a limit against silence, and a key so that nothing counts twice.' },
  ];
  const start = (n) => {
    const N = NIGHTS[n]; r.part(n + 1, N.name, N.text); let falls = 0, busy = false; const set = Object.fromEntries(N.rooms.map((x) => [x.id, { tries: 1, limit: false, planB: false, key: false }])), L = lanes(N.rooms), out = slip(), post = h('p', { class: 'nw-count no-voice' }), all = [], draw = [];
    const plug = (id, k, on, off) => { const b = h('button', { type: 'button', class: 'plug', 'aria-pressed': 'false', onclick: () => { if (busy) return; set[id][k] = !set[id][k]; play('tap'); show(); } }, h('i'), h('span')), show = () => { b.setAttribute('aria-pressed', String(set[id][k])); b.lastChild.textContent = set[id][k] ? on : off; }; show(); draw.push(show); all.push(b); return b; };
    const panel = (x) => { const num = h('b', { text: '1' }), show = () => { num.textContent = `${set[x.id].tries} ${set[x.id].tries === 1 ? 'try' : 'tries'}`; }, step = (d) => { const b = h('button', { type: 'button', text: d < 0 ? '−' : '+', 'aria-label': `${x.name}: ${d < 0 ? 'one try less' : 'one try more'}`, onclick: () => { if (busy) return; set[x.id].tries = Math.min(5, Math.max(1, set[x.id].tries + d)); play('tap'); show(); } }); all.push(b); return b; }; show(); draw.push(show); return h('li', {}, h('h4', { text: x.name }), h('p', { text: x.note }), h('div', { class: 'tries' }, step(-1), num, step(1)), N.open.includes('limit') && plug(x.id, 'limit', 'hangs up after 10 s', 'lets it ring'), N.open.includes('planB') && plug(x.id, 'planB', 'has a plan B', 'no plan B'), N.open.includes('key') && x.letter && plug(x.id, 'key', 'same key at every try', 'no key')); };
    const go = btn('Let the storm come', async () => {
      if (busy) return; busy = true; go.disabled = true; all.forEach((b) => { b.disabled = true; }); out.hide(); L.clear(); post.textContent = ''; const x = await storm(N.rooms, set); await L.show(x); if (!L.root.isConnected) return; if (N.rooms.some((q) => q.letter)) post.textContent = `Letters in Paula’s letter box: ${x.letters}`; const bad = N.check(x);
      if (!bad) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(L.root, 9, 0.8); r.say(N.good); if (n < 2) r.next('Next night', () => start(n + 1)); else r.next('Finish', () => r.end(9, 'The storm is over, the paper is out!', 'The paper is out', 'Tries against bad luck, a limit against silence, a plan B for the rest, and a key for everything that may happen only once.')); return; }
      falls++; r.wrong(); await tremble(L.root, 4, 4); out.show(secs(x.total), bad[0], bad[1]); busy = false; go.disabled = false; all.forEach((b) => { b.disabled = false; });
    }, 'go'); r.show(h('div', { class: 'nw-lay' }, h('ul', { class: 'nw-panels no-voice' }, N.rooms.map(panel)), bar(go), L.root, legend(), post, out.root)); r.stage.solve = (s) => { for (const [k, v] of Object.entries(s)) Object.assign(set[k], v); draw.forEach((f) => f()); go.click(); };
  };
  start(0);
}
