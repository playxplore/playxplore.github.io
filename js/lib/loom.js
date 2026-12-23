// Words as beads, with threads from one word to the others. The thicker the thread, the more it looks at that word.
import { h } from './ui.js';
const NS = 'http://www.w3.org/2000/svg';

export function loom(words, { onpick, label = (w) => w, color = 'var(--red)' } = {}) {
  const art = document.createElementNS(NS, 'svg'); art.setAttribute('aria-hidden', 'true');
  const notes = words.map(() => h('small'));
  const beads = words.map((w, i) => h('button', { type: 'button', 'aria-label': label(w), onclick: () => onpick?.(i), disabled: !onpick }, h('span', { text: w })));
  const root = h('div', { class: 'loom' }, art, h('ul', {}, beads.map((b, i) => h('li', {}, b, notes[i]))));
  let from = null, row = [];
  const draw = () => {
    if (!root.isConnected || from == null) return;
    const R = root.getBoundingClientRect(), at = beads.map((b) => { const r = b.getBoundingClientRect(); return { x: r.left - R.left + r.width / 2, y: r.top - R.top + r.height / 2, h: r.height / 2 }; }), a = at[from];
    art.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    art.replaceChildren(...row.map((v, i) => {
      if (i === from || !(v >= 1)) return null;
      const b = at[i], p = document.createElementNS(NS, 'path'), level = Math.abs(a.y - b.y) < 4, lift = Math.min(46, 14 + Math.abs(a.x - b.x) * 0.16);
      p.setAttribute('d', level ? `M${a.x},${a.y - a.h}C${a.x},${a.y - a.h - lift} ${b.x},${b.y - b.h - lift} ${b.x},${b.y - b.h}` : `M${a.x},${a.y}L${b.x},${b.y}`);
      p.setAttribute('stroke-width', 1.5 + v * 0.13); return p;
    }).filter(Boolean));
  };
  new ResizeObserver(draw).observe(root);
  root.style.setProperty('--thread', color);
  // show(which word looks, [percent for every word], note for a word)
  root.show = (f, r, note = (v, i) => (v == null ? '' : `${Math.round(v)}%`)) => {
    from = f; row = r;
    beads.forEach((b, i) => { b.classList.toggle('from', i === f); b.classList.toggle('later', i > f); b.style.setProperty('--glow', Math.min(1, (r[i] || 0) / 60)); const text = note(r[i], i); notes[i].textContent = text || '\u00a0'; notes[i].classList.toggle('none', !text); });
    draw();
  };
  root.beads = beads;
  return root;
}
