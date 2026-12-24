// LangChain & LangGraph, level 7: the state. Rooms get the whole folder and hand back only what changed. Every trip is a real run of LangGraph.
import { h, btn, top, sheet, newWords, movie, block, flow, game, questions, rounds, source, table, code, T, play, flutterAt, hold, carry, press, from, tremble, glue, wave, tempo } from '../parts.js';
import { lib } from '../board.js';
import { pic, room, pipe, capsule, tag, stamp, cross } from '../draw.js';

/* ---------- the folder and the rooms it goes through ---------- */
// The open folder. pockets: their names. put(k, v, place) carries a slip over from a place on the page, and the one that was there is thrown out
function folder(pockets) {
  const cells = Object.fromEntries(pockets.map((k) => [k, h('li', {}, h('b', { text: k }), h('span', { class: 'nw-slot' }))])), root = h('div', { class: 'nw-folder no-voice' }, h('p', { text: 'The folder' }), h('ul', {}, Object.values(cells)));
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
    rooms.forEach((r, i) => g.addNode(r.id, async (state) => { if (!alive()) return {}; await bring(i); cards[i].classList.add('on'); wave(cards[i].querySelector('img')); await hold(pic_(5)); const back = r.work(state), out = cards[i].querySelector('.out'); out.replaceChildren(h('small', { text: 'hands back' }), h('code', { text: Object.keys(back).length ? `{ ${Object.entries(back).map(([k, v]) => `${k}: “${v}”`).join(', ')} }` : 'nothing' })); await press(out.lastChild, -1); await hold(pic_(3)); for (const [k, v] of Object.entries(back)) { if (!alive()) return {}; if (!(await F.put(k, v, out, pic_(8)))) { const no = h('em', { text: `There’s no pocket “${k}”. Thrown away.` }); out.append(no); play('bad'); flutterAt(out, 5, 0.7); await tremble(no, 5, 4); } await hold(1); } cards[i].classList.replace('on', 'was'); return back; }));
    // the last `ends` rooms all get the folder from the room before them
    const first = rooms.length - ends; rooms.forEach((r, i) => { if (!i) g.addEdge(START, r.id); else g.addEdge(i <= first ? rooms[i - 1].id : rooms[first - 1].id, r.id); if (i >= first) g.addEdge(r.id, END); }); await F.put('tip', tip); await hold(1); try { return await g.compile().invoke({ tip }); } finally { tempo.k = 1; root.onpointerdown = null; }
  } };
}
const paper = (kind, text) => h('div', { class: `nw-print-out ${/undefined/.test(text) ? 'bad' : ''}` }, h('small', { text: kind }), h('p', {}, text.split(/(undefined)/).map((x) => (x === 'undefined' ? h('mark', { text: x }) : x))));

export async function build(root) {
  lib().catch(() => {});
  root.append(top('folder', { title: ['The travelling', 'folder'], lede: 'A folder travels from room to room, and in it lies everything the newsroom knows so far. But some rooms are careless. Which notes arrive at the typewriter?', who: ['fine', 'Mr. Fine Print'], quote: 'I only keep what you hand back to me.', inside: tryIt() }), sheet(
    newWords('graph state', 'partial update', 'state schema', 'graph node'), movie('folder', 22),
    block('One folder for the whole house', ['In LangGraph the folder is called [[graph state|state]]. You decide at the beginning which pockets it has. After that, every room works in the same way.'], flow('How a room works with the folder', [
      ['The room gets the **whole** folder and may read everything', pic('A folder arrives in a room', pipe('M10 84L120 84') + room(196, 82, 'check', 'call', 128) + capsule(74, 84))],
      ['It hands back **only what changed**', pic('A room hands back one slip', room(84, 82, 'check', 'call', 118) + tag(220, 66, 'witness:', false, 19, -3) + tag(224, 100, 'the baker', true, 22, 2))],
      ['LangGraph puts that into the right pocket. The other pockets **stay as they are**', pic('Four pockets, one of them new', ['tip', 'place', 'witness', 'article'].map((k, i) => `<g transform="translate(${46 + i * 70} 86)"><rect x="-31" y="-40" width="62" height="82" fill="${i === 2 ? '#d8232a' : '#f4eddc'}" stroke="#14161d" stroke-width="3"/><text y="32" text-anchor="middle" font-family="Times New Roman, Times, serif" font-weight="700" font-size="16" fill="${i === 2 ? '#fff' : '#14161d'}">${k}</text>${i < 3 ? `<rect x="-21" y="-28" width="42" height="34" fill="#fff" stroke="#14161d"/>` : ''}</g>`).join(''))],
    ])),
    game({ id: 'folder-pack', title: 'Pack the folder', how: 'The last room can only write what it finds in the folder. Decide what the rooms before it hand back, then send the folder on its way. If something is missing, you’ll read it in the paper.', start: pack }),
    block('The same thing in code', ['First you describe the pockets. That’s the [[state schema|schema]]. Then every room is a function that takes the folder and returns a small [[partial update]].'], code({
      py: `from typing import TypedDict

class State(TypedDict):          # the pockets of the folder
    tip: str
    place: str
    witness: str
    article: str

def call(state: State):          # reads everything …
    who = phone(state["place"])
    return {"witness": who}      # … hands back one pocket

def write(state: State):
    return {"article": f"Seen in {state['place']} by {state['witness']}."}`,
      ts: `import { Annotation } from "@langchain/langgraph";

const State = Annotation.Root({  // the pockets of the folder
  tip: Annotation<string>(),
  place: Annotation<string>(),
  witness: Annotation<string>(),
  article: Annotation<string>(),
});

const call = (state) =>          // reads everything …
  ({ witness: phone(state.place) });   // … hands back one pocket

const write = (state) =>
  ({ article: \`Seen in \${state.place} by \${state.witness}.\` });`,
    }, 'folder'), T('If two rooms write into the same pocket one after the other, the last one wins. What happens if they write **at the same time** is the story of the level “Two stories, one column”.')),
    block('What belongs in the folder?', ['The folder is copied after every step, and every room has to find its way in it. So think before you put something in.'], table(['Put it in', 'Leave it out'], [
      ['Facts that a later room needs: the place, the time, the answer of a tool', 'What a room can work out again in a moment'], ['Raw facts. Every room makes its own text from them', 'Finished sentences and prompts. The next room needs other words'], ['The number of a big file, and where it lies', 'The big file itself'], ['Results that were expensive, such as the answer of a model', 'Notes that only this one room uses'],
    ])),
    block('Three quick questions', null, questions('folder', [
      { q: 'A room changes the folder directly and returns an empty note. What does the next room see?', a: 1, pic: pic('A pencil note in the folder', room(74, 82, 'check', 'call', 100) + tag(206, 66, 'scribble, scribble', false, 17) + cross(214, 108)), o: ['The change', 'The folder as it was before', 'An empty folder'], why: 'LangGraph only counts what a room hands back. Everything else is a private scribble.' },
      { q: 'A room only found out the place. What should it return?', a: 0, pic: pic('One slip', tag(150, 84, 'place: harbour', true, 26)), o: ['Only the place', 'A copy of everything, with the place added', 'Nothing, the others will notice'], why: 'A small update is enough. The other pockets stay as they are.' },
      { q: 'Paper and radio both report on the same case. What goes into the folder?', a: 2, pic: pic('Two rooms after one folder', pipe('M92 86C140 86 150 42 212 42') + pipe('M92 86C140 86 150 130 212 130') + room(58, 86, 'folder', '', 74) + room(246, 42, 'writers', '', 66) + room(246, 130, 'ticker', '', 66)), o: ['The finished article', 'Two finished articles', 'The raw facts'], why: 'From facts, each room can make its own text. From a finished sentence, hardly anyone can.' },
    ])),
    source('Every trip of the folder is a real run of LangGraph in your browser. What the rooms find out is fixed in this level.')));
}

/* the first board: one careless room */
function tryIt() {
  const WAYS = [['back', 'Hands back a slip'], ['scribble', 'Scribbles into the folder'], ['name', 'Uses a pocket that doesn’t exist']], says = h('p', { class: 'nw-says', role: 'status' }), say = (t) => says.replaceChildren(...T(t).childNodes); let way = 'scribble', busy = false; const seen = new Set();
  const CODE = { back: { py: 'def call(state):\n    return {"witness": "the baker"}', ts: 'const call = (state) =>\n  ({ witness: "the baker" });' }, scribble: { py: 'def call(state):\n    state["witness"] = "the baker"\n    return {}', ts: 'const call = (state) => {\n  state.witness = "the baker";\n  return {};\n};' }, name: { py: 'def call(state):\n    return {"person": "the baker"}', ts: 'const call = (state) =>\n  ({ person: "the baker" });' } };
  const WORK = { back: () => ({ witness: 'the baker' }), scribble: (s) => { s.witness = 'the baker'; return {}; }, name: () => ({ person: 'the baker' }) }, page = code(CODE[way], 'Make a call'), out = h('div', { class: 'nw-outs' });
  const L = line([{ id: 'read', name: 'Read it', pic: 'backlight', work: () => ({ place: 'Fold Street' }) }, { id: 'call', name: 'Make a call', pic: 'check', work: (s) => WORK[way](s) }, { id: 'write', name: 'Write it', pic: 'writers', work: (s) => ({ article: `First seen in ${s.place} by ${s.witness}.` }) }], ['tip', 'place', 'witness', 'article']);
  const picks = WAYS.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(k === way), onclick: () => { if (busy) return; way = k; picks.forEach((p, i) => p.setAttribute('aria-pressed', String(WAYS[i][0] === k))); play('tap'); page.show(CODE[k]); out.replaceChildren(); say('Now send the folder.'); } }, t));
  const go = btn('Send the folder', async () => {
    if (busy) return; busy = true; go.disabled = true; picks.forEach((p) => { p.disabled = true; }); out.replaceChildren(); say('LangGraph carries the folder from room to room …'); let s; try { s = await L.go('A hole in the sky!'); } catch (e) { console.error(e); say('LangGraph didn’t load. Please reload the page.'); return; } finally { busy = false; go.disabled = false; picks.forEach((p) => { p.disabled = false; }); } if (!L.root.isConnected) return;
    out.replaceChildren(paper('In the paper', s.article)); press(out.firstChild, -0.6); seen.add(way); play(way === 'back' ? 'good' : 'bad'); if (way === 'back') flutterAt(out, 8, 0.8);
    say(way === 'back' ? `Complete. The room handed back one slip, and it lay in the right pocket. ${seen.size === 3 ? 'That’s the whole secret of the state.' : 'Try the other two, they happen to everybody once.'}` : way === 'scribble' ? '“By `undefined`”! The room **did** write the name into the folder. But it handed back nothing, so LangGraph threw the scribble away.' : 'The pocket is called `witness`, not `person`. The version on this page throws such a slip away, and it doesn’t even complain.');
  }, 'go'); say('The room “Make a call” knows who saw the hole. Send the folder, and read what gets printed.');
  return h('div', { class: 'nw-desk' }, h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': 'What does the room “Make a call” do?' }, h('small', { text: 'What does the room “Make a call” do?' }), h('div', {}, picks)), L.root, h('div', { class: 'row', style: 'margin:0' }, go), out, says, page);
}

/* ---------- the game ---------- */
const it = (k, v, text) => ({ k, v, text });
const NIGHTS = [
  { title: 'Night 1: what’s needed?', text: 'On the tables lie more notes than anybody needs. Tap what the two rooms should hand back. The last room wants to write **when**, **where** and **who**.', win: 'Everything the last room needs, and nothing else. That’s a good folder.',
    tables: [['Read it', 'backlight', [it('place', 'Fold Street', 'Place: Fold Street'), it('stamp', 'a blue one', 'Stamp: a blue one'), it('time', '23:10', 'Time: 23:10')]], ['Make a call', 'check', [it('rings', 'six', 'It rang six times'), it('witness', 'the baker', 'Witness: the baker')]]], outs: [['Write it', 'writers', 'In the paper', (s) => `At ${s.time}, the hole was seen in ${s.place} by ${s.witness}.`, 'article']], need: ['place', 'time', 'witness'] },
  { title: 'Night 2: paper and radio', text: 'Tonight two rooms use the same folder: the paper **and** the radio. Both report on the same case, but in their own words. What do you hand back?', win: 'Raw facts work for both. The finished sentence only looked like less work.',
    tables: [['Read it', 'backlight', [it('sentence', 'Hole seen in Fold Street at 23:10.', 'A finished sentence: “Hole seen in Fold Street at 23:10.”'), it('place', 'Fold Street', 'Place: Fold Street'), it('time', '23:10', 'Time: 23:10')]], ['Make a call', 'check', [it('witness', 'the baker', 'Witness: the baker'), it('mood', 'nervous', 'Voice: nervous')]]], outs: [['Write it', 'writers', 'In the paper', (s) => (s.sentence ? `${s.sentence} First noticed by ${s.witness}.` : `At ${s.time}, the hole was seen in ${s.place} by ${s.witness}.`), 'article'], ['Radio desk', 'ticker', 'On the radio', (s) => `Good evening, dear listeners in ${s.place}! At ${s.time}, the sun disappeared. We heard it from ${s.witness}.`, 'broadcast']], need: ['place', 'time', 'witness'] },
];
function pack(api) {
  const r = rounds(api, 3);
  const night = (n) => {
    const N = NIGHTS[n], pockets = ['tip', ...new Set([...N.tables.flatMap(([, , l]) => l.map((x) => x.k)), ...N.outs.map((o) => o[4])])], picked = new Set(), out = h('div', { class: 'nw-outs' }); let falls = 0, busy = false; r.part(n + 1, N.title, N.text);
    const slips = N.tables.map(([name, art, list]) => h('div', { class: 'nw-table' }, h('div', { class: 'pic' }, h('img', { src: `art/news/${art}.webp`, alt: '', draggable: 'false' }), h('span', { text: name })), h('div', { class: 'slips', role: 'group', 'aria-label': `What does “${name}” hand back?` }, list.map((x) => (x.el = h('button', { type: 'button', class: 'nw-slipbtn', 'aria-pressed': 'false', onclick: () => { if (busy) return; if (picked.has(x.k)) picked.delete(x.k); else picked.add(x.k); x.el.setAttribute('aria-pressed', String(picked.has(x.k))); press(x.el.firstChild, 0); play('tap'); } }, h('span', { text: x.text })))))));
    const L = line([...N.tables.map(([name, art, list], i) => ({ id: `room${i}`, name, pic: art, work: () => Object.fromEntries(list.filter((x) => picked.has(x.k)).map((x) => [x.k, x.v])) })), ...N.outs.map(([name, art, , make, key], i) => ({ id: `out${i}`, name, pic: art, work: (s) => ({ [key]: make(s) }) }))], pockets, { ends: N.outs.length, quick: true, hide: N.outs.map((o) => o[4]) });
    const go = btn('Send the folder', async () => {
      if (busy) return; busy = true; go.disabled = true; out.replaceChildren(); const s = await L.go('A hole in the sky!'); if (!L.root.isConnected) return; busy = false; go.disabled = false; const texts = N.outs.map((o) => s[o[4]]), missing = texts.some((t) => /undefined/.test(t)), extra = [...picked].filter((k) => !N.need.includes(k)); out.replaceChildren(...N.outs.map((o, i) => paper(o[2], texts[i]))); [...out.children].forEach((p, i) => press(p, i ? 0.8 : -0.6));
      if (!missing && !extra.length) { r.right(); r.add(Math.max(1, 3 - falls)); flutterAt(out, 9, 0.8); r.say(N.win); r.stage.inert = true; return r.next('Next night', () => { r.stage.inert = false; if (n + 1 < NIGHTS.length) night(n + 1); else names(); }); }
      falls++; r.wrong(); r.say(missing ? (extra.includes('sentence') ? 'The paper is happy with the finished sentence. But the radio wants to say it differently, and finds no facts.' : 'Something wasn’t in the folder, and nobody noticed until it was printed. LangGraph doesn’t know what your rooms need.') : `Complete! But ${extra.length === 1 ? 'one slip travels' : `${extra.length} slips travel`} through the whole house, and nobody reads ${extra.length === 1 ? 'it' : 'them'}. Take ${extra.length === 1 ? 'it' : 'them'} out.`);
    }, 'go'); r.show(h('div', { class: 'nw-pack' }, h('div', { class: 'nw-tables no-voice' }, slips), h('div', { class: 'row', style: 'margin:0' }, go), L.root, out)); r.stage.solve = (keys) => { for (const x of N.tables.flatMap(([, , l]) => l)) if (picked.has(x.k) !== keys.includes(x.k)) x.el.click(); go.click(); };
  };
  // night 3: every slip needs a pocket
  const names = () => {
    const NOTES = [['Read it', 'backlight', 'Fold Street', 'place'], ['Make a call', 'check', 'the baker', 'witness'], ['Look at the clock', 'bell', '23:10', 'time']], NAMES = ['note', 'place', 'time', 'witness'], mine = NOTES.map(() => 'note'), out = h('div', { class: 'nw-outs' }); let falls = 0, busy = false; r.part(3, 'Night 3: one name for everything', 'Three rooms, three notes, and everybody calls theirs `note`. Send the folder once and watch what happens. Then give every note its own pocket.');
    const L = line([...NOTES.map(([name, art, v], i) => ({ id: `room${i}`, name, pic: art, work: () => ({ [mine[i]]: v }) })), { id: 'out0', name: 'Write it', pic: 'writers', work: (s) => ({ article: `At ${s.time}, the hole was seen in ${s.place} by ${s.witness}.` }) }], ['tip', ...NAMES, 'article'], { quick: true, hide: ['article'] });
    const rows = NOTES.map(([name, , v], i) => { const all = NAMES.map((k) => h('button', { type: 'button', class: 'nw-chip', 'aria-pressed': String(k === mine[i]), text: k, onclick: () => { if (busy) return; mine[i] = k; all.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === k))); play('tap'); } })); return h('div', { class: 'nw-name' }, h('p', {}, h('small', { text: name }), h('b', { text: `“${v}”` })), h('div', { role: 'group', 'aria-label': `Pocket for “${v}”` }, all)); });
    const go = btn('Send the folder', async () => {
      if (busy) return; busy = true; go.disabled = true; out.replaceChildren(); const s = await L.go('A hole in the sky!'); if (!L.root.isConnected) return; busy = false; go.disabled = false; out.replaceChildren(paper('In the paper', s.article)); press(out.firstChild, -0.6); const ok = NOTES.every(([, , , k], i) => mine[i] === k), twice = mine.some((k, i) => mine.indexOf(k) !== i);
      if (ok) { r.right(); r.add(Math.max(1, 3 - Math.max(0, falls - 1))); flutterAt(out, 9, 0.8); r.say('Three notes, three pockets. Now nobody pushes anybody else out.'); r.stage.inert = true; return r.next('Finish', () => { r.stage.inert = false; r.end(9, 'Mr. Fine Print is delighted!', 'The folder is in order', 'A room reads the whole folder and hands back only what changed. Raw facts, clear names, and nothing that nobody needs.'); }); }
      falls++; r.wrong(); r.say(twice ? 'Did you see it? Each new note pushed the old one out of the pocket. In a simple pocket, the last one wins.' : 'Every note has its own pocket now, but the last room looks for `place`, `time` and `witness`. Check which note lies where.');
    }, 'go'); r.show(h('div', { class: 'nw-pack' }, h('div', { class: 'nw-names no-voice' }, rows), h('div', { class: 'row', style: 'margin:0' }, go), L.root, out)); r.stage.solve = (list) => { list.forEach((k, i) => [...rows[i].querySelectorAll('button')].find((b) => b.textContent === k).click()); go.click(); };
  };
  night(0);
}
