// The game of level 8: place three flags by hand, watch the machine do it, then look at the name tags.
import { h, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { settle, spread, join, matches, find } from '../groups.js';
import { map, handle, frame, wait, key } from '../kit.js';
import { VIEW, flag, threads, plant } from './page.js';

export const flags = (flowers) => game({
  id: 'cluster-flags', title: 'Three flags', how: 'No names, no colours. Put three flags so that every flower is close to one of them. Then watch how the machine does it.',
  start(api) {
    const f = frame(api, 4), pts = flowers.map((x) => [x[2], x[3]]), kinds = flowers.map((x) => x[4]), low = spread(pts, find(pts, 3)); let mine;
    const field = () => { const m = map({ view: VIEW, axes: ['petal length', 'petal width'], wide: true, label: 'All 150 flowers by petal length and width, without names' }); m.put(flowers, [2, 3], { plain: true }); return m; };
    const one = () => {
      f.part(1, 'Drag the three flags. A thread shows which flag each flower belongs to. Make the average thread 0.42 cm or shorter.'); const m = field(), at = [[2.6, 2.2], [3.4, 2.2], [4.2, 2.2]];
      const show = () => { m.under.innerHTML = threads(m, pts, at); f.tell(spread(pts, at).toFixed(2), 'cm to the nearest flag'); }; const hands = at.map((p, i) => handle(m, p, `Flag ${i + 1}`, (q) => { at[i] = q; show(); }, flag(i + 1), 24)); show(); f.show(m.box);
      f.next('Leave them there', () => { const s = spread(pts, at); if (s > 0.425) return f.lose(`Your average thread is ${s.toFixed(2)} cm. ${new Set(join(pts, at)).size < 3 ? 'One flag has no flowers at all.' : 'Put each flag in the middle of a crowd, and share the big crowd between two.'}`); mine = s; hands.forEach((x) => x.off()); m.top.innerHTML = plant(m, at); f.win(`${s.toFixed(2)} cm. The best the machine finds is ${low.toFixed(2)}.`); f.next('Now the machine', two); });
    };
    const two = () => {
      f.part(2, 'The machine starts with its flags anywhere. Then two steps repeat. First, every flower joins the nearest flag. And then?'); const m = field(); let way; do way = settle(pts, shuffle(pts).slice(0, 3)); while (way.length < 5 || matches(join(pts, way.at(-1)), kinds) < 140); const show = (now, tie = true) => { m.under.innerHTML = tie ? threads(m, pts, now) : ''; m.top.innerHTML = plant(m, now); f.tell(spread(pts, now).toFixed(2), 'cm to the nearest flag'); }; show(way[0]); f.show(m.box);
      f.ask([['Every flag moves to the middle of its flowers', 1], ['The flowers move to the flag', 0], ['The worst flag is taken away', 0]], async (ok) => {
        for (const now of way) { show(now); await wait(380); if (!m.box.isConnected) return; } f.say(`${ok ? 'Yes' : 'The flags move, each to the middle of its flowers'}. After ${way.length - 1} rounds nothing changes any more, and it’s finished: ${spread(pts, way.at(-1)).toFixed(2)} cm. Yours was ${mine.toFixed(2)}.`); f.next('Look at the name tags', () => three(way.at(-1)));
      });
    };
    const three = (end) => {
      const got = matches(join(pts, end), kinds), m = field(); m.spots.classList.remove('gh-plain'); m.under.innerHTML = threads(m, pts, end); m.top.innerHTML = plant(m, end); f.part(3, `Here are the real names. ${got} of 150 flowers are in a group with their own kind, and nobody told the machine that there are kinds! What does it still not know?`); f.tell(got, 'of 150 with their own kind'); f.show(m.box, key());
      f.ask([['What the groups are called', 1], ['Which flowers are alike', 0], ['Where the middle of a group is', 0]], (ok) => { f.say(`${ok ? 'Right' : 'It doesn’t know the names'}. For the machine, they’re just group 1, 2 and 3. A person has to look at them and say: “ah, these are the setosa”.`); f.next('One last question', four); });
    };
    const four = () => {
      const all = [1, 2, 3, 4, 5, 6].map((k) => spread(pts, find(pts, k))); f.part(4, 'We said “three flags”. But what if nobody knows how many groups there are? With more flags, the threads always get shorter. Why not take 150 flags?');
      f.show(h('div', { class: 'gh-plot gh-steps', role: 'img', 'aria-label': all.map((v, i) => `${i + 1} flags: ${v.toFixed(2)} cm`).join(', ') }, all.map((v, i) => h('div', {}, h('b', { text: v.toFixed(2) }), h('i', { style: `height:${(v / all[0] * 130).toFixed(0)}px` }), h('span', { text: `${i + 1} ${i ? 'flags' : 'flag'}` })))));
      f.ask([['Every flower would be its own group, and that tells us nothing', 1], ['The computer would be too slow', 0], ['The threads would get longer', 0]], (ok) => { f.say(`${ok ? 'Exactly' : 'Every flower would be alone'}. So people look for the point where one more flag hardly helps. Here, that’s at two or three. It’s a choice, not a truth.`); f.next('See the result', () => f.end(4, 'You see groups like a machine', 'Three flags are standing', 'Finding groups without any answers is called clustering, a kind of unsupervised learning. The method with the flags is k-means. The names, and what they mean, still come from people.')); });
    };
    one();
  },
});
