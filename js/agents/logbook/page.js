// How AI agents work, level 6: memory. Both trips are really driven (js/agents/brain.js): once without notes, and once with the notes you choose.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { play as sound } from '../../lib/sound.js';
import { MAPS, world, place } from '../world.js';
import { drive } from '../brain.js';
import { scene } from '../scene.js';
import { pic, at, text, note, arrow, roverPic, stationPic, crackPic, chatPic, aiPic, checkPic, flow, words, picks, sheet, opening, chips, chartOf, play, frame, facts, cinema } from '../kit.js';

const map = world(MAPS.wide), first = drive(map), cells = (kind) => Object.entries(first.trip.seen).filter(([, k]) => k === kind).map(([c]) => place(...c.split(',').map(Number))).sort(), BOOK = '<rect x="-46" y="-52" width="92" height="104" rx="6" fill="#e2562b"/><rect x="-34" y="-52" width="80" height="104" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/><path stroke="#9fb4c5" stroke-width="3.600" d="M-20 -30h52M-20 -14h44M-20 2h50M-20 18h34"/>';
export async function build(root) {
  root.append(opening({ title: 'Memory', lede: 'The rover found its way to Station 4, with a detour. Next week it has to go there again. But to the agent, every trip is the very first one, unless somebody wrote something down.', desk: desk(), scene: view }), sheet(
    cinema('logbook', 'Memory', 34),
    words('long-term memory', 'working memory'),
    block('Two kinds of memory', 'What’s in the [[working memory|context window]] is gone when the trip is over. What’s in the notes is still there tomorrow.', flow('How notes work', [
      ['On the way, the agent finds something out', pic('The rover finds a crack', at(92, 138, roverPic, 1) + at(222, 142, crackPic, 1.4), 'dusk')],
      ['It uses a tool to write it into a file', pic('A note goes into a book', note(92, 88, 'D3: crack', 104) + arrow(156, 88, 34) + at(246, 88, BOOK, 0.95), 'dusk')],
      ['Before the next trip, it reads the file', pic('The book goes to the AI', at(84, 88, BOOK, 0.95) + arrow(144, 88, 40) + at(236, 88, aiPic, 1.3), 'dusk')],
    ])),
    h('div', { class: 'block' }, notesGame()),
    block('What’s worth writing down?', 'You can’t keep everything, and you shouldn’t. Someone has to read it all again, and it takes up room in the window. Ask yourself: will this help next time?', picks([
      ['Write down', 'What was hard to find out, and will still be true next time: a dead end, a name, what the person you work for likes and doesn’t like.', pic('Two notes with a tick', note(150, 60, 'Dead end at E3', 134) + note(150, 108, 'Mira: no calls before 8', 194) + at(268, 84, checkPic(true, 1.3)), 'dusk')],
      ['Leave out', 'What’s only true today, what anyone can look up in a moment, and how pretty the evening was.', pic('Two notes with a cross', note(140, 60, 'Battery: 3 of 20', 140) + note(140, 108, 'Nice sunset!', 116) + at(268, 84, checkPic(false, 1.3)), 'dusk')],
      ['Never write down', 'Passwords and other people’s private things. Notes get read again and again, and not always by the one who wrote them.', pic('A key that is crossed out', at(150, 86, '<circle cx="-30" r="19" fill="none" stroke="#e0a62b" stroke-width="10"/><path stroke="#e0a62b" stroke-width="10" d="M-11 0H46M24 0v16M40 0v14"/>') + at(268, 84, checkPic(false, 1.3)), 'dusk')],
    ])),
    block('Notes can be wrong', 'Ice moves. A way that was free last week can be closed today. A good agent trusts its eyes more than its notes: it uses the note to decide where to look, and corrects it when it isn’t true any more. A date on every note helps a lot.'),
    block('Three quick questions', null, questions('logbook', [
      { q: 'You close the chat and start a new one. What does the agent still know?', a: 0, pic: pic('An empty desk', '<path fill="#8a6a3f" d="M60 92H260V102H60zM76 102h9v50h-9zM236 102h9v50h-9z"/>' + at(160, 66, aiPic, 0.85), 'dusk'), o: ['Only what was saved in its notes', 'Everything from last time', 'The last ten messages'], why: 'A new chat starts with an empty window. If it seems to remember you, then a program has put notes about you into the window.' },
      { q: 'Which note will help next week?', a: 2, pic: pic('A book with a question mark', at(120, 88, BOOK) + text(220, 100, '?', 'big'), 'dusk'), o: ['“Battery 3 of 20”', '“Today went well”', '“The way straight east ends at E3”'], why: 'It was hard to find out, and it’ll most likely still be true.' },
      { q: 'The note says that D1 is a crack. The camera shows snow. What now?', a: 1, pic: pic('A note and a camera picture that don’t match', note(96, 84, 'D1: crack', 110) + text(168, 91, '≠') + note(236, 84, 'Snow', 76), 'dusk'), o: ['Trust the note, it’s written down', 'Trust the camera, and correct the note', 'Drive back home'], why: 'The note is from last week, the picture is from now.' },
    ])),
    P('Both trips are really driven in our small ice world. The notes of the second trip are exactly what the rover saw on the first one. Real agents often keep their notes in plain text files that you can read and change yourself.', 'source')));
}
const view = scene('dusk', [['base', 0.17, 0.02, 0.6], ['tent', 0.44, 0.42, 1.1], ['mast', 0.56, 0.5, 1.1], ['outpost', 0.9, 0.06, 0.62], ['birdr', 0.28, 0.9, 1.1]], { ride: { from: 0.12, to: 0.8, down: 0.3, size: 0.85 } });
function desk() {
  const m = chartOf(map, { label: 'The ice between the base (A3) and Station 4 (H1)' }), out = h('div', { class: 'ag-out', style: 'min-height:150px', role: 'status' }); let run = 0; const zero = { '0,2': 'B' }; m.show({ x: 0, y: 2, path: [], seen: zero });
  const book = () => h('div', { class: 'ag-case' }, h('b', { text: 'The logbook' }), P(`Cracks: ${cells('c').join(', ')}. Rough ice: ${cells('r').join(', ')}. The depot is at ${cells('d')[0] || 'H4'}.`));
  const go = async (i) => { const mine = ++run, r = i ? drive(map, { notes: first.trip.seen }) : first, seen0 = i ? first.trip.seen : zero; out.replaceChildren(i ? book() : P('It knows nothing about the ice yet …', 'ag-dim')); view.put(0); if (!(await play(map, m, { ...r, steps: r.steps.map((s) => ({ ...s, seen: { ...seen0, ...s.seen } })), first: seen0 }, { ms: 300, alive: () => mine === run, each: (s, j) => view.drive((j + 1) / r.used, 280) }))) return; sound('good');
    out.replaceChildren(...(i ? [book(), P(`**${r.used} steps, and ${r.battery} left in the battery.** It never went near the dead end.`, 'ag-verdict')] : [P(`**${r.used} steps, with ${r.battery} left in the battery.** It had to look for its way, and found ${cells('c').length} cracks. All of that is forgotten tomorrow, if nobody writes it down.`, 'ag-verdict')])); };
  out.append(P('Station 4 is at H1.', 'ag-dim')); return [h('b', { class: 'ag-q', text: 'The same trip, twice' }), chips('Which trip?', ['First trip, no notes', 'Second trip, with the logbook'], -1, go), m.el, out];
}

/* the game: three notes for the second trip */
const M2 = world(MAPS.pocket), row = (y) => Object.fromEntries([1, 2, 3, 4].map((x) => [`${x},${y}`, 'c']));
export const NOTES = [['“My battery was at 3 when I arrived.”', {}], ['“E3 is a crack. The way straight east is a dead end.”', { '4,2': 'c' }], ['“It was 31 below zero, and the sky was violet.”', {}], ['“B2, C2, D2 and E2 are cracks.”', row(1)], ['“I took 17 steps.”', {}], ['“B4, C4, D4 and E4 are cracks.”', row(3)], ['“There’s rough ice at G2.”', { '6,1': 'r' }]];
const OLD = [
  ['“Station 4 is at H3.” Written last year.', 0, 'A station doesn’t move. This one stays true.'], ['“There’s fuel in the depot at G5.” Written eight months ago.', 1, 'Somebody may have used it. Have a look before you count on it.'],
  ['“The battery is at 3 of 20.” Written on Monday.', 2, 'That was Monday. It has been charged since, so the note only confuses.'], ['“Mira doesn’t want any calls before eight.” Written in spring.', 0, 'This is what notes are for: Mira doesn’t have to say it twice.'],
];
function notesGame() {
  return game({ id: 'three-notes', title: 'Three notes for next time', how: 'The first trip took 17 steps. There’s room for three notes in the logbook. Choose them, and send the rover out again. Then look through some old notes.', start(api) {
    const f = frame(api, 5); let n = 0; const picked = new Set(), m = chartOf(M2, { label: 'The ice between the base (A3) and Station 4 (H3)' }), all = NOTES.map(([t], i) => h('button', { type: 'button', class: 'ag-piece slip', 'aria-pressed': 'false', text: t, onclick: () => { if (picked.has(i)) picked.delete(i); else if (picked.size < 3) picked.add(i); else { all[i].classList.remove('shake'); void all[i].offsetWidth; all[i].classList.add('shake'); } all.forEach((b, j) => b.setAttribute('aria-pressed', String(picked.has(j)))); f.tell(`${picked.size} of 3 notes`); } })); let busy = false;
    f.part(1, 'Which three notes save the most steps?'); f.fresh(); f.tell('0 of 3 notes'); m.show({ x: 0, y: 2, path: [], seen: { '0,2': 'B' } });
    const go = async () => { if (busy) return; if (picked.size < 3) return f.say('There’s still room. Choose three notes.'); busy = true; const know = Object.assign({ '0,2': 'B' }, ...[...picked].map((i) => NOTES[i][1])), r = drive(M2, { notes: know }); if (!(await play(M2, m, { ...r, steps: r.steps.map((s) => ({ ...s, seen: { ...know, ...s.seen } })), first: know }, { ms: 150 }))) return; busy = false;
      if (r.used < 17) { f.win(`${r.used} steps! It went round the whole pocket, because it knew that there’s no way out.`); all.forEach((b) => { b.disabled = true; }); f.next('Next one', ask); } else f.lose(`${r.used} steps again. ${picked.has(1) || picked.has(3) || picked.has(5) ? 'It knew some of it, but still drove into the pocket to see if there’s a way out.' : 'None of these notes says anything about the way.'} Choose again.`); };
    f.show(h('div', { class: 'ag-two' }, m.el, h('div', { class: 'ag-slips one' }, all))); f.row(btn('Send it out again', go, 'go'));
    const ask = () => { const [t, a, why] = OLD[n]; f.part(n + 2, 'An old note. What do you do with it?'); f.show(h('div', { class: 'ag-case', text: t }), f.ask(['Use it', 'Check it first', 'Throw it away'].map((x, i) => [x, i === a]), (ok) => { f.say(`${ok ? 'Yes.' : 'Not quite.'} ${why}`); if (++n < OLD.length) f.next('Next one', ask); else f.next('See how you did', () => f.end(5, 'A logbook worth reading!', 'Your notes will help', 'Notes in a file are an agent’s long-term memory. Write down what was hard to find out and will still be true next time. Put a date on it. And when the note and the camera disagree, believe the camera.')); }, 'three')); };
  } });
}
