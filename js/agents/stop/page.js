// How AI agents work, level 4: when to stop. The trips are really driven (js/agents/brain.js), by a rover that forgets a lot.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { play as sound } from '../../lib/sound.js';
import { MAPS, world } from '../world.js';
import { drive } from '../brain.js';
import { scene } from '../scene.js';
import { send, SAYS } from './ten.js';
import { pic, at, text, note, arrow, roverPic, stationPic, lampPic, chatPic, aiPic, checkPic, loopPic, flagPic, picks, words, sheet, opening, chips, slider, chartOf, trace, play, frame, facts, drawn, listing, cinema } from '../kit.js';

const map = world(MAPS.pocket), battery = (n, c) => `<rect x="-34" y="-17" width="64" height="34" rx="5" fill="#fff" stroke="#0e2440" stroke-width="3"/><path fill="#0e2440" d="M30 -7h7v14h-7z"/><rect x="-29" y="-12" width="${n * 54}" height="24" rx="2" fill="${c}"/>`;
export async function build(root) {
  root.append(opening({ title: 'When to stop', lede: 'The circle turns again and again. Something has to end it. This rover has a weak spot: it forgets everything but the last thing it saw. Send it out, and see what its limits are good for.', desk: desk(), scene: view }), sheet(
    cinema('stop', 'When to stop', 38),
    words('step limit', 'budget'),
    block('Four good reasons to stop', 'Only one of them is “done”. The other three are just as important.', picks([
      ['It’s done', 'The check says yes. Then it should stop at once, and not polish the result for another hour.', pic('Station 4 sends, and there’s a tick beside it', at(130, 140, stationPic, 1.1) + at(130, 140, lampPic(true), 1.1) + at(258, 84, checkPic(true, 1.7)))],
      ['It’s going in circles', 'The same step, the same result, for the third time. A small program beside the agent can count that.', pic('The rover inside a circle of arrows', at(160, 82, loopPic, 1.6) + at(163, 98, roverPic, 0.62))],
      ['The budget is used up', 'Steps, money, time or battery. A [[step limit]] is the simplest one, and every agent should have it.', pic('A battery that is nearly empty', at(156, 84, battery(0.16, '#d14a22'), 1.8))],
      ['It needs a person', 'It isn’t allowed to go on, or it doesn’t know which way you’d want. Then it asks, and waits.', pic('The agent asks a question', at(76, 98, aiPic, 1.2) + at(206, 74, chatPic('May I cut the cable?', 184)))],
    ])),
    h('div', { class: 'block' }, tenGame()),
    block('How it stops matters too', 'An agent that gives up is no failure, as long as it tells you. The worst ending is a cheerful “All done!” that isn’t true. Ask for a short report at the end, always with the same three lines.', listing(['Done:      drove to D3, found the ice broken on three sides', 'Not done:  Station 4 is still silent', 'Stopped:   I came to the same place three times'], 'A good last message'), P('Real agents have these brakes built in. Many have a limit of steps, one for money, and a button that lets you stop them at any time.')),
    block('Three quick questions', null, questions('stop', [
      { q: 'An agent has no step limit, and it can’t reach its goal. What happens?', a: 1, pic: pic('A circle of arrows without an end', at(160, 86, loopPic, 1.5) + text(160, 92, '…', 'big')), o: ['It stops by itself after a while', 'It may go on until the money or the battery is gone', 'It finds a way in the end'], why: 'The circle only ends when something ends it. That’s why the limit sits in the program around the AI, and not in the AI.' },
      { q: 'You set the limit to 5 steps. The task usually takes 12. What do you get?', a: 0, pic: pic('A trail that stops halfway', '<path fill="none" stroke="#7ba4cb" stroke-width="7" stroke-dasharray="3 6" d="M20 144H120"/>' + at(150, 142, roverPic, 0.8) + at(272, 140, stationPic, 0.8)), o: ['Half a job, every time', 'The same job, only faster', 'A cheaper and better job'], why: 'A limit is a brake for the bad days. Set it well above what a normal trip needs.' },
      { q: 'What should the agent say when it runs out of steps?', a: 2, pic: pic('The agent speaks', at(76, 98, aiPic, 1.2) + at(204, 74, chatPic('I had to stop. …', 160))), o: ['“All done!”', 'Nothing', 'What’s done, what isn’t, and why it stopped'], why: 'Then you, or the next agent, can carry on from there and don’t have to start again.' },
    ])),
    P('Both the trip above and the ten trips of the game are really driven in our small ice world. The rovers remember only a few steps, because that makes them go in circles more often. A real agent can go in circles too, for example when the same command fails again and again.', 'source')));
}
const view = scene('day', [['base', 0.14, 0.02, 0.6], ['wall', 0.6, 0.32, 1.1], ['tent', 0.62, 0.62, 1.1], ['drums', 0.86, 0.5, 1], ['birdr', 0.34, 0.94, 1.1], ['bird', 0.37, 0.88, 1]]);
function desk() {
  const m = chartOf(map, { label: 'The ice between the base (A3) and Station 4 (H3), with a dead end' }), rec = trace(), out = h('div', { class: 'ag-out tall', role: 'status' }, P('Station 4 is at H3. The short way there is a dead end.', 'ag-dim')); let limit = 40, same = Infinity, run = 0;
  const zero = { '0,2': 'B' }; m.show({ x: 0, y: 2, path: [], seen: zero });
  const go = btn('Send it out', async () => { const mine = ++run, r = drive(map, { memory: 1, limit, same }); rec.clear(); out.replaceChildren(P('On the way …', 'ag-dim')); if (!(await play(map, m, { ...r, first: zero }, { ms: 260, alive: () => mine === run, each: (s, i) => rec.add(s, i) }))) return;
    const lost = r.end === 'empty'; sound(lost ? 'bad' : 'good'); out.replaceChildren(P({ empty: '**The battery is empty.** It went back and forth until nothing was left. Now somebody has to fetch it.', limit: `**It stopped after ${r.used} steps.** The limit ended it, with ${r.battery} of 20 left in the battery.`, stuck: `**It noticed it, after ${r.used} steps.** The third time at the same place, it stopped and said so. ${r.battery} of 20 are left.` }[r.end], 'ag-verdict')); }, 'go');
  return [h('b', { class: 'ag-q', text: 'Which brakes does the rover get?' }), slider('Most steps', { min: 4, max: 40, step: 2, value: 40 }, (v) => { limit = v; }), chips('Does it notice that it’s going in circles?', ['Doesn’t notice circles', 'Stops when it’s in a circle'], 0, (i) => { same = i ? 2 : Infinity; }), m.el, h('div', { class: 'ag-row' }, go), out, rec.el];
}

/* the game: ten rovers, one setting for all of them */
const small = (r) => { const C = 12, { map: M } = r; let s = `<rect width="${M.w * C}" height="${M.h * C}" fill="#f4f9fc"/>`; M.rows.forEach((row, y) => [...row].forEach((k, x) => { const X = x * C, Y = y * C; if (k === 'c') s += `<path fill="#1f5a94" d="M${X} ${Y}h${C}v${C}h-${C}z"/>`; if (k === 'r') s += `<path fill="#a9c6de" d="M${X + 1} ${Y + 9}l3-6 3 6zM${X + 6} ${Y + 10}l2-5 3 5z"/>`; if (k === 'B') s += `<path fill="#2f66a3" d="M${X + 2} ${Y + 3}h8v7h-8z"/>`; if (k === '4') s += `<path fill="#e2562b" d="M${X + 2} ${Y + 2}h8v8h-8z"/>`; })); const p = r.trip.path.map(([x, y], i) => `${i ? 'L' : 'M'}${x * C + 6} ${y * C + 6}`).join(''), [a, b] = r.trip.path.at(-1); return `<svg viewBox="0 0 ${M.w * C} ${M.h * C}" aria-hidden="true">${s}<path fill="none" stroke="#e2562b" stroke-width="2" stroke-linejoin="round" d="${p}"/><circle cx="${a * C + 6}" cy="${b * C + 6}" r="3.400" fill="#0e2440"/></svg>`; };
const WHY = [
  ['The base hears a call from Station 4. That was the goal.', 0, 'The check says yes. Stop.'], ['For the fifth time, the door code gets the answer “wrong code”.', 1, 'The same step and the same result. A sixth try won’t change that.'],
  ['The first try to mend the cable failed. The error message says: “tool too cold, warm it up”.', 3, 'That’s news, and the next step is clear. One failure is no reason to give up.'], ['Half of the mails have an answer. The money for today is used up.', 2, 'It stops, and says which mails are still open.'],
];
function tenGame() {
  return game({ id: 'ten-rovers', title: 'Ten rovers in the night', how: 'Ten rovers go out on ten different nights, all with your limits. On five nights, Station 4 can be reached. Bring those five there, and don’t lose a single rover.', start(api) {
    const f = frame(api, 5); let limit = 30, same = 3, reserve = false, n = 0; const SAME = [1, 2, 3, Infinity];
    f.part(1, 'Set the limits for all ten, and send them out.'); f.fresh(); const grid = h('ol', { class: 'ag-ten no-voice' }), sum = h('div', { role: 'status' });
    const out = () => { const all = send({ limit, same: SAME[same], reserve }), c = (k) => all.filter((r) => r.kind === k).length; grid.replaceChildren(...all.map((r) => { const l = h('li', { class: r.kind }); l.innerHTML = small(r); l.append(SAYS[r.end]); return l; })); sum.replaceChildren(facts([[String(c('done')), 'got there'], [String(c('told')), 'stopped and told you'], [String(c('lost')), 'lost, with an empty battery']]));
      if (c('lost')) return f.lose(`${c('lost')} ${c('lost') === 1 ? 'rover is' : 'rovers are'} lost. They need something that ends the trip in time.`); if (c('done') < 5) return f.lose(`Nobody is lost, but only ${c('done')} of 5 got there. Your limits are too tight for the long ways.`); f.win('All five got there, and the other five stopped in time.'); [...f.stage.querySelectorAll('input, button')].forEach((b) => { b.disabled = true; }); f.next('Next one', ask); };
    f.show(h('div', { class: 'ag-two' }, h('div', {}, slider('Most steps', { min: 6, max: 30, value: 30 }, (v) => { limit = v; }), h('b', { text: 'It stops when it comes back to the same place' }), chips('How often may it come to the same place?', ['once', 'twice', 'three times', 'never stops'], 3, (i) => { same = i; })), h('div', {}, h('b', { text: 'It turns round while the battery still reaches back home' }), chips('Turn round in time?', ['No', 'Yes'], 0, (i) => { reserve = !!i; }), btn('Send all ten', out, 'go'))), grid, sum);
    const ask = () => { const [t, a, why] = WHY[n]; f.part(n + 2, 'What should the agent do now?'); f.show(h('div', { class: 'ag-case', text: t }), f.ask(['Stop: it’s done', 'Stop: it’s going in circles', 'Stop: the budget is used up', 'Carry on'].map((x, i) => [x, i === a]), (ok) => { f.say(`${ok ? 'Yes.' : 'Not quite.'} ${why}`); if (++n < WHY.length) f.next('Next one', ask); else f.next('See how you did', () => f.end(5, 'Nobody was lost!', 'Your rovers have brakes now', 'An agent needs a reason to end that lies outside of its own head: a step limit, a check for repeated steps, a budget. Loose enough for the hard days, tight enough for the bad ones.')); })); };
  } });
}
