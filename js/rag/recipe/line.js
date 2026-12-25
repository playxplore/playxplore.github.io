// The game: put three machines in a row, switch the line on, find the mistake, repair it. The 3D line is in belt.js.
// What comes out of every arrangement is real: data/recipe.json has the writer's answers with a page and no question,
// with a question and no page, and with the 1, 2 or 3 nearest pages.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { sfx } from '../../lib/sfx.js';

const nice = (t) => t.replaceAll("'", '’').replace(/"([^"]*)"/g, '“$1”'), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const RIGHT = { hat: [2, 3] };      // checked by hand: the hat needs at least two pages, all others are right with 1, 2 and 3
export const line = (d, r) => game({
  id: 'recipe-line', title: 'Build the answering machine',
  how: 'Drag the three machines onto the belt, in the order you think is right. Then switch it on and see what a real model does with it.',
  start({ body, finish, right, wrong }) {
    const hud = h('p', { class: 'hud' }), goal = h('p', { class: 'bench-goal' }), box = h('div', { class: 'bench mid', tabindex: 0, role: 'application', 'aria-label': 'A conveyor belt with three places, and three machines. With the keyboard: move with the arrow keys, hold space to carry a machine.' }), lamps = h('ol', { class: 'rag-lamps', 'aria-label': 'The five visitors' }), sheet = h('p', { class: 'rag-sheet' }), say = h('p', { class: 'say', role: 'status' }), go = btn('Switch it on', () => press(), 'go'), fx = sfx({ wood: true });
    const title = (id) => d.pages.find((p) => p.id === id).title, ask = (i) => d.asks[i], res = (i) => r.asks[i], NAMES = ['The last boat', 'My lost hat', 'Paying', 'My dog', 'The steps']; let belt = null, misses = 0, phase = 1, pages = 1, press = () => {}, seen = null, flagged = 0;
    const tell = (t) => say.replaceChildren(...P(t).childNodes), show = (name, text) => sheet.replaceChildren(h('b', { text: `${name} ` }), text), light = (i, v) => { lamps.children[i].className = v; };
    body.replaceChildren(hud, goal, box, lamps, sheet, h('div', { class: 'row bench-row' }, say, h('div', { class: 'bench-buttons' }, go))); lamps.append(...NAMES.map((n) => h('li', { text: n }))); lamps.hidden = true; go.disabled = true; tell('Loading …');
    const head = (n, t) => { hud.textContent = `Part ${n} of 3 · ${misses} ${misses === 1 ? 'miss' : 'misses'}`; goal.replaceChildren(...P(t).childNodes); };

    // send question i through the machines: what comes out of each?
    const follow = (i, order) => { let now = { kind: 'question', text: nice(ask(i).q) }; return order.map((m) => { const ids = res(i).found.slice(0, pages);
      if (m === 'finder') now = { kind: 'page', ids, text: ids.map(title).join(' + ') };
      else if (m === 'packer') now = now.kind === 'page' ? { kind: 'packet', ids: now.ids, text: `${now.ids.map(title).join(' + ')} + the question` } : now.kind === 'question' ? { kind: 'empty', text: 'The question, and no pages' } : { ...now };
      else now = now.kind === 'question' ? { kind: 'answer', text: nice(ask(i).alone), ok: false, why: 'memory' } : now.kind === 'page' ? { kind: 'answer', text: nice(res(i).page_only), ok: false, why: 'noquestion' } : now.kind === 'empty' ? { kind: 'answer', text: nice(res(i).no_page), ok: false, why: 'nopage' } : now.kind === 'packet' ? { kind: 'answer', text: nice(res(i).top[pages - 1]), ok: (RIGHT[ask(i).id] || [1, 2, 3]).includes(pages), why: 'full' } : { ...now };
      return { m, ...now }; }); };
    const WHY = { memory: 'The model got only the question, so it answered from memory. That time is made up!', noquestion: 'The model got a page, but nobody told it the question. So it just writes something about the page.', nopage: 'There were no pages to put into the prompt. The model is honest: it has nothing to read.', page: 'That’s a page, not an answer. The visitor would have to read it alone.', packet: 'A neat prompt with page and question, but nobody has written the answer yet.', empty: 'A prompt with only the question in it. No pages, and no answer.' };
    const first = async () => {
      const order = belt.line().filter(Boolean); if (!order.length) { tell('Put at least one machine on the belt.'); return; } go.disabled = true; sheet.replaceChildren(); tell('It’s running …'); const steps = follow(0, order), end = steps.at(-1); await belt.run(steps); if (!box.isConnected) return; go.disabled = false;
      show(end.kind === 'answer' ? 'Out comes:' : 'Out comes no answer, but:', end.kind === 'answer' ? `“${end.text}”` : end.text);
      if (end.ok) { right(); fx.play('done'); belt.cheer(); tell('**It works!** Retrieve, augment, generate. That’s the recipe of every RAG system.'); next('Open the doors', second); return; }
      const late = end.kind === 'answer' && order.at(-1) !== 'writer'; misses++; wrong(); fx.play('bad'); head(1, GOAL1); tell(late ? 'The model answered before the others had done their work.' : WHY[end.kind === 'answer' ? end.why : end.kind]);
    };
    const GOAL1 = `**The first visitor asks: “${nice(ask(0).q)}”** Build a machine that gets it right.`;
    const next = (text, f) => { go.disabled = false; go.hidden = false; go.textContent = text; press = f; go.focus({ preventScroll: true }); };
    const all = async () => { go.disabled = true; let bad = 0; for (let i = 0; i < 5; i++) { light(i, 'now'); const steps = follow(i, ['finder', 'packer', 'writer']); tell(`“${nice(ask(i).q)}”`); await belt.run(steps, true); if (!box.isConnected) return -1; const e = steps.at(-1); light(i, e.ok ? 'good' : 'bad'); show(`${NAMES[i]}:`, `“${e.text}”`); fx.play(e.ok ? 'hit' : 'bad'); if (!e.ok) bad++; await wait(700); } return bad; };
    const second = async () => {
      phase = 2; belt.lock(); lamps.hidden = false; head(2, '**All five visitors now, one after the other.** Watch the lamps.'); sheet.replaceChildren(); await all(); if (!box.isConnected) return; go.hidden = true;
      head(2, '**One visitor got no answer: “I lost my hat.”** Tap the machines to see what came out of each. Then drag the red flag onto the one that made the mistake.'); seen = follow(1, ['finder', 'packer', 'writer']); sheet.replaceChildren(); tell('Tap a machine to look inside.'); await belt.run(seen); if (!box.isConnected) return; belt.inspect(true);
    };
    const look = (m) => { if (phase === 3) { pages = pages % 3 + 1; belt.pages(pages); fx.play('floor', pages * 3); tell(`The retriever now brings **${pages}** ${pages === 1 ? 'page' : 'pages'}.`); return; } if (phase !== 2 || !seen) return; const s = seen.find((x) => x.m === m); fx.play('tap'); show({ finder: 'The retriever brought:', packer: 'The prompt holds:', writer: 'The model wrote:' }[m], m === 'writer' ? `“${s.text}”` : s.text); };
    const flag = (m) => {
      if (m === 'finder') { right(); fx.play('done'); belt.inspect(false); show('Pages in the order the retriever likes them:', res(1).found.map((x, i) => `${i + 1}. ${title(x)}`).join(' · ')); tell('**Yes, the retriever!** For the hat, it liked the page about boats best. “Lost and found” came only second. The others did good work with a wrong page.'); next('Repair the retriever', third); return; }
      misses++; flagged++; wrong(); fx.play('bad'); head(2, goal.textContent); tell(m === 'packer' ? 'The prompt holds what was found. Look at which page that was.' : 'The model was honest: the answer really isn’t in its prompt. Who chose that page?');
    };
    const third = () => { phase = 3; go.hidden = false; belt.dial(true); belt.pages(pages); lamps.querySelectorAll('li').forEach((x) => { x.className = ''; }); sheet.replaceChildren(); head(3, '**The right page came second. So let the retriever bring more than one.** Tap the retriever to change the number, then switch the line on for everyone.'); tell('It brings **1** page now.'); next('Switch it on', last); };
    const last = async () => { belt.dial(false); const bad = await all(); if (bad < 0) return; if (bad) { misses++; wrong(); head(3, goal.textContent); tell('The hat is still lost. The right page was number two on the retriever’s list.'); belt.dial(true); go.disabled = false; return; } right(); fx.play('finale'); belt.cheer(); tell(`**Five visitors, five right answers**, with ${pages} pages each. The model found the right one among them by itself.`); next('See how you did', () => { fx.free(); finish(misses <= 1 ? 3 : misses <= 3 ? 2 : 1, misses ? `The line works, with ${misses} ${misses === 1 ? 'miss' : 'misses'}` : 'The line works, without a miss', 'Retrieve, augment, generate: find the pages, add them to the question, write the answer. And when an answer is wrong, look into the machines one by one. Often it’s the [[retriever]].'); }); };

    const near = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; near.disconnect(); Promise.all([import('./belt.js'), document.fonts.load('400 40px Harbour'), document.fonts.load('400 40px Outfit')]).then(([{ belt: make }]) => { if (!box.isConnected) return; belt = make(box, { page: d.pages[0], sound: fx.play, ontap: look, onflag: flag, title: (id) => d.pages.find((p) => p.id === id) }); if (location.hostname === 'localhost') box.test = belt.test; head(1, GOAL1); tell('Drag a machine onto the belt.'); go.disabled = false; press = first; }).catch((e) => { console.warn('belt', e); tell('This game needs 3D graphics, and they didn’t start here. The rest of the page works without it.'); }); }, { rootMargin: '300px' }); near.observe(box);
  },
});
