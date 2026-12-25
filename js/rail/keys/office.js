// The game of level 4: find keys that are in danger, hand out the smallest key that works, and react when one got out. Keys are checked by js/rail/railway.js.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, code } from '../kit.js';
import { railway } from '../railway.js';

const PLACES = [
  ['In the address', 'GET /trains?key=rail-7f3a', 1, 'Addresses are saved in many places, such as the history of a browser.'], ['In a setting on your server', 'RAILWAY_KEY=rail-7f3a', 0, 'Safe. Only your own program can read it there.'], ['In code that everyone can see', 'const key = "rail-7f3a";', 1, 'Programs search public code for keys, day and night.'],
  ['In the code of a web page', '<script> key = "rail-7f3a"', 1, 'Everybody who opens the page can read all of its code.'], ['In a password manager', 'Railway key: ••••••••', 0, 'Safe. It’s made for exactly this.'], ['In a picture of your screen', 'Look what I built! 📷', 1, 'You can read a key in a picture, and pictures get passed on.'],
];
const J = { 'Content-Type': 'application/json' }, MAY = ['read trains', 'send messages', 'switch signals'], REQ = [{ path: '/trains' }, { method: 'POST', path: '/messages', headers: J, body: '{"to":"a","text":"b"}' }, { method: 'PUT', path: '/signals/7', headers: J, body: '{"show":"go"}' }];
const APPS = [['The board in the station hall', 'It shows which trains leave next.', [1, 0, 0]], ['Mira’s travel helper', 'It looks up her train and tells her when it’s late.', [1, 1, 0]], ['The birthday bot', 'It says happy birthday to everybody who works here.', [0, 1, 0]], ['The signal tower', 'It sees where the trains are and sets the signals.', [1, 0, 1]]];
const LAST = [['Your key was in public code. What do you do first?', [['Delete the file', 0], ['Turn the key off and make a new one', 1], ['Wait and see if something happens', 0]], 'Copies may be anywhere already. Only a key that’s turned off can’t do harm any more.'], ['An AI should look up trains for you. Which key does it get?', [['My own master key, that’s easiest', 0], ['A new key that may only read trains', 1], ['No key, I’ll make everything public', 0]], 'The AI gets its own small key. If it makes a mistake, it can’t switch a signal by accident.']];

export const office = () => game({
  id: 'keys-office', title: 'The key office', how: 'Find the keys that are in danger. Then make a key for four apps: big enough to work, and not one bit bigger.',
  start(g) {
    const f = frame(g, 3); one();
    function one() {
      const on = PLACES.map(() => false); f.part(1, 'The same key is in six places. Mark every place where a stranger could find it.');
      const cards = PLACES.map(([t, c], i) => h('button', { type: 'button', class: 'rw-spot', 'aria-pressed': 'false', onclick: () => { on[i] = !on[i]; cards[i].setAttribute('aria-pressed', String(on[i])); check.disabled = !on.some(Boolean); } }, h('b', { text: t }), code(c), h('span', { class: 'got' })));
      const check = btn('Check', () => { let n = 0; PLACES.forEach(([, , bad, why], i) => { const ok = on[i] === !!bad; if (ok) n++; cards[i].disabled = true; cards[i].classList.add(ok ? 'right' : 'wrong', bad ? 'leak' : 'safe'); cards[i].lastChild.textContent = why; }); f.add(n); (n > 4 ? g.right : g.wrong)(); f.say(n === 6 ? 'All six are right.' : `${n} of 6 are right. Read why.`); f.next('On to part 2', () => two(0)); }, 'go'); check.disabled = true;
      f.show(h('div', { class: 'rw-spots' }, cards)); f.row(check);
    }
    function two(i) {
      const [name, job, need] = APPS[i], on = [0, 0, 0]; if (!i) f.part(2, 'Make a key for this app. What may it do?'); else f.say('And for this app?'); f.tell(`App ${i + 1} of ${APPS.length}`); f.row(); f.fresh(); let done = false;
      const said = h('div', { class: 'rw-said', role: 'status' }), sets = MAY.map((t, j) => h('button', { type: 'button', class: 'rw-switch', 'aria-pressed': 'false', onclick: () => { if (done) return; on[j] = 1 - on[j]; sets[j].setAttribute('aria-pressed', String(!!on[j])); go.disabled = !on.some(Boolean); } }, h('i'), t[0].toUpperCase() + t.slice(1)));
      const go = btn('Make the key', () => {
        const rail = railway({ keys: { k: MAY.filter((_, j) => on[j]) } }), got = REQ.map((r) => rail.call({ ...r, headers: { ...r.headers, Authorization: 'Bearer k' } }).status), short = need.findIndex((n, j) => n && got[j] === 403), extra = need.findIndex((n, j) => !n && got[j] < 300);
        if (short >= 0) { f.lose('This key is too small.'); said.replaceChildren(P(`**403.** The app wants to ${MAY[short]}, and it may not.`)); } else if (extra >= 0) { f.lose('It works, but this key is too big.'); said.replaceChildren(P(`**Imagine a thief finds it.** They could ${MAY[extra]}, and this app never needs that.`)); }
        else { done = true; go.disabled = true; f.win('Exactly right.'); said.replaceChildren(P('**It works, and it can’t do anything else.** If it gets lost, the damage stays small.')); f.next(i + 1 < APPS.length ? 'Next app' : 'On to part 3', () => (i + 1 < APPS.length ? two(i + 1) : three(0))); }
      }, 'go'); go.disabled = true;
      f.show(h('div', { class: 'rw-two' }, h('div', { class: 'rw-slip' }, h('small', { text: 'This app wants a key' }), h('b', { class: 'rw-appname', text: name }), P(job)), h('div', {}, sets, h('div', { class: 'row' }, go), said)));
    }
    function three(i) {
      const [q, opts, why] = LAST[i]; if (!i) f.part(3, q); else f.say(q); f.tell(`Question ${i + 1} of 2`); f.row(); const said = h('div', { class: 'rw-said', role: 'status' });
      f.show(f.ask(opts.map(([t, ok]) => [t, !!ok]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : 'Better not.'}** ${why}`)); f.next(i ? 'See your result' : 'Next question', () => (i ? end() : three(1))); }, 'three'), said);
    }
    const end = () => f.end(12, 'Every key in good hands', 'The office can open', 'Give every app its own API key with as few permissions as possible. That’s called least privilege. Keep keys out of the code, and if one gets out, revoke it.');
  },
});
