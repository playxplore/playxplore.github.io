// Python & TypeScript basics, level 12: how long to wait, when to try again, and when to stop. The programs ran for real (data/kitchen.json).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { race } from '../code.js';
import { title, newWords, flow, sheet, panel, dial, spot, movie } from '../level.js';
import { pic, at, words, clock, cook, arrow } from '../draw.js';
import { crate } from '../figures.js';
import { figure, actor } from '../cast.js';
import { crowd, PLANS, APPS } from './crowd.js';
import { timer } from './timer.js';

const bars = (list, x0 = 30) => list.map(([w, c], i) => `<rect x="${x0 + list.slice(0, i).reduce((s, [q]) => s + q + 18, 0)}" y="70" width="${w}" height="26" rx="4" fill="${c}" stroke="#24121a" stroke-width="3"/>`).join('');
export async function build(root) {
  const data = await load('kitchen');
  root.append(...film(['store', 'stall', 'belt']), waves(), sheet(
    newWords('timeout', 'retry', 'backoff', 'jitter', 'idempotent', 'rate limit'),
    movie('kitchen-patience', 'Timeouts and retries', 43),
    block('Be patient, but not for ever', 'Other computers get tired, too. They’re overloaded, they restart, a line breaks. Often it helps to ask again. But how? You need three things: a [[timeout]], so that you never wait for ever. A pause that gets longer each time, the [[backoff]]. And a last try, after which you say clearly that it didn’t work.',
      flow('Patience in three pictures', [
        ['Don’t wait for ever', pic('A cook looks at a clock', at(104, 98, cook('bored'), 1.15), at(226, 84, clock(34, 200)))],
        ['Pauses get longer', pic('Three pauses, each twice as long', bars([[24, '#ffb02e'], [48, '#ffb02e'], [96, '#ffb02e']], 48), words(60, 124, '1', { s: 18 }), words(114, 124, '2', { s: 18 }), words(204, 124, '4', { s: 18 }))],
        ['At some point, say so', pic('The supplier has closed', at(110, 92, figure('cat', 'calm'), 0.64), '<rect x="196" y="60" width="106" height="50" rx="5" fill="#ff9c86" stroke="#24121a" stroke-width="3.500"/>', words(249, 91, 'Closed', { s: 20 }))],
      ])),
    h('div', { class: 'block' }, timer()),
    block('Without a limit, a program can hang for ever', 'The supplier on the left takes four seconds. That’s still nice. In real life, it can be ten minutes, because many functions have no limit at all unless you set one. The right program stops waiting after one second and has a second idea.', race(data, [['Waits and waits', 'patience-none', /await supplier\(\)/], ['Stops after a second', 'patience-timeout', /timeout\(|Too slow/]])),
    block('Four tries are gone in no time', 'The supplier comes back after two seconds. The left program uses up its four tries before you can blink. The right one doubles its pause every time, and gets its noodles.', race(data, [['Asks again at once', 'patience-rush', /attempt/], ['Waits a bit longer each time', 'patience-back', /attempt - 1/]])),
    block('Not everything is worth a second try', 'If you’re told “too many requests” or “overloaded”, wait and ask again. If you’re told “wrong key” or “this dish doesn’t exist”, asking again changes nothing. And be careful with everything that does something, such as paying. A timeout doesn’t mean that nothing happened. Send an order number along, so that it only counts once. That’s called [[idempotent]].', spot(pic('', at(94, 92, figure('cat', 'busy'), 0.64), at(236, 78, crate(), 1.4), words(236, 146, 'No. 17', { s: 20 })))),
    block('Three quick questions', null, questions('patience', [
      { q: 'What does a timeout tell you?', a: 1, pic: pic('A clock', at(160, 84, clock(46, 200))), o: ['That the other side did nothing', 'Only that you didn’t get an answer in time', 'That your key is wrong'], why: 'Perhaps the order arrived, and only the answer got lost. That’s why paying twice is a real danger.' },
      { q: 'Why does the pause double every time?', a: 0, pic: pic('Pauses that get longer', bars([[24, '#ffb02e'], [48, '#ffb02e'], [96, '#ffb02e']], 48)), o: ['So that an overloaded server gets time to recover', 'So that your program looks busy', 'Because computers can only double'], why: 'If the trouble is short, you’re back quickly. If it’s long, you don’t make it worse.' },
      { q: 'What’s the little bit of chance good for?', a: 2, pic: pic('An angry supplier', at(160, 92, figure('cat', 'angry'), 0.66)), o: ['It makes your program faster', 'It hides the errors', 'So that not everybody comes back at the same moment'], why: 'If a thousand apps wait exactly two seconds, there are a thousand requests at once again.' },
    ])),
    P(`The supplier and the twelve apps are worked out by a small program on this page: at most four orders per half second, and at most six tries for each app. The race programs ran on our computer with Python ${data.with.python} and Node ${data.with.node}. The supplier was painted with an AI, Nano Banana 3.`, 'source')));
}

const LONG = 21;
// twelve apps, one supplier. Every row is an app, every dot one visit
function waves() {
  let away = 4, plan = 'rush', run = 0, seed = 3; const star = actor('cat'), chart = h('div', { class: 'kn-visits no-voice', role: 'img', 'aria-label': 'Every visit of the twelve apps' }), says = h('p', { class: 'kn-says', role: 'status' }), marks = ['Sent away', 'Got something', 'Gave up'].map((t) => { const b = h('b', { text: '0' }), d = h('div', { class: 'on' }, h('span', { text: t }), b); d.b = b; return d; });
  const X = (t) => `${(t / LONG * 100).toFixed(2)}%`, lay = () => { const c = crowd(plan, away, seed), dots = c.visits.map((v) => { const i = h('i', { class: v.ok ? 'ok' : 'no', style: `left:${X(v.t)};top:${(v.app + 0.5) / APPS * 100}%` }); i.v = v; i.hidden = true; return i; }), now = h('em'); chart.replaceChildren(h('span', { class: 'kn-away', style: `width:${X(away)}` }, h('b', { text: 'The supplier is away' })), ...[5, 10, 15, 20].map((t) => h('small', { style: `left:${X(t)}`, text: `${t} s` })), now, ...dots); return { c, dots, now }; };
  const clear = () => { run++; go.disabled = false; star.mood('calm'); marks.forEach((m) => { m.b.textContent = '0'; }); lay(); };
  const start = () => {
    clear(); seed++; const { c, dots, now } = lay(), mine = run, t0 = performance.now(), stop = Math.max(c.last + 0.4, away * 0.6), speed = Math.max(2, stop / 5); go.disabled = true; play('good'); says.textContent = 'Twelve apps ask at the same moment. The supplier isn’t there.'; let shown = 0;
    const frame = () => {
      if (mine !== run || !box.isConnected) return; const t = calm() ? stop : Math.min(stop, (performance.now() - t0) / 1000 * speed); now.style.left = X(t); let fresh = null; while (shown < dots.length && dots[shown].v.t <= t) { dots[shown].hidden = false; fresh = dots[shown].v; shown++; } if (fresh) { const near = dots.filter((d) => !d.hidden && d.v.t > t - 0.5); star.mood(fresh.ok ? 'busy' : near.length > 5 ? 'angry' : 'calm'); play('tap'); const seen = dots.slice(0, shown).map((d) => d.v); marks[0].b.textContent = seen.filter((v) => !v.ok).length; marks[1].b.textContent = seen.filter((v) => v.ok).length; marks[2].b.textContent = seen.filter((v) => !v.ok && v.n === 6).length; }
      if (t < stop) return requestAnimationFrame(frame); go.disabled = false; star.mood(c.gaveUp ? 'angry' : 'calm'); play(c.gaveUp ? 'bad' : 'win', 3); const won = APPS - c.gaveUp;
      says.textContent = plan === 'rush' ? 'Six tries in half a second, 72 visits, and all of them for nothing. The supplier had no chance to come back.' : plan === 'same' ? (c.gaveUp ? `Always one second: after five seconds, all tries are used up. ${won ? `${c.gaveUp} of 12 got nothing.` : 'Nobody got anything.'} Try longer pauses.` : `That worked, because the supplier came back soon. But look at the rows: everybody comes at the same moment, again and again. What if the supplier is away for longer?`) : plan === 'double' ? `The pauses get longer, that’s good. But all twelve still come at the same moment, and only four can be served. ${c.gaveUp ? `${c.gaveUp} got nothing` : 'It took a long time'}. Now add a little chance.` : `Everybody got something, with ${c.refused} visits for nothing. The dots are spread out, so nobody stands in anybody’s way. That’s how good programs do it.`;
    }; requestAnimationFrame(frame);
  };
  const modes = Object.entries(PLANS).map(([id, { name }]) => { const b = btn(name, () => { plan = id; modes.forEach((x) => x.setAttribute('aria-pressed', String(x.id2 === id))); clear(); says.textContent = { rush: 'No pause at all. Six tries, one right after the other.', same: 'One second between two tries, every time.', double: 'Half a second, then one, two, four, eight.', chance: 'The pauses double, and each one gets a bit longer or shorter by chance.' }[id]; }); b.id2 = id; b.setAttribute('aria-pressed', String(id === plan)); return b; }), go = btn('Send twelve apps', start, 'go');
  const box = h('section', { class: 'kn-open' }, title('Wait, retry, give up', 'The supplier is away, and twelve apps are standing at the window. How long should they wait before they knock again?'), h('div', { class: 'kn-counter' }, h('div', { class: 'kn-knock' }, h('div', { class: 'kn-window2' }, star), chart), h('div', { class: 'kn-controls' }, h('div', { class: 'kn-modes' }, modes), h('div', { class: 'kn-dials one' }, dial('The supplier is away for', 1, 8, 1, away, (v) => `${v} s`, (v) => { away = v; clear(); })), h('div', { class: 'kn-marks no-voice' }, marks)), panel(says, h('div', { class: 'row' }, go)))); clear(); says.textContent = 'Every row is one app. Choose how they wait between two tries, then send them off.'; return box;
}
