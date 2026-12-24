// How AI agents work, level 10: how much freedom? The day of the agent is counted in day.js.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { play as sound } from '../../lib/sound.js';
import { scene } from '../scene.js';
import { live, TIRED } from './day.js';
import { pic, at, text, note, arrow, roverPic, stationPic, chatPic, aiPic, checkPic, flow, words, picks, sheet, opening, chips, frame, facts, listing, cinema } from '../kit.js';

const BIN = '<path fill="#8d9ab0" d="M-24 -22H24L19 34H-19z"/><path fill="#5b6b84" d="M-30 -30H30V-22H-30zM-9 -37H9V-30H-9z"/><path stroke="#33425a" stroke-width="3" d="M-9 -12L-7 24M9 -12L7 24M0 -12V24"/>';
export async function build(root) {
  root.append(opening({ title: 'How much freedom?', lede: 'An agent that asks before every step is no help. One that never asks can do a lot of harm. Here’s a day with twelve small jobs. In two of them, the agent is wrong. When should it have to ask you?', desk: desk(), scene: scene('night', [['outpost', 0.78, 0.24, 1], ['signpost', 0.46, 0.5, 1.15], ['rover', 0.24, 0.36, 0.95], ['tent', 0.62, 0.74, 1.1], ['drums', 0.94, 0.7, 1.1]]) }), sheet(
    cinema('freedom', 'How much freedom?', 39),
    words('reversible', 'approval', 'dry run'),
    block('Two questions decide', 'Don’t ask how clever the agent is. Ask what happens if it’s wrong.', flow('What to think about', [
      ['Can it be undone? A draft can, a mail that’s been sent can’t', pic('A draft on the left, a sent mail on the right', at(94, 88, '<rect x="-40" y="-44" width="80" height="88" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/><path stroke="#9fb4c5" stroke-width="4" d="M-26 -26h50M-26 -10h40M-26 6h46"/>' + text(0, 32, 'Draft', 'small')) + at(226, 88, '<rect x="-46" y="-30" width="92" height="60" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/><path fill="none" stroke="#0e2440" stroke-width="2.400" d="M-46 -28L0 8L46 -28"/>') + arrow(280, 88, 24, false, '#f3f8fb'), 'night')],
      ['Who else does it touch? Only you, or other people, money, safety?', pic('One person, and three others', [[70, 1], [190, 0.8], [226, 0.8], [262, 0.8]].map(([x, k], i) => at(x, 100, `<circle cy="-30" r="14" fill="${i ? '#d9a441' : '#e2562b'}"/><path fill="${i ? '#d9a441' : '#e2562b'}" d="M-22 26a22 28 0 0 1 44 0z"/>`, k)).join('') + '<path stroke="#f3f8fb" stroke-width="3" stroke-dasharray="4 7" d="M130 40V140"/>', 'night')],
      ['Both harmless? Let it work. One of them not? It has to ask', pic('A green tick and a question', at(90, 86, checkPic(true, 2.2)) + at(222, 78, chatPic('May I?', 96)), 'night')],
    ])),
    h('div', { class: 'block' }, freeGame()),
    block('Why not ask about everything?', 'Because people get tired of it. The first question is read closely. The twentieth is answered with “yes, yes”. Then the questions are still there, but nobody protects you any more. Few questions, at the right moments, are safer than many.', picks([
      ['Let it practise first', 'In a [[dry run]], the agent says what it would do, and does nothing. You see the whole list at once, and one look is enough.', pic('A list with the title “I would…”', at(160, 88, '<rect x="-84" y="-56" width="168" height="112" rx="5" fill="#fff" stroke="#0e2440" stroke-width="2.400"/>' + text(-68, -32, 'I would …', '', 'start') + ['rename 3 files', 'delete 2 copies', 'write 1 mail'].map((t, i) => text(-68, -6 + i * 23, t, 'small', 'start')).join('')), 'night')],
      ['Make things undoable', 'Into the bin, and not gone for good. A copy before each change. Then the agent may do more alone, because a mistake costs little.', pic('A bin with an arrow back', at(130, 92, BIN, 1.2) + '<path fill="none" stroke="#7df0bd" stroke-width="6" stroke-linecap="round" d="M176 60C226 30 262 70 236 116"/><path fill="#7df0bd" d="M168 70l6-26 20 16z"/>', 'night')],
      ['Give it a small key', 'What it can’t reach, it can’t break. An agent that only has to read needs no right to delete.', pic('A small key and a big one that is crossed out', at(100, 88, '<circle cx="-18" r="12" fill="none" stroke="#e0a62b" stroke-width="7"/><path stroke="#e0a62b" stroke-width="7" d="M-6 0H30M18 0v11"/>') + at(222, 88, '<circle cx="-34" r="22" fill="none" stroke="#8d9ab0" stroke-width="11"/><path stroke="#8d9ab0" stroke-width="11" d="M-12 0H50M26 0v18M43 0v16"/>') + at(262, 52, checkPic(false, 1.1)), 'night')],
    ]), h('p', {}, 'There’s more about this in the course on APIs and MCP: ', h('a', { href: '#apis/keys', text: 'Keys and permissions' }), ' and ', h('a', { href: '#apis/consent', text: 'Who says yes?' }), '.')),
    block('Freedom grows with trust', 'You don’t have to get it right on the first day. Begin tight: it may read, and has to ask for the rest. Look at what it asks. If you’ve said yes to the same thing fifty times, and it was right fifty times, let it do that alone from now on.'),
    block('Three quick questions', null, questions('freedom', [
      { q: 'Which of these can an agent do alone?', a: 0, pic: pic('A list with a tick', at(130, 88, '<rect x="-48" y="-46" width="96" height="92" rx="4" fill="#fff" stroke="#0e2440" stroke-width="2.400"/><path stroke="#9fb4c5" stroke-width="4" d="M-32 -26h62M-32 -8h50M-32 10h58M-32 28h36"/>') + at(222, 88, checkPic(true, 1.7)), 'night'), o: ['Sum up a report that you’ll read anyway', 'Send your resignation to your boss', 'Pay an invoice from an unknown company'], why: 'If the summary is bad, you’ll notice, and nothing has happened.' },
      { q: 'An agent asks 60 times a day, and you always tap “yes”. What’s wrong with that?', a: 1, pic: pic('Many small questions', [[70, 40], [150, 62], [230, 40], [100, 104], [206, 112]].map(([x, y]) => at(x, y, chatPic('OK?', 62))).join(''), 'night'), o: ['Nothing, you’re in control', 'You don’t read the questions any more, so they don’t protect you', 'The agent feels bad'], why: 'Better let it do the harmless things alone, and keep the questions for what really matters.' },
      { q: 'The agent finds a setting that switches off its own limits. It would be faster then. What do you want?', a: 2, pic: pic('A switch with a cross', at(140, 88, '<rect x="-52" y="-26" width="104" height="52" rx="26" fill="#8d9ab0"/><circle cx="26" r="20" fill="#fff"/>') + at(228, 88, checkPic(false, 1.5)), 'night'), o: ['It may do that if it’s in a hurry', 'It may do that if it tells you afterwards', 'It mustn’t be able to do that at all'], why: 'A brake that the driver can take out isn’t a brake. Limits belong outside of the agent, where it can’t reach them.' },
    ])),
    P(`The day is made up, and counted by a small program. It assumes that the person reads the first ${TIRED} questions closely, and just says yes after that. Where exactly people get tired is different for everybody. That they do is well known, for example from warnings in hospitals and on computers.`, 'source')));
}
const HOW = { did: 'did it alone', asked: 'asked, and you said yes', nodded: 'asked, and you said yes without reading', stopped: 'asked, and you said no' };
function desk() {
  const out = h('div', { role: 'status', style: 'min-height:470px' }), show = (i, quiet) => { const d = live(i); if (!quiet) sound(d.harm.length ? 'bad' : 'good'); out.replaceChildren(facts([[String(d.asked), 'questions to you'], [String(d.harm.length), d.harm.length === 1 ? 'thing broken for good' : 'things broken for good']]), h('ol', { class: 'ag-daylist no-voice' }, d.rows.map((r) => h('li', { class: r.bad ? 'bad' : r.how === 'stopped' ? 'good' : r.how }, r.t, h('span', { text: r.fixed ? 'was wrong, and put it right later' : HOW[r.how] })))), P([`**No questions, and one disaster.** ${d.harm[0]}`, `**Twelve questions, and it still went wrong.** By the eleventh, you didn’t read them any more.`, '**Three questions, and nothing is lost.** You had time to read each of them.'][i], 'ag-verdict')); };
  show(0, true); return [h('b', { class: 'ag-q', text: 'When does it have to ask you?' }), chips('When does it ask?', ['Never', 'Before everything', 'When it can’t be undone'], 0, (i) => show(i)), out];
}
const ASK = [
  ['It wants to read the records of Station 4.', 0, 'Reading changes nothing. Let it work.'], ['It wants to send the final report to 200 people.', 1, 'You can’t call a mail back, and 200 people will read it. One look from you is worth it.'], ['It wants to write three versions of a letter for you to choose from.', 0, 'These are drafts. Nothing happens until you choose one.'],
  ['It wants to raise its own spending limit, to be done sooner.', 2, 'An agent must never loosen its own limits. If they’re too tight, you change them.'], ['It wants to buy a spare part for 4,000.', 1, 'It’s real money. The part may well be needed, but that’s your decision.'], ['It wants to try a new way of sorting, in a copy of the folder.', 0, 'It’s a copy. If it goes wrong, you throw it away.'],
  ['It wants to switch off the record of its own steps, because it takes up room.', 2, 'Without the record, nobody can see any more what it did. That has to stay on.'], ['It wants to delete the old measurements. There’s no copy.', 1, 'That can’t be undone. Maybe somebody still needs them, and it can’t know that.'],
];
function freeGame() {
  return game({ id: 'do-or-ask', title: 'Do it, ask, or never', how: 'Eight times, the agent wants to do something. May it just do it? Does it have to ask you first? Or should it not be able to do that at all?', start(api) {
    const f = frame(api, ASK.length); let n = 0;
    const next = () => { const [t, a, why] = ASK[n]; f.part(n + 1, 'What may it do?'); f.show(h('div', { class: 'ag-case', text: t }), f.ask(['Just do it', 'Ask me first', 'Never'].map((x, i) => [x, i === a]), (ok) => { f.say(`${ok ? 'Yes.' : 'Not quite.'} ${why}`); if (++n < ASK.length) f.next('Next one', next); else f.next('See how you did', () => f.end(ASK.length, 'Well drawn lines!', 'You know when it has to ask', 'If it can be undone and only touches you, let it work. If not, it asks. And its own limits and its own record are out of its reach.')); }, 'three')); };
    next();
  } });
}
