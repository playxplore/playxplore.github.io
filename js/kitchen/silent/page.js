// Python & TypeScript basics, level 11: an error that nobody hears about. The programs ran for real (data/kitchen.json).
import '../words.js';
import { film } from '../theme.js';
import { h, P, block, btn, calm } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { load } from '../../lib/data.js';
import { play } from '../../lib/sound.js';
import { race, language, onLanguage, tabs, code } from '../code.js';
import { title, newWords, flow, sheet, panel, spot, movie } from '../level.js';
import { pic, at, words, pot } from '../draw.js';
import { figure, actor } from '../cast.js';
import { hunt } from './hunt.js';

const smoke = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#24121a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M-14 38Q-40 38 -36 18Q-50 4 -32 -8Q-34 -30 -12 -30Q-2 -48 16 -36Q38 -34 34 -14Q50 -2 36 14Q38 36 14 34Q0 44 -14 38Z" fill="#8b8192"/><path d="M36 14Q38 36 14 34Q0 44 -14 38Q-34 38 -36 22Q-10 32 10 22Q30 10 34 -14Q50 -2 36 14Z" fill="#5f5666" stroke="none"/><path d="M-20 -8q6 -14 20 -10q12 6 4 16q-8 6 -13 0M6 14q10 2 14 -7M-24 14q5 7 13 5" fill="none"/></g>`;
const note = (x, y, w, t, c = '#fffaf0') => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-18" width="${w}" height="36" rx="5" fill="${c}" stroke="#24121a" stroke-width="3"/>${words(0, 6, t, { s: 17 })}</g>`;
export async function build(root) {
  const data = await load('kitchen');
  root.append(...film(['stall', 'store']), house(), sheet(
    newWords('exception', 'traceback', 'log', 'runtime'),
    movie('kitchen-silent', 'No silent errors', 34),
    block('The worst error is the quiet one', 'An [[exception]] is loud by nature. It climbs up through your program, and if nobody catches it, everything stops and you see a [[traceback]]. That’s annoying, but honest. It gets dangerous when somebody catches it and says nothing. Then the program goes on with wrong numbers, and you hear about it weeks later, from an angry guest.',
      flow('Three things that can happen to an error', [
        ['Nobody catches it: loud', pic('Smoke and an alarmed owl', at(92, 92, figure('owl', 'alarm'), 0.64), smoke(238, 88, 1.35))],
        ['Caught and hidden: silent', pic('Smoke behind a closed door', smoke(84, 62, 0.95), smoke(172, 116, 0.95), '<g stroke="#24121a" stroke-width="3.500" stroke-linejoin="round"><rect x="84" y="22" width="86" height="126" fill="#8a5230"/><rect x="96" y="36" width="62" height="44" fill="#c98848"/><rect x="96" y="92" width="62" height="44" fill="#c98848"/><circle cx="160" cy="88" r="5" fill="#edc766"/></g>', note(244, 84, 104, 'All fine!', '#9be08a'))],
        ['Caught and reported: good', pic('The owl reads a report', at(92, 92, figure('owl', 'look'), 0.64), note(232, 60, 150, 'No price for'), note(232, 104, 150, 'gyoza (Ben)'))],
      ])),
    h('div', { class: 'block' }, hunt(data)),
    block('The same bill, twice', 'There’s no price for gyoza. Both programs come to 17. But only one of them tells you that something is missing. The left one gives the gyoza away for free, every evening.', race(data, [['Says nothing', 'silent-pass', /pass|catch \{|^ {2}\}$/], ['Says what’s wrong', 'silent-loud', /except KeyError|print\("No|missing|catch \(error|Problem/]])),
    block('A task that nobody waits for', 'You start a task and never await it. The guest reads “Your order is saved”, and half a second later the saving fails. Python mentions it on the side and goes on. Node stops the whole program. In both cases, the guest has already left with a wrong answer. So wait for everything that matters.', race(data, [['Started and forgotten', 'silent-task', /create_task|^save\(/]])),
    block('Three rules that are enough', 'First: only catch what you know how to handle, such as KeyError, and let the rest climb on. Second: if you catch something, repair it, report it, or both. Third: if you make a new error out of an old one, take the cause along: “raise … from error” in Python, “{ cause: error }” in TypeScript.', spot(pic('', at(86, 92, figure('owl', 'happy'), 0.64), at(238, 100, pot({ done: 1 }), 1.1)))),
    block('Three quick questions', null, questions('silent', [
      { q: 'What does “except Exception: pass” do?', a: 1, pic: pic('Smoke behind a sign that says all fine', smoke(110, 84, 1.3), note(222, 84, 120, 'All fine!', '#9be08a')), o: ['It repairs the error', 'It hides every error, whatever it is', 'It passes the error on'], why: 'Even a spelling mistake of your own disappears in there.' },
      { q: 'The warehouse doesn’t answer. What should your function tell the others?', a: 2, pic: pic('A puzzled owl', at(160, 92, figure('owl', 'puzzled'), 0.66)), o: ['0 pieces in stock', '100 pieces, to be safe', 'That it doesn’t know'], why: 'Zero means sold out. That’s a different thing, and wrong here.' },
      { q: 'You read a long traceback. What do you look for first?', a: 0, pic: pic('An owl with a magnifying glass', at(160, 92, figure('owl', 'lens'), 0.66)), o: ['What was wrong, and in which line of your own code', 'The longest line', 'The number of lines'], why: 'The rest is only the way there. In Python, the most important line is usually the last one of a part.' },
    ])),
    P(`The house and its guests are a simplified picture. The programs ran on our computer with Python ${data.with.python} and Node ${data.with.node}, and their messages are shown as they came. Only the folders are left out. The inspector was painted with an AI, Nano Banana 3.`, 'source')));
}

const GUESTS = [['Aiko', 'ramen', 9], ['Ben', 'gyoza', 0], ['Chen', 'udon', 8], ['Dana', 'ramen', 9]];
const CHOICE = [['up', 'Let it pass'], ['hide', 'Catch it, say nothing'], ['tell', 'Catch it and report it']];
// the smoke comes from the kitchen on the ground floor: there's no price for gyoza. Who catches it on the way up?
function house() {
  const set = { bill: 'up', shop: 'up' }, says = h('p', { class: 'kn-says', role: 'status' }), pane = h('div'), paid = h('b'), knows = h('b'), owl = actor('owl'); let run = 0;
  const block1 = (what, inner, l) => (what === 'up' ? inner : l === 'py' ? `try:\n${inner.split('\n').map((x) => `    ${x}`).join('\n')}\nexcept KeyError as error:\n    ${what === 'hide' ? 'pass' : 'report(error)'}` : `try {\n${inner.split('\n').map((x) => `  ${x}`).join('\n')}\n} catch (error) {${what === 'hide' ? '' : '\n  report(error);'}\n}`), pad = (t, n) => t.split('\n').map((x) => ' '.repeat(n) + x).join('\n');
  const text = () => { const l = language(); return l === 'py' ? `def write_bill(guest):\n${pad(block1(set.bill, 'guest.pays(price(guest.dish))', l), 4)}\n\ndef open_shop():\n${pad(block1(set.shop, 'for guest in guests:\n    write_bill(guest)', l), 4)}` : `function writeBill(guest: Guest) {\n${pad(block1(set.bill, 'guest.pays(price(guest.dish));', l), 2)}\n}\n\nfunction openShop() {\n${pad(block1(set.shop, 'for (const guest of guests) writeBill(guest);', l), 2)}\n}`; };
  const floor = (id, name, what, inside) => { const puff = h('div', { class: 'kn-puffs', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map((i) => h('i', { style: `--k:${i}` }))), el = h('div', { class: `kn-floor f-${id}` }, h('div', { class: 'kn-floor-name' }, h('b', { text: name }), h('span', { text: what })), inside, puff); return el; };
  const pick = (id) => { const all = CHOICE.map(([v, t]) => { const b = h('button', { type: 'button', class: 'kn-choice', text: t, onclick: () => { set[id] = v; all.forEach((x) => x.setAttribute('aria-pressed', String(x.v === v))); clear(); says.textContent = 'The house is ready. What happens when Ben orders gyoza?'; } }); b.v = v; b.setAttribute('aria-pressed', String(set[id] === v)); return b; }); return h('div', { class: 'kn-catch no-voice', role: 'group', 'aria-label': id === 'bill' ? 'What the first floor does with an error' : 'What the top floor does with an error' }, all); };
  const seats = GUESTS.map(([name, dish]) => { const s = h('span', { text: '…' }), el = h('li', {}, h('b', { text: `${name}: ${dish}` }), s); el.s = s; return el; }), top = floor('shop', 'open_shop', 'Top floor: goes from guest to guest', pick('shop')), mid = floor('bill', 'write_bill', 'First floor: writes one bill', pick('bill')), low = floor('price', 'price', 'Ground floor: looks up the price', h('ol', { class: 'kn-guests no-voice', 'aria-label': 'The guests' }, seats)), floors = [low, mid, top];
  const clear = () => { run++; go.disabled = false; floors.forEach((f) => { f.dataset.s = ''; }); seats.forEach((s) => { s.dataset.s = ''; s.s.textContent = '…'; }); paid.textContent = '0'; knows.textContent = '–'; owl.mood('look'); pane.replaceChildren(code(text())); };
  const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 20 : ms)), put = (i, s, t) => { seats[i].dataset.s = s; seats[i].s.textContent = t; };
  const start = async () => {
    clear(); const mine = run, here = () => mine === run && box.isConnected; let sum = 0; go.disabled = true; says.textContent = 'The evening begins. Everybody gets a bill.';
    for (const [i, [name, , cost]] of GUESTS.entries()) {
      seats[i].dataset.s = 'now'; await wait(620); if (!here()) return; if (cost) { sum += cost; paid.textContent = sum; put(i, 'ok', `pays ${cost}`); play('tap'); continue; }
      put(i, 'bad', 'no price!'); low.dataset.s = 'smoke'; play('bad'); says.textContent = `There’s no price for ${name}’s gyoza. An error starts to climb.`; await wait(1200); if (!here()) return; mid.dataset.s = set.bill === 'up' ? 'smoke' : set.bill; low.dataset.s = ''; await wait(1000); if (!here()) return;
      if (set.bill !== 'up') { put(i, set.bill === 'hide' ? 'lost' : 'later', set.bill === 'hide' ? 'pays nothing' : 'bill comes later'); if (set.bill === 'tell') { knows.textContent = 'Yes'; owl.mood('happy'); play('good'); } await wait(600); if (!here()) return; mid.dataset.s = ''; continue; }
      top.dataset.s = set.shop === 'up' ? 'smoke' : set.shop; mid.dataset.s = ''; await wait(1100); if (!here()) return; put(i, 'lost', 'gets no bill'); for (let k = i + 1; k < GUESTS.length; k++) put(k, 'lost', 'gets no bill'); play('bad'); knows.textContent = set.shop === 'hide' ? 'No' : 'Yes'; owl.mood(set.shop === 'hide' ? 'puzzled' : 'alarm'); go.disabled = false;
      says.textContent = set.shop === 'up' ? 'The smoke reached the roof, and the program stopped with a traceback. Chen and Dana get no bill. But at least you know about it right away.' : set.shop === 'hide' ? 'Caught at the very top, and hidden. The whole loop is over, Chen and Dana get no bill, and nobody knows why. This is the worst place to say nothing.' : 'You know about it now. But the top floor caught it outside the loop, so Chen and Dana still got no bill. Catch it further down, where only one guest is affected.'; return;
    }
    go.disabled = false; if (set.bill === 'hide') { knows.textContent = 'No'; owl.mood('puzzled'); play('bad'); says.textContent = 'It looks like a perfect evening. But Ben ate for free, and nobody will ever notice. That’s a silent error.'; } else { play('win', 3); says.textContent = 'Very good! Only Ben’s bill has to wait, everybody else pays, and you know exactly what’s missing.'; }
  };
  const go = btn('Open the shop', start, 'go'), box = h('section', { class: 'kn-open' }, title('No silent errors', 'Something goes wrong on the ground floor, and the smoke starts to climb. Who catches it, and does anybody hear about it?'), h('div', { class: 'kn-counter kn-smokehouse' }, h('div', { class: 'kn-house' }, h('div', { class: 'kn-roof', 'aria-hidden': 'true' }), top, mid, low), h('div', { class: 'kn-code-side' }, h('div', { class: 'kn-bar-top' }, tabs()), pane, h('div', { class: 'kn-watcher' }, owl, h('div', { class: 'kn-marks no-voice' }, h('div', { class: 'on' }, h('span', { text: 'Paid, of 26' }), paid), h('div', { class: 'on' }, h('span', { text: 'Do you know?' }), knows)))), panel(says, h('div', { class: 'row' }, go)))); clear(); onLanguage(box, clear); says.textContent = 'Choose on both floors what happens to an error. Then open the shop.'; return box;
}
