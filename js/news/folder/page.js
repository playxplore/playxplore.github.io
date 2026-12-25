// LangChain & LangGraph, level 7: the state. Rooms get the whole folder and hand back only what changed. Every trip is a real run of LangGraph.
import { h, btn, top, sheet, newWords, movie, block, interviewed, flow, game, questions, rounds, source, table, code, T, play, flutterAt, hold, carry, press, from, tremble, glue, wave, tempo } from '../parts.js';
import { lib } from '../board.js';
import { pic, room, pipe, capsule, tag, stamp, cross } from '../draw.js';

/* ---------- the folder and the rooms it goes through ---------- */
// The open folder. pockets: their names. put(k, v, place) carries a slip over from a place on the page, and the one that was there is thrown out
function folder(pockets) {
  const cells = Object.fromEntries(pockets.map((k) => [k, h('li', {}, h('b', { text: k }), h('span', { class: 'nw-slot' }))])), root = h('div', { class: 'nw-folder no-voice' }, h('p', { text: 'The state' }), h('ul', {}, Object.values(cells)));
  return { root, clear() { for (const c of Object.values(cells)) c.querySelector('.nw-slot').replaceChildren(); }, async put(k, v, place, pictures = 8) { const slot = cells[k]?.querySelector('.nw-slot'); if (!slot) return false; const old = slot.querySelector('.slip:not(.gone)'), slip = h('span', { class: `slip ${v === undefined ? 'bad' : ''}`, text: String(v) }); if (old) { old.classList.add('gone'); play('bad'); flutterAt(old, 3, 0.6); carry(old, [0, 0, 0], [70, 130, 38], { pictures: 6, high: 34, stay: true }).then(() => old.remove()); } slot.append(slip); if (place) await from(slip, place, { pictures }); else await press(slip, 0); play('tap'); return true; } };
}
// Rooms in a row. go(tip) sends the folder through them with LangGraph. rooms: [{ id, name, pic, work: (folder) => update, back: what to show }]
function line(rooms, pockets, { ends = 1, quick = false, hide = [] } = {}) {
  const F = folder(pockets), pic_ = (n) => (quick ? Math.ceil(n * 0.6) : n), cards = rooms.map((r) => h('li', { class: 'nw-stop' }, h('div', { class: 'pic' }, h('img', { src: `art/news/${r.pic}.webp`, alt: '', draggable: 'false' }), h('span', { text: r.name })), h('p', { class: 'out', 'aria-live': 'off' }))), token = h('li', { class: 'nw-token', 'aria-hidden': 'true' }, h('i')), root = h('div', { class: 'nw-trip' }, h('ol', { class: 'nw-stops no-voice' }, cards, token), F.root); let runs = 0; for (const c of cards) glue(c.querySelector('img'), { build: false, life: false, hover: c, many: 24 }); [...F.root.querySelectorAll('li')].forEach((li, i) => { li.hidden = hide.includes(pockets[i]); });
  // the small folder that is carried from room to room
  const spot = (i) => { const c = cards[i], p = c.querySelector('.pic'); return [c.offsetLeft + p.offsetWidth / 2 - 27, c.offsetTop + p.offsetHeight - 26, (i * 37) % 9 - 4]; }; let where = null;
  const bring = async (i) => { const to = spot(i); token.style.visibility = 'visible'; await carry(token, where || [to[0] - 90, to[1] - 30, -20], to, { pictures: where ? pic_(8) : 4, high: 30, stay: true }); where = to; play('tap'); };
  return { root, folder: F, cards, async go(tip) {
    const mine = ++runs, alive = () => mine === runs && root.isConnected; tempo.k = 1; root.onpointerdown = () => { tempo.k = 0.34; }; F.clear(); where = null; token.style.visibility = 'hidden'; cards.forEach((c) => { c.classList.remove('on', 'was'); c.querySelector('.out').replaceChildren(); }); const { StateGraph, Annotation, START, END } = await lib(), g = new StateGraph(Annotation.Root(Object.fromEntries(pockets.map((k) => [k, Annotation()]))));
    rooms.forEach((r, i) => g.addNode(r.id, async (state) => { if (!alive()) return {}; await bring(i); cards[i].classList.add('on'); wave(cards[i].querySelector('img')); await hold(pic_(5)); const back = r.work(state), out = cards[i].querySelector('.out'); out.replaceChildren(h('small', { text: 'returns' }), h('code', { text: Object.keys(back).length ? `{ ${Object.entries(back).map(([k, v]) => `${k}: “${v}”`).join(', ')} }` : 'nothing' })); await press(out.lastChild, -1); await hold(pic_(3)); for (const [k, v] of Object.entries(back)) { if (!alive()) return {}; if (!(await F.put(k, v, out, pic_(8)))) { const no = h('em', { text: `There’s no field “${k}”. Thrown away.` }); out.append(no); play('bad'); flutterAt(out, 5, 0.7); await tremble(no, 5, 4); } await hold(1); } cards[i].classList.replace('on', 'was'); return back; }));
    // the last `ends` rooms all get the folder from the room before them
    const first = rooms.length - ends; rooms.forEach((r, i) => { if (!i) g.addEdge(START, r.id); else g.addEdge(i <= first ? rooms[i - 1].id : rooms[first - 1].id, r.id); if (i >= first) g.addEdge(r.id, END); }); await F.put('tip', tip); await hold(1); try { return await g.compile().invoke({ tip }); } finally { tempo.k = 1; root.onpointerdown = null; }
  } };
}
const paper = (kind, text) => h('div', { class: `nw-print-out ${/undefined/.test(text) ? 'bad' : ''}` }, h('small', { text: kind }), h('p', {}, text.split(/(undefined)/).map((x) => (x === 'undefined' ? h('mark', { text: x }) : x))));

export async function build(root) {
  lib().catch(() => {});
  root.append(top('folder', { title: ['State'], lede: 'State is the data that all steps of a LangGraph app share. Every step can read it, and every step can add something to it.', who: ['fine', 'Mr. Fine Print'], quote: 'I only know what’s in the state. If a step doesn’t return it, it’s lost.', brief: [
    ['What does it do?', 'State is one record with **fields**, for example `tip`, `place` and `witness`. LangGraph gives it to every step. A step returns only the fields it has changed, and LangGraph saves them in the state.'],
    ['Why do we use it?', 'The steps of an app need each other’s results. Without state you’d pass more and more variables along. And because everything is in one place, LangGraph can save it and go on after a crash.'],
    ['How do we use it?', 'List the fields in a class. Then write every step as a function that takes `state` and returns a small dictionary, for example `return {"witness": "the baker"}`.'],
  ], tryit: 'Three steps run one after the other. The second one, “Make a call”, finds out who the witness is. Choose what it does with the name, and see if the last step knows it.', inside: tryIt() }), sheet(
    newWords('graph state', 'partial update', 'state schema', 'graph node'), movie('folder', 37),
    block('One record that every step can read', ['At the beginning, you decide which fields the [[graph state|state]] has. After that, every step (LangGraph says [[graph node|node]]) works in the same way.'], flow('How a node works with the state', [
      ['The node gets the **whole** state and may read everything', pic('A node gets the state', pipe('M10 84L120 84') + room(196, 82, 'check', 'call', 128) + capsule(74, 84))],
      ['It returns **only what has changed**', pic('A node returns one field', room(84, 82, 'check', 'call', 118) + tag(220, 66, 'witness:', false, 19, -3) + tag(224, 100, 'the baker', true, 22, 2))],
      ['LangGraph puts that into the state. All other fields **stay as they are**', pic('Four fields, one of them new', ['tip', 'place', 'witness', 'article'].map((k, i) => `<g transform="translate(${46 + i * 70} 86)"><rect x="-31" y="-40" width="62" height="82" fill="${i === 2 ? '#d8232a' : '#f4eddc'}" stroke="#14161d" stroke-width="3"/><text y="32" text-anchor="middle" font-family="Times New Roman, Times, serif" font-weight="700" font-size="16" fill="${i === 2 ? '#fff' : '#14161d'}">${k}</text>${i < 3 ? `<rect x="-21" y="-28" width="42" height="34" fill="#fff" stroke="#14161d"/>` : ''}</g>`).join(''))],
    ])),
    game({ id: 'folder-pack', title: 'What does the last step need?', how: 'The last node can only use what’s in the state. Decide what the nodes before it return, then run the graph. If something is missing, you’ll read it in the printed article.', start: pack }),
    block('The same thing in code', ['First you list the fields. That’s the [[state schema|schema]]. Then every node is a function that takes the state and returns a small [[partial update]].'], code({
      py: `from typing import TypedDict

class State(TypedDict):          # the fields of the state
    tip: str
    place: str
    witness: str
    article: str

def call(state: State):          # reads everything …
    who = phone(state["place"])
    return {"witness": who}      # … returns one field

def write(state: State):
    return {"article": f"Seen in {state['place']} by {state['witness']}."}`,
      ts: `import { Annotation } from "@langchain/langgraph";

const State = Annotation.Root({  // the fields of the state
  tip: Annotation<string>(),
  place: Annotation<string>(),
  witness: Annotation<string>(),
  article: Annotation<string>(),
});

const call = (state) =>          // reads everything …
  ({ witness: phone(state.place) });   // … returns one field

const write = (state) =>
  ({ article: \`Seen in \${state.place} by \${state.witness}.\` });`,
    }, 'State and nodes'), T('If two nodes write to the same field one after the other, the last one wins. What happens if they write **at the same time** is the topic of level 9, “Reducers”.')),
    block('What belongs in the state?', ['The state is saved after every step, and every node has to find its way in it. So think before you put something in.'], table(['Put it in', 'Leave it out'], [
      ['Facts that a later node needs: the place, the time, the answer of a tool', 'What a node can work out again in a moment'], ['Raw facts. Every node makes its own text from them', 'Finished sentences and prompts. The next node needs other words'], ['The number of a big file, and where it lies', 'The big file itself'], ['Results that were expensive, such as the answer of a model', 'Notes that only this one node uses'],
    ])),
    interviewed('folder'), block('Three quick questions', null, questions('folder', [
      { q: 'A node changes `state` directly and returns an empty dictionary. What does the next node see?', a: 1, pic: pic('A change that wasn’t returned', room(74, 82, 'check', 'call', 100) + tag(206, 66, 'state["place"] = …', false, 17) + cross(214, 108)), o: ['The change', 'The state as it was before', 'An empty state'], why: 'LangGraph only uses what a node returns. Everything else is thrown away.' },
      { q: 'A node only found out the place. What should it return?', a: 0, pic: pic('One field', tag(150, 84, 'place: harbour', true, 26)), o: ['Only the place', 'A copy of everything, with the place added', 'Nothing, the other nodes will notice'], why: 'A small update is enough. The other fields stay as they are.' },
      { q: 'The newspaper and the radio both report on the same case. What goes into the state?', a: 2, pic: pic('Two nodes use one state', pipe('M92 86C140 86 150 42 212 42') + pipe('M92 86C140 86 150 130 212 130') + room(58, 86, 'folder', '', 74) + room(246, 42, 'writers', '', 66) + room(246, 130, 'ticker', '', 66)), o: ['The finished article', 'Two finished articles', 'The raw facts'], why: 'Every node can write its own text from facts. From a finished sentence, hardly any can.' },
    ])),
    source('Every run is a real run of LangGraph in your browser. What the nodes find out is fixed in this level.')));
}

/* the first board: one careless room */
function tryIt() {
  const WAYS = [['back', 'Returns it'], ['scribble', 'Changes state directly, returns nothing'], ['name', 'Returns a field that doesn’t exist']], says = h('p', { class: 'nw-says', role: 'status' }), say = (t) => says.replaceChildren(...T(t).childNodes); let way = 'scribble', busy = false; const seen = new Set();
  const CODE = { back: { py: 'def call(state):\n    return {"witness": "the baker"}', ts: 'const call = (state) =>\n  ({ witness: "the baker" });' }, scribble: { py: 'def call(state):\n    state["witness"] = "the baker"\n    return {}', ts: 'const call = (state) => {\n  state.witness = "the baker";\n  return {};\n};' }, name: { py: 'def call(state):\n    return {"person": "the baker"}', ts: 'const call = (state) =>\n  ({ person: "the baker" });' } };
  const WORK = { back: () => ({ witness: 'the baker' }), scribble: (s) => { s.witness = 'the baker'; return {}; }, name: () => ({ person: 'the baker' }) }, page = code(CODE[way], 'Make a call'), out = h('div', { class: 'nw-outs' });
  const L = line([{ id: 'read', name: 'Read it', pic: 'backlight', work: () => ({ place: 'Fold Street' }) }, { id: 'call', name: 'Make a call', pic: 'check', work: (s) => WORK[way](s) }, { id: 'write', name: 'Write it', pic: 'writers', work: (s) => ({ article: `First seen in ${s.place} by ${s.witness}.` }) }], ['tip', 'place', 'witness', 'article']);
  const picks = WAYS.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(k === way), onclick: () => { if (busy) return; way = k; picks.forEach((p, i) => p.setAttribute('aria-pressed', String(WAYS[i][0] === k))); play('tap'); page.show(CODE[k]); out.replaceChildren(); say('Now run the graph.'); } }, t));
  const go = btn('Run the graph', async () => {
    if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => { p.disabled = true; }); out.replaceChildren(); say('LangGraph runs one node after the other …'); let s; try { s = await L.go('A hole in the sky!'); } catch (e) { console.error(e); say('LangGraph didn’t load. Please reload the page.'); return; } finally { busy = false; go.disabled = false; picks.forEach((p) => { p.disabled = false; }); } if (!L.root.isConnected) return;
    out.replaceChildren(paper('In the paper', s.article)); press(out.firstChild, -0.6); seen.add(way); play(way === 'back' ? 'good' : 'bad'); if (way === 'back') flutterAt(out, 8, 0.8);
    say(way === 'back' ? `It worked: the last node knows the witness. ${seen.size === 3 ? 'That’s how it should be: the node returned the name, LangGraph put it into the state, and the last node could read it.' : 'Try the other two, they happen to everybody once.'}` : way === 'scribble' ? '“By `undefined`”! The node **did** write the name into `state`. But it returned nothing, so LangGraph threw the change away.' : 'The field is called `witness`, not `person`. LangGraph doesn’t know a field with that name and throws it away. The version on this page doesn’t even complain.');
  }, 'go'); say('The node “Make a call” has found out who saw it. Run the graph, and read what gets printed.');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': 'What does the node “Make a call” do with the name?' }, h('small', { text: 'What does the node “Make a call” do with the name?' }), h('div', {}, picks)), L.root, h('div', { class: 'row', style: 'margin:0' }, go), out, says, page);
}

/* ---------- the game ---------- */
const it = (k, v, text) => ({ k, v, text });
const NIGHTS = [
  { title: 'Part 1: what’s needed?', text: 'These nodes have found out more than anybody needs. Tap what they should return. The last node wants to write **when**, **where** and **who**.', win: 'Everything the last node needs, and nothing else. That’s a good state.',
    tables: [['Read it', 'backlight', [it('place', 'Fold Street', 'Place: Fold Street'), it('stamp', 'the stamp is blue', 'Stamp: a blue one'), it('time', '23:10', 'Time: 23:10')]], ['Make a call', 'check', [it('rings', 'six', 'It rang six times'), it('witness', 'the baker', 'Witness: the baker')]]], outs: [['Write it', 'writers', 'In the paper', (s) => `At ${s.time}, the hole was seen in ${s.place} by ${s.witness}.`, 'article']], need: ['place', 'time', 'witness'] },
  { title: 'Part 2: newspaper and radio', text: 'Now two nodes use the same state: one writes for the newspaper, one for the radio. Both report on the same case, but in their own words. What do the first nodes return?', win: 'Raw facts work for both. The finished sentence only looked like less work.',
    tables: [['Read it', 'backlight', [it('sentence', 'Hole seen in Fold Street at 23:10.', 'A finished sentence: “Hole seen in Fold Street at 23:10.”'), it('place', 'Fold Street', 'Place: Fold Street'), it('time', '23:10', 'Time: 23:10')]], ['Make a call', 'check', [it('witness', 'the baker', 'Witness: the baker'), it('mood', 'nervous', 'Voice: nervous')]]], outs: [['Write it', 'writers', 'In the paper', (s) => (s.sentence ? `${s.sentence} First noticed by ${s.witness}.` : `At ${s.time}, the hole was seen in ${s.place} by ${s.witness}.`), 'article'], ['Radio', 'ticker', 'On the radio', (s) => `Good evening, dear listeners in ${s.place}! At ${s.time}, the sun disappeared. We heard it from ${s.witness}.`, 'broadcast']], need: ['place', 'time', 'witness'] },
];
function pack(api) {
  const r = rounds(api, 3);
  const night = (n) => {
    const N = NIGHTS[n], pockets = ['tip', ...new Set([...N.tables.flatMap(([, , l]) => l.map((x) => x.k)), ...N.outs.map((o) => o[4])])], picked = new Set(), out = h('div', { class: 'nw-outs' }); let falls = 0, busy = false; r.part(n + 1, N.title, N.text);
    const slips = N.tables.map(([name, art, list]) => h('div', { class: 'nw-table' }, h('div', { class: 'pic' }, h('img', { src: `art/news/${art}.webp`, alt: '', draggable: 'false' }), h('span', { text: name })), h('div', { class: 'slips', role: 'group', 'aria-label': `What does “${name}” hand back?` }, list.map((x) => (x.el = h('button', { type: 'button', class: 'nw-slipbtn', 'aria-pressed': 'false', onclick: () => { if (busy) return; if (picked.has(x.k)) picked.delete(x.k); else picked.add(x.k); x.el.setAttribute('aria-pressed', String(picked.has(x.k))); press(x.el.firstChild, 0); play('tap'); } }, h('span', { text: x.text })))))));
    const L = line([...N.tables.map(([name, art, list], i) => ({ id: `room${i}`, name, pic: art, work: () => Object.fromEntries(list.filter((x) => picked.has(x.k)).map((x) => [x.k, x.v])) })), ...N.outs.map(([name, art, , make, key], i) => ({ id: `out${i}`, name, pic: art, work: (s) => ({ [key]: make(s) }) }))], pockets, { ends: N.outs.length, quick: true, hide: N.outs.map((o) => o[4]) });
    const go = btn('Run the graph', async () => {
      if (busy) return; busy = true; go.disabled = true; out.replaceChildren(); const s = await L.go('A hole in the sky!'); if (!L.root.isConnected) return; busy = false; go.disabled = false; const texts = N.outs.map((o) => s[o[4]]), missing = texts.some((t) => /undefined/.test(t)), extra = [...picked].filter((k) => !N.need.includes(k)); out.replaceChildren(...N.outs.map((o, i) => paper(o[2], texts[i]))); [...out.children].forEach((p, i) => press(p, i ? 0.8 : -0.6));
      if (!missing && !extra.length) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(out, 9, 0.8); r.say(N.win); r.stage.inert = true; return r.next('Next part', () => { r.stage.inert = false; if (n + 1 < NIGHTS.length) night(n + 1); else names(); }); }
      falls++; r.wrong(); r.say(missing ? (extra.includes('sentence') ? 'The newspaper is happy with the finished sentence. But the radio wants to say it differently, and finds no facts.' : 'Something wasn’t in the state, and nobody noticed until it was printed. LangGraph doesn’t know what your nodes need.') : `Complete! But ${extra.length === 1 ? 'one update' : `${extra.length} slips travel`} through the whole house, and nobody reads ${extra.length === 1 ? 'it' : 'them'}. Take ${extra.length === 1 ? 'it' : 'them'} out.`);
    }, 'go'); r.show(h('div', { class: 'nw-pack' }, h('div', { class: 'nw-tables no-voice' }, slips), h('div', { class: 'row', style: 'margin:0' }, go), L.root, out)); r.stage.solve = (keys) => { for (const x of N.tables.flatMap(([, , l]) => l)) if (picked.has(x.k) !== keys.includes(x.k)) x.el.click(); go.click(); };
  };
  // night 3: every slip needs a pocket
  const names = () => {
    const NOTES = [['Read it', 'backlight', 'Fold Street', 'place'], ['Make a call', 'check', 'the baker', 'witness'], ['Look at the clock', 'bell', '23:10', 'time']], NAMES = ['note', 'place', 'time', 'witness'], mine = NOTES.map(() => 'note'), out = h('div', { class: 'nw-outs' }); let falls = 0, busy = false; r.part(3, 'Part 3: one name for everything', 'Three nodes, three facts, and all of them write to a field called `note`. Run it once and see what happens. Then give every fact its own field.');
    const L = line([...NOTES.map(([name, art, v], i) => ({ id: `room${i}`, name, pic: art, work: () => ({ [mine[i]]: v }) })), { id: 'out0', name: 'Write it', pic: 'writers', work: (s) => ({ article: `At ${s.time}, the hole was seen in ${s.place} by ${s.witness}.` }) }], ['tip', ...NAMES, 'article'], { quick: true, hide: ['article'] });
    const rows = NOTES.map(([name, , v], i) => { const all = NAMES.map((k) => h('button', { type: 'button', class: 'nw-chip', 'aria-pressed': String(k === mine[i]), text: k, onclick: () => { if (busy) return; mine[i] = k; all.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === k))); play('tap'); } })); return h('div', { class: 'nw-name' }, h('p', {}, h('small', { text: name }), h('b', { text: `“${v}”` })), h('div', { role: 'group', 'aria-label': `Field for “${v}”` }, all)); });
    const go = btn('Run the graph', async () => {
      if (busy) return; busy = true; go.disabled = true; out.replaceChildren(); const s = await L.go('A hole in the sky!'); if (!L.root.isConnected) return; busy = false; go.disabled = false; out.replaceChildren(paper('In the paper', s.article)); press(out.firstChild, -0.6); const ok = NOTES.every(([, , , k], i) => mine[i] === k), twice = mine.some((k, i) => mine.indexOf(k) !== i);
      if (ok) { r.right(); r.add(Math.max(1, 3 - Math.max(0, falls - 1))); flutterAt(out, 9, 0.8); r.say('Three facts, three fields. Now nothing gets overwritten.'); r.stage.inert = true; return r.next('Finish', () => { r.stage.inert = false; r.end(9, 'Everything is where it belongs!', 'The state is in order', 'A node reads the whole state and returns only what has changed. Raw facts, clear names, and nothing that nobody needs.'); }); }
      falls++; r.wrong(); r.say(twice ? 'Did you see it? Each new value replaced the old one. In a simple field, the last one wins.' : 'Every fact has its own field now, but the last node looks for `place`, `time` and `witness`. Check which fact is where.');
    }, 'go'); r.show(h('div', { class: 'nw-pack' }, h('div', { class: 'nw-names no-voice' }, rows), h('div', { class: 'row', style: 'margin:0' }, go), L.root, out)); r.stage.solve = (list) => { list.forEach((k, i) => [...rows[i].querySelectorAll('button')].find((b) => b.textContent === k).click()); go.click(); };
  };
  night(0);
}
