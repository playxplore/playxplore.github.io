// LangChain & LangGraph, level 10: super-steps. The bell rings whenever the real LangGraph starts a new round (stream mode "debug").
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, T, play, flutterAt, act, beat, press, tremble, calm } from '../parts.js';
import { board, codeOf, lib } from '../board.js';
import { pic, room, pipe, tag, cross } from '../draw.js';

const DOOR = { id: 'start', name: 'Front door', pic: 'desk', kind: 'start' }, PRESS = { id: 'end', name: 'The press', pic: 'boss', kind: 'end' };
const R = { interview: { id: 'interview', name: 'Interview', pic: 'check', time: 700 }, photo: { id: 'photo', name: 'Photo', pic: 'presscard', time: 1150 }, weather: { id: 'weather', name: 'Weather', pic: 'badline', time: 300 }, puzzle: { id: 'puzzle', name: 'Crossword', pic: 'frame', time: 500 }, facts: { id: 'facts', name: 'Fact check', pic: 'archive', time: 650 }, layout: { id: 'layout', name: 'Make the page', pic: 'column', time: 500, join: true } };
const at = (r, wide, tall, more = {}) => ({ ...r, wide, tall, ...more });

/* ---------- the bell, and who works when ---------- */
const BELL = `<svg viewBox="0 0 120 130" aria-hidden="true"><g class="swing"><path d="M60 12c22 0 32 17 34 42 2 21 6 32 15 41H11c9-9 13-20 15-41 2-25 12-42 34-42z" fill="#fbf7ec" stroke="#14161d" stroke-width="5"/><path d="M32 74c1-26 6-44 20-51" fill="none" stroke="#14161d" stroke-width="3" stroke-dasharray="13 3 6 3"/><path d="M22 84h76" stroke="#14161d" stroke-width="4"/><circle cx="60" cy="104" r="11" fill="#d3222a" stroke="#14161d" stroke-width="4"/></g><rect x="50" y="1" width="20" height="14" fill="#14161d"/></svg>`;
function tower(rooms) {
  const bell = h('div', { class: 'nw-bell' }), count = h('b', { text: '0' }), rows = Object.fromEntries(rooms.map((r) => [r.id, h('li', {}, h('span', { text: r.name }), h('div', { class: 'nw-lane' }))])), list = h('ol', { class: 'nw-lanes' }, Object.values(rows)), root = h('div', { class: 'nw-tower no-voice' }, h('div', { class: 'nw-strokes' }, bell, h('p', {}, count, h('span', { text: 'strokes' }))), list); bell.innerHTML = BELL; const swing = bell.querySelector('.swing');
  let t0 = 0, open = [], off = null, n = 0; const scale = () => (list.querySelector('.nw-lane')?.clientWidth || 300) / 9000, x = () => (performance.now() - t0) * scale(), fit = () => Math.min(x(), list.querySelector('.nw-lane').clientWidth - 4);
  const bar = (id, cls) => { const el = h('i', { class: cls, style: `left:${fit()}px;width:3px` }); rows[id]?.querySelector('.nw-lane').append(el); return { id, el, from: fit() }; }, grow = () => { for (const b of open) b.el.style.width = `${Math.max(3, fit() - b.from)}px`; return root.isConnected; };
  return { root, clear() { off?.(); off = null; n = 0; count.textContent = '0'; open = []; for (const li of Object.values(rows)) li.querySelector('.nw-lane').replaceChildren(); }, get n() { return n; },
    ring() { n++; count.textContent = String(n); root.querySelector('.nw-strokes span').textContent = n === 1 ? 'stroke' : 'strokes'; if (n === 1) { t0 = performance.now(); off = beat(grow); } grow(); open = []; for (const li of Object.values(rows)) li.querySelector('.nw-lane').append(h('u', { style: `left:${fit()}px` })); play('good'); if (!calm()) act(9, (q) => { swing.setAttribute('transform', q === 1 ? '' : `rotate(${(Math.sin(q * 14) * 22 * (1 - q)).toFixed(1)} 60 10)`); }); },
    begin(id) { open.push(bar(id, 'work')); }, finish(id) { grow(); open = open.filter((b) => b.id !== id); open.push(bar(id, 'idle')); }, stop() { grow(); off?.(); off = null; open.filter((b) => b.el.className === 'idle').forEach((b) => b.el.remove()); open = []; } };
}
const watch = (t) => ({ step: () => t.ring(), before: (id) => t.begin(id), after: (id) => t.finish(id), limit: 12 });

export async function build(root) {
  lib().catch(() => {});
  root.append(top('bell', { title: ['When the', 'bell rings'], lede: 'Interview, photo, weather: tonight’s page needs all three. Should they work one after the other, or all at once? In this house, a bell decides who starts.', who: ['bold', 'Mrs. Bold'], quote: 'When I ring, everybody starts. When everybody is done, I ring again.', inside: tryIt() }), sheet(
    newWords('super-step', 'parallel steps', 'graph state'), movie('bell', 20),
    block('LangGraph works in rounds', ['LangGraph doesn’t start a room whenever it likes. It works in rounds, called [[super-step|super-steps]]. Think of a bell that rings again and again.'], flow('What happens at a stroke of the bell', [
      ['Every room that got something through a tube **starts at the same time**', pic('Three rooms start together', pipe('M20 86L60 86') + room(100, 34, 'check', '', 58) + room(100, 86, 'presscard', '', 58) + room(100, 138, 'badline', '', 58) + tag(212, 86, 'START!', true, 30))],
      ['The bell **waits for the slowest**. The quick ones have a break', pic('Two bars and a gap', `<g stroke="#14161d" stroke-width="2"><rect x="30" y="42" width="220" height="24" fill="#d8232a"/><rect x="30" y="78" width="120" height="24" fill="#d8232a"/><rect x="150" y="78" width="100" height="24" fill="#f4eddc"/><rect x="30" y="114" width="60" height="24" fill="#d8232a"/><rect x="90" y="114" width="160" height="24" fill="#f4eddc"/></g>`)],
      ['Then everything they found goes into the folder **together**, and it rings again', pic('Three slips into one folder', tag(64, 40, 'photo', false, 18) + tag(64, 84, 'interview', false, 18) + tag(64, 128, 'weather', false, 18) + pipe('M118 40C160 40 160 84 196 84') + pipe('M118 128C160 128 160 84 196 84') + room(240, 84, 'folder', '', 78))],
    ])),
    game({ id: 'bell-strokes', title: 'As few strokes as possible', how: 'Lay the tubes so that the page is finished with as few strokes of the bell as possible. But careful: some rooms need something from another room first, and no room may work twice.', start: strokes }),
    block('Why did the page get made twice?', ['A tube is a signal: “Something has arrived, start at the next stroke!” If one way is short and the other one long, the last room gets **two** signals at different strokes. So it runs twice, and the first time half of the page is missing. There are two ways out.'], code({
      py: `# Two separate tubes: "layout" starts whenever one of them delivers
builder.add_edge("weather", "layout")
builder.add_edge("photo", "layout")

# One tube with two ends: "layout" waits until both have delivered
builder.add_edge(["weather", "photo"], "layout")

# Or: "layout" waits until nobody in the house is working any more
builder.add_node("layout", layout, defer=True)`,
      ts: `// Two separate tubes: "layout" starts whenever one of them delivers
  .addEdge("weather", "layout")
  .addEdge("photo", "layout")

// One tube with two ends: "layout" waits until both have delivered
  .addEdge(["weather", "photo"], "layout")

// Or: "layout" waits until nobody in the house is working any more
  .addNode("layout", layout, { defer: true })`,
    }, 'waiting'), T('Take the list if **every** way is always used. Take `defer` if a switch sometimes leaves out a way. Otherwise the last room would wait for a delivery that never comes.')),
    block('Good to know', null, table(['What people think', 'How it really is'], [
      ['Rooms that work at the same time can talk to each other', 'No. During a stroke, everybody sees the folder as it was at the ring. New things are only there at the next stroke'], ['If one room fails, the others’ work still counts', 'Not in this round. Either everybody finishes the stroke, or nothing of it goes into the folder. But with saved copies (level 13), a room that was done doesn’t have to work again'], ['The quick room can already go on', 'Not in this version. The next round starts when the slowest one is done'], ['More rooms at once are always better', 'Only if they don’t need each other. And many services allow only a few calls at the same time'], ['The order of the tubes decides who’s first', 'Within one stroke there is no first'],
    ])),
    block('Three quick questions', null, questions('bell', [
      { q: 'Three rooms take 1, 2 and 9 seconds and work at the same stroke. When does the bell ring again?', a: 2, pic: pic('Three bars', `<g stroke="#14161d" stroke-width="2"><rect x="30" y="40" width="26" height="24" fill="#d8232a"/><rect x="30" y="76" width="52" height="24" fill="#d8232a"/><rect x="30" y="112" width="234" height="24" fill="#d8232a"/></g>`), o: ['After 1 second', 'After 12 seconds', 'After 9 seconds'], why: 'They work side by side, so it’s not the sum. But the slowest one decides.' },
      { q: 'The weather goes straight to the page, the photo has to pass the lab first. Both have simple tubes. What happens?', a: 0, pic: pic('A short way and a long way', pipe('M20 50L250 50') + pipe('M20 126L250 126') + room(136, 126, 'presscard', 'lab', 62) + room(258, 88, 'column', '', 62)), o: ['The page is made twice', 'The page waits for the photo', 'LangGraph reports an error'], why: 'Two deliveries at two different strokes start the room twice. A list of tubes makes it wait.' },
      { q: 'The photographer needs the address from the interview. Can both work at the same stroke?', a: 1, pic: pic('A photo without an address', room(80, 84, 'check', 'interview', 84) + room(222, 84, 'presscard', 'photo', 84) + cross(150, 84, 1.1)), o: ['Yes, the folder is updated right away', 'No, the address is only there at the next stroke', 'Only if the photographer is slow'], why: 'What a room hands back only lies in the folder when the bell rings again.' },
    ])),
    source('The bell rings when the real LangGraph starts a new round in your browser. How long each room works is made up for this level.')));
}

/* the first board: one after the other, or all at once */
function tryIt() {
  const rooms = [at(DOOR, [85, 270], [300, 90]), at(R.interview, [330, 92], [112, 320]), at(R.photo, [330, 270], [300, 520]), at(R.weather, [330, 448], [488, 320]), at(R.layout, [620, 270], [300, 760]), at(PRESS, [880, 270], [300, 1000])];
  const ALL = [['start', 'interview'], ['start', 'photo'], ['start', 'weather'], ['interview', 'layout'], ['photo', 'layout'], ['weather', 'layout'], ['layout', 'end']], ROW = [['start', 'interview'], ['interview', 'photo'], ['photo', 'weather'], ['weather', 'layout'], ['layout', 'end']], links = (l) => l.map(([from, to]) => ({ from, to })), best = {};
  const b = board({ rooms, links: links(ROW), pace: 0.8, label: 'Interview, photo and weather, then the page, then the press' }), t = tower(rooms.filter((r) => !r.kind)), says = h('p', { class: 'nw-says', role: 'status' }), say = (x) => says.replaceChildren(...T(x).childNodes); let mode = 'row', busy = false;
  const MODES = [['row', 'One after the other'], ['all', 'All at once']], picks = MODES.map(([k, x]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(k === mode), onclick: () => { if (busy) return; mode = k; picks.forEach((p, i) => p.setAttribute('aria-pressed', String(MODES[i][0] === k))); play('tap'); b.clean(); b.set(links(k === 'row' ? ROW : ALL)); t.clear(); say('Now ring the bell.'); } }, x));
  const go = btn('Ring the bell', async () => {
    if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => { p.disabled = true; }); t.clear(); say('The bell rings when LangGraph starts the next round …'); const x = await b.send({}, watch(t)); t.stop(); if (!b.root.isConnected) return; busy = false; go.disabled = false; picks.forEach((p) => { p.disabled = false; }); if (x.error) { console.error(x.error); return say('LangGraph didn’t load. Please reload the page.'); } best[mode] = x.steps.length; flutterAt(b.tiles.end, 8, 0.8);
    say(mode === 'row' ? `${x.steps.length} strokes, and at every stroke only one room worked. The others were waiting around.${best.all ? '' : ' Now try all at once.'}` : `Only ${x.steps.length} strokes! At the first one, all three worked side by side. Look at the hatched parts: that’s where the quick rooms waited for the slowest one.`);
  }, 'go'); say('The red bars show who works when. Every line is a stroke of the bell.');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': 'How should the rooms work?' }, h('small', { text: 'How should the rooms work?' }), h('div', {}, picks)), b.root, h('div', { class: 'row', style: 'margin:0' }, go), t.root, says);
}

/* ---------- the game ---------- */
const NIGHTS = [
  { title: 'Night 1: a page in no time', text: 'Interview, photo and weather have nothing to do with each other. “Make the page” needs all three. Two strokes are enough.', par: 2, rules: ['“Make the page” needs the interview, the photo and the weather.'], win: 'Two strokes! Three rooms side by side, and then the page.',
    rooms: [at(DOOR, [85, 270], [300, 90]), at(R.interview, [330, 92], [112, 320]), at(R.photo, [330, 270], [300, 520]), at(R.weather, [330, 448], [488, 320]), at(R.layout, [620, 270], [300, 760], { needs: ['interview', 'photo', 'weather'] }), at(PRESS, [880, 270], [300, 1000])] },
  { title: 'Night 2: the address is missing', text: 'Tonight the photographer doesn’t know where to go. The address comes from the interview. What does that mean for your tubes? Three strokes are enough.', par: 3, rules: ['The photo needs the interview first.', '“Make the page” needs the interview, the photo and the weather, and may only run once.'], win: 'One way is long, the other one is short, and the page waited for both.',
    rooms: [at(DOOR, [80, 270], [300, 90]), at(R.interview, [282, 130], [160, 320]), at(R.photo, [492, 130], [160, 560], { needs: ['interview'] }), at(R.weather, [386, 420], [440, 440]), at(R.layout, [704, 270], [300, 790], { needs: ['interview', 'photo', 'weather'] }), at(PRESS, [912, 270], [300, 1020])] },
  { title: 'Night 3: the big weekend page', text: 'Five rooms, one page. The photo and the fact check both need the interview. Everything else is free. Three strokes, no more.', par: 3, rules: ['The photo and the fact check need the interview first.', '“Make the page” needs all five, and may only run once.'], win: 'Five rooms in three strokes. You’d make a good boss.',
    rooms: [at(DOOR, [78, 270], [300, 84]), at(R.interview, [272, 88], [112, 296]), at(R.weather, [272, 270], [300, 296]), at(R.puzzle, [272, 452], [488, 296]), at(R.photo, [492, 88], [130, 548], { needs: ['interview'] }), at(R.facts, [492, 250], [340, 548], { needs: ['interview'] }), at(R.layout, [716, 270], [300, 800], { needs: ['interview', 'photo', 'weather', 'puzzle', 'facts'] }), at(PRESS, [916, 270], [300, 1024])] },
];
function strokes(api) {
  const r = rounds(api, 3);
  const night = (n) => {
    const N = NIGHTS[n], t = tower(N.rooms.filter((x) => !x.kind)), hint = h('p', { class: 'nw-hint', role: 'status' }), slip = h('div', { class: 'nw-slip', hidden: true }), page = code({ py: '', ts: '' }, 'What you’re building'); let falls = 0, busy = false; r.part(n + 1, N.title, N.text);
    const b = board({ rooms: N.rooms, edit: true, levers: false, pace: 0.62, label: `${N.title}. Tap a room, then the room the tube should lead to`, change: () => { slip.hidden = true; page.show(codeOf(b)); } }); b.hint = (x) => { hint.textContent = x; };
    const tell = (small, head, text) => { slip.hidden = false; slip.replaceChildren(h('small', { text: small }), h('code', { text: head }), T(text)); press(slip, -0.5); }, name = (id) => N.rooms.find((x) => x.id === id)?.name;
    const send = async () => {
      if (busy) return; busy = true; go.disabled = again.disabled = true; b.root.inert = true; b.hint(''); slip.hidden = true; t.clear(); r.row(); const x = await b.send({}, watch(t)); t.stop(); if (!b.root.isConnected) return; busy = false; b.root.inert = false; go.disabled = again.disabled = false; const twice = [...new Set(x.way)].filter((id) => x.way.filter((y) => y === id).length > 1);
      const fail = (...a) => { falls++; r.wrong(); tell(...a); }, tile = (id) => tremble(b.tiles[id], 8, 7);
      if (x.error) return fail('LangGraph says', x.error.message.split('\n')[0], x.lost ? `No tube leads to “${name(x.lost)}” yet.` : 'The capsule went round in circles.');
      if (twice.length) { b.allow(); tile(twice[0]); return fail('No error, but', `“${name(twice[0])}” worked ${x.way.filter((y) => y === twice[0]).length === 2 ? 'twice' : 'several times'}.`, `It got something at two different strokes, so it started twice, and two pages went to the press. ${N.rooms.some((y) => y.join) ? 'There’s now a lever on “Make the page”: **Waits for all**.' : ''}`); }
      if (x.late.length) { const l = x.late[0]; tile(l.id); return fail('No error, but', `“${name(l.id)}” started without: ${l.no.map(name).join(', ')}.`, 'LangGraph doesn’t know what your rooms need from each other. Only your tubes say so.'); }
      if (!x.ends.includes('end')) return fail('No error, but', 'Nothing reached the press.', 'Lay a tube from “Make the page” to the press.');
      const done = () => { r.stage.inert = true; r.next(n < 2 ? 'Next night' : 'Finish', () => { r.stage.inert = false; if (n < 2) night(n + 1); else r.end(9, 'The bell has hardly any work!', 'The page is out in time', 'LangGraph works in rounds. What doesn’t need each other goes into the same round, and the last room waits for all.'); }); };
      if (x.steps.length > N.par) { falls++; r.wrong(); tell('It works, but', `${x.steps.length} strokes. ${N.par} would be enough.`, 'Somebody is waiting for a room they don’t need at all. Who could start earlier?'); return; }
      r.right(); r.add(Math.max(1, 3 - Math.max(0, falls - (n === 1 ? 1 : 0)))); flutterAt(b.tiles.end, 10, 0.9); r.say(N.win); done();
    };
    const go = btn('Ring the bell', send, 'go'), again = btn('Take all tubes away', () => { b.clean(); t.clear(); b.set([], [], null, []); b.hint(''); }, 'quiet'); page.show(codeOf(b)); r.show(h('div', { class: 'nw-lay' }, h('ul', { class: 'nw-rules' }, N.rules.map((x) => h('li', { text: x }))), b.root, hint, h('div', { class: 'row' }, go, again), slip, t.root, page)); b.hint('Tap a room, then tap the room where the tube should end.');
    r.stage.solve = (l, wait = []) => { b.set(l.map(([from, to]) => ({ from, to })), [], null, wait); return send(); };
  };
  night(0);
}
