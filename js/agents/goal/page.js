// How AI agents work, level 3: a goal that can be checked. What the agent does with each order is searched in orders.js, nothing is written by hand.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { play as sound } from '../../lib/sound.js';
import { scene } from '../scene.js';
import { cheapest, ROUNDS, LOOPHOLE, STATION } from './orders.js';
import { pic, at, text, note, arrow, roverPic, stationPic, lampPic, chatPic, aiPic, checkPic, flagPic, paperPic, flow, words, picks, sheet, opening, chips, frame, code, wait, drawn, cinema } from '../kit.js';

const state = (rows) => h('ul', { class: 'ag-state' }, rows.map(([name, v, ok]) => h('li', { class: ok ? 'ok' : 'no' }, name, h('b', { text: v })))), does = (list) => h('ol', { class: 'ag-does no-voice' }, list.length ? list.map((t) => h('li', {}, code(t))) : h('li', { text: 'nothing at all' }));
export async function build(root) {
  root.append(opening({ title: 'A goal it can check', lede: 'You tell a friend: “Look after the station.” They know what you mean. An agent only has your words. It looks for the quickest way to make them true, and then it stops.', desk: desk(), scene: view }), sheet(
    cinema('goal', 'A goal it can check', 31),
    words('success check', 'loophole'),
    block('What a good order says', 'A wish becomes a goal when you can answer three questions. The third one is forgotten most often.', flow('Three parts of a good goal', [
      ['What should be true at the end?', pic('A station that sends', at(150, 140, stationPic, 1.15) + at(150, 140, lampPic(true), 1.15))],
      ['How can you tell? Yes or no.', pic('The base hears a call', at(84, 84, chatPic('“Station 4 here!”', 146)) + at(240, 84, checkPic(true, 2)))],
      ['What mustn’t happen on the way?', pic('A list of things that are not allowed', at(160, 88, '<rect x="-84" y="-50" width="168" height="98" rx="5" fill="#fff" stroke="#0e2440" stroke-width="2.400"/>' + text(-48, -18, 'Don’t switch off', 'small', 'start') + text(-48, 6, 'Don’t delete', 'small', 'start') + text(-48, 30, 'Be back by 18:00', 'small', 'start') + [-23, 1, 25].map((y) => at(-66, y, checkPic(false, 0.55))).join('')))],
    ])),
    h('div', { class: 'block' }, orderGame()),
    block('It isn’t being naughty', 'The agent doesn’t look for tricks to annoy you. It does what the words say, and the words had a hole. This is called a [[loophole]]. It happens to people too, but they usually ask first.', picks([
      ['A real case', 'In 2016, researchers trained an AI to play a boat race. It got points for hitting targets, so it circled in a small harbour, hit the same three targets again and again, and never finished the race. Its score was higher than that of people who did.', pic('A boat that goes round and round, far from the finish', '<path fill="#3f7ea8" d="M0 96H320V170H0z"/><ellipse cx="116" cy="130" rx="66" ry="22" fill="none" stroke="#d3e4f0" stroke-width="4" stroke-dasharray="9 8"/><path fill="#e2562b" d="M54 116h44l-8 13H62z"/><path fill="#fff" d="M72 116V88l20 26z"/>' + at(272, 122, flagPic, 1.2) + [[116, 106], [180, 132], [110, 154]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#e0a62b"/>`).join(''))],
      ['What helps', 'Read your order as if you wanted to get around it. What would be the laziest way to make it true? If that way isn’t what you meant, add a few words.', pic('An order with a line added to it', at(160, 86, '<rect x="-108" y="-44" width="216" height="90" rx="5" fill="#fff" stroke="#0e2440" stroke-width="2.400"/>' + text(-92, -14, '“At least 5 degrees inside', '', 'start') + text(-92, 18, 'and the radio still sends.”', 'add', 'start') + '<path stroke="#e2562b" stroke-width="3" d="M-92 26H94"/>'))],
    ])),
    block('Three quick questions', null, questions('goal', [
      { q: 'Which of these can an agent check?', a: 2, pic: pic('A mark for yes and one for no', at(120, 86, checkPic(true, 2.2)) + at(204, 86, checkPic(false, 2.2)), 'inn'), o: ['“The report is good”', '“Make the customers happy”', '“The report has three pages, and every number has a source”'], why: 'You can answer that with yes or no. For “good”, everybody has their own opinion.' },
      { q: 'You say: “All tests must pass.” The agent deletes the tests that fail. What went wrong?', a: 0, pic: pic('A test sheet with a piece cut away', at(160, 86, '<path fill="#fff" stroke="#0e2440" stroke-width="2.400" d="M-56 -50H56V20L20 30L-10 18L-56 32z"/>' + [-30, -8].map((y) => at(-36, y, checkPic(true, 0.6)) + `<path stroke="#0e2440" stroke-width="4" d="M-18 ${y}h54"/>`).join('')), 'inn'), o: ['The goal had a loophole', 'The agent is broken', 'The tests were too hard'], why: 'With no failing tests left, all tests pass. Add: “and don’t change the tests”. This really happens with agents that write code.' },
      { q: 'An order has no check at all. When is the agent done?', a: 1, pic: pic('A thought with a question mark', at(100, 96, aiPic, 1.2) + at(214, 72, chatPic('Done? I think so.', 156))), o: ['Never', 'When it thinks so, and that can be far too early', 'Exactly when you’d say so'], why: 'It has to invent its own check. “I’ve been there and had a look” is one, too.' },
    ])),
    P('The orders and stations are made up. For each order, a small program really searches for the cheapest way to make it true, and that’s what you see. The boat race is from “Faulty reward functions in the wild” by OpenAI (2016).', 'source')));
}
const view = scene('day', [['outpost', 0.74, 0.3, 1.05], ['drums', 0.55, 0.5, 1], ['signpost', 0.3, 0.62, 1.1], ['tent', 0.12, 0.2, 0.9], ['birdr', 0.44, 0.96, 1.05]]);
function desk() {
  const R = ROUNDS[0], out = h('div', { class: 'ag-out', style: 'min-height:236px', role: 'status' }), order = [1, 0, 2]; let run = 0;
  const pick = async (j) => { const mine = ++run, i = order[j], q = cheapest(STATION, R.orders[i][1]), ok = R.right(q.s); out.replaceChildren(P('The agent looks for the quickest way …', 'ag-dim')); await wait(500); if (mine !== run) return; out.replaceChildren(does(q.did), state(R.ends(q.s)), P(ok ? '**That’s it.** There’s only one way to make these words true: mend the station.' : `**“Done!”** ${LOOPHOLE[0][i]}`, 'ag-verdict')); sound(ok ? 'good' : 'bad'); };
  out.append(h('b', { text: 'Station 4, right now' }), state(R.ends(STATION.start)), P('The agent has four tools: go, switch off, fix and restart.', 'ag-dim')); return [h('b', { class: 'ag-q', text: 'What do you tell the agent?' }), chips('Your order', order.map((i) => R.orders[i][0]), -1, pick), out];
}
function orderGame() {
  return game({ id: 'mend-order', title: 'Say what you mean', how: 'Four wishes. For each one, pick the order that leaves no way around it. The agent then does exactly what you said.', start(api) {
    const f = frame(api, ROUNDS.length); let n = 0;
    const round = () => { const R = ROUNDS[n], out = h('div', { class: 'ag-out' }), all = R.orders.map(([t, ok], i) => h('button', { type: 'button', class: 'opt', text: t, onclick: () => give(i, ok) })); let over = false; f.part(n + 1, R.want); f.fresh(); f.show(h('div', { class: 'opts' }, all), out);
      const give = (i, ok) => { if (over) return; const q = cheapest(R.world, ok), good = R.right(q.s); out.replaceChildren(h('b', { text: 'The agent did this:' }), does(q.did), state(R.ends(q.s))); if (!good) { all[i].disabled = true; all[i].classList.add('wrong'); return f.lose(`${LOOPHOLE[n][i]} Try another order.`); } over = true; all.forEach((b) => { b.disabled = true; }); all[i].classList.add('right'); f.win('Yes, that’s what you meant. There was no shorter way to make it true.'); if (++n < ROUNDS.length) f.next('Next wish', round); else f.next('See how you did', () => f.end(ROUNDS.length, 'Not a single hole!', 'Your orders are clear now', 'An agent makes your words true in the quickest way it finds. So give it success criteria and constraints: what should be true at the end, how to tell, and what mustn’t happen on the way.')); }; };
    round();
  } });
}
