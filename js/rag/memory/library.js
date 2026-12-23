// The game: hand the model the right page. The rounds and the texts are here, the 3D reading room is in room.js.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { sfx } from '../../lib/sfx.js';

const nice = (t) => t.replaceAll("'", '’').replace(/"([^"]*)"/g, '“$1”');
export const library = (data) => game({
  id: 'memory-page', title: 'Hand it the right page',
  how: 'Five visitors have a question about Tindle Island. The model can only read one page at a time. Drag a page onto its desk and see what it answers.',
  start({ body, finish, right, wrong }) {
    const hud = h('p', { class: 'hud' }), goal = h('p', { class: 'bench-goal' }), box = h('div', { class: 'bench', tabindex: 0, role: 'application', 'aria-label': 'A reading room with eight pages. Drag one onto the desk. With the keyboard: move with the arrow keys, hold space to carry a page.' }), sheet = h('p', { class: 'rag-sheet' }), say = h('p', { class: 'say', role: 'status' }), alone = btn('Answer without a page', () => blind()), go = btn('Next visitor', () => next(), 'go'), fx = sfx({ wood: true }); let at = 0, used = 0, room = null, busy = false;
    const tell = (t, cls = '') => { say.className = `say ${cls}`; say.replaceChildren(...P(t).childNodes); }, page = (id) => data.pages.find((p) => p.id === id);
    body.replaceChildren(hud, goal, box, sheet, h('div', { class: 'row bench-row' }, say, h('div', { class: 'bench-buttons' }, alone, go))); go.hidden = true; tell('Loading …');
    const score = () => { hud.textContent = `Visitor ${Math.min(at + 1, data.asks.length)} of ${data.asks.length} · ${used} ${used === 1 ? 'page' : 'pages'} read so far`; };
    const ask = () => { const a = data.asks[at]; busy = false; go.hidden = true; alone.hidden = false; score(); goal.replaceChildren(h('b', { text: nice(a.q) })); sheet.replaceChildren(); tell('Which page could help? Drag it onto the desk.'); room.set(); };
    const blind = async () => { if (busy) return; busy = true; const a = data.asks[at]; tell('It thinks hard …'); await room.think(null); if (!box.isConnected) return; fx.play('bad'); tell(`**From memory:** “${nice(a.alone)}” Not one word of that comes from the island.`, 'rag-bad'); busy = false; };
    const read = async (id) => {
      if (busy) return; busy = true; const a = data.asks[at], p = page(id), ok = id === a.page; used++; score(); alone.hidden = true; const text = nice(p.text), proof = nice(a.proof), i = ok ? text.indexOf(proof) : -1; sheet.replaceChildren(h('b', { text: `${p.title}. ` }), text); tell('It reads …'); await room.think(ok); if (!box.isConnected) return;
      if (ok) { right(); fx.play('done'); room.cheer(); if (i >= 0) sheet.replaceChildren(h('b', { text: `${p.title}. ` }), text.slice(0, i), h('mark', { text: proof }), text.slice(i + proof.length)); tell(`**“${nice(a.with[id])}”** Right! It found that in the marked line.`, 'rag-good'); at++; go.hidden = false; go.textContent = at < data.asks.length ? 'Next visitor' : 'See how you did'; go.focus({ preventScroll: true }); }
      else { wrong(); fx.play('bad'); tell(`**“${nice(a.with[id])}”** It’s honest, but the visitor still has no answer. Try another page.`); alone.hidden = false; room.back(); busy = false; }
    };
    const next = () => { if (at < data.asks.length) return ask(); fx.free(); const extra = used - data.asks.length; finish(extra <= 1 ? 3 : extra <= 4 ? 2 : 1, `Five answers, with ${used} pages read`, 'With the right page, the same model stops guessing. You did the [[rag|retrieval]] by hand: you read the question, thought about what it means, and found the page. Next, we teach a computer to do that.'); };
    const near = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; near.disconnect(); Promise.all([import('./room.js'), document.fonts.load('400 40px Harbour'), document.fonts.load('400 40px Outfit')]).then(([{ room: make }]) => { if (!box.isConnected) return; room = make(box, { pages: data.pages, onread: read, sound: fx.play }); if (location.hostname === 'localhost') box.test = room.test; ask(); }).catch((e) => { console.warn('reading room', e); tell('This game needs 3D graphics, and they didn’t start here. The rest of the page works without it.'); }); }, { rootMargin: '300px' }); near.observe(box);
  },
});
