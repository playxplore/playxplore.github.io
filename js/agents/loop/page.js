// How AI agents work, level 2: look, think, act. The steps are a real trip of our agent (js/agents/brain.js). In the game you're the agent yourself.
import '../words.js';
import { h, P, block, btn } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { game } from '../../lib/game.js';
import { play as sound } from '../../lib/sound.js';
import { MAPS, FULL, world, trip, go, place } from '../world.js';
import { drive } from '../brain.js';
import { scene } from '../scene.js';
import { pic, at, text, note, arrow, roverPic, stationPic, crackPic, chatPic, aiPic, checkPic, loopPic, paperPic, flow, words, picks, sheet, opening, chartOf, frame, code, wait, listing, cinema } from '../kit.js';

const map = world(MAPS.first);
export async function build(root) {
  root.append(opening({ title: 'Look, think, act', lede: 'From the outside, an agent seems to know the way. It doesn’t. It takes one small step, looks at what came back, and thinks again. Go through one trip with it, step by step.', desk: desk(), scene: view }), sheet(
    cinema('loop', 'Look, think, act', 33),
    words('agent loop', 'observation'),
    block('The same circle, every time', 'However big the task is, an agent only ever does these three things. Then it starts again.', flow('One round of the circle', [
      ['It looks: what came back from the last step?', pic('The rover in front of a crack', at(92, 136, roverPic, 1.05) + at(226, 138, crackPic, 1.5) + '<path fill="#9fd3f5" opacity=".5" d="M112 80L250 118L112 96z"/>')],
      ['It thinks: what’s the best next step?', pic('A thought: east is blocked, so north', at(76, 100, aiPic, 1.1) + at(212, 76, chatPic('East is blocked. North!', 190)))],
      ['It acts: it asks for one tool, and a program runs it', pic('A command goes to the rover', note(88, 72, 'go("north")', 126, 'mono') + arrow(160, 72, 40) + at(248, 134, roverPic, 0.9))],
    ])),
    h('div', { class: 'block' }, drivingGame()),
    block('In a program, it’s eight lines', 'The circle isn’t part of the AI. It’s a small program around it. The AI only writes text: a thought, and the name of the tool it wants. The program runs the tool and hands the answer back.', listing(['history = [goal]', 'steps = 0', '', 'while not done(goal) and steps < 60:', '    thought, action = ai(history)', '    result = run(action)', '    history += [thought, action, result]', '    steps += 1'], 'The circle, in Python'), h('p', {}, 'In the course about building AI apps, you can write this circle yourself: ', h('a', { href: '#kitchen/toolloop' }, 'The tool loop'), '.')),
    block('Why so many small steps?', 'You could ask an AI for the whole way at once. It would write you a list of steps, and the list would look good. But it would be a guess, because nobody has looked yet.', picks([
      ['All at once', 'Eight steps, written before the first look. If step three is wrong, the other five are wrong too.', pic('A long list, crossed out from the third line on', at(160, 88, '<rect x="-54" y="-62" width="108" height="124" rx="5" fill="#fff" stroke="#0e2440" stroke-width="2.400"/>' + [0, 1, 2, 3, 4, 5].map((i) => `<path stroke="${i > 1 ? '#b4c3cf' : '#0e2440'}" stroke-width="5" d="M-26 ${-44 + i * 18}h62"/><circle cx="-39" cy="${-44 + i * 18}" r="4" fill="${i > 1 ? '#b4c3cf' : '#0e2440'}"/>`).join('')) + at(222, 78, checkPic(false, 1.2)))],
      ['Step by step', 'Each step can use what the last one showed. A crack is no drama then, but news.', pic('The rover with a trail that goes round a crack', '<path fill="none" stroke="#7ba4cb" stroke-width="7" stroke-dasharray="3 6" d="M20 148C80 148 92 112 146 112S214 128 232 128"/>' + at(130, 146, crackPic, 1.2) + at(236, 128, roverPic, 0.75))],
    ]), P('Researchers tested this in 2022. An AI that wrote down a thought before each action solved more tasks in a text game and a web shop than one that only acted. They called it ReAct, for “reason” and “act”.')),
    block('Three quick questions', null, questions('loop', [
      { q: 'The agent wants to drive north. Who moves the rover?', a: 1, pic: pic('A command and the rover', note(84, 74, 'go("north")', 124, 'mono') + arrow(154, 74, 44) + at(250, 134, roverPic, 0.9)), o: ['The AI does it directly', 'A program that runs the tool the AI asked for', 'Nobody, it’s only a plan'], why: 'The AI writes “go north”. The program around it reads that, moves the rover, and brings the answer back.' },
      { q: 'What does the agent know after a step that it didn’t know before?', a: 0, pic: pic('A new piece of the map', '<path fill="#f4f9fc" stroke="#0e2440" stroke-width="2.400" d="M92 40h136v92H92z"/><path fill="#b9cddc" d="M160 41h67v90h-67z"/>' + at(126, 92, roverPic, 0.44) + arrow(148, 66, 40)), o: ['What the tool sent back', 'Everything about the ice', 'Nothing at all'], why: 'That’s called the [[observation]]. It’s the reason why an agent takes a step and then looks.' },
      { q: 'Step 3 leads to a crack. What does a good agent do?', a: 2, pic: pic('The rover in front of a crack', at(92, 134, roverPic, 1) + at(222, 138, crackPic, 1.5)), o: ['Carry on, because that was the plan', 'Start again from the beginning', 'Think again, with the crack in mind'], why: 'That’s the point of the circle. Every round starts with what’s true now, and not with what was true an hour ago.' },
    ])),
    P('The steps above are the record of a real trip in our small ice world. The agent in it follows simple rules, where a real one asks a language model for each thought. The research is “ReAct: Synergizing Reasoning and Acting in Language Models” by Shunyu Yao and others (2022).', 'source')));
}

/* one trip, in slow motion */
const view = scene('noon', [['base', 0.17, 0.02, 0.6], ['mast', 0.62, 0.5, 1.1], ['outpost', 0.9, 0.06, 0.62], ['birdr', 0.3, 0.86, 1.1], ['bird', 0.34, 0.96, 1.05]], { ride: { from: 0.12, to: 0.8, down: 0.42, size: 0.9 } });
function desk() {
  const r = drive(map), m = chartOf(map, { label: 'The ice between the base (A3) and Station 4 (G1)' }), first = r.first || { '0,2': 'B', '1,2': '.', '0,1': '.', '0,3': '.' }, says = ['Look', 'Think', 'Act'].map((t) => h('li', {}, h('b', { text: t }), h('span', {}))), ring = h('ol', { class: 'ag-ring no-voice', 'aria-live': 'polite' }, says), out = P('', 'ag-dim'); let k = 0, run = 0;
  const path = (i) => [[...map.base], ...r.steps.slice(0, i).map((s) => [s.x, s.y])], show = (i) => { const s = i ? r.steps[i - 1] : null; m.show({ x: s ? s.x : map.base[0], y: s ? s.y : map.base[1], path: path(i), seen: s ? s.seen : first }); view.drive(i / r.used, 420); };
  const set = (i, t) => { says.forEach((l, j) => { l.classList.toggle('on', i === j); if (j > i) l.lastChild.textContent = ''; }); says[i].lastChild.textContent = t; };
  const next = () => {
    const i = Math.floor(k / 3), what = k % 3; if (i >= r.used) { set(0, r.steps.at(-1).see); out.textContent = `It’s there, after ${r.used} rounds of the same circle.`; more.textContent = 'Once more'; k = -1; sound('good'); return false; }
    if (what === 0) set(0, i ? r.steps[i - 1].see : 'A3: the base. Battery 20. Snow all around.'); if (what === 1) set(1, r.steps[i].think); if (what === 2) { set(2, ''); says[2].lastChild.replaceChildren(code(r.steps[i].act)); show(i + 1); } out.textContent = `Round ${i + 1}`; more.textContent = ['Now it thinks', 'Now it acts', 'Now it looks'][what]; return true;
  };
  const tap = () => { run++; if (k === -1) { k = 0; show(0); } next(); if (k !== -1) k++; }, more = btn('', tap, 'go'), auto = btn('Let it run', async () => { const mine = ++run; if (k === -1) { k = 0; show(0); } while (mine === run && more.isConnected && next()) { k++; await wait(620); } });
  show(0); next(); k = 1; return [h('b', { class: 'ag-q', text: 'One trip, in slow motion' }), m.el, ring, h('div', { class: 'ag-row' }, more, auto, out)];
}

/* the game: you're the agent */
const DRIVES = [['first', 'You’re the agent now. You only see the ice right beside you. Bring the rover to Station 4 at G1.'], ['pocket', 'Another night, other ice. Station 4 is at H3. The battery is enough for 20 steps, and rough ice counts double.']];
const NEXT = [
  { q: 'Station 4 is to the east. What’s the best next step?', see: 'You’re at C3. East: a crack. North: snow. South: snow. Station 4 is in the north-east.', o: ['Go east, it’s the shortest way', 'Go north', 'Go south'], a: 1, why: 'North is free, and it brings you closer to the north-east.' },
  { q: 'And here?', see: 'You’re at D3. East: a crack. North: a crack. South: a crack. You came from the west.', o: ['Go back west', 'Try north again, maybe it works this time', 'Stay here and think'], a: 0, why: 'It’s a dead end. Going back isn’t a mistake, it’s what you learned here.' },
];
function drivingGame() {
  return game({ id: 'first-ice', title: 'Be the agent', how: 'Two trips over the ice, and two hard spots. Tap a place next to the rover, or use the buttons. A crack ends the trip, but you may try again.', start(api) {
    const f = frame(api, 4), done = [() => trip1(0), () => trip1(1), () => ask(0), () => ask(1)]; let n = 0; const on = () => { n++; if (n < 4) f.next('Next one', done[n]); else f.next('See how you did', () => f.end(4, 'You drove like a good agent!', 'You brought it there', 'You looked, thought and took one step, again and again. Nobody gave you the way, and you didn’t need it. That’s the agent loop: observe, think, act.')); };
    function trip1(i) {
      const [name, says] = DRIVES[i], M = world(MAPS[name]), m = chartOf(M, { label: 'The ice around you' }), bar = h('i'), power = h('div', { class: 'ag-power', role: 'img' }, bar), see = P('', 'ag-dim'), pad = h('div', { class: 'ag-pad' }); let t, over = false; f.part(i + 1, says); f.fresh();
      const seen = {}, move = (d) => { if (over) return; const s = go(t, d); Object.assign(seen, t.seen); draw(s); if (t.over === 'there') { over = true; f.win(`You’re there, with ${t.battery} left in the battery.`); m.pick(t, null); pad.remove(); on(); } else if (t.over) { over = true; f.lose(t.over === 'crack' ? 'The rover is stuck in a crack. Look before you go.' : 'The battery is empty. Now you know more about the ice, so try it again.'); m.pick(t, null); f.next('Try again', () => { f.row(); start(); }); } };
      const draw = (s) => { m.show({ x: t.x, y: t.y, path: t.path, seen }); if (!t.over) m.pick(t, move); see.textContent = s; bar.style.width = `${t.battery / FULL * 100}%`; power.classList.toggle('low', t.battery < 6); power.setAttribute('aria-label', `Battery ${t.battery} of ${FULL}`); f.tell(`Battery ${t.battery}`); };
      const start = () => { over = false; t = trip(M); Object.assign(seen, t.seen); m.jump(); draw(`You’re at ${place(t.x, t.y)}, the base.`); };
      const key = (d, a) => h('button', { type: 'button', text: a, 'aria-label': `Go ${d}`, 'data-dir': d, onclick: () => move(d) }); pad.append(h('span'), key('north', 'N'), h('span'), key('west', 'W'), h('span'), key('east', 'E'), h('span'), key('south', 'S'), h('span')); f.show(h('div', { class: 'ag-two' }, m.el, h('div', {}, power, see, pad))); start();
    }
    function ask(i) { const q = NEXT[i]; f.part(3 + i, q.q); f.show(h('div', { class: 'ag-case', text: q.see }), f.ask(q.o.map((t, j) => [t, j === q.a]), (ok) => { f.say(`${ok ? 'Yes.' : 'Not quite.'} ${q.why}`); on(); }, 'three')); }
    trip1(0);
  } });
}
