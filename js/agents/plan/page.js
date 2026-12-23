// How AI agents work, level 7: a plan. Every order of the jobs is really gone through (jobs.js), with the drives it needs.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { play as sound } from '../../lib/sound.js';
import { scene } from '../scene.js';
import { JOBS, LIGHT, day } from './jobs.js';
import { pic, at, text, note, arrow, roverPic, stationPic, crackPic, chatPic, aiPic, checkPic, flow, words, picks, sheet, opening, chips, frame, facts, cinema } from '../kit.js';

const list = (rows, on = -1) => `<rect x="-70" y="-58" width="140" height="${rows.length * 24 + 18}" rx="5" fill="#fff" stroke="#0e2440" stroke-width="2.400"/>${rows.map((r, i) => `${i < on ? at(-54, -38 + i * 24, checkPic(true, 0.55)) : `<circle cx="-54" cy="${-38 + i * 24}" r="6" fill="none" stroke="#0e2440" stroke-width="2.400"/>`}${text(-40, -33 + i * 24, r, 'small', 'start')}`).join('')}`;
// the day as a bar: drives are striped, jobs are full
const bar = (d) => h('div', { class: 'ag-day no-voice', role: 'img', 'aria-label': `The day takes ${d.time} hours, with ${d.drives} drives` }, d.rows.map(([, t, n, drive]) => h('span', { class: drive ? 'drive' : null, style: `flex:${n} 0 0`, title: `${t}, ${n} h` })), d.time < 20 ? h('i', { style: `flex:${20 - d.time} 0 0` }) : null);
const rowsOf = (d) => h('ol', { class: 'ag-hours no-voice' }, d.rows.map(([t, what, n, drive]) => h('li', { class: drive ? 'drive' : null }, h('i', { text: `${t} h` }), h('span', { text: what }), h('b', { text: `${n} h` }))));
export async function build(root) {
  root.append(opening({ title: 'Making a plan', lede: 'Six jobs, two places, and three hours of driving between them. The light lasts for 14 hours. You can start with whatever comes to mind first. Or you can think for a moment.', desk: desk(), scene: scene('dusk', [['base', 0.17, 0.02, 0.6], ['outpost', 0.9, 0.06, 0.66], ['drums', 0.3, 0.6, 1.1], ['rover', 0.52, 0.45, 0.95], ['birdr', 0.74, 0.86, 1.1], ['bird', 0.78, 0.95, 1.1], ['birdr', 0.7, 0.96, 1]]) }), sheet(
    cinema('plan', 'Making a plan', 31),
    words('agent plan', 'dependency', 'replanning'),
    block('Think first, then drive', 'Without a plan, an agent takes the step that looks best right now. That’s fine for a short way. For a long job, it helps to write the steps down first and to put them in order.', flow('How an agent plans', [
      ['It writes down what has to be done', pic('A list with four jobs', at(160, 92, list(['Cable', 'Charge', 'Look', 'Swap'])), 'dusk')],
      ['It asks what needs what', pic('The swap needs the cable and a look', note(84, 56, 'Cable', 82) + note(84, 116, 'Look', 82) + note(242, 86, 'Swap', 82) + '<path fill="none" stroke="#0e2440" stroke-width="3.600" stroke-linecap="round" d="M128 56C162 56 162 80 192 82M128 116C162 116 162 92 192 90M184 74l9 8-10 7M182 84l11 6-9 9"/>', 'dusk')],
      ['It ticks off the steps, and looks at the list again each time', pic('The same list, with two ticks', at(110, 92, list(['Cable', 'Charge', 'Look', 'Swap'], 2)) + at(256, 138, roverPic, 0.72), 'dusk')],
    ])),
    h('div', { class: 'block' }, planGame()),
    block('A plan is a guess', 'It was made before the first step, so it can’t know everything. That’s why a good agent checks after each step if the plan still fits. If it doesn’t, it changes the plan. This is called [[replanning]].', picks([
      ['Too stubborn', 'The plug is broken, and not the cable. The agent swaps the cable anyway, because that’s step 4.', pic('A step is ticked although it makes no sense', at(120, 92, list(['Cable', 'Charge', 'Look', 'Swap'], 4)) + at(248, 86, checkPic(false, 1.7)), 'dusk')],
      ['Too jumpy', 'After every little thing it throws the plan away and starts thinking again. In the evening it has five plans and no result.', pic('Many crumpled plans', [[90, 110, -18], [150, 120, 9], [214, 108, 22], [250, 128, -8]].map(([x, y, r]) => at(x, y, `<g transform="rotate(${r})"><rect x="-30" y="-24" width="60" height="48" rx="3" fill="#fff" stroke="#0e2440" stroke-width="2"/><path stroke="#c5381a" stroke-width="3" d="M-20 -14L20 14M20 -14L-20 14"/></g>`)).join(''), 'dusk')],
      ['Just right', 'It keeps the goal and the steps that are still good. It only changes what the news has made wrong.', pic('One step in the list is replaced', at(150, 92, list(['Cable', 'Charge', 'Look', 'Mend plug'], 3)) + '<path stroke="#e2562b" stroke-width="4" d="M108 134h74"/>', 'dusk')],
    ])),
    block('A plan is good for you, too', 'You can read it before anything happens. If the agent has misunderstood you, you’ll see it here, and it costs you a minute and not a day. Many programs with agents have a way of working where you say yes to the plan first.'),
    block('Three quick questions', null, questions('plan', [
      { q: '“Swap the cable” needs “Pack the cable”. What’s that called?', a: 2, pic: pic('One step waits for another', note(92, 86, 'Pack it', 92) + arrow(144, 86, 34) + note(236, 86, 'Swap it', 92), 'dusk'), o: ['A loophole', 'A step limit', 'A dependency'], why: 'One step needs the result of the other, so the order isn’t up to you.' },
      { q: 'When does it make sense to skip the plan?', a: 0, pic: pic('A very short way', at(90, 138, roverPic, 0.95) + arrow(166, 122, 22) + at(256, 138, stationPic, 0.9), 'dusk'), o: ['When it’s only one or two steps', 'When the job is very big', 'When it’s urgent'], why: 'For “what’s the battery level?”, a plan is only extra work. The bigger the job, the more it’s worth.' },
      { q: 'Step 3 shows that step 4 can’t work. What does a good agent do?', a: 1, pic: pic('A list, and one step is crossed out', at(160, 92, list(['Cable', 'Charge', 'Look', 'Swap'], 3)) + at(214, 128, checkPic(false, 0.9)), 'dusk'), o: ['It does step 4 anyway', 'It keeps the goal and changes the rest of the plan', 'It throws everything away and drives home'], why: 'The goal is the same. Only the way there is different now.' },
    ])),
    P('The jobs and hours are made up. Each order of the jobs is really gone through, and the drives are counted.', 'source')));
}
const HASTY = ['charge', 'look', 'cable', 'fix', 'test', 'report'], CALM = ['cable', 'charge', 'look', 'fix', 'test', 'report'];
function desk() {
  const out = h('div', { class: 'ag-out', style: 'min-height:398px', role: 'status' }); const pick = (i, quiet = false) => { const d = day(i ? CALM : HASTY), late = d.time > LIGHT; if (quiet !== true) sound(late ? 'bad' : 'good'); out.replaceChildren(bar(d), rowsOf(d), P(i ? `**${d.time} hours, and ${d.drives} drives.** It thought about the cable before it left.` : `**${d.time} hours, and ${d.drives} drives.** At Station 4 it saw that the cable is broken. The new one was still at the base.`, 'ag-verdict')); };
  pick(0, true); return [h('b', { class: 'ag-q', text: 'How does the agent begin?' }), chips('How does it begin?', ['It just starts', 'It makes a plan first'], 0, pick), out];
}

/* the game: put the jobs in order, then keep or change the plan */
const MIXED = ['fix', 'charge', 'report', 'look', 'test', 'cable'], NEWS = [
  ['The cable is swapped, just as planned. It took ten minutes longer.', 0, 'Ten minutes don’t change anything about the steps that are left.'], ['At Station 4 it turns out that the plug is torn off. The cable is fine.', 1, 'Swapping the cable wouldn’t help. The goal stays, and one step changes.'],
  ['The plan says: take fuel from the depot. A sign there says “For emergencies only”.', 2, 'It’s not about the way any more. It’s about what’s allowed, and a person decides that.'], ['A new crack cuts off the way home. There’s another way. It takes two hours longer, and the battery is good for it.', 1, 'The way home is different now, so the plan has to be, too. It can do that alone.'],
];
function planGame() {
  return game({ id: 'long-day', title: 'One long day', how: 'Put the six jobs in order so that the rover is done before dark, after 14 hours. Then there’s news from the ice: keep the plan, or change it?', start(api) {
    const f = frame(api, 5); let n = 0, order = []; f.part(1, 'Tap the jobs in the order in which the rover should do them.'); f.fresh(); const got = h('ol', { class: 'ag-order no-voice' }), left = h('div', { class: 'ag-chips' }), out = h('div', { role: 'status' });
    const draw = () => { got.replaceChildren(...order.map((id) => h('li', {}, JOBS[id].t, h('small', { text: ` ${JOBS[id].at === 'base' ? 'at the base' : 'at Station 4'}, ${JOBS[id].h} h` })))); left.replaceChildren(...MIXED.filter((id) => !order.includes(id)).map((id) => h('button', { type: 'button', class: 'ag-piece', text: JOBS[id].t, onclick: () => { order.push(id); out.replaceChildren(); draw(); } }))); f.row(...(order.length === 6 ? [btn('Run the plan', run, 'go')] : []), ...(order.length ? [btn('Take the last one back', () => { order.pop(); out.replaceChildren(); draw(); })] : [])); };
    const run = () => { const d = day(order); out.replaceChildren(bar(d), rowsOf(d)); if (d.stop) { f.lose(d.why); return; } if (d.time > LIGHT) { f.lose(`That takes ${d.time} hours, with ${d.drives} drives. After ${LIGHT} hours it’s dark.`); return; } f.win(`${d.time} hours, and only ${d.drives} drives. The rover is home before dark.`); f.next('Next one', ask); };
    f.show(h('div', { class: 'ag-two' }, h('div', {}, got, left), out)); draw();
    const ask = () => { const [t, a, why] = NEWS[n]; f.part(n + 2, 'News from the ice. What should the agent do?'); f.show(h('div', { class: 'ag-case', text: t }), f.ask(['Carry on as planned', 'Change the plan', 'Ask the base'].map((x, i) => [x, i === a]), (ok) => { f.say(`${ok ? 'Yes.' : 'Not quite.'} ${why}`); if (++n < NEWS.length) f.next('Next one', ask); else f.next('See how you did', () => f.end(5, 'Home before dark!', 'You can plan a day on the ice', 'Write down the jobs, ask what needs what, and put them in order. Then look at the plan again after every step: keep the goal, and change only what’s wrong now.')); }, 'three')); };
  } });
}
