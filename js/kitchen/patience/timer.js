// The game of level 12: set a limit, decide what's worth a second try, handle a payment, and choose the right loop.
import { h } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { rounds, dial, variants, sorter } from '../level.js';
import { pic, at, clock } from '../draw.js';
import { figure, actor } from '../cast.js';

// how long the last answers took, in seconds. The last one never came
const PAST = [
  { who: 'The noodle supplier', max: 12, step: 0.5, list: [0.4, 0.7, 0.5, 1.1, 0.6, 1.4, 0.5, 0.9] },
  { who: 'An AI that writes long answers', max: 60, step: 1, list: [6, 9, 14, 8, 18, 11, 7, 12] },
];
const CARDS = [
  ['429: too many requests', true, 'You were too quick. Wait a little, then it will work.'], ['503: overloaded at the moment', true, 'It says “at the moment”. Later, it can look quite different.'], ['The line broke while loading the menu', true, 'Reading something twice does no harm. Just ask again.'], ['No weather report within 2 seconds', true, 'Reading again is safe. Perhaps it’s quicker now.'],
  ['401: your key is wrong', false, 'It will still be wrong the next time. Somebody has to repair the key.'], ['404: this dish doesn’t exist', false, 'It won’t exist in two seconds either.'], ['400: bowls must be a number', false, 'Your question itself is wrong. The same question gets the same answer.'], ['The guest’s card was refused: no money', false, 'Knocking again doesn’t fill the account. Tell the guest.'],
];
const LOOPS = {
  py: [['for attempt in range(5):\n    try:\n        async with asyncio.timeout(3):\n            return await ask()\n    except (TimeoutError, Overloaded):\n        await asyncio.sleep(2 ** attempt * (0.5 + random()))\nraise RuntimeError("no answer after 5 tries")', 1], ['while True:\n    try:\n        return await ask()\n    except Exception:\n        await asyncio.sleep(1)', 0, 'No limit for the waiting, none for the tries, and it even repeats when the key is wrong. This can go on for ever.'], ['for attempt in range(5):\n    try:\n        return await ask()\n    except Overloaded:\n        pass\nreturn None', 0, 'Five tries without a pause, and in the end nobody hears that it didn’t work.']],
  ts: [['for (let i = 0; i < 5; i++) {\n  try {\n    return await ask(AbortSignal.timeout(3000));\n  } catch (error) {\n    if (!worthRetrying(error)) throw error;\n    await sleep(1000 * 2 ** i * (0.5 + Math.random()));\n  }\n}\nthrow new Error("no answer after 5 tries");', 1], ['while (true) {\n  try {\n    return await ask();\n  } catch {\n    await sleep(1000);\n  }\n}', 0, 'No limit for the waiting, none for the tries, and it even repeats when the key is wrong. This can go on for ever.'], ['for (let i = 0; i < 5; i++) {\n  try {\n    return await ask();\n  } catch {\n  }\n}\nreturn undefined;', 0, 'Five tries without a pause, and in the end nobody hears that it didn’t work.']],
};
export const timer = () => game({
  id: 'patience-timer', title: 'Knock again?', how: 'Timeouts, retries and backoff: how long do you wait, what’s worth a second try, and when is it over? Five short jobs for somebody with good nerves.',
  start(api) {
    const r = rounds(api, 5);
    const limit = (n) => {
      const S = PAST[n], slow = Math.max(...S.list); let v = S.max, tries = 0, over = false; r.part(n + 1, `${S.who}. You see how long the last answers took. The ninth never came. Set a limit that lets good answers through, but doesn’t wait much longer than that.`);
      const line = h('i', { class: 'kn-limit' }), rows = [...S.list, null].map((s) => h('div', { class: 'kn-past' }, h('i', { class: s == null ? 'never' : null, style: `width:${s == null ? 100 : s / S.max * 100}%` }), h('b', { style: s == null ? null : `left:calc(${s / S.max * 100}% + 8px)`, text: s == null ? 'no answer' : `${s} s` }))), chart = h('div', { class: 'kn-pasts no-voice' }, rows, line), draw = () => { line.style.left = `${v / S.max * 100}%`; rows.forEach((x, i) => x.classList.toggle('cut', S.list[i] != null && S.list[i] > v)); };
      const pick = dial('My limit', S.step, S.max, S.step, v, (x) => `${x} s`, (x) => { v = x; draw(); }), check = () => { if (over) return; tries++; const cut = S.list.filter((s) => s > v).length; if (cut) { r.wrong(); return r.say(`Too strict: ${cut} good ${cut === 1 ? 'answer was' : 'answers were'} just a little slower. You’d have thrown ${cut === 1 ? 'it' : 'them'} away.`); } if (v > slow * 3) { r.wrong(); return r.say(`That works, but the guest waits ${v} seconds for an answer that never comes. The slowest good answer took ${slow} seconds.`); } over = true; pick.input.disabled = true; r.right(); r.add(tries === 1 ? 2 : tries < 4 ? 1.5 : 1); r.say(`${v} seconds. All good answers get through, and the one that never comes doesn’t hold you up for long. ${n ? 'An AI needs a longer limit than a supplier of noodles.' : 'Look at real times before you choose a limit.'}`); r.next(n ? 'Worth a second try?' : 'Next supplier', () => (n ? sort() : limit(1))); };
      r.show(chart, pick); r.next('Use this limit', check); draw();
    };
    const sort = () => { r.part(3, 'Eight times, something went wrong. Is it worth trying again later, or does somebody have to repair something first?'); sorter(r, CARDS, [['Try again later', pic('', at(160, 84, clock(48, 90)))], ['Trying again is no use', pic('', at(160, 92, figure('cat', 'angry'), 0.68))]], (got) => { r.add(got >= 7 ? 3 : got >= 5 ? 2 : 1); pay(); }, 'A tricky case'); };
    const pay = () => { r.part(4, 'A guest pays 18. You send it to the bank, but no answer comes within the limit. What do you do?'); const bank = actor('cat', 'busy'); r.show(h('div', { class: 'kn-lesson' }, h('div', { class: 'kn-perch' }, bank), h('div', { class: 'kn-reply' }, h('small', { text: 'Your program' }), h('p', { class: 'kn-quote no-voice', text: 'pay(order=17, amount=18)\nTimeoutError' })))); r.ask([['Send it again, with the same order number, so that it can only count once', 1], ['Just send it again as a new payment', 0], ['Nothing. No answer means that no money was taken', 0]], (ok) => { if (ok) r.add(1); bank.mood(ok ? 'calm' : 'angry'); r.say(`${ok ? 'Exactly' : 'Careful'}. Perhaps the money was taken, and only the answer got lost. With the same number, the bank sees that it already knows this payment. Many services offer that. Look for “idempotency key”.`); r.next('One last thing', last); }); };
    const last = () => { r.part(5, 'Three programs ask an AI that’s sometimes overloaded. Which one has good manners and strong nerves?'); variants(r, LOOPS, { yes: 'Yes! A limit for every try, longer pauses with a little chance, only the errors where it helps, and a clear end.', next: 'See the result', after: () => r.end(10, 'Nerves of steel', 'You know when to knock', 'Set a limit for every question. Try again only if it can help, with pauses that get longer and a little chance. And after the last try, say clearly that it didn’t work.') }); };
    limit(0);
  },
});
