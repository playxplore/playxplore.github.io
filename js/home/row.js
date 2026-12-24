// On a wide screen the posters stand in one line, and the line moves sideways: with the wheel, by dragging, with the two arrows, with the arrow keys, or by swiping.
// On a phone they stand below each other, and nothing in here does anything. js/home/stage.js draws the posters wherever the line has got to.
const still = matchMedia('(prefers-reduced-motion: reduce)');
let kept = 0;      // where the line was when somebody went into a course
export const along = { get: () => kept, set: (x) => { kept = x; } };

export function row(root) {
  const list = root.querySelector('.hm-list'), items = [...list.children], room = () => list.scrollWidth - list.clientWidth, wide = () => getComputedStyle(list).overflowX === 'auto' && room() > 4;
  let goal = 0, raf = 0, pos = 0, drag = null, last = 0; const off = new AbortController(), { signal } = off, limit = (x) => Math.max(0, Math.min(room(), x));
  const arrow = (way, name) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hm-arrow'; b.setAttribute('aria-label', name); b.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="${way < 0 ? 'M15 4L7 12L15 20' : 'M9 4L17 12L9 20'}" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`; b.addEventListener('click', () => step(way)); return b; };      // our own drawing
  const left = arrow(-1, 'Courses to the left'), right = arrow(1, 'Courses to the right'), pair = document.createElement('div'); pair.className = 'hm-arrows'; pair.append(left, right); root.append(pair);
  const show = () => { const on = wide(); pair.hidden = !on; if (on) { left.disabled = goal < 4; right.disabled = goal > room() - 4; } };
  // the line follows its goal softly
  const move = (now) => { raf = 0; if (!root.isConnected) return off.abort(); const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; if (Math.abs(list.scrollLeft - pos) > 2) goal = pos = list.scrollLeft; pos += (goal - pos) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - pos) < 0.4) pos = goal; list.scrollLeft = pos; if (pos !== goal) raf = requestAnimationFrame(move); };
  const to = (x) => { goal = limit(x); show(); if (still.matches) { list.scrollLeft = pos = goal; return; } if (!raf) { pos = list.scrollLeft; last = performance.now(); raf = requestAnimationFrame(move); } };
  const middle = (el) => el.offsetLeft - list.offsetLeft + el.offsetWidth / 2 - list.clientWidth / 2, pace = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : 400), step = (way) => to(goal + way * pace());
  root.addEventListener('wheel', (e) => { if (!wide() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? list.clientWidth : 1); if ((d < 0 && goal <= 0) || (d > 0 && goal >= room())) return; e.preventDefault(); to(goal + d * 1.6); }, { passive: false, signal });
  list.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button || !wide()) return; drag = { x: e.clientX, from: list.scrollLeft, far: 0, v: 0, t: e.timeStamp, at: e.clientX }; }, { signal });
  addEventListener('pointermove', (e) => { if (!drag) return; const d = e.clientX - drag.x; drag.far = Math.max(drag.far, Math.abs(d)); if (drag.far < 7) return; root.classList.add('hm-drag'); const dt = Math.max(1, e.timeStamp - drag.t); drag.v = drag.v * 0.7 + ((e.clientX - drag.at) / dt) * 0.3; drag.t = e.timeStamp; drag.at = e.clientX; cancelAnimationFrame(raf); raf = 0; goal = pos = limit(drag.from - d); list.scrollLeft = pos; show(); }, { signal });
  const drop = (e) => { if (!drag) return; const d = drag; drag = null; if (d.far < 7) return; if (e.timeStamp - d.t < 80) to(goal - d.v * 320); setTimeout(() => root.classList.remove('hm-drag'), 0); }; addEventListener('pointerup', drop, { signal }); addEventListener('pointercancel', drop, { signal });
  list.addEventListener('click', (e) => { if (root.classList.contains('hm-drag')) { e.preventDefault(); e.stopPropagation(); } }, { capture: true, signal });      // whoever drags the line doesn't want to open a course
  list.addEventListener('focusin', (e) => { const li = e.target.closest('li'); if (li && wide() && e.target.matches(':focus-visible')) to(middle(li)); }, { signal });
  addEventListener('keydown', (e) => { if (!root.isConnected || !wide() || e.altKey || e.ctrlKey || e.metaKey || !/^(Arrow(Left|Right)|Home|End)$/.test(e.key) || e.target.closest?.('input, textarea, select')) return; e.preventDefault(); const on = document.activeElement?.matches(':focus-visible') ? document.activeElement : null, at = items.findIndex((li) => li.contains(on)), way = e.key === 'ArrowLeft' ? -1 : 1; if (e.key === 'Home') to(0); else if (e.key === 'End') to(room()); else if (at >= 0) items[Math.max(0, Math.min(items.length - 1, at + way))].querySelector('a').focus(); else step(way); }, { signal });
  list.addEventListener('scroll', () => { kept = list.scrollLeft; if (!raf && !drag) { goal = pos = list.scrollLeft; show(); } }, { signal, passive: true });
  for (const el of list.querySelectorAll('a, img')) el.draggable = false;
  const size = new ResizeObserver(() => { goal = limit(goal); show(); }); size.observe(list); signal.addEventListener('abort', () => size.disconnect());
  if (kept && wide()) { list.scrollLeft = goal = pos = limit(kept); } show();
}
