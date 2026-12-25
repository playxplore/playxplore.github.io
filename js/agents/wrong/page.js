// How AI agents work, level 11: how trips go wrong. The hundred rovers are really drawn by lot (hundred.js), the records are in records.js.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { scene } from '../scene.js';
import { run, chance, MOST } from './hundred.js';
import { RECORDS, CAUSES } from './records.js';
import { pic, at, text, note, arrow, roverPic, stationPic, crackPic, aiPic, checkPic, flow, words, picks, sheet, opening, table, chips, slider, frame, facts, code, drawn, cinema } from '../kit.js';

// where each of the hundred ends up: on the left at the step where it went wrong, on the right if it arrived
function field(ends, n) {
  const W = 330, col = W / n, cols = Array.from({ length: n }, (_, i) => ends.filter((e) => e === i).length); let d = 12; for (; d > 4; d -= 0.5) { const per = Math.max(1, Math.floor((col - 1) / d)); if (cols.every((c) => Math.ceil(c / per) * d <= 150) && per * d <= col) break; } const per = Math.max(1, Math.floor((col - 1) / d)), here = ends.filter((e) => e === null).length;
  const left = cols.map((c, i) => Array.from({ length: c }, (_, k) => `<circle cx="${(10 + i * col + col / 2 + (k % per - (Math.min(per, c) - 1) / 2) * d).toFixed(1)}" cy="${(162 - d / 2 - Math.floor(k / per) * d).toFixed(1)}" r="${(d * 0.42).toFixed(1)}" fill="#c5381a"/>`).join('')).join(''), right = Array.from({ length: 100 }, (_, k) => `<circle cx="${378 + (k % 10) * 15}" cy="${156 - Math.floor(k / 10) * 15}" r="5.500" fill="${k < here ? '#17735d' : '#dbe7ef'}"/>`).join('');
  const mark = [...new Set([1, ...[5, 10, 20, 30, 40].filter((x) => x < n - n / 12), n])].map((x) => text(10 + (x - 0.5) * col, 182, String(x), 'small')).join('');
  return `<svg viewBox="0 0 532 206" role="img" aria-label="${here} of 100 rovers arrive, the others go wrong on the way"><path stroke="#0e2440" stroke-width="2" d="M10 163.500H${10 + W}"/>${left}${mark}${text(10 + W / 2, 202, 'Went wrong at this step', 'small')}${right}${text(445, 184, `${here} arrive`)}</svg>`;
}
export async function build(root) {
  root.append(opening({ title: 'When agents go wrong', lede: 'One small mistake is no big thing. But an agent takes many steps, and each one builds on the last. Send a hundred rovers off, and see how many of them arrive without a single mistake.', desk: desk(), scene: scene('night', [['outpost', 0.92, 0.12, 0.7], ['rover', 0.2, 0.34, 0.85], ['rover', 0.44, 0.62, 1], ['flag', 0.62, 0.36, 0.95], ['signpost', 0.76, 0.66, 1.1], ['drums', 0.08, 0.76, 1.1]]) }), sheet(
    cinema('wrong', 'When agents go wrong', 36),
    words('agent trace', 'observation'),
    block('A mistake travels along', 'The step that goes wrong is often a small one, somewhere in the middle. The steps after it can all be done well, and the result is still wrong.', flow('How one mistake spoils the rest', [
      ['It looks up a number for the wrong station', pic('A slip for Station 3 with a cross', note(140, 88, 'Station 3: −24°', 146) + at(250, 88, checkPic(false, 1.5)), 'night')],
      ['It calculates with it, and calculates correctly', pic('A subtraction with a tick', note(140, 88, '−24 − (−31) = 7', 156) + at(254, 88, checkPic(true, 1.5)), 'night')],
      ['The report looks good, and is wrong', pic('A tidy report with a cross', at(130, 88, '<rect x="-52" y="-54" width="104" height="108" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/><path stroke="#9fb4c5" stroke-width="4" d="M-36 -34h72M-36 -18h58M-36 32h64"/>' + text(0, 12, '7° colder')) + at(236, 88, checkPic(false, 1.5)), 'night')],
    ])),
    h('div', { class: 'block' }, traceGame()),
    block('Read the record from the top', 'The [[agent trace|trace]] shows every step: what it thought, what it did, and what came back. Don’t start at the end, where things look bad. Start at the top, and look for the first step that no longer fits the order or what came back just before.', table('What goes wrong most often', ['What happens', 'How you see it', 'What helps'], [
      ['Wrong input for a tool', 'The tool did what it was told, but it was told the wrong thing.', 'Clear names and explanations for tools, and tools that refuse nonsense.'],
      ['A rule gets lost', 'The step works well, but the order says no.', 'Keep the order in the window. Better still: take away the key.'],
      ['An error is overlooked', '“Error”, and the next thought says that it worked.', 'Error messages that say what to do now, and a check at the end.'],
      ['It goes in circles', 'The same step again and again.', 'A step limit, and a stop when nothing changes.'],
      ['It obeys a text', 'Suddenly it does something that nobody ordered.', 'What it reads is only information. It asks before it does something that can’t be undone.'],
    ])),
    block('How to make it better', null, picks([
      ['Fewer steps', 'One good tool that does three small steps at once saves two chances to go wrong.', pic('Three small slips become one', [0, 1, 2].map((i) => note(78, 44 + i * 44, ['look', 'pack', 'go'][i], 76)).join('') + arrow(130, 88, 44, false, '#f3f8fb') + note(244, 88, 'deliver', 100), 'night')],
      ['Check on the way', 'Look after each important step, and not only at the end. Then a mistake lasts for one step and not for ten.', pic('A chain of steps, each with a tick', '<path stroke="#f3f8fb" stroke-width="4" d="M56 100H264"/>' + [56, 126, 194, 264].map((x) => `<circle cx="${x}" cy="100" r="13" fill="#e2562b"/>` + at(x, 62, checkPic(true, 0.95))).join(''), 'night')],
      ['Start fresh', 'When it’s confused, more talking rarely helps. A new start with a short, clean summary often does.', pic('A crumpled slip and a clean one', at(98, 90, '<g transform="rotate(-12)"><rect x="-38" y="-44" width="76" height="88" rx="4" fill="#cfdae4" stroke="#0e2440" stroke-width="2.400"/><path stroke="#c5381a" stroke-width="4" d="M-24 -26L24 26M24 -26L-24 26"/></g>') + arrow(148, 90, 32, false, '#f3f8fb') + at(232, 90, '<rect x="-38" y="-44" width="76" height="88" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/><path stroke="#9fb4c5" stroke-width="4" d="M-24 -24h48M-24 -8h36"/>'), 'night')],
    ])),
    block('Three quick questions', null, questions('wrong', [
      { q: 'Each step works 95 times out of 100. How often do 20 steps in a row work?', a: 2, pic: pic('A long chain of steps', '<path stroke="#f3f8fb" stroke-width="4" d="M24 92H296"/>' + Array.from({ length: 10 }, (_, i) => `<circle cx="${30 + i * 29}" cy="92" r="10" fill="${i === 6 ? '#c5381a' : '#17735d'}" stroke="#f3f8fb" stroke-width="2"/>`).join(''), 'night'), o: ['About 95 times out of 100', 'About 75 times', 'About 36 times'], why: '0.95 times itself, twenty times, is 0.36. This is why long jobs are so much harder than short ones.' },
      { q: 'The report is wrong. Where do you look first?', a: 0, pic: pic('A list of steps with a magnifying glass', at(130, 88, '<rect x="-50" y="-54" width="100" height="108" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/><path stroke="#9fb4c5" stroke-width="5" d="M-34 -34h68M-34 -14h52M-34 6h62M-34 26h44"/>') + '<circle cx="206" cy="66" r="20" fill="#e6f1f9" fill-opacity=".6" stroke="#f3f8fb" stroke-width="5"/><path stroke="#f3f8fb" stroke-width="8" stroke-linecap="round" d="M221 81l18 19"/>', 'night'), o: ['At the record, from the first step on', 'At the last sentence of the report', 'You ask the agent what it did wrong'], why: 'The last sentence is only where you noticed it. And if you ask the agent, it’ll make up a reason that sounds good. The record shows what really happened.' },
      { q: 'A tool answers “Error 17”. The agent tries the same thing five times. What would help most?', a: 1, pic: pic('An error message', note(160, 88, 'Error 17', 116) + at(248, 60, checkPic(false, 1.2)), 'night'), o: ['A friendlier agent', 'An error that says: “No power. Switch on the generator first.”', 'Ten tries and not five'], why: 'What the tool says is all that the agent sees. If it says what to do next, the agent can do it.' },
    ])),
    P(`The hundred rovers are drawn by lot, always from the same numbers. We picked a draw that lies close to what you’d calculate. It’s a simple picture: here, any mistake ruins the whole trip, and each step is as hard as the others. Real agents notice some of their mistakes and put them right. The switch “It checks each step” assumes that four out of five are found. The records are made up, but each of these mistakes happens in real life.`, 'source')));
}
function desk() {
  let p = 95, n = 20, check = false; const art = h('div', { class: 'ag-field' }), out = h('div', { class: 'ag-out', style: 'min-height:86px', role: 'status' });
  const draw = () => { const ends = run(p / 100, n, check), here = ends.filter((e) => e === null).length; art.replaceChildren(drawn('art', field(ends, n))); out.replaceChildren(P(`**${here} of 100 arrive.** ${check ? 'Most mistakes are found right away, and they don’t travel along.' : p === 100 ? 'If nothing ever goes wrong, the length doesn’t matter. No agent is that good.' : `If you calculate it, you get ${Math.round(chance(p / 100, n, check) * 100)}: ${(p / 100).toFixed(2)} times itself, ${n} times.`}`, 'ag-verdict')); };
  draw(); return [h('b', { class: 'ag-q', text: 'A hundred rovers set out' }), slider('A single step works', { min: 80, max: 100, value: 95, show: (v) => `${v} times out of 100` }, (v) => { p = v; draw(); }), slider('Steps to the goal', { min: 1, max: MOST, value: 20 }, (v) => { n = v; draw(); }), chips('Does it check?', ['It never checks', 'It checks each step'], 0, (i) => { check = i === 1; draw(); }), art, out];
}
/* the game: find the first wrong step, then say what it was */
function traceGame() {
  return game({ id: 'first-mistake', title: 'The first mistake', how: 'Four trips went wrong. Read each record, the trace, and tap the first step that’s wrong. Then say what happened there. One try each.', start(api) {
    const f = frame(api, RECORDS.length * 2); let n = 0;
    const find = () => { const T = RECORDS[n]; f.part(n * 2 + 1, 'Tap the first step that’s wrong.'); let done = false;
      const rows = T.steps.map(([think, act, see], i) => h('button', { type: 'button', class: 'ag-step', onclick: () => { if (done) return; done = true; const ok = i === T.first; rows.forEach((b, j) => { b.disabled = true; if (j === T.first) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); }); if (ok) { f.good(); f.add(1); } else f.bad(); f.say(`${ok ? 'That’s the one.' : i > T.first ? 'It was already wrong before that.' : 'This step is still fine.'} ${T.says}`); f.next('What happened there?', why); } }, h('i', { text: String(i + 1) }), h('span', {}, h('span', { class: 't', text: think }), code(act), h('span', { class: 's', text: see }))));
      f.show(h('div', { class: 'ag-case' }, h('b', { text: 'The order' }), P(T.order), h('b', { text: 'What came of it' }), P(T.end)), h('div', { class: 'ag-steps' }, rows)); };
    const why = () => { const T = RECORDS[n], [think, act, see] = T.steps[T.first]; f.part(n * 2 + 2, 'What went wrong in this step?'); f.show(h('div', { class: 'ag-case' }, P(`“${think}”`), code(act), P(see)), f.ask(CAUSES.map((c, i) => [c, i === T.why]), (ok) => { f.say(`${ok ? 'Yes.' : 'Not quite.'} ${CAUSES[T.why]}.`); if (++n < RECORDS.length) f.next('Next record', find); else f.next('See how you did', () => f.end(RECORDS.length * 2, 'A sharp eye!', 'You can read a record', 'Read the trace from the top, and look for the first step that doesn’t fit the order or the answer just before. Everything after it is only the result.')); })); };
    find();
  } });
}
