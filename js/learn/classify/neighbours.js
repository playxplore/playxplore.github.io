// The game of level 3: name flowers by eye against the machine, then choose how many neighbours it should ask.
import { h, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { KINDS } from '../flower.js';
import { near, name } from '../near.js';
import { map, frame, cards, key } from '../kit.js';

const COLS = [2, 3];
export const neighbours = (flowers) => game({
  id: 'classify-near', title: 'Ask the neighbours', how: 'Name five new flowers by looking at the map. The machine does the same by asking the five nearest ones. Then decide how many neighbours it should ask.',
  start(api) {
    const f = frame(api, 3), others = (x) => flowers.filter((g) => g !== x), kin = new Map(flowers.map((x) => [x, near(others(x), x, COLS)])), mixed = (x) => new Set(kin.get(x).map((g) => g[4])).size > 1;
    // two clear ones, and three from the place where two kinds overlap
    const list = [...shuffle(flowers.filter((x) => !mixed(x))).slice(0, 2), ...shuffle(flowers.filter(mixed)).filter((x, i, all) => all.findIndex((y) => y[2] === x[2] && y[3] === x[3]) === i).slice(0, 3)]; let me = 0, it = 0;

    const one = (n) => {
      if (!n) f.part(1, ''); const x = list[n], rest = others(x), m = map({ view: [0.5, 7.2, 0, 2.7], axes: ['petal length', 'petal width'], wide: true, label: 'The other 149 flowers by petal length and width, and the new one' }); m.put(rest, COLS);
      m.top.innerHTML = `<g class="gh-new" transform="translate(${m.X(x[2]).toFixed(1)} ${m.Y(x[3]).toFixed(1)})"><circle r="15"/><text class="gh-q" y="7" text-anchor="middle">?</text></g>`;
      f.say(`Flower ${n + 1} of 5. Its petal is ${x[2].toFixed(1)} cm long and ${x[3].toFixed(1)} cm wide. Which kind is it?`); f.tell(me, `right for you, ${it} for the machine`); f.show(m.box, key());
      f.row(...KINDS.map((k, i) => h('button', { type: 'button', class: 'btn', text: k, onclick: () => {
        const mine = kin.get(x), says = name(rest, x, COLS), on = new Set(mine.map((g) => rest.indexOf(g))); if (i === x[4]) { me++; f.right(); } else f.wrong(); if (says === x[4]) it++;
        m.each((el, j) => el.classList.toggle('dim', !on.has(j))); m.over.innerHTML = [...on].map((j) => `<path class="gh-thread" d="M${m.X(x[2])} ${m.Y(x[3])}L${m.at[j].map((v) => v.toFixed(1)).join(' ')}"/>`).join('');
        const votes = mine.filter((g) => g[4] === says).length; f.tell(me, `right for you, ${it} for the machine`);
        f.say(`${i === x[4] ? 'Yes' : 'No'}, it’s a ${KINDS[x[4]]}. The machine said ${KINDS[says]}, because ${votes} of its 5 neighbours are ${KINDS[says]}.${says !== x[4] ? ' Even good neighbours can be wrong.' : ''}`);
        f.next(n < 4 ? 'Next flower' : 'Now tune the machine', () => (n < 4 ? one(n + 1) : two()));
      } })));
    };
    const two = () => {
      f.add(me >= it ? 1 : me === it - 1 ? 0.5 : 0); f.part(2, 'Somebody was careless: ten flowers now have the wrong name tag. How many neighbours should the machine ask?');
      const bad = new Set(shuffle(flowers).slice(0, 10)), known = flowers.map((x) => (bad.has(x) ? [...x.slice(0, 4), (x[4] + 1 + Math.floor(Math.random() * 2)) % 3, x] : [...x, x])), ks = [1, 5, 100];
      const got = ks.map((k) => known.filter((x) => name(known.filter((g) => g !== x), x, COLS, k) === x[5][4]).length);
      const dots = (n) => `<svg viewBox="0 0 300 96" aria-hidden="true"><circle class="gh-you" cx="150" cy="48" r="9"/>${Array.from({ length: n }, (_, i) => { const r = 16 + 3.0 * Math.sqrt(i) * (n > 20 ? 1 : 3), a = i * 2.4; return `<circle class="gh-dot k${n > 20 ? i % 3 : i === 3 ? 1 : 2}" cx="${(150 + Math.cos(a) * r * (n > 20 ? 2.2 : 1.5)).toFixed(1)}" cy="${(48 + Math.sin(a) * r * 0.85).toFixed(1)}" r="${n > 20 ? 3.4 : 6}"/>`; }).join('')}</svg>`;
      f.show(cards([['1 neighbour', dots(1)], ['5 neighbours', dots(5)], ['100 neighbours', dots(100)]], (i, tell) => {
        ks.forEach((_, j) => tell(j, `${got[j]} of 150 right`, got[j] === Math.max(...got))); const text = `One neighbour believes every wrong tag. Five can outvote it. And a hundred is too many: there are only 50 flowers of each kind, so others always get a vote.`;
        if (i === 1) f.win(`Good choice. ${text}`); else { f.wrong(); f.say(text); } f.next('One last question', three);
      }));
    };
    const three = () => {
      f.part(3, 'A fourth kind of iris arrives at the lab. None of our 150 flowers belongs to it. What does the machine say when it sees one?');
      f.ask([['“I don’t know this one”', 0], ['One of the three names it knows', 1], ['It makes up a new name', 0]], (ok) => { f.say(`${ok ? 'Exactly' : 'No'}. ${ok ? 'It' : 'It says one of the three names. It'} can only give answers that were in its examples. A machine like this never says “I don’t know”, unless somebody builds that in.`); f.next('See the result', () => f.end(3, `Well done: ${me} of 5 by eye`, 'Now you know how it decides', 'Supervised learning means learning from examples with answers. Giving something new the right name is called classification. This method is k-nearest neighbours: the new flower gets the name that most of its neighbours have.')); });
    };
    one(0);
  },
});
