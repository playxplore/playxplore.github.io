// Small things that several levels of the newspaper house share: choices, slips that explain, and pieces of paper that you move by hand.
import { h, T, play, press, carry, beat, calm, tremble } from './parts.js';
import { ticks } from '../lib/ui.js';

export const choice = (label, options, start, pick = () => {}) => { let now = start; const all = options.map(([k, t]) => h('button', { type: 'button', class: 'nw-pick', 'aria-pressed': String(k === start), onclick: () => { if (me.locked || k === now) return; me.set(k); play('tap'); pick(k); } }, t)).map((b) => ticks(b, 'nw-in')), me = { root: h('div', { class: 'nw-choice no-voice', role: 'group', 'aria-label': label }, h('small', { text: label }), h('div', {}, all)), locked: false, get value() { return now; }, set(k) { now = k; all.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i][0] === k))); }, lock(yes) { me.locked = yes; all.forEach((b) => { b.disabled = yes; }); } }; return me; };
export const says = (text = '') => { const root = h('p', { class: 'nw-says', role: 'status' }), say = (t) => root.replaceChildren(...T(t).childNodes); say(text); return { root, say }; };
export const slip = () => { const root = h('div', { class: 'nw-slip', hidden: true }); return { root, hide() { root.hidden = true; }, show(small, head, text) { root.hidden = false; root.replaceChildren(h('small', { text: small }), h('code', { text: head }), text ? T(text) : ''); press(root, -0.5); } }; };
export const bar = (...k) => h('div', { class: 'row', style: 'margin:0' }, k);
export const slider = (label, { min, max, step = 1, value, show = String, change = () => {} }) => { const out = h('output', { text: show(value) }), input = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: () => { out.textContent = show(+input.value); play('tap'); change(+input.value); } }); return { root: h('label', { class: 'nw-dial' }, h('span', { text: label }), out, input), get value() { return +input.value; }, set(v) { input.value = v; out.textContent = show(v); }, lock(yes) { input.disabled = yes; } }; };

// Pieces of paper and places for them. Drag a piece, or tap it and then tap a place. Works with the keyboard, too.
// pieces: [{ id, node, label }]. slots: [{ id, el, max, label }]. home: the element where pieces lie that aren't used. swap: a full place trades its piece
export function pieces({ pieces: list, slots, home = null, change = () => {}, allow = () => true }) {
  const at = new Map(list.map((p) => [p.id, null])), btn = {}, places = [...slots, ...(home ? [{ id: null, el: home, max: 99, label: 'Back to the table' }] : [])]; let held = null, locked = false, skip = false;
  const inside = (slot) => [...slot.el.querySelectorAll('.nw-piece')].map((e) => e.dataset.id), slotOf = (id) => places.find((s) => s.id === id), pick = (id) => { held = held === id ? null : id; Object.entries(btn).forEach(([k, e]) => { e.classList.toggle('picked', k === held); e.setAttribute('aria-pressed', String(k === held)); }); places.forEach((s) => { const can = held !== null && s.id !== at.get(held); s.el.classList.toggle('can', can); s.el.tabIndex = can ? 0 : -1; }); };
  const glide = (el, was) => { const now = el.getBoundingClientRect(); if (!now.width) return; carry(el, [was.left - now.left, was.top - now.top, 3], [0, 0, 0], { pictures: 5, high: 14 }); };
  const me = {
    at, btn, get(slot) { return inside(slotOf(slot)); }, order: () => slots.map((s) => inside(s)[0] ?? null),
    put(id, to, quiet = false) {
      const slot = slotOf(to), old = at.get(id); if (!slot || old === to) return; if (!allow(id, to)) { tremble(btn[id], 4, 4); play('bad'); return; } const was = btn[id].getBoundingClientRect(), full = inside(slot), out = full.length >= (slot.max || 1) ? full[0] : null;
      if (out !== null) { const w = btn[out].getBoundingClientRect(), back = slotOf(old) || slotOf(null); back.el.append(btn[out]); at.set(out, back.id); if (!quiet) glide(btn[out], w); }
      slot.el.append(btn[id]); at.set(id, to); if (!quiet) { glide(btn[id], was); play('tap'); } places.forEach((s) => s.el.classList.toggle('full', s.id !== null && inside(s).length > 0)); if (!quiet) change();
    },
    lock(yes) { locked = yes; if (yes && held !== null) pick(held); Object.values(btn).forEach((b) => { b.disabled = yes; }); }, clear() { list.forEach((p) => me.put(p.id, null, true)); change(); },
  };
  list.forEach((p, i) => {
    const b = btn[p.id] = h('button', { type: 'button', class: `nw-piece ${p.cls || ''}`, 'data-id': p.id, 'aria-pressed': 'false', 'aria-label': p.label || null, style: `--tilt:${((i * 41) % 25) / 10 - 1.2}deg` }, p.node); let x0, y0, x, y, on = false, off = null;
    b.addEventListener('click', (e) => { e.stopPropagation(); if (locked || skip) { skip = false; return; } if (held !== null && held !== p.id && at.get(p.id) !== null) { const id = held; pick(held); me.put(id, at.get(p.id)); return; } play('tap'); pick(p.id); });
    b.addEventListener('pointerdown', (e) => { if (locked || e.button) return; x0 = x = e.clientX; y0 = y = e.clientY; on = false; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', (e) => { if (x0 === undefined || locked) return; x = e.clientX; y = e.clientY; if (!on && Math.hypot(x - x0, y - y0) > 7) { on = true; if (held !== null) pick(held); pick(p.id); b.classList.add('held'); let k = 0; const step = () => { if (!on) return false; k++; b.style.transform = `translate(${x - x0}px, ${y - y0 - 6}px) rotate(${[-2, 1, 2.5, 0][k % 4]}deg) scale(1.05)`; return true; }; step(); off = beat(step); } });
    const drop = (e) => { if (x0 === undefined) return; x0 = undefined; if (!on) return; on = false; off?.(); skip = e.type === 'pointerup'; setTimeout(() => { skip = false; }, 60); b.style.pointerEvents = 'none'; const under = document.elementFromPoint(x, y); b.style.pointerEvents = ''; const slot = places.find((s) => s.el === under || s.el.contains(under)); b.classList.remove('held'); if (held !== null) pick(held); if (slot && slot.id !== at.get(p.id)) { me.put(p.id, slot.id); if (at.get(p.id) !== slot.id) b.style.transform = ''; } else { b.style.transform = ''; } };
    b.addEventListener('pointerup', drop); b.addEventListener('pointercancel', drop);
  });
  places.forEach((s) => { s.el.classList.add('nw-place'); if (s.label) s.el.setAttribute('aria-label', s.label); s.el.setAttribute('role', 'group'); const take = () => { if (locked || held === null) return; const id = held; pick(held); me.put(id, s.id); }; s.el.addEventListener('click', take); s.el.addEventListener('keydown', (e) => { if (e.target === s.el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); take(); } }); });
  if (home) list.forEach((p) => home.append(btn[p.id])); return me;
}
export const still = () => calm();
