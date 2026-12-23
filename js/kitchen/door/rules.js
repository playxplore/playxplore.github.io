// The game of level 9: write the rules for the door with as few rules as possible, then find the box that belongs to a real error message.
import { h, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { code, language, onLanguage, tabs } from '../code.js';
import { rounds } from '../level.js';
import { actor } from '../cast.js';
import { number, schema, slip, stamp, switches } from './form.js';

const ROUNDS = [
  { max: 2, good: [0, 1], bad: [6, 3], text: 'Two of these four are nonsense. You may use two rules.', won: 'Two rules, and the kitchen is safe. The dish has to be there, and bowls has to be a number.' },
  { max: 4, good: [0, 2], bad: [4, 5, 8, 7], text: 'Now it gets busy, and you only have four rules. Hint: one rule can do the work of another one, too.', won: 'Very good. “Only dishes from the menu” already means that it’s a text, so you didn’t need that rule any more.' },
  { max: 3, good: [11, 0, 9], bad: [7, 4], text: 'Three rules. Watch out: some guests send extra parts, a note or a discount. That’s allowed here. Extra parts are simply dropped.', won: 'Exactly. Too strict is wrong, too. A door should keep out nonsense, but not friendly guests.' },
];
export const rules = (door) => game({
  id: 'door-rules', title: 'You are the doorman', how: 'Write the rules for the kitchen door. Good deliveries must come in, nonsense must stay outside, and you never have enough rules to waste one.',
  start(api) {
    const r = rounds(api, 5);
    const round = (n) => {
      const R = ROUNDS[n], on = new Set(), ids = shuffle([...R.good, ...R.bad]), dog = actor('dog'), pane = h('div'); let tries = 0, over = false; r.part(n + 1, R.text);
      const all = ids.map((i) => { const x = slip(door.boxes[i], 'li'); x.append(h('em', { text: R.good.includes(i) ? 'must come in' : 'must stay out' })); x.dataset.want = R.good.includes(i) ? 'in' : 'out'; return x; });
      const draw = () => { pane.replaceChildren(code(schema(on, language()))); r.tell(R.max - on.size, `of ${R.max} rules left`); }, change = () => { all.forEach((x) => stamp(x, '', '')); dog.mood('calm'); draw(); };
      const pick = switches(on, change, R.max), open = () => {
        if (over) return; const row = door[language()][number(on)]; tries++; let miss = 0, first = '';
        ids.forEach((i, k) => { const why = row[i], ok = !why === R.good.includes(i); stamp(all[k], ok ? (why ? 'out' : 'in') : why ? 'lost' : 'soup', why ? 'Stays outside' : ok ? 'Comes in' : 'In the soup!', why ? door.words[why] : ''); if (!ok) { miss++; first ||= why ? 'A good delivery was sent away.' : 'Some nonsense got in.'; } });
        if (miss) { dog.mood('stop'); r.wrong(); return r.say(`${first} ${miss} of ${ids.length} went wrong. Look at the stamps, and change your rules.`); }
        over = true; dog.mood('happy'); r.right(); r.add(tries === 1 ? 2 : tries < 4 ? 1.5 : 1); pick.lock(true); r.say(R.won); r.next(n < 2 ? 'Next evening' : 'A tricky delivery', () => (n < 2 ? round(n + 1) : three()));
      };
      const bar = h('div', { class: 'kn-bar-top' }, tabs()); r.show(bar, h('div', { class: 'kn-post' }, h('div', { class: 'kn-porch' }, dog), h('div', { class: 'kn-post-side' }, pane, pick)), h('ul', { class: 'kn-rack no-voice' }, all)); draw(); onLanguage(bar, () => { if (!over) change(); else draw(); }); r.next('Open the door', open);
    };
    const three = () => {
      const put = () => { const l = language(); r.part(4, `The rule says: bowls is a whole number. Then this box arrives, with the 3 in quotes. What does ${l === 'py' ? 'Pydantic' : 'Zod'} do?`); r.show(h('div', { class: 'kn-bar-top' }, tabs()), h('div', { class: 'kn-lone' }, slip(door.boxes[10]))); onLanguage(r.stage.firstChild, put);
        r.ask([['It lets it in, and makes a real 3 out of it', l === 'py'], ['It turns it away: that’s a text', l === 'ts'], ['It lets it in, and it stays a text', 0]], (ok) => { if (ok) r.add(1); r.stage.firstChild.remove(); r.say(`${ok ? 'Right' : 'Not quite'}. ${l === 'py' ? 'Pydantic turns it into the number 3. That’s practical, but you should know it. If you don’t want that, there’s a strict mode. Zod would have turned it away.' : 'For Zod, "3" is a text, and it stays outside. If you want it to be turned into a number, write z.coerce.number(). Pydantic does that by itself.'}`); r.next('One last thing', four); }); }; put();
    };
    const four = () => {
      const put = () => {
        const l = language(), row = door[l][15], ids = shuffle([3, 4, 5, 6]), ask = shuffle(ids).slice(0, 3); let n = 0, bad = 0; r.part(5, 'Error messages are letters to you. Read this one, and tap the box it belongs to.');
        const message = h('p', { class: 'kn-shown no-voice' }), all = ids.map((i) => { const b = slip(door.boxes[i], 'button', { type: 'button', onclick: () => { if (n >= ask.length) return; if (i !== ask[n]) { bad++; r.wrong(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return r.say('Not this one. The first word tells you which part it is, and the rest tells you what was expected.'); } r.right(); stamp(b, 'out', 'Found', ''); b.disabled = true; n++; next(); } }); return b; });
        const next = () => { if (n < ask.length) { message.replaceChildren(h('small', { text: `Message ${n + 1} of ${ask.length}, from ${l === 'py' ? 'Pydantic' : 'Zod'}` }), door.words[row[ask[n]]]); return; } all.forEach((b) => { b.disabled = true; }); r.add(bad === 0 ? 2 : bad < 3 ? 1 : 0); r.say('You can read them all. Where it is, what was expected, what came instead: that’s everything you need for a repair. In the next level, someone else gets these letters.'); r.next('See the result', () => r.end(9, 'The best doorman in town', 'The kitchen is safe', 'Whatever comes from outside gets checked once, at the door. Say exactly what you need, but don’t be stricter than necessary. Behind the door, everybody can rely on the data.')); };
        r.show(h('div', { class: 'kn-bar-top' }, tabs()), message, h('div', { class: 'kn-rack four no-voice' }, all)); next(); onLanguage(r.stage.firstChild, put);
      }; put();
    };
    round(0);
  },
});
