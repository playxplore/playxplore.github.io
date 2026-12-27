// The course page of "Data collection and preparation": a street in the night city, and below it the levels as rows of a table.
// First comes a still picture. The moving city (js/rain/city.js) takes its place when the page is ready, and rests when nobody sees it.
import { h, calm } from '../lib/ui.js';

const ART = (name) => new URL(`art/rain/${name}.webp`, document.baseURI).href;
// (on a tablet, the price would lie on the text, so it stays away)
// the labels on the bike look like cells of a table: the column on top, the value below.
// [column, value, the place on the bike, how far away the label stands, where the line meets it (its top, bottom, left or right side), wrong?]
const TAGS = { wide: [['year', '2021', [-0.13, 0.485, 0], [-6, 104], 'top'], ['price_eur', '480.00', [-0.36, 1.0, 0.1], [-62, -74], 'right'], ['frame_cm', '54', [-0.03, 0.832, 0], [16, -104], 'bottom'], ['km', 'NaN', [0.6, 0.62, 0], [44, -104], 'left', true]], tall: [['price_eur', '480.00', [-0.36, 1.0, 0.1], [-24, -50], 'bottom'], ['km', 'NaN', [0.55, 0.66, 0], [30, -58], 'bottom', true]] };
const DOCK = { top: '-50%, 0', bottom: '-50%, -100%', left: '0, -50%', right: '-100%, -50%' }, MESS = '0123456789€#?%&/=+x';
// the signs fall into place, one after the other. A wrong value never comes to rest
const settle = (el, value, no) => { if (calm()) return; const on = () => el.isConnected, mess = (n) => [...value].map((s, i) => (i < n ? s : MESS[Math.floor(Math.random() * MESS.length)])).join(''); let n = -5; const go = () => { if (!on()) return; el.textContent = mess(++n); if (n < value.length) setTimeout(go, 70); else if (no) setTimeout(() => { n = -2; go(); }, 3600); }; go(); };

function live(box, tags) {
  let city = null, seen = true, raf = 0, last = 0, slow = 0, gone = false; const stop = () => { gone = true; cancelAnimationFrame(raf); city?.free(); removeEventListener('resize', later); removeEventListener('hashchange', away); io.disconnect(); }, away = () => { if (!box.isConnected) stop(); };
  const io = new IntersectionObserver((e) => { seen = e.at(-1).isIntersecting; if (seen && city && !raf && !calm()) raf = requestAnimationFrame(loop); }); io.observe(box);
  // the signs on the bike
  const signs = (w, H, phone) => {
    let s = ''; const kids = TAGS[phone ? 'tall' : 'wide'].filter(([k]) => phone || w > (k === 'price_eur' ? 1150 : k === 'frame_cm' ? 900 : 0)).map(([k, v, at, [dx, dy], dock, no]) => {
      const [x, y] = city.spot(...at), X = Math.min(x + dx, w - (dock === 'left' ? 76 : 0)), Y = dock === 'top' ? Math.min(y + dy, H - 90) : y + dy, side = dock === 'left' || dock === 'right', line = side ? `M${x} ${y}L${X - Math.sign(dx) * 26} ${Y}H${X}` : `M${x} ${y}L${X} ${Y - Math.sign(dy) * 26}V${Y}`, value = h('span', { text: v });
      s += `<g class="${no ? 'no' : ''}"><path class="wide" d="${line}"/><path class="thin" d="${line}" ${no ? '' : 'pathLength="1"'}/><circle class="wide" cx="${x}" cy="${y}" r="10"/><circle class="thin" cx="${x}" cy="${y}" r="5"/></g>`; settle(value, v, no); return h('div', { class: `rn-tag ${no ? 'no' : ''}`, style: `left:${X}px;top:${Y}px;transform:translate(${DOCK[dock]})` }, h('b', { text: k }), value); });
    const svg = h('span'); svg.innerHTML = `<svg viewBox="0 0 ${w} ${H}" aria-hidden="true">${s}</svg>`; tags.replaceChildren(svg.firstChild, ...kids);
  };
  async function make() {
    const { city: build } = await import('./city.js'); await document.fonts.load('600 20px "Rain Mono"'); if (gone || !box.isConnected) return stop(); const w = box.clientWidth, H = box.clientHeight, phone = w <= 760; city?.free(); box.querySelector('canvas')?.remove();
    city = build(box, { width: w, height: H, dpr: Math.min(phone ? 1.5 : 1, devicePixelRatio || 1), phone, light: true }); city.draw(0); signs(w, H, phone); box.classList.add('live'); last = 0; slow = 0; cancelAnimationFrame(raf); raf = 0; if (!calm()) raf = requestAnimationFrame(loop);
  }
  const loop = (t) => { raf = 0; if (gone || !box.isConnected) return stop(); if (!seen || document.hidden) return; raf = requestAnimationFrame(loop); const d = t - last; if (d < 30) return; if (last && d < 400) slow = d > 62 ? slow + 1 : Math.max(0, slow - 0.5); last = t; if (slow > 24) { slow = 0; if (!city.less()) { cancelAnimationFrame(raf); raf = 0; seen = false; io.disconnect(); return; } } city.draw(t / 1000); };      // 30 pictures a second are enough for rain. A slow device gets less detail, and in the end a still picture
  let wait = 0, size = 0; const later = () => { clearTimeout(wait); wait = setTimeout(() => { if (box.isConnected && Math.abs(box.clientWidth - size) > 2) { size = box.clientWidth; make().catch(fail); } }, 260); }, fail = (e) => { console.warn('city', e); stop(); }; addEventListener('resize', later); addEventListener('hashchange', away);
  if (navigator.connection?.saveData) return; size = box.clientWidth; make().catch(fail);
}

export async function chart({ c, crumbs, seen, next, opened, boss, days, goOn }) {
  const n = opened(c.stations), [to, text] = goOn(c), first = c.stations.find((s) => !s.soon), here = next && !next.soon ? next : first; let from = 0;
  const row = (s, k) => { const now = s === here, been = seen(s); return h('li', { class: s.soon ? 'soon' : '' }, h('a', { class: 'rn-level', id: `node-${s.id}`, href: `#${c.id}/${s.id}`, 'aria-current': now ? 'step' : null }, h('i', { 'aria-hidden': 'true', text: String(k + 1).padStart(2, '0') }), h('b', {}, h('span', { class: 'rn-hide' }, `Level ${k + 1}: `), s.name), h('span', { class: 'rn-teach' }, s.teaches), s.soon ? null : now ? h('em', { class: 'here' }, n ? 'You’re here' : 'Start here') : been ? h('em', {}, 'Opened') : null)); };
  const parts = c.sections.map(([name, count], i) => { const at = from; from += count; return h('section', { class: 'rn-part' }, h('h2', {}, h('small', {}, `Part ${i + 1}`), name), h('ol', { class: 'no-voice', start: at + 1 }, c.stations.slice(at, from).map((s, j) => row(s, at + j)))); });
  const box = h('div', { class: 'rn-city' }, h('picture', {}, h('source', { media: '(max-width: 760px)', srcset: ART('tall') }), h('img', { src: ART('wide'), alt: 'A night city made of falling signs. In the wet street stands a bike. Its front half is finished, its back half still falls apart into signs', fetchpriority: 'high' }))), tags = h('div', { class: 'rn-tags', 'aria-hidden': 'true' });
  const go = () => { if (box.isConnected) live(box, tags); else if (performance.now() < till) setTimeout(go, 100); }, till = performance.now() + 8000; setTimeout(go, 250);
  return [
    h('header', { class: 'rn-head' }, box, tags, crumbs, h('div', { class: 'rn-say' }, h('h1', {}, c.name), h('p', { class: 'lede' }, c.intro), h('a', { class: 'btn go', href: n ? to : `#${c.id}/${first.id}` }, n ? text : `Start with level ${c.stations.indexOf(first) + 1}`), n ? h('p', { class: 'rn-far' }, `${n} of ${c.stations.length} levels opened.${days > 1 ? ` ${days} days in a row.` : ''}`) : null)),
    h('p', { class: 'rn-lead' }, 'One task from the first level to the last: what is a fair price for a used bike? You start with messy adverts, and end with a clean table.'),
    ...parts,
    h('section', { class: 'rn-last' }, h('div', {}, h('h2', {}, boss.name), h('p', {}, boss.says)), h('a', { class: 'btn', id: 'node-boss', href: `#${c.id}/boss` }, boss.won ? 'Play it again' : 'To the final boss')),
  ];
}
