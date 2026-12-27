// The course page of "Data collection and preparation": a street in the night city, and below it the levels as rows of a table.
// First comes a still picture. The moving city (js/rain/city.js) takes its place when the page is ready, and rests when nobody sees it.
import { h, calm } from '../lib/ui.js';

const ART = (name) => new URL(`art/rain/${name}.webp`, document.baseURI).href;
// [column, value, the place on the bike, where the sign stands, wrong?]
const TAGS = { wide: [['year', '2021', [-0.56, 0.36, 0.02], [-108, 96]], ['price_eur', '480.00', [-0.36, 1.0, 0.1], [-120, -104]], ['frame_cm', '54', [0.15, 0.565, 0], [-62, -196]], ['km', 'NaN', [0.6, 0.62, 0], [40, -112], true]], tall: [['price_eur', '480.00', [-0.36, 1.0, 0.1], [-28, -60]], ['km', 'NaN', [0.55, 0.66, 0], [44, -66], true]] };

function live(box, tags) {
  let city = null, seen = true, raf = 0, last = 0, slow = 0, gone = false; const stop = () => { gone = true; cancelAnimationFrame(raf); city?.free(); removeEventListener('resize', later); removeEventListener('hashchange', away); io.disconnect(); }, away = () => { if (!box.isConnected) stop(); };
  const io = new IntersectionObserver((e) => { seen = e.at(-1).isIntersecting; if (seen && city && !raf && !calm()) raf = requestAnimationFrame(loop); }); io.observe(box);
  // the signs on the bike
  const signs = (w, H, phone) => { let s = ''; const kids = TAGS[phone ? 'tall' : 'wide'].map(([k, v, at, [dx, dy], no]) => { const [x, y] = city.spot(...at), c = no ? '#ffb13d' : '#4dff97'; s += `<path d="M${x} ${y}L${x + dx} ${y + dy}" stroke="${c}" stroke-width="1.6" ${no ? 'stroke-dasharray="5 5"' : ''}/><circle cx="${x}" cy="${y}" r="4.5" fill="#000d06" stroke="${c}" stroke-width="2"/>`; return h('div', { class: `rn-tag ${no ? 'no' : ''}`, style: `left:${x + dx}px;top:${y + dy}px` }, h('b', { text: k }), v); }); const svg = h('span'); svg.innerHTML = `<svg viewBox="0 0 ${w} ${H}" aria-hidden="true">${s}</svg>`; tags.replaceChildren(svg.firstChild, ...kids); };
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
