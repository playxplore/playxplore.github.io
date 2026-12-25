// The game of level 1. You are the cook: first you have to hold every pot, then your hands are free, and at the end jobs come along on a belt.
import { h, P, btn, calm, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { kitchen } from '../scene.js';
import { JOB } from '../figures.js';
import { pic, at, pot, cook as face } from '../draw.js';

const PUT = 0.5, BOIL = 3, OUT = 0.5, KEEP = 3.5, GUESTS = ['Aiko', 'Ben', 'Chen', 'Dana', 'Emil'];
const JOBS = [
  ['Ask an AI for an answer', 1, 'The AI thinks on another computer. You wait.', 'ai'], ['Load a picture from the internet', 1, 'It travels to you. Nothing for you to do.', 'picture'], ['Add up a million numbers', 0, 'Your program has to do every single step.', 'sum'], ['Get a customer from the database', 1, 'The database searches. You wait.', 'base'],
  ['Make a photo smaller', 0, 'Every dot of the photo has to be worked out.', 'small'], ['Pause for 2 seconds, then try again', 1, 'A pause is the purest kind of waiting.', 'pause'], ['Sort a very long list', 0, 'Comparing and swapping is work for your own hands.', 'sort'], ['Read a file from the disk', 1, 'The disk delivers. You wait.', 'disk'],
];

// a kitchen you cook in yourself. hold: you have to stay with a pot until it's served. over(seconds, burnt) when everybody has eaten
function shiftOf(names, hold, { say, count, over }) {
  const k = kitchen(names, { label: 'Your ramen kitchen. The buttons below belong to the pots.' }), pots = names.map(() => ({ state: 'empty', k: 0, at: 0 })), cook = { kind: 'idle', order: -1 }; let t = 0, on = false, free = 0, burnt = 0, told = '', end = false, last = 0;
  const keys = names.map((name, i) => h('button', { type: 'button', class: 'kn-pot', onclick: () => tap(i) }, h('b', { text: name }), h('span')));
  const box = h('div', {}, h('div', { class: 'kn-stage' }, k.box), h('div', { class: 'kn-pots no-voice', style: `--n:${names.length}` }, keys));
  const tell = (s) => { if (s !== told) { told = s; say(s); } };
  const tap = (i) => {
    const p = pots[i]; if (end) return; if (t < free) { play('bad'); return tell(hold && cook.kind === 'stand' ? 'You can’t. You’re holding a pot, and it isn’t ready.' : 'One moment, your hands are busy.'); }
    if (p.state === 'empty' || p.state === 'burnt') { on = true; Object.assign(p, { state: 'in', at: t }); Object.assign(cook, { kind: 'work', order: i }); free = t + PUT; play('tap'); if (hold) free = t + PUT + BOIL; } else if (p.state === 'ready') { Object.assign(p, { state: 'out', at: t }); Object.assign(cook, { kind: 'work', order: i }); free = t + OUT; play('good'); } else if (p.state === 'boil') tell(`${names[i]}’s noodles aren’t ready yet.`);
  };
  const frame = (now) => {
    if (!box.isConnected && last) return; const dt = Math.min(0.1, last ? (now - last) / 1000 : 0); last = now; if (on && !end) t += dt;
    pots.forEach((p, i) => { const s = t - p.at; if (p.state === 'in') { p.k = s / PUT; if (s >= PUT) { Object.assign(p, { state: 'boil', at: p.at + PUT }); if (hold) { cook.kind = 'stand'; tell(`You’re holding ${names[i]}’s pot. Everybody else has to wait.`); } } } else if (p.state === 'boil') { p.k = s / BOIL; if (s >= BOIL) { Object.assign(p, { state: 'ready', at: p.at + BOIL }); play('tap'); tell(`${names[i]}’s noodles are ready. Serve them!`); } } else if (p.state === 'ready' && !hold && s >= KEEP) { p.state = 'burnt'; burnt++; play('bad'); tell(`Oh no, ${names[i]}’s noodles are burnt. Start that pot again.`); } else if (p.state === 'out') { p.k = s / OUT; if (s >= OUT) { p.state = 'served'; tell(pots.every((q) => q.state === 'served') ? 'Everybody is eating!' : `${names[i]} is eating.`); } } });
    if (t >= free && cook.kind === 'work') cook.kind = 'idle'; count(t); k.show(t, { pots, cook });
    keys.forEach((b, i) => { const s = pots[i].state, text = { empty: 'Noodles in', in: 'Going in …', boil: `${Math.max(0.1, BOIL - (t - pots[i].at)).toFixed(1)} s`, ready: 'Serve!', out: 'Serving …', served: 'Eating', burnt: 'Again' }[s]; if (b.lastChild.textContent !== text) b.lastChild.textContent = text; b.dataset.s = s; b.setAttribute('aria-disabled', String(t < free || !['empty', 'ready', 'burnt'].includes(s))); });
    if (!end && pots.every((p) => p.state === 'served')) { end = true; setTimeout(() => { if (box.isConnected) over(t, burnt); }, 700); } requestAnimationFrame(frame);
  };
  k.canvas.addEventListener('click', (e) => { const r = k.canvas.getBoundingClientRect(), x = e.clientX - r.left; let best = 0; names.forEach((_, i) => { if (Math.abs(k.where(i)[0] - x) < Math.abs(k.where(best)[0] - x)) best = i; }); tap(best); }); requestAnimationFrame(frame); return box;
}

export const rush = () => game({
  id: 'cook-rush', title: 'You are the cook', how: 'Put noodles in, and serve them when they’re ready. The first round is blocking code: you have to hold the pot until it’s done. The second round is async: your hands are free.',
  start({ body, right, wrong, finish }) {
    const hud = h('p', { class: 'hud' }), time = h('p', { class: 'kn-score no-voice' }), say = P('', 'say'), stage = h('div'), row = h('div', { class: 'row' }); body.append(h('div', { class: 'kn-top' }, hud, time), say, stage, row); let points = 0, slow = 0, fast = 0, tries = 0;
    const tell = (s) => { say.textContent = s; }, count = (t) => { time.replaceChildren(h('b', { text: t.toFixed(1) }), ' seconds'); };
    const next = (text, fn) => row.replaceChildren(btn(text, fn, 'go'));
    const one = () => { hud.textContent = 'Part 1 of 3'; row.replaceChildren(); tell('Three guests. The rule of the old cook: whoever puts noodles in has to hold the pot. Start with any pot.'); stage.replaceChildren(shiftOf(GUESTS.slice(0, 3), true, { say: tell, count, over: (t) => { slow = t; right(); points++; tell(`${t.toFixed(1)} seconds for three bowls. For 9 of them you just held a pot. You couldn’t do better, because that’s what the rule costs.`); next('Forget that rule', two); } })); };
    const two = () => {
      hud.textContent = 'Part 2 of 3'; row.replaceChildren(); tell('Five guests now, and your hands are free. Put all the noodles in, and serve each pot when its lights are green. Don’t leave them too long, or they burn. Can you do it in under 10 seconds?');
      stage.replaceChildren(shiftOf(GUESTS, false, { say: tell, count, over: (t, burnt) => { tries++; fast = t; const good = t < 10; good ? right() : wrong(); if (good || tries > 1) { points += good ? (tries === 1 ? 2 : 1.5) : 0.5; tell(`${t.toFixed(1)} seconds for five bowls${burnt ? `, with ${burnt} burnt` : ''}. With the old rule, five bowls take at least 20 seconds. ${good ? 'You didn’t work faster. You just stopped waiting.' : 'You can still practise. The idea counts: start everything, then come back.'}`); next('To the belt', three); } else { tell(`${t.toFixed(1)} seconds${burnt ? `, and ${burnt} burnt` : ''}. Start all five pots first, one right after the other. Then serve.`); next('Try again', two); } } }));
    };
    const three = () => {
      hud.textContent = 'Part 3 of 3'; row.replaceChildren(); time.replaceChildren(); tell('Jobs of a program come along on the belt. Is it waiting? Then put it on the stove. Is it work? Then it’s for the cook. Decide before it falls off.');
      const list = shuffle(JOBS); let n = 0, got = 0, card = null, late = 0; const art = (cls, svg) => { const d = h('div', { class: cls, 'aria-hidden': 'true' }); d.innerHTML = svg; return d; }, bin = (text, v, cls, svg) => h('button', { type: 'button', class: `kn-bin ${cls}`, onclick: () => pick(v) }, art('kn-bin-art', svg), h('b', { text })), belt = h('div', { class: 'kn-belt' }), a = bin('Waiting: on the stove', 1, 'kn-wait', pic('', at(80, 96, pot({ done: 0.4 }), 1.25), at(238, 96, pot({ done: 0.8 }), 1.25))), b = bin('Work: for the cook', 0, 'kn-work', pic('', at(160, 100, face(), 1.5)));      // our own drawings
      stage.replaceChildren(belt, h('div', { class: 'kn-bins' }, a, b)); const show = () => time.replaceChildren(h('b', { text: String(got) }), ` of ${list.length} right`);
      const go = () => { if (n >= list.length) return done(); card = h('div', { class: 'kn-job' }, art('kn-icon', JOB[list[n][3]]), h('span', { text: list[n][0] })); belt.replaceChildren(card); a.disabled = b.disabled = false; const mine = card; clearTimeout(late); if (!calm()) late = setTimeout(() => { if (mine === card && belt.isConnected) pick(-1); }, 8000); };
      const pick = (v) => { if (!card) return; const [, wait, why] = list[n], ok = v === wait, mine = card; card = null; clearTimeout(late); a.disabled = b.disabled = true; if (ok) got++; ok ? right() : wrong(); show(); mine.style.setProperty('--x', `${mine.getBoundingClientRect().left - belt.getBoundingClientRect().left}px`); mine.className = `kn-job ${v === -1 ? 'fell' : wait ? 'stove' : 'hand'}`; tell(`${v === -1 ? 'Too late. It’s ' : ok ? 'Yes, ' : 'No, it’s '}${wait ? 'waiting' : 'work'}. ${why}`); n++; row.replaceChildren(btn(n < list.length ? 'Next job' : 'See the result', () => { row.replaceChildren(); go(); }, 'go')); };
      const done = () => { points += got >= 7 ? 2 : got >= 5 ? 1 : 0; finish(points >= 4.5 ? 3 : points >= 2.5 ? 2 : 1, got >= 7 ? 'A cook with a clear head' : 'The kitchen is running', `Three bowls with full hands: ${slow.toFixed(1)} seconds. Five bowls with free hands: ${fast.toFixed(1)}. Async doesn’t make you faster. It only stops you from standing around. And it only helps with waiting, not with work.`); };
      show(); go();
    };
    one();
  },
});
