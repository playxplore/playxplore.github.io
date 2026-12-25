// How AI agents work, level 8: is it really done? "Done!" is a sentence that the AI writes. The proof comes from somewhere else.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { play as sound } from '../../lib/sound.js';
import { scene } from '../scene.js';
import { STATION } from '../goal/orders.js';
import { pic, at, text, note, arrow, roverPic, stationPic, lampPic, chatPic, aiPic, checkPic, flow, words, picks, sheet, opening, table, frame, code, wait, cinema } from '../kit.js';

export async function build(root) {
  root.append(opening({ title: 'Is it really done?', lede: 'A message comes in from the ice: “Done! Station 4 works again.” That sounds good. But an AI writes “done” when it thinks that it’s done, and it can be wrong about that, just like you.', desk: desk(), scene: scene('dusk', [['outpost', 0.72, 0.2, 1], ['rover', 0.5, 0.42, 1], ['mast', 0.92, 0.6, 1.1], ['drums', 0.18, 0.4, 1.1], ['sledge', 0.28, 0.72, 1.1], ['bird', 0.06, 0.9, 1.1]]) }), sheet(
    cinema('proof', 'Is it really done?', 35),
    words('verification', 'success check'),
    block('Proof comes from outside', 'If you ask the agent whether it’s sure, you ask the same head again. It’ll look at the same things, and mostly say yes. Proof is something that would look different if the work were wrong.', flow('From “I think so” to “it’s true”', [
      ['“I’m sure!” is no proof', pic('The agent says that it is sure', at(80, 98, aiPic, 1.2) + at(204, 74, chatPic('Yes, I’m sure!', 134)), 'dusk')],
      ['Looking at it helps a little', pic('The rover looks at the station', at(76, 138, roverPic, 0.85) + at(240, 138, stationPic, 1) + '<path fill="#9fd3f5" opacity=".55" d="M94 92L196 98L94 98z"/>', 'dusk')],
      ['Trying it out is proof', pic('A call arrives at the base', at(90, 138, stationPic, 1) + at(90, 138, lampPic(true), 1) + at(238, 72, chatPic('“Hello, base!”', 124)), 'dusk')],
    ])),
    h('div', { class: 'block' }, proofGame()),
    block('Which check for which work?', 'The best check is one that a program can do, again and again, and that doesn’t care who did the work.', table('Kinds of checks', ['The work', 'A weak check', 'A good check'], [
      ['A program was changed', 'The AI reads its own code again.', 'The tests run, and the page is opened in a browser.'],
      ['A report was written', '“The text sounds good.”', 'Every number is looked up in its source.'],
      ['A mail was sent', 'The AI remembers sending it.', 'It’s in the folder “Sent”, with the right address.'],
      ['A room was booked', '“The form had no errors.”', 'The confirmation with its number has arrived.'],
    ])),
    block('And if no program can check it?', 'Then a second pair of eyes helps. That can be a person. It can also be a second AI that hasn’t seen how the work was done, and that’s asked to look for mistakes. It finds more than the first one, because it isn’t attached to the result. But it can be wrong, too. For important things, a person has the last look.', picks([
      ['The builder', '“Mend the radio at Station 4.” It knows its own way and believes in it.', pic('An AI with a wrench', at(130, 88, aiPic, 1.5) + '<path fill="#6d8299" d="M196 118l34-40a14 14 0 1 1 11 9l-34 40z"/>', 'dusk')],
      ['The checker', '“Here’s the station. Find out if it really works, and look for what’s wrong.” It starts with fresh eyes.', pic('An AI with a magnifying glass', at(130, 88, aiPic, 1.5) + '<circle cx="222" cy="78" r="20" fill="#e6f1f9" stroke="#0e2440" stroke-width="5"/><path stroke="#0e2440" stroke-width="8" stroke-linecap="round" d="M237 93l18 19"/>', 'dusk')],
    ])),
    block('Three quick questions', null, questions('proof', [
      { q: 'The agent writes: “I’ve run all tests, and everything is green.” How do you know?', a: 2, pic: pic('A chat bubble with ticks', at(90, 98, aiPic, 1.2) + at(212, 74, chatPic('All green!', 116)), 'dusk'), o: ['An AI doesn’t lie, so it’s true', 'You ask it to promise', 'You look at the output of the test program itself'], why: 'The sentence comes from the AI, the output comes from the program. AIs do sometimes report a test that never ran, without meaning any harm.' },
      { q: 'Which one is a real proof that the heater works?', a: 1, pic: pic('A thermometer', at(160, 86, '<rect x="-13" y="-58" width="26" height="92" rx="13" fill="#fff" stroke="#0e2440" stroke-width="3"/><circle cy="42" r="20" fill="#e2562b" stroke="#0e2440" stroke-width="3"/><path stroke="#e2562b" stroke-width="10" d="M0 40V-18"/>'), 'dusk'), o: ['The agent has turned the switch', 'The thermometer goes up', 'The manual says that it should work now'], why: 'The switch is what was done. The thermometer shows what came of it.' },
      { q: 'When should the check be decided?', a: 0, pic: pic('A list, and a check mark before the start', note(96, 86, 'Check', 96) + arrow(152, 86, 30) + note(240, 86, 'Work', 90), 'dusk'), o: ['Before the work starts', 'When the work is finished', 'Only if something looks wrong'], why: 'Afterwards, it’s tempting to pick a check that the work happens to pass. It’s the same thing as the goal from level 3.' },
    ])),
    P('Station 4 above is a small program with a cable, a radio and an alarm. The answer on the radio really depends on what was done to it.', 'source')));
}

/* the message from the ice. The station is the one from level 3: a mended cable is not enough, the radio has to be started again */
function desk() {
  const act = (n) => STATION.acts.find(([x]) => x.startsWith(n)); let s; const log = h('ol', { class: 'ag-trace no-voice', tabindex: 0, 'aria-label': 'What was done', style: 'height:auto;min-height:166px' }), out = h('div', { class: 'ag-out', style: 'min-height:150px', role: 'status' }), row = h('div', { class: 'ag-row' }); let k = 0;
  const did = (a, see, cls) => log.append(h('li', {}, h('i', { text: String(++k) }), h('div', { class: cls }, code(a), h('span', { class: 's', text: see })))), doIt = (n) => { s = { ...s, ...act(n)[3](s) }; }, hear = () => (s.sending ? ['“Station 4 here, hello base!”', 'good'] : ['Nothing. Only noise.', 'bad']);
  const start = () => { s = { ...STATION.start }; k = 0; log.replaceChildren(); doIt('go'); did('go("Station 4")', 'You’re at Station 4.'); doIt('fix'); did('fix("antenna cable")', 'The new cable is in.'); out.replaceChildren(h('div', { class: 'ag-case' }, P('**The agent writes:** “Done! Station 4 works again.”'))); row.replaceChildren(btn('Believe it', believe), btn('Ask: are you sure?', sure), btn('Listen on the radio', listen, 'go')); };
  const say = (t, ok) => { sound(ok ? 'good' : 'bad'); out.replaceChildren(P(t, 'ag-verdict')); };
  const believe = () => { say('**You close the case.** On Friday somebody notices that Station 4 is still silent. Three days are lost.'); row.replaceChildren(btn('Start over', start, 'go')); }, sure = () => { say('**“Yes, I’m sure! I put in the new cable myself.”** That’s true. But it doesn’t say if anybody can hear the station.'); row.replaceChildren(btn('Listen on the radio', listen, 'go')); };
  const listen = async () => { row.replaceChildren(); const [t, c] = hear(); did('listen("channel 7")', t, c); say('**Silence.** The cable is new, but the radio is still off. Now the agent has news, and it takes another round.'); await wait(1500); if (!log.isConnected || k !== 3) return; doIt('restart'); did('restart("radio")', 'The radio is starting.'); await wait(1200); if (!log.isConnected || k !== 4) return; const [t2, c2] = hear(); did('listen("channel 7")', t2, c2); say('**Now it’s done.** And you don’t have to believe anybody: you’ve heard it.', true); row.replaceChildren(btn('Once more', start)); };
  start(); return [h('b', { class: 'ag-q', text: 'A message from Station 4' }), log, out, row];
}

/* the game: which check proves it? */
const CLAIMS = [
  ['“I’ve mended the leak in the fuel tank.”', ['Ask the agent how sure it is', 'Fill the tank and look again in an hour', 'Read the repair manual'], 1, 'If it still leaks, you’ll see it in an hour. The other two would look the same either way.'],
  ['“I’ve translated the safety rules into Norwegian.”', ['Someone who speaks Norwegian reads them', 'Count if there are as many lines as before', 'The agent reads its translation once more'], 0, 'The number of lines can be right, and the words can still be wrong.'],
  ['“The bug on the page is gone.”', ['The code looks much tidier now', 'The agent explains what it changed', 'Do again what went wrong before, and watch'], 2, 'Before, it went wrong every time. If it doesn’t now, the bug is gone.'],
  ['“I’ve saved all 312 photos.”', ['The program ended without an error', 'Count the files in the new folder, and open a few', 'The progress bar was at 100%'], 1, 'Programs also end without an error when they’ve skipped something.'],
  ['“Mira knows that the rover comes at nine.”', ['Mira has answered: “Nine is fine!”', 'The message was written', 'The message was sent'], 0, 'Written isn’t sent, and sent isn’t read. The answer proves all three.'],
  ['“This way over the ice is safe now.”', ['Yesterday it was safe', 'A second AI has the same opinion, from the same photo', 'A probe measures how thick the ice is along the way'], 2, 'Two opinions about one photo are still one photo. The probe measures the ice itself.'],
];
function proofGame() {
  return game({ id: 'show-me', title: 'Show me!', how: 'Six times, an agent says that it’s done. Which check would really show it? One try each.', start(api) {
    const f = frame(api, CLAIMS.length); let n = 0;
    const next = () => { const [t, o, a, why] = CLAIMS[n]; f.part(n + 1, 'How do you find out if it’s true?'); f.show(h('div', { class: 'ag-case', text: t }), f.ask(o.map((x, i) => [x, i === a]), (ok) => { f.say(`${ok ? 'Yes.' : 'Not quite.'} ${why}`); if (++n < CLAIMS.length) f.next('Next one', next); else f.next('See how you did', () => f.end(CLAIMS.length, 'Nobody fools you!', 'You know what a proof is', 'Verify the result: a good check would look different if the work were wrong. Don’t ask the agent if it’s sure. Look at what came of it.')); })); };
    next();
  } });
}
