// The final boss of "How supervised and unsupervised learning work": six rooms. In each one, choose the way of learning that fits, then set up the machine until its result is good enough.
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { load } from '../../lib/data.js';
import { dice, mixed, mean } from '../chance.js';
import { fill } from '../fit.js';
import { name } from '../near.js';
import { find, join, matches, spread } from '../groups.js';
import { read, mind } from '../bee.js';
import { right as count } from '../halves.js';
import { board, MAPS } from '../reward/board.js';
import { threads, plant, VIEW } from '../cluster/page.js';
import { drawLine } from '../regress/page.js';
import { frame, map, dial, chips, cards, PARTS } from '../kit.js';

const TOOLS = [['Ask the neighbours', 'Needs examples with names. Gives a name.'], ['Fit a line', 'Needs examples with numbers. Gives a number.'], ['Plant flags', 'Needs no names. Finds groups.'], ['Give rewards', 'Needs a goal and many tries. Finds a way.'], ['Cover and guess', 'Needs a lot of text or data. Fills gaps.']];
const pts = (v) => (v > 0 ? `+${v}` : String(v)).replace('-', '−'), any = () => 1 + Math.floor(Math.random() * 1e6);

export async function fight(place) {
  const [{ flowers }, gpt] = await Promise.all([load('iris'), load('problem')]); place.replaceChildren(boss(flowers, gpt));
}
const boss = (flowers, gpt) => game({
  id: 'viva-boss', title: 'Six rooms', how: 'Every room has a problem. First choose the machine that fits, then set it up and try it. Every wrong choice and every failed try counts as a mistake.',
  start(api) {
    const f = frame(api, 6); let bad = 0, n = 0; const said = () => f.tell(bad, bad === 1 ? 'mistake' : 'mistakes'), miss = (text) => { bad++; f.wrong(); f.say(text); said(); };
    let order; do order = mixed(flowers, dice(any())); while (count(order.slice(0, 75), order.slice(75), [2, 3], 5) < 71 || count(order.slice(0, 75), order.slice(75), [0, 1], 5) > 66); const known = order.slice(0, 75), fresh = order.slice(75);

    // tool: which machine fits. no: why each other one doesn't. set: build the settings, and return what the button does
    const rooms = [
      { say: 'Room 1. A delivery of 75 new irises has arrived without name tags. You still have 75 flowers with their names. What are the new ones called?', tool: 0, no: { 1: 'A line gives a number. You need a name.', 2: 'Flags find groups, but you have names. Use them!', 3: 'There’s nothing to try out here.', 4: 'No part is missing. You need the kind.' },
        set() { const pairs = [[0, 1], [0, 2], [1, 3], [2, 3]], ks = [1, 5, 25, 60, 75]; let p = 0, k = 4; f.say('It works with names, so that fits. Now choose what it may see, and how many neighbours it asks. At least 70 of the 75 new flowers must be right.');
          f.show(chips('What it may see', ['Sepal length and width', 'Both lengths', 'Both widths', 'Petal length and width'], 0, (i) => { p = i; }), h('div', { class: 'gh-dials' }, dial('Neighbours', 0, 4, 1, k, (i) => String(ks[i]), (i) => { k = i; })));
          return ['Name the new flowers', () => { const got = count(known, fresh, pairs[p], ks[k]); return got >= 70 ? [true, `${got} of 75 right.`] : [false, `Only ${got} of 75. ${ks[k] > 25 ? 'So many neighbours can’t agree on anything useful.' : p === 0 ? 'Sepals look alike in two of the kinds.' : 'Close. Try other settings.'}`]; }]; } },
      { say: 'Room 2. The botanist makes little sleeves to protect the petals, and has to know how wide each petal is. But that ruler is broken. For the old flowers, all widths are in the list.', tool: 1, no: { 0: 'You don’t need a kind. You need centimetres.', 2: 'Groups don’t tell you how wide a petal is.', 3: 'You can’t give points for a width nobody knows.', 4: 'Not wrong as an idea! But the list has the right numbers as answers, so a simple line is enough.' },
        set() { const m = map({ view: [0.5, 8, -0.2, 2.8], axes: ['measurement', 'petal width'], wide: true, label: 'The old flowers, with the machine’s line' }); let c = 1, l; const learn = () => { const g = fill(known, 3, [c]), at = (v) => { const x = []; x[c] = v; return g(x); }; l = [at(0), at(1) - at(0)]; m.put(known, [c, 3]); drawLine(m, l, known.map((x) => [x[c], x[3]])); }; learn();
          f.say('Right, the answer is a number. Which measurement should the line use to guess the petal width? On new flowers, it may be off by 0.2 cm at most, on average.'); f.show(chips('What the line uses', PARTS.slice(0, 3), 1, (i) => { c = i; learn(); }), m.box);
          return ['Test it on new flowers', () => { const e = mean(fresh.map((x) => Math.abs(l[0] + l[1] * x[c] - x[3]))); return e <= 0.2 ? [true, `It’s off by only ${e.toFixed(2)} cm.`] : [false, `Off by ${e.toFixed(2)} cm. Look at the red lines, and find the measurement that keeps them short.`]; }]; } },
      { say: 'Room 3. A storm has blown away every name tag in here, and nobody has a list. The botanist only remembers that there were three kinds, and wants them on separate tables.', tool: 2, no: { 0: 'The neighbours have no names either.', 1: 'You don’t need a number.', 3: 'What would you give points for? Nobody knows the right answer.', 4: 'A name tag isn’t covered here, it’s gone. There’s nothing to check a guess with.' },
        set() { const p = flowers.map((x) => [x[2], x[3]]), m = map({ view: VIEW, axes: ['petal length', 'petal width'], wide: true, label: 'All flowers without names' }); m.put(flowers, [2, 3], { plain: true }); let k = 6, flags; const plan = () => { flags = find(p, k); m.under.innerHTML = threads(m, p, flags); m.top.innerHTML = plant(m, flags); }; plan();
          f.say('Exactly, no names needed. How many flags should it plant?'); f.show(h('div', { class: 'gh-dials' }, dial('Flags', 1, 6, 1, k, String, (v) => { k = v; plan(); })), m.box);
          return ['Carry them to the tables', () => { if (k !== 3) return [false, `${k} ${k === 1 ? 'table' : 'tables'}? The threads are ${spread(p, flags).toFixed(2)} cm long on average, but the botanist told you how many kinds there are.`]; const got = matches(join(p, flags), flowers.map((x) => x[4])); m.spots.classList.remove('gh-plain'); return [true, `The botanist looks closely: ${got} of 150 stand with their own kind.`]; }]; } },
      { say: 'Room 4. The bee has a new home, and has to learn the way to the nectar. Nobody can tell it the way.', tool: 3, no: { 0: 'There are no examples of good flights yet.', 1: 'The answer isn’t one number. It’s a whole flight.', 2: 'There’s nothing to sort into groups.', 4: 'No part is covered. The bee has to try things.' },
        set() { const m = read(MAPS.drop), b = board(m, 'A clearing with a sweet drop, two webs and nectar'), pay = { N: 4, D: 3, W: 0, step: 0 }; f.say('Yes, by trying. But the last trainer left strange rewards behind. Set them so that the bee reaches the nectar.');
          f.show(h('div', { class: 'gh-side-by' }, b.box, h('div', { class: 'gh-dials' }, dial('Nectar', 0, 10, 1, 4, pts, (v) => { pay.N = v; }), dial('Sweet drop', 0, 3, 1, 3, pts, (v) => { pay.D = v; }), dial('Web', -10, 0, 1, 0, pts, (v) => { pay.W = v; }), dial('Every move', -3, 0, 1, 0, pts, (v) => { pay.step = v; }))));
          return ['Train it for 300 flights', async () => { const q = mind(m, pay, any()); q.learn(300); b.signs(q.q); const s = q.show(); await b.fly(s.way, 60); return s.end === 'N' ? [true, `Nectar after ${s.moves} moves.`] : [false, s.end === 'W' ? 'It flew into a web, because that wasn’t bad enough.' : `It never arrives. ${pay.D ? 'What is it doing at the drop?' : 'Is the nectar worth the trip?'}`]; }]; } },
      { say: 'Room 5. An old diary from the rainforest. Some words have faded, and nobody remembers them. A machine should learn from thousands of other texts to fill such gaps.', tool: 4, no: { 0: 'Nobody has sorted these gaps into kinds.', 1: 'A word isn’t a number of centimetres.', 2: 'Groups don’t tell you which word is missing.', 3: 'Points for what? In all the other texts, the right word is already there.' },
        set() { const t = gpt.memory.find((x) => x.answer === 'play'), parts = t.parts.slice(0, -1), end = t.parts.at(-1), on = new Set(), hole = h('span', { class: 'gh-hole', text: '?' }); f.say(`${gpt.model} learned exactly like that. The faded word is at the end. It may only see two of the pieces before it. Which two help most?`);
          const all = parts.map((p, i) => h('button', { type: 'button', class: 'gh-chip', 'aria-pressed': 'false', text: p, onclick: () => { if (on.has(i)) on.delete(i); else { if (on.size === 2) on.delete([...on][0]); on.add(i); } hole.textContent = '?'; all.forEach((b, j) => b.setAttribute('aria-pressed', String(on.has(j)))); } })); f.show(h('div', { class: 'gh-chips', role: 'group', 'aria-label': 'Pieces of the text' }, all), h('p', { class: 'gh-text-line' }, `… ${end} `, hole));
          return ['Let it guess', () => { const k = t.kept[[...on].sort().join('-')], [w, v] = k.top[0]; hole.textContent = w; return w === t.answer ? [true, `It says “${w}”, with ${v.toFixed(0)}%. The violin was the clue.`] : [false, `It says “${w}”, with only ${v.toFixed(0)}%. That can’t be right. What is this text about?`]; }]; } },
      { say: 'Room 6. The inspector wants proof that your machine from room 1 is good. Which flowers do you test it on?', set: null },
    ];
    const room = () => {
      const r = rooms[n]; f.part(n + 1, r.say); said(); if (!r.set) return proof();
      const all = TOOLS.map(([t, what], i) => h('button', { type: 'button', class: 'gh-card gh-tool', onclick: () => { if (i !== r.tool) { all[i].disabled = true; return miss(`“${t}” doesn’t fit. ${r.no[i]}`); } f.right(); work(r); } }, h('b', { text: t }), h('span', { text: what }))); f.show(h('div', { class: 'gh-cards' }, all));
    };
    const work = (r) => {
      const [does, run] = r.set(); said(); const go = btn(does, async () => { go.disabled = true; const [ok, text] = await run(); if (!f.stage.isConnected) return; if (!ok) { go.disabled = false; return miss(text); } f.right(); f.stage.querySelectorAll('input, button').forEach((x) => { x.disabled = true; }); f.say(`${text} This room is done.`); f.next('To the next room', () => { n++; room(); }); }, 'go'); f.row(go);
    };
    const proof = () => {
      const old = count(known, known, [2, 3], 1), fair = count(known, fresh, [2, 3], 5), only = flowers.filter((x) => x[4] === 0);
      f.show(cards([['The 75 it learned from', dots(known)], ['The 75 new ones', dots(fresh)], ['Only setosa, they’re the easiest', dots(only)]], (i, tell) => {
        [`${old} of 75, but it knew them`, `${fair} of 75, and that’s honest`, `${only.filter((x) => name(flowers.filter((g) => g !== x), x, [2, 3], 5) === 0).length} of 50, but too easy`].forEach((t, j) => tell(j, t, j === 1)); if (i === 1) { f.right(); f.say('The inspector nods. That’s a fair test.'); } else miss('The inspector shakes their head. A fair test needs new flowers, of all kinds.'); f.next('Finish the day', () => api.finish(bad <= 1 ? 3 : bad <= 5 ? 2 : 1, bad === 0 ? 'Six rooms, no mistakes. The lab is yours!' : `The lab is saved, with ${bad} ${bad === 1 ? 'mistake' : 'mistakes'}`, 'With answers, without answers, with rewards, or with a part covered: you know which way of learning fits, how to set it up, and how to prove that it works.'));
      }));
    };
    const dots = (list) => `<svg viewBox="0 0 300 96" aria-hidden="true">${list.map((x, i) => `<circle class="gh-dot k${x[4]}" cx="${16 + (i % 15) * 19}" cy="${12 + Math.floor(i / 15) * 18}" r="6"/>`).join('')}</svg>`;
    room();
  },
});
