// The painted stage: the AI model in four poses, and notes that come down on ropes. What hangs here is exactly what the model gets to read.
// The paintings (Nano Banana 3) are cut out by tools/stage_art.py. All places are in percent of the whole painting.
import { h, calm } from '../lib/ui.js';

export const art = (n) => `art/stage/${n}.webp`;
const POSES = ['stand', 'read', 'speak', 'puzzled'], NAMES = { stand: 'The AI model waits', read: 'The AI model reads', speak: 'The AI model answers', puzzled: 'The AI model is puzzled' };
const FLAMES = [568, 620, 675, 731, 819, 872, 929, 985, 1072, 1124, 1183, 1239, 1342, 1396, 1451, 1507, 1594, 1650, 1705, 1761, 1847, 1901, 1957, 2009].map((x) => x / 25.76);
// where the notes hang: [middle, lower edge]. Up to six, in two rows
const PLACES = [[48.5, 51], [60.5, 51], [72.5, 51], [48.5, 69.5], [60.5, 69.5], [72.5, 69.5]];

// full: the whole painting with the machinery. Otherwise the view is closer
export function stage({ full = false, sign = 'Context window' } = {}) {
  const ai = h('div', { class: 'ce-ai', role: 'img' }, POSES.map((p) => h('img', { src: art(`ai-${p}`), alt: '', draggable: 'false', class: p }))), notes = h('div', { class: 'ce-notes' }), count = h('small'), board = h('div', { class: 'ce-sign' }, h('b', { text: sign }), count);
  const world = h('div', { class: 'ce-world' }, h('img', { class: 'ce-back', src: art('empty'), alt: '', draggable: 'false', fetchpriority: 'high' }), h('div', { class: 'ce-flames', 'aria-hidden': 'true' }, FLAMES.map((x, i) => h('i', { style: `left:${x.toFixed(2)}%;animation-delay:${-((i * 0.77) % 2.6).toFixed(2)}s;animation-duration:${(2.1 + ((i * 0.37) % 1.1)).toFixed(2)}s` }))), notes, ai);
  const root = h('div', { class: `ce-stage no-voice ${full ? 'full' : ''}` }, world, board), there = new Map(); let mine = 0;
  root.pose = (p) => { mine++; ai.dataset.pose = p; ai.setAttribute('aria-label', NAMES[p]); };
  root.count = (t) => { count.textContent = t; };
  // a note comes down, or goes up again. place: which of the six places
  root.put = (id, on, { pic, name, place }) => {
    const old = there.get(id); if (on === !!old) return; if (!on) { there.delete(id); if (calm()) { old.remove(); return; } old.getAnimations().forEach((a) => a.cancel()); old.animate([{ transform: 'none' }, { transform: 'translateY(3%)', offset: 0.18 }, { transform: 'translateY(-130%)' }], { duration: 620, easing: 'cubic-bezier(.5,0,.8,.5)' }).finished.then(() => old.remove(), () => old.remove()); return; }
    const [x, y] = PLACES[place], el = h('div', { class: `ce-note ${place < 3 ? 'upper' : ''}`, style: `left:${x}%;height:${y}%` }, h('span', { class: 'hang' }, h('img', { src: art(pic), alt: '', draggable: 'false' }), h('b', { text: name }))); there.set(id, el); notes.append(el);
    if (!calm()) { el.animate([{ transform: 'translateY(-130%)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.2,.75,.3,1)' }); el.firstChild.animate([{ rotate: '5deg' }, { rotate: '-3.2deg' }, { rotate: '1.8deg' }, { rotate: '-.8deg' }, { rotate: '0deg' }], { duration: 2300, easing: 'ease-in-out' }); }
  };
  root.clear = () => { for (const el of there.values()) el.remove(); there.clear(); };
  // reads for a moment, then speaks or doesn't know. Resolves when it speaks
  root.think = async (end = 'speak', ms = 1500) => { root.pose('read'); const me = mine; root.classList.add('busy'); await new Promise((ok) => setTimeout(ok, calm() ? 60 : ms)); root.classList.remove('busy'); if (me === mine) root.pose(end); };
  root.pose('stand'); return root;
}
