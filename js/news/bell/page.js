// LangChain & LangGraph, level 10: super-steps. The bell rings whenever the real LangGraph starts a new round (stream mode "debug").
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, T, play, flutterAt, act, beat, press, tremble, calm } from '../parts.js';
import { board, codeOf, lib } from '../board.js';
import { pic, room, pipe, tag, cross } from '../draw.js';

const DOOR = { id: 'start', name: 'START', pic: 'desk', kind: 'start' }, PRESS = { id: 'end', name: 'END: printed', pic: 'boss', kind: 'end' };
const R = { interview: { id: 'interview', name: 'Interview', pic: 'check', time: 700 }, photo: { id: 'photo', name: 'Photo', pic: 'presscard', time: 1150 }, weather: { id: 'weather', name: 'Weather', pic: 'badline', time: 300 }, puzzle: { id: 'puzzle', name: 'Crossword', pic: 'frame', time: 500 }, facts: { id: 'facts', name: 'Fact check', pic: 'archive', time: 650 }, layout: { id: 'layout', name: 'Make the page', pic: 'column', time: 500, join: true } };
const at = (r, wide, tall, more = {}) => ({ ...r, wide, tall, ...more });

/* ---------- the bell, and who works when ---------- */
const BELL = `<svg viewBox="0 0 120 130" aria-hidden="true"><g class="swing"><path d="M60 12c22 0 32 17 34 42 2 21 6 32 15 41H11c9-9 13-20 15-41 2-25 12-42 34-42z" fill="#fbf7ec" stroke="#14161d" stroke-width="5"/><path d="M32 74c1-26 6-44 20-51" fill="none" stroke="#14161d" stroke-width="3" stroke-dasharray="13 3 6 3"/><path d="M22 84h76" stroke="#14161d" stroke-width="4"/><circle cx="60" cy="104" r="11" fill="#d3222a" stroke="#14161d" stroke-width="4"/></g><rect x="50" y="1" width="20" height="14" fill="#14161d"/></svg>`;
function tower(rooms) {
  const bell = h('div', { class: 'nw-bell' }), count = h('b', { text: '0' }), rows = Object.fromEntries(rooms.map((r) => [r.id, h('li', {}, h('span', { text: r.name }), h('div', { class: 'nw-lane' }))])), list = h('ol', { class: 'nw-lanes' }, Object.values(rows)), root = h('div', { class: 'nw-tower no-voice' }, h('div', { class: 'nw-strokes' }, bell, h('p', {}, count, h('span', { text: 'strokes' }))), list); bell.innerHTML = BELL; const swing = bell.querySelector('.swing');
  let t0 = 0, open = [], off = null, n = 0; const scale = () => (list.querySelector('.nw-lane')?.clientWidth || 300) / 9000, x = () => (performance.now() - t0) * scale(), fit = () => Math.min(x(), list.querySelector('.nw-lane').clientWidth - 4);
  const bar = (id, cls) => { const el = h('i', { class: cls, style: `left:${fit()}px;width:3px` }); rows[id]?.querySelector('.nw-lane').append(el); return { id, el, from: fit() }; }, grow = () => { for (const b of open) b.el.style.width = `${Math.max(3, fit() - b.from)}px`; return root.isConnected; };
  return { root, clear() { off?.(); off = null; n = 0; count.textContent = '0'; open = []; for (const li of Object.values(rows)) li.querySelector('.nw-lane').replaceChildren(); }, get n() { return n; },
    ring() { n++; count.textContent = String(n); root.querySelector('.nw-strokes span').textContent = n === 1 ? 'round' : 'rounds'; if (n === 1) { t0 = performance.now(); off = beat(grow); } grow(); open = []; for (const li of Object.values(rows)) li.querySelector('.nw-lane').append(h('u', { style: `left:${fit()}px` })); play('good'); if (!calm()) act(9, (q) => { swing.setAttribute('transform', q === 1 ? '' : `rotate(${(Math.sin(q * 14) * 22 * (1 - q)).toFixed(1)} 60 10)`); }); },
    begin(id) { open.push(bar(id, 'work')); }, finish(id) { grow(); open = open.filter((b) => b.id !== id); open.push(bar(id, 'idle')); }, stop() { grow(); off?.(); off = null; open.filter((b) => b.el.className === 'idle').forEach((b) => b.el.remove()); open = []; } };
}
const watch = (t) => ({ step: () => t.ring(), before: (id) => t.begin(id), after: (id) => t.finish(id), limit: 12 });

export async function build(root) {
  lib().catch(() => {});
  root.append(top('bell', { title: ['Steps in', 'parallel'], lede: 'LangGraph can run several steps at the same time. It works in rounds, and the next round starts when all steps of this one are done.', who: ['bold', 'Mrs. Bold'], quote: 'Why should the photo wait until the interview is over?', brief: [
    ['What does it do?', 'If several edges leave a node, all the next nodes run **at the same time**. One such round is called a **super-step**. At its end, LangGraph puts all results into the state together.'],
    ['Why do we use it?', 'Three searches of 4 seconds take 12 seconds one after the other, but only 4 side by side. And you always know when a result is there: after the round.'],
    ['How do we use it?', 'Add several edges from the same node. If a later step needs all the results, connect them in one go: `add_edge(["photo", "weather"], "layout")`. Then it waits for both.'],
  ], tryit: 'An interview, a photo and the weather have to be ready before the page can be made. Run them one after the other, then side by side, and compare the time.', inside: tryIt() }), sheet(
    newWords('super-step', 'parallel steps', 'graph state'), movie('bell', 36),
    block('LangGraph works in rounds', ['LangGraph doesn’t start a node whenever it likes. It works in rounds, called [[super-step|super-steps]]. In our picture, a bell rings at the start of every round.'], flow('What happens in one round', [
      ['Every node whose turn it is **starts at the same time**', pic('Three nodes start together', pipe('M20 86L60 86') + room(100, 34, 'check', '', 58) + room(100, 86, 'presscard', '', 58) + room(100, 138, 'badline', '', 58) + tag(212, 86, 'START!', true, 30))],
      ['LangGraph **waits for the slowest one**. The quick ones have a break', pic('Two bars and a gap', `<g stroke="#14161d" stroke-width="2"><rect x="30" y="42" width="220" height="24" fill="#d8232a"/><rect x="30" y="78" width="120" height="24" fill="#d8232a"/><rect x="150" y="78" width="100" height="24" fill="#f4eddc"/><rect x="30" y="114" width="60" height="24" fill="#d8232a"/><rect x="90" y="114" width="160" height="24" fill="#f4eddc"/></g>`)],
      ['Then all results go into the state **together**, and the next round starts', pic('Three results into one state', tag(64, 40, 'photo', false, 18) + tag(64, 84, 'interview', false, 18) + tag(64, 128, 'weather', false, 18) + pipe('M118 40C160 40 160 84 196 84') + pipe('M118 128C160 128 160 84 196 84') + room(240, 84, 'folder', '', 78))],
    ])),
    game({ id: 'bell-strokes', title: 'As few rounds as possible', how: 'Connect the nodes so that the page is finished in as few rounds as possible. But careful: some nodes need a result from another node first, and no node may run twice.', start: strokes }),
    block('Why did the page get made twice?', ['An edge is a signal: “I’m done, you can start in the next round.” If one way is short and the other one long, the last node gets **two** signals in different rounds. So it runs twice, and the first time half of the page is missing. There are two ways out.'], code({
      py: `# Two separate edges: "layout" starts whenever one of them is done
builder.add_edge("weather", "layout")
builder.add_edge("photo", "layout")

# One edge from a list: "layout" waits until both are done
builder.add_edge(["weather", "photo"], "layout")

# Or: "layout" waits until no other node is running any more
builder.add_node("layout", layout, defer=True)`,
      ts: `// Two separate edges: "layout" starts whenever one of them is done
  .addEdge("weather", "layout")
  .addEdge("photo", "layout")

// One edge from a list: "layout" waits until both are done
  .addEdge(["weather", "photo"], "layout")

// Or: "layout" waits until no other node is running any more
  .addNode("layout", layout, { defer: true })`,
    }, 'waiting'), T('Use the list if **every** way is always used. Use `defer` if a conditional edge sometimes leaves one out. Otherwise the last node would wait for something that never comes.')),
    block('Good to know', null, table(['What people think', 'How it really is'], [
      ['Nodes that run at the same time can use each other’s results', 'No. During a round, every node sees the state as it was at the start of the round. New results are there in the next round'], ['If one node fails, the results of the others still count', 'Not in this round. Either all nodes finish, or nothing of the round goes into the state. But with checkpoints (level 13), a node that was done doesn’t have to run again'], ['The quick node can already go on', 'Not in this version. The next round starts when the slowest one is done'], ['More nodes at once are always better', 'Only if they don’t need each other. And many services allow only a few calls at the same time'], ['The order of the edges decides who’s first', 'Within one round there is no first'],
    ])),
    interviewed('bell'), block('Three quick questions', null, questions('bell', [
      { q: 'Three nodes take 1, 2 and 9 seconds and run in the same round. When does the next round start?', a: 2, pic: pic('Three bars', `<g stroke="#14161d" stroke-width="2"><rect x="30" y="40" width="26" height="24" fill="#d8232a"/><rect x="30" y="76" width="52" height="24" fill="#d8232a"/><rect x="30" y="112" width="234" height="24" fill="#d8232a"/></g>`), o: ['After 1 second', 'After 12 seconds', 'After 9 seconds'], why: 'They work side by side, so it’s not the sum. But the slowest one decides.' },
      { q: 'The weather goes straight to the page. The photo has to be developed first. Both have a normal edge to the page. What happens?', a: 0, pic: pic('A short way and a long way', pipe('M20 50L250 50') + pipe('M20 126L250 126') + room(136, 126, 'presscard', 'lab', 62) + room(258, 88, 'column', '', 62)), o: ['The page is made twice', 'The page waits for the photo', 'LangGraph reports an error'], why: 'Two signals in two different rounds start the node twice. An edge from a list makes it wait for both.' },
      { q: 'The photo needs the address from the interview. Can both run in the same round?', a: 1, pic: pic('A photo without an address', room(80, 84, 'check', 'interview', 84) + room(222, 84, 'presscard', 'photo', 84) + cross(150, 84, 1.1)), o: ['Yes, the state is updated right away', 'No, the address is only there in the next round', 'Only if the photographer is slow'], why: 'What a node returns is only in the state when the round is over.' },
    ])),
    source('The rounds are those of the real LangGraph in your browser. How long each node works is made up for this level.')));
}

/* the first board: one after the other, or all at once */
function tryIt() {
  const rooms = [at(DOOR, [85, 270], [300, 90]), at(R.interview, [330, 92], [112, 320]), at(R.photo, [330, 270], [300, 520]), at(R.weather, [330, 448], [488, 320]), at(R.layout, [620, 270], [300, 760]), at(PRESS, [880, 270], [300, 1000])];
  const ALL = [['start', 'interview'], ['start', 'photo'], ['start', 'weather'], ['interview', 'layout'], ['photo', 'layout'], ['weather', 'layout'], ['layout', 'end']], ROW = [['start', 'interview'], ['interview', 'photo'], ['photo', 'weather'], ['weather', 'layout'], ['layout', 'end']], links = (l) => l.map(([from, to]) => ({ from, to })), best = {};
  const b = board({ rooms, links: links(ROW), pace: 0.8, label: 'Interview, photo and weather, then the page' }), t = tower(rooms.filter((r) => !r.kind)), says = h('p', { class: 'nw-says', role: 'status' }), say = (x) => says.replaceChildren(...T(x).childNodes); let mode = 'row', busy = false;
  const MODES = [['row', 'One after the other'], ['all', 'All at once']], picks = MODES.map(([k, x]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(k === mode), onclick: () => { if (busy) return; mode = k; picks.forEach((p, i) => p.setAttribute('aria-pressed', String(MODES[i][0] === k))); play('tap'); b.clean(); b.set(links(k === 'row' ? ROW : ALL)); t.clear(); say('Now run the graph.'); } }, x));
  const go = btn('Run the graph', async () => {
    if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => { p.disabled = true; }); t.clear(); say('LangGraph starts the first round …'); const x = await b.send({}, watch(t)); t.stop(); if (!b.root.isConnected) return; busy = false; go.disabled = false; picks.forEach((p) => { p.disabled = false; }); if (x.error) { console.error(x.error); return say('LangGraph didn’t load. Please reload the page.'); } best[mode] = x.steps.length; flutterAt(b.tiles.end, 8, 0.8);
    say(mode === 'row' ? `${x.steps.length} rounds, and in every round only one node ran. The others were waiting.${best.all ? '' : ' Now try all at once.'}` : `Only ${x.steps.length} rounds! In the first one, all three ran side by side. Look at the hatched parts: that’s where the quick nodes waited for the slowest one.`);
  }, 'go'); say('The red bars show which node runs when. Every line is the start of a new round.');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': 'How should the nodes run?' }, h('small', { text: 'How should the nodes run?' }), h('div', {}, picks)), b.root, h('div', { class: 'row', style: 'margin:0' }, go), t.root, says);
}

/* ---------- the game ---------- */
const NIGHTS = [
  { title: 'Part 1: as fast as possible', text: 'Interview, photo and weather have nothing to do with each other. “Make the page” needs all three. Two rounds are enough.', par: 2, rules: ['“Make the page” needs the interview, the photo and the weather.'], win: 'Two rounds! Three nodes side by side, and then the page.',
    rooms: [at(DOOR, [85, 270], [300, 90]), at(R.interview, [330, 92], [112, 320]), at(R.photo, [330, 270], [300, 520]), at(R.weather, [330, 448], [488, 320]), at(R.layout, [620, 270], [300, 760], { needs: ['interview', 'photo', 'weather'] }), at(PRESS, [880, 270], [300, 1000])] },
  { title: 'Part 2: the photo needs the interview', text: 'Now the photographer doesn’t know where to go. The address comes from the interview. What does that mean for your edges? Three rounds are enough.', par: 3, rules: ['The photo needs the interview first.', '“Make the page” needs the interview, the photo and the weather, and may only run once.'], win: 'One way is long, the other one is short, and the page waited for both.',
    rooms: [at(DOOR, [80, 270], [300, 90]), at(R.interview, [282, 130], [160, 320]), at(R.photo, [492, 130], [160, 560], { needs: ['interview'] }), at(R.weather, [386, 420], [440, 440]), at(R.layout, [704, 270], [300, 790], { needs: ['interview', 'photo', 'weather'] }), at(PRESS, [912, 270], [300, 1020])] },
  { title: 'Part 3: the big weekend page', text: 'Five nodes, one page. The photo and the fact check both need the interview. Everything else can run at any time. Three rounds, no more.', par: 3, rules: ['The photo and the fact check need the interview first.', '“Make the page” needs all five, and may only run once.'], win: 'Five nodes in three rounds. It can’t be done faster.',
    rooms: [at(DOOR, [78, 270], [300, 84]), at(R.interview, [272, 88], [112, 296]), at(R.weather, [272, 270], [300, 296]), at(R.puzzle, [272, 452], [488, 296]), at(R.photo, [492, 88], [130, 548], { needs: ['interview'] }), at(R.facts, [492, 250], [340, 548], { needs: ['interview'] }), at(R.layout, [716, 270], [300, 800], { needs: ['interview', 'photo', 'weather', 'puzzle', 'facts'] }), at(PRESS, [916, 270], [300, 1024])] },
];
function strokes(api) {
  const r = rounds(api, 3);
  const night = (n) => {
    const N = NIGHTS[n], t = tower(N.rooms.filter((x) => !x.kind)), hint = h('p', { class: 'nw-hint', role: 'status' }), slip = h('div', { class: 'nw-slip', hidden: true }), page = code({ py: '', ts: '' }, 'What you’re building'); let falls = 0, busy = false; r.part(n + 1, N.title, N.text);
    const b = board({ rooms: N.rooms, edit: true, levers: false, pace: 0.62, label: `${N.title}. Tap a node, then the node the edge should lead to`, change: () => { slip.hidden = true; page.show(codeOf(b)); } }); b.hint = (x) => { hint.textContent = x; };
    const tell = (small, head, text) => { slip.hidden = false; slip.replaceChildren(h('small', { text: small }), h('code', { text: head }), T(text)); press(slip, -0.5); }, name = (id) => N.rooms.find((x) => x.id === id)?.name;
    const send = async () => {
      if (busy) return; busy = true; go.disabled = again.disabled = true; b.root.inert = true; b.hint(''); slip.hidden = true; t.clear(); r.row(); const x = await b.send({}, watch(t)); t.stop(); if (!b.root.isConnected) return; busy = false; b.root.inert = false; go.disabled = again.disabled = false; const twice = [...new Set(x.way)].filter((id) => x.way.filter((y) => y === id).length > 1);
      const fail = (...a) => { falls++; r.wrong(); tell(...a); }, tile = (id) => tremble(b.tiles[id], 8, 7);
      if (x.error) return fail('LangGraph says', x.error.message.split('\n')[0], x.lost ? `No edge leads to “${name(x.lost)}” yet.` : 'It ran in circles.');
      if (twice.length) { b.allow(); tile(twice[0]); return fail('No error, but', `“${name(twice[0])}” worked ${x.way.filter((y) => y === twice[0]).length === 2 ? 'twice' : 'several times'}.`, `It got signals in two different rounds, so it ran twice, and two pages were printed. ${N.rooms.some((y) => y.join) ? 'There’s now a switch on “Make the page”: **Waits for all**.' : ''}`); }
      if (x.late.length) { const l = x.late[0]; tile(l.id); return fail('No error, but', `“${name(l.id)}” started without: ${l.no.map(name).join(', ')}.`, 'LangGraph doesn’t know what your nodes need from each other. Only your edges say so.'); }
      if (!x.ends.includes('end')) return fail('No error, but', 'Nothing reached `END`.', 'Draw an edge from “Make the page” to `END`.');
      const done = () => { r.stage.inert = true; r.next(n < 2 ? 'Next part' : 'Finish', () => { r.stage.inert = false; if (n < 2) night(n + 1); else r.end(9, 'As fast as it gets!', 'The page is out in time', 'LangGraph works in rounds. Whatever doesn’t need each other runs in the same round, and the last node waits for all.'); }); };
      if (x.steps.length > N.par) { falls++; r.wrong(); tell('It works, but', `${x.steps.length} rounds. ${N.par} would be enough.`, 'A node is waiting for something it doesn’t need at all. Which one could start earlier?'); return; }
      r.right(); r.add(Math.max(1, 3 - Math.max(0, falls - (n === 1 ? 1 : 0)))); flutterAt(b.tiles.end, 10, 0.9); r.say(N.win); done();
    };
    const go = btn('Run the graph', send, 'go'), again = btn('Remove all edges', () => { b.clean(); t.clear(); b.set([], [], null, []); b.hint(''); }, 'quiet'); page.show(codeOf(b)); r.show(h('div', { class: 'nw-lay' }, h('ul', { class: 'nw-rules' }, N.rules.map((x) => h('li', { text: x }))), b.root, hint, h('div', { class: 'row' }, go, again), slip, t.root, page)); b.hint('Tap a node, then tap the node where the edge should end.');
    r.stage.solve = (l, wait = []) => { b.set(l.map(([from, to]) => ({ from, to })), [], null, wait); return send(); };
  };
  night(0);
}
