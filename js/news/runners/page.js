// LangChain & LangGraph, level 11: Send. One worker for each job, however many there are. Every rider is started by the real LangGraph.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, T, play, flutterAt, act, press, tremble, tempo, calm } from '../parts.js';
import { lib } from '../board.js';
import { pic, room, pipe, tag, cross } from '../draw.js';

const TIPS = [['a strip of gold paper', 'Harbour Road', 0.9], ['a kite on a roof', 'School Lane', 0.55], ['a missing ladder', 'Fire Yard', 0.72], ['somebody with glue', 'Factory Gate', 1], ['a stopped clock', 'Tower Square', 0.4], ['scraps on the tram', 'Bridge End', 0.82], ['a yellow cat', 'Fold Street', 0.62], ['very big scissors', 'Market Row', 0.95], ['a round shadow', 'Opera Steps', 0.5], ['a cold bakery', 'Mill Corner', 0.77]].map(([text, street, far]) => ({ text, street, far }));
const WHEEL = '<g><circle r="17" fill="#fbf7ec" stroke="#14161d" stroke-width="5"/><path d="M-14 0H14M0 -14V14M-10 -10L10 10M10 -10L-10 10" stroke="#14161d" stroke-width="1.6"/></g>';
// Ida's head on a paper bicycle
const BIKE = `<svg viewBox="0 0 120 92" aria-hidden="true"><g transform="translate(26 70)"><g class="wheel">${WHEEL}</g></g><g transform="translate(94 70)"><g class="wheel">${WHEEL}</g></g><path d="M26 70L48 42L80 42L94 70M48 42L60 70L80 42M60 70L26 70M80 42L84 32L94 31" fill="none" stroke="#d3222a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M40 39H56" stroke="#14161d" stroke-width="7" stroke-linecap="round"/><image href="art/news/ida.webp" x="22" y="-14" width="56" height="75" transform="rotate(4 50 30)"/></svg>`;

/* ---------- the street: a lane for every rider ---------- */
function street() {
  const lanes = h('ol', { class: 'nw-street' }), root = h('div', { class: 'nw-hall no-voice' }, h('div', { class: 'ends' }, h('b', { text: 'Newsroom' }), h('b', { text: 'Town' })), lanes);
  root.addEventListener('pointerdown', () => { if (root.querySelector('.out')) tempo.k = 0.34; });
  const lane = (label, cls = '') => { const bike = h('div', { class: 'nw-bike' }), slip = h('span', { class: 'slip', text: label }), note = h('span', { class: 'said' }), li = h('li', { class: cls }, slip, h('div', { class: 'road' }, bike), note); bike.innerHTML = BIKE; bike.hidden = cls === 'alone'; return { li, bike, slip, note, wheels: [...bike.querySelectorAll('.wheel')] }; };
  // rides out and back on the beat, with turning wheels and a shaky hand
  const ride = async (l, far, quick = 1, busy = null) => { const road = l.li.querySelector('.road'), long = Math.max(60, (road.clientWidth - l.bike.offsetWidth) * far), step = (a, b, flip) => act(Math.max(4, Math.round(10 * far * quick)), (q, shake) => { const x = a + (b - a) * q; l.bike.style.transform = `translate(${x.toFixed(1)}px, ${shake(1.8).toFixed(1)}px) rotate(${shake(2.2).toFixed(1)}deg) scaleX(${flip})`; l.wheels.forEach((w) => w.setAttribute('transform', `rotate(${(x * 3).toFixed(0)})`)); }, () => l.li.isConnected); l.li.classList.add('out'); play('tap'); if (calm()) await new Promise((ok) => setTimeout(ok, 260 * far)); await step(0, long, 1); if (busy) await busy(); else await tremble(l.bike, 3, 3); await step(long, 0, -1); l.bike.style.transform = ''; l.li.classList.remove('out'); if (!root.querySelector('.out')) tempo.k = 1; };
  return { root, lanes, lane, ride, set(list) { lanes.replaceChildren(...list.map((l) => l.li)); }, found(l, text, bad = false) { l.note.replaceChildren(h('em', { class: bad ? 'bad' : '', text })); press(l.note.firstChild, bad ? 1 : -1); play(bad ? 'bad' : 'tap'); } };
}

export async function build(root) {
  lib().catch(() => {});
  root.append(top('runners', { title: ['One worker', 'per item'], lede: 'With `Send`, LangGraph starts one worker for every entry in a list, no matter how many there are.', who: ['ida', 'Ida Italic'], quote: 'Yesterday it was three messages, today it’s thirty. Nobody can know that beforehand.', brief: [
    ['What does it do?', '`Send("check", {"tip": tip})` means: start the node `check` once more, with this data. If you return ten of them, ten workers run at the same time.'],
    ['Why do we use it?', 'With normal edges you have to know beforehand how many steps there are. But you don’t know how many messages, files or web pages will come in today.'],
    ['How do we use it?', 'Write a function that returns a list of `Send`, and use it in `add_conditional_edges`. Every worker gets **only** the data you give it. A reducer collects all results in one list.'],
  ], tryit: 'Choose how many messages come in. Check them with a fixed number of nodes, and then with one worker for each message.', inside: tryIt() }), sheet(
    newWords('send', 'map-reduce', 'state reducer'), movie('runners', 35),
    block('As many as you need', ['Normal edges are fixed before the app starts. But often you only find out on the way how much there is to do: five messages, twelve pages, three questions. For that, a conditional edge can return a whole list of [[send|Send]]. Each one starts the same node once more, with its own data.'], flow('From one list to many workers and back', [
      ['The list decides: **one `Send` for each entry**', pic('One list, three workers', tag(56, 84, 'tips', false, 24) + pipe('M92 84C140 84 140 36 186 36') + pipe('M92 84L186 84') + pipe('M92 84C140 84 140 132 186 132') + room(232, 36, 'runners', '', 56) + room(232, 84, 'runners', '', 56) + room(232, 132, 'runners', '', 56))],
      ['Each worker gets **only its own data**, not the whole state', pic('The data for one worker', `<path d="M96 60h108l14 88H82z" fill="#d8232a" stroke="#14161d" stroke-width="4"/><path d="M122 62c0-30 56-30 56 0" fill="none" stroke="#14161d" stroke-width="7"/>` + tag(150, 98, 'a kite on a roof', false, 17) + tag(150, 128, 'School Lane', false, 17, 2))],
      ['At the end, a field with a **reducer** collects all results in one list', pic('Three results in one list', tag(70, 44, 'gold', true, 19) + tag(70, 84, 'kite', true, 19) + tag(70, 124, 'ladder', true, 19) + pipe('M112 84L186 84') + room(236, 84, 'folder', 'found', 84))],
    ])),
    game({ id: 'runners-send', title: 'Send out the workers', how: 'Three tasks: give every worker the right data, don’t run too many at once, and guess whose result comes first in the list.', start: shift }),
    block('The same thing in code', ['This time, the function behind the conditional edge doesn’t return a name, but a list. If you know [[map-reduce]]: this is the “map”, and the field with the reducer is the “reduce”.'], code({
      py: `import operator
from typing import Annotated, TypedDict
from langgraph.types import Send

class State(TypedDict):
    tips: list[dict]
    found: Annotated[list[str], operator.add]   # collects

def send_workers(state: State):
    return [Send("worker", {"text": t["text"], "street": t["street"]})
            for t in state["tips"]]

def worker(item: dict):                         # sees only its own item
    return {"found": [ask_in(item["street"], item["text"])]}

builder.add_conditional_edges("newsroom", send_workers, ["worker"])
builder.add_edge("worker", "write")

graph.invoke({"tips": tips}, {"max_concurrency": 4})`,
      ts: `import { Annotation, Send } from "@langchain/langgraph";

const State = Annotation.Root({
  tips: Annotation<Tip[]>(),
  found: Annotation<string[]>({                 // collects
    reducer: (old, fresh) => old.concat(fresh), default: () => [],
  }),
});

const sendWorkers = (state) =>
  state.tips.map((t) => new Send("worker", { text: t.text, street: t.street }));
const worker = async (item) =>                  // sees only its own item
  ({ found: [await askIn(item.street, item.text)] });

graph
  .addConditionalEdges("newsroom", sendWorkers, ["worker"])
  .addEdge("worker", "write");

await app.invoke({ tips }, { maxConcurrency: 4 });`,
    }, 'One Send for each message')),
    block('Normal edges or Send?', null, table(['What you have', 'What you take'], [
      ['Always the same three jobs: photo, text, weather', 'Normal edges. Everybody can see them in the plan'], ['The same job for every entry in a list', '`Send`, one for each entry'], ['Hundreds of entries', '`Send` with `max_concurrency`, so that you don’t send too many requests at once'], ['Perhaps no entry at all', '`Send` too. An empty list starts no worker, and that’s no error'],
    ])),
    interviewed('runners'), block('Three quick questions', null, questions('runners', [
      { q: 'A worker comes back and says: “I asked about undefined.” What happened?', a: 1, pic: pic('Data is missing', `<path d="M96 60h108l14 88H82z" fill="#d8232a" stroke="#14161d" stroke-width="4"/><path d="M122 62c0-30 56-30 56 0" fill="none" stroke="#14161d" stroke-width="7"/>` + tag(150, 106, '?', false, 40)), o: ['The model made something up', 'The message wasn’t in the data you gave it', 'The worker was too slow'], why: 'With `Send`, a node only gets what you put into the `Send`. It doesn’t see the state.' },
      { q: '40 pages have to be summarised. The service allows 5 calls at once. What do you do?', a: 2, pic: pic('Many workers, few at once', tag(76, 60, '40', false, 44) + tag(214, 106, 'max 5', true, 32)), o: ['40 workers at once', 'One worker for all of them', '40 `Send`, and `max_concurrency` 5'.replace(/`/g, '')], why: 'You still start one worker for each page, but only five run at the same time.' },
      { q: 'Today, not a single message came in. How many workers start?', a: 0, pic: pic('An empty list', tag(150, 72, 'tips', false, 30) + cross(150, 122)), o: ['None, and that’s fine', 'One, to be safe', 'LangGraph stops with an error'], why: 'An empty list starts nobody. The next node has to cope with an empty list of results, though.' },
    ])),
    source('Every worker is started by the real LangGraph in your browser. What they find out in town is made up.')));
}

/* the first board: three runners, or one for each tip */
function tryIt() {
  const S = street(), says = h('p', { class: 'nw-says', role: 'status' }), say = (t) => says.replaceChildren(...T(t).childNodes); let mode = 'three', n = 5, busy = false; const MODES = [['three', 'Always three nodes'], ['send', 'One worker for each message']];
  const picks = MODES.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(k === mode), onclick: () => { if (busy) return; mode = k; picks.forEach((p, i) => p.setAttribute('aria-pressed', String(MODES[i][0] === k))); play('tap'); set(); } }, t));
  const out = h('output', { text: String(n) }), dial = h('input', { type: 'range', min: 0, max: 9, step: 1, value: n, 'aria-label': 'Number of messages today', oninput: () => { n = +dial.value; out.textContent = String(n); set(); } }); let lanes = [];
  const set = () => { const rows = mode === 'three' ? Math.max(3, n) : n; lanes = Array.from({ length: rows }, (_, i) => S.lane(i < n ? TIPS[i].text : 'no tip', mode === 'three' && i > 2 ? 'alone' : i < n ? '' : 'none')); S.set(lanes); say(n ? `${n} ${n === 1 ? 'tip has' : 'messages have'} come in tonight. Send them out.` : 'A quiet day: no messages at all. What happens now?'); };
  const go = btn('Start the workers', async () => {
    if (busy) return; busy = true; [go, dial, ...picks].forEach((x) => { x.disabled = true; }); set(); say('LangGraph starts the workers …'); const tips = TIPS.slice(0, n), mine = lanes;
    try { const { StateGraph, Annotation, START, END, Send } = await lib(), State = Annotation.Root({ tips: Annotation(), found: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }) }), g = new StateGraph(State), job = async (i, tip) => { const l = mine[i]; if (!tip) { S.found(l, 'nothing to do', true); return {}; } await S.ride(l, tip.far); S.found(l, 'asked'); return { found: [tip.text] }; };
      let found; if (mode === 'three') { [0, 1, 2].forEach((i) => g.addNode(`runner${i + 1}`, (s) => job(i, s.tips[i])).addEdge(START, `runner${i + 1}`).addEdge(`runner${i + 1}`, END)); found = (await g.compile().invoke({ tips })).found; } else { g.addNode('newsroom', () => ({})).addNode('runner', (bag) => job(bag.i, bag.tip)).addEdge(START, 'newsroom').addConditionalEdges('newsroom', (s) => s.tips.map((tip, i) => new Send('runner', { i, tip })), ['runner']).addEdge('runner', END); found = (await g.compile().invoke({ tips })).found; }
      if (!S.root.isConnected) return; if (mode === 'three') for (const l of mine.slice(3, n)) S.found(l, 'nobody asked', true); const all = found.length === n; play(all ? 'good' : 'bad');
      say(mode === 'three' ? (n > 3 ? `Three messages were checked, ${n - 3} ${n === 4 ? 'was' : 'were'} ignored. And LangGraph didn’t complain, because there was no node for ${n === 4 ? 'it' : 'them'}.` : n < 3 ? `${3 - n} ${n === 2 ? 'runner' : 'runners'} had nothing to do. In a real app, you’d have paid for a call without a question.` : 'Three messages, three nodes. That was luck! Now move the slider.') : n ? `${n} ${n === 1 ? 'message, 1 worker' : `tips, ${n} runners`}. The list decided how many start.` : 'No messages, no workers, and no error either. An empty list simply starts nobody.');
    } catch (e) { console.error(e); say('LangGraph didn’t load. Please reload the page.'); } busy = false; [go, dial, ...picks].forEach((x) => { x.disabled = false; });
  }, 'go'); set();
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': 'How are they checked?' }, h('small', { text: 'How are they checked?' }), h('div', {}, picks)), h('label', { class: 'nw-dial no-voice' }, h('span', { text: 'Messages today' }), out, dial), S.root, h('div', { class: 'row', style: 'margin:0' }, go), says);
}

/* ---------- the game ---------- */
function shift(api) {
  const r = rounds(api, 3);
  // 1: what's in the bag?
  const bags = () => {
    const S = street(), tips = TIPS.slice(0, 3), on = new Set(), BAG = [['text', 'What to ask about'], ['street', 'The street'], ['folder', 'The whole state']]; let falls = 0, busy = false, lanes = []; r.part(1, 'Part 1: the right data', 'Three workers are waiting. What do you put into every `Send`? Read what they say when they come back.');
    const set = () => { lanes = tips.map((t) => S.lane(t.text)); S.set(lanes); }, picks = BAG.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': 'false', onclick: (e) => { if (busy) return; if (on.has(k)) on.delete(k); else on.add(k); e.currentTarget.setAttribute('aria-pressed', String(on.has(k))); play('tap'); page.show(cd()); } }, t));
    const cd = () => { const py = [on.has('folder') && '**state', on.has('text') && '"text": t["text"]', on.has('street') && '"street": t["street"]'].filter(Boolean).join(', '), ts = [on.has('folder') && '...state', on.has('text') && 'text: t.text', on.has('street') && 'street: t.street'].filter(Boolean).join(', '); return { py: `Send("worker", {${py}})`, ts: `new Send("worker", {${ts ? ` ${ts} ` : ''}})` }; }, page = code(cd(), 'The data in every Send');
    const go = btn('Start the workers', async () => {
      if (busy) return; busy = true; go.disabled = true; set(); const mine = lanes, { StateGraph, Annotation, START, END, Send } = await lib(), State = Annotation.Root({ tips: Annotation(), found: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }) });
      const out = await new StateGraph(State).addNode('newsroom', () => ({})).addNode('runner', async (bag) => { const l = mine[bag.lane]; await S.ride(l, tips[bag.lane].far); const line = `“I asked about ${bag.text} in ${bag.street}.”`; S.found(l, line, /undefined/.test(line)); return { found: [line] }; }).addEdge(START, 'newsroom').addConditionalEdges('newsroom', (s) => s.tips.map((t, i) => new Send('runner', { ...(on.has('folder') ? s : {}), ...(on.has('text') ? { text: t.text } : {}), ...(on.has('street') ? { street: t.street } : {}), lane: i })), ['runner']).addEdge('runner', END).compile().invoke({ tips });
      if (!S.root.isConnected) return; busy = false; go.disabled = false; const bad = out.found.some((x) => /undefined/.test(x)); if (!bad && !on.has('folder')) { r.right(); r.add(Math.max(1, 3 - falls)); r.say('Every worker knew what to ask, and where. Little data, clear orders.'); go.disabled = true; return r.next('Next part', phone); } falls++; r.wrong();
      r.say(bad ? (on.has('folder') && !on.has('text') ? 'They got the whole state, with **all** messages in it. But nobody told them which one is theirs.' : 'A worker only sees the data in its `Send`. It can’t look into the state.') : 'That works. But every worker carries the whole state along, and with a hundred messages that’s a hundred copies. Leave it out.');
    }, 'go'); set(); r.show(h('div', { class: 'nw-pack' }, h('div', { class: 'nw-choice', role: 'group', 'aria-label': 'What’s in the Send?' }, h('div', {}, picks)), S.root, h('div', { class: 'row', style: 'margin:0' }, go), page)); r.stage.solve = (keys) => { BAG.forEach(([k], i) => { if (on.has(k) !== keys.includes(k)) picks[i].click(); }); go.click(); };
  };
  // 2: how many at the same time?
  const phone = () => {
    const S = street(), tips = TIPS.slice(0, 10).map((t) => ({ ...t, far: 0.7 })), LINES = 4, MAX = 3; let k = 10, falls = 0, busy = false, lanes = []; r.part(2, 'Part 2: only four at once', `Ten messages have to be checked, by telephone. There are only ${LINES} lines, and every worker beyond that gets an error. You have time for ${MAX} rounds. How many workers may run at once?`);
    const set = () => { lanes = tips.map((t) => S.lane(t.text)); S.set(lanes); S.root.classList.add('small'); }, out = h('output', { text: '10' }), dial = h('input', { type: 'range', min: 1, max: 10, step: 1, value: 10, 'aria-label': 'Workers running at the same time', oninput: () => { k = +dial.value; out.textContent = String(k); page.show(cd()); } }), cd = () => ({ py: `graph.invoke({"tips": tips}, {"max_concurrency": ${k}})`, ts: `await graph.invoke({ tips }, { maxConcurrency: ${k} });` }), page = code(cd(), 'How many at once');
    const go = btn('Start the workers', async () => {
      if (busy) return; busy = true; go.disabled = dial.disabled = true; set(); let now = 0, phones = 0, waves = 0, failed = 0; const mine = lanes, { StateGraph, Annotation, START, END, Send } = await lib(), State = Annotation.Root({ tips: Annotation(), found: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }) });
      await new StateGraph(State).addNode('newsroom', () => ({})).addNode('runner', async (bag) => { if (!now) waves++; now++; const l = mine[bag.i]; let ok = true; await S.ride(l, 0.7, 0.75, async () => { ok = phones < LINES; if (ok) phones++; await tremble(l.bike, 3, ok ? 2 : 7); }); if (ok) phones--; else failed++; now--; S.found(l, ok ? 'asked' : 'too many', !ok); return { found: [ok] }; }).addEdge(START, 'newsroom').addConditionalEdges('newsroom', (s) => s.tips.map((t, i) => new Send('runner', { i })), ['runner']).addEdge('runner', END).compile().invoke({ tips }, { maxConcurrency: k });
      if (!S.root.isConnected) return; busy = false; go.disabled = dial.disabled = false; const need = Math.ceil(tips.length / k); if (!failed && need <= MAX) { r.right(); r.add(Math.max(1, 3 - Math.max(0, falls - 1))); r.say(`${k} at once: nobody heard the busy tone, and everything was done in ${need} rounds. LangGraph always lets the next one start when somebody comes back.`); go.disabled = dial.disabled = true; return r.next('Next part', bet); } falls++; r.wrong();
      r.say(failed ? `${failed} ${failed === 1 ? 'runner' : 'runners'} heard the busy tone. In real apps that’s called a rate limit, and the answer is simply missing.` : `No busy tone, but it took ${need} rounds. The paper can only wait for ${MAX}.`);
    }, 'go'); set(); r.show(h('div', { class: 'nw-pack' }, h('label', { class: 'nw-dial' }, h('span', { text: 'Running at the same time' }), out, dial), S.root, h('div', { class: 'row', style: 'margin:0' }, go), page)); r.stage.solve = (n) => { dial.value = n; dial.dispatchEvent(new Event('input')); go.click(); };
  };
  // 3: who's first in the list?
  const bet = () => {
    const S = street(), tips = [{ ...TIPS[3], far: 1 }, { ...TIPS[4], far: 0.3 }, { ...TIPS[2], far: 0.65 }]; let picked = -1, busy = false; const lanes = tips.map((t) => S.lane(t.text)); S.set(lanes); r.part(3, 'Part 3: who’s first in the list?', 'Three workers, three distances. They all write to the same field, `found`, and its reducer adds lists together. Bet: whose result will be first in the list?');
    const list = h('ol', { class: 'nw-colstrips' }), bets = tips.map((t, i) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': 'false', onclick: () => { if (busy) return; picked = i; bets.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); go.disabled = false; play('tap'); } }, `${t.text} (${['far away', 'very near', 'in between'][i]})`));
    const go = btn('Start the workers', async () => {
      if (busy || picked < 0) return; busy = true; go.disabled = true; bets.forEach((b) => { b.disabled = true; }); const back = [], { StateGraph, Annotation, START, END, Send } = await lib(), State = Annotation.Root({ tips: Annotation(), found: Annotation({ reducer: (a, b) => a.concat(b), default: () => [] }) });
      const o = await new StateGraph(State).addNode('newsroom', () => ({})).addNode('runner', async (bag) => { await S.ride(lanes[bag.i], tips[bag.i].far, 1.3); back.push(bag.i); S.found(lanes[bag.i], `back as number ${back.length}`); return { found: [tips[bag.i].text] }; }).addEdge(START, 'newsroom').addConditionalEdges('newsroom', (s) => s.tips.map((t, i) => new Send('runner', { i })), ['runner']).addEdge('runner', END).compile().invoke({ tips });
      if (!S.root.isConnected) return; list.replaceChildren(...o.found.map((x) => h('li', {}, h('span', { text: x })))); for (const li of list.children) await press(li, -0.8); const first = tips.findIndex((t) => t.text === o.found[0]), ok = picked === first; if (ok) { r.right(); r.add(2); flutterAt(list, 9, 0.8); } else r.wrong();
      r.say(`${ok ? 'Good bet!' : 'Surprise!'} ${back[0] === first ? `“${o.found[0]}” is at the top.` : `“${tips[back[0]].text}” was back first, but “${o.found[0]}” is at the top.`} LangGraph collects in the order you **sent** them, no matter who’s faster. So your list always looks the same.`); r.next('Finish', () => r.end(8, 'You know how to use Send!', 'All workers are back', 'One `Send` for each entry, only the data it needs, a limit if a service asks for it, and a field with a reducer that collects everything.'));
    }, 'go'); go.disabled = true; r.show(h('div', { class: 'nw-pack' }, h('div', { class: 'nw-choice', role: 'group', 'aria-label': 'Your bet' }, h('div', {}, bets)), S.root, h('div', { class: 'row', style: 'margin:0' }, go), h('div', { class: 'nw-column wide no-voice' }, h('b', { text: 'found' }), list))); r.stage.solve = (i) => { bets[i].click(); go.click(); };
  };
  bags();
}
