// Game: fact or made up? GPT-2 finishes eight sentences, always taking its favourite piece. You cut the thread where it
// starts making things up, or leave it whole. The 3D part is in cut.js, and loads when someone comes near.
import { h, P, btn, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { sfx } from '../../lib/sfx.js';

// a finger that slices would scroll the page, so on a phone you tap
const HELP = `Tap the first bead that’s made up${matchMedia('(pointer: coarse)').matches ? '' : ', or slice through the thread in front of it'}. If all of it is true, leave the thread whole.`;
export const facts = (rounds) => game({
  id: 'machine-facts', title: 'Fact or made up?',
  how: 'GPT-2 finishes each sentence, always taking its favourite next piece. It sounds sure every time. **Cut the thread** where it starts making things up.',
  start({ body, right, wrong, finish }) {
    const order = shuffle(rounds), most = rounds.length * 2; let at = 0, points = 0, asked = false, table = null;
    const hud = h('p', { class: 'hud' }), line = h('p', { class: 'line bench-goal' }), say = h('p', { class: 'say', role: 'status' }), fx = sfx();
    const box = h('div', { class: 'bench low', tabindex: 0, role: 'application', 'aria-label': 'GPT-2’s words as beads on a thread. Tap a bead to cut the thread in front of it. With the keyboard: move with the arrow keys and press space.' });
    const go = btn('It’s all true', () => (asked ? judge(-1) : at < order.length ? ask() : done()), 'go'), tell = (t) => say.replaceChildren(...P(t).childNodes);
    body.replaceChildren(hud, line, box, h('div', { class: 'row bench-row' }, say, go)); go.disabled = true; tell('Loading …');

    const count = (n) => { hud.textContent = `Sentence ${n} of ${order.length} · ${points} ${points === 1 ? 'point' : 'points'}`; };
    const ask = () => {
      const r = order[at], text = r.said.trim(); asked = true; count(at + 1);
      line.replaceChildren(`${r.prompt} `, h('b', { class: 'said', text: text.endsWith('.') || r.true ? text : `${text} …` })); table.set(r.pieces); go.textContent = 'It’s all true'; go.disabled = false; tell(HELP);
    };
    // i: the piece in front of which the thread was cut, or -1 for “all true”. 2 points for the right place, 1 for knowing it's made up
    const judge = (i) => {
      const r = order[at], [a, b] = r.cut || [-1, -1], got = r.true ? (i < 0 ? 2 : 0) : i < 0 ? 0 : i >= a && i <= b ? 2 : 1, word = (r.pieces[a] || r.pieces[0])[0].trim(), chance = (r.pieces[a] || r.pieces[0])[1], minus = word === '-', from = minus ? `−${r.pieces[a + 1][0].trim()}` : word;      // a lone “-” says nothing, so name the number it belongs to
      asked = false; points += got; at++; count(at); (got ? right : wrong)(); if (!got) fx.play('bad');
      table.show({ from: a, fix: r.fix, good: got === 2 });
      const verdict = got === 2 ? (r.true ? 'Yes, all of it is true.' : 'Exactly there.') : got === 1 ? `It is made up, but it starts ${i > b ? 'earlier' : 'later'}, at “${from}”.` : r.true ? 'That one was true.' : `No, it’s made up from “${from}” on.`;
      tell(`**${verdict}** ${r.note}${r.true ? '' : ` GPT-2’s chance for ${minus ? 'the minus sign in ' : ''}“${from}” was ${chance}%.`}`);
      go.textContent = at < order.length ? 'Next sentence' : 'See how you did'; go.focus({ preventScroll: true });
    };
    const done = () => {
      const find = (start, i) => { const r = rounds.find((x) => x.prompt.startsWith(start)); return r && r.pieces[i][1]; }, paris = find('The Eiffel', 0), year = find('Edulater', 0);
      fx.free(); finish(points >= most * 0.85 ? 3 : points >= most * 0.6 ? 2 : 1, `${points} of ${most} points`,
        `The chances don’t give it away: the true “Paris” had ${paris}%, and the made-up “2000” had ${year}%. GPT-2 never checks facts. It only writes what’s likely to come next. Newer chatbots are trained much more and can look things up, but they can still make things up.`);
    };
    const near = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return; near.disconnect();
      Promise.all([import('./cut.js'), document.fonts.load('600 40px Orbit')]).then(([{ strand }]) => { if (!box.isConnected) return; table = strand(box, { oncut: (i) => { if (asked) judge(i); }, sound: fx.play }); if (location.hostname === 'localhost') box.test = table.test; ask(); })
        .catch((e) => { console.warn('fact or made up', e); tell('This game needs 3D graphics, and they didn’t start here. The rest of the page works without it.'); });
    }, { rootMargin: '300px' }); near.observe(box);
  },
});
