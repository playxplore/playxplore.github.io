// The gate to the final boss, on the page after the interview. The game itself (boss.js) loads only when you open it.
import { h, P } from '../lib/ui.js';
import { progress } from '../lib/progress.js';
import { beads } from '../lib/game.js';
import { unlock } from '../lib/voice.js';

/* shut until every answer in one interview was right */
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('boss');      // only for trying it on your own computer: ?boss=1, or ?boss=7 for ring 7
// another course can bring its own boss: { course, interview, id, key, img, text, boss }
export function gate({ course = 'transformer', interview = 'interview', id: ID = 'interview-boss', key = 'boss', img = 'film/boss.jpg', text = 'Build a working Transformer from everything you learned.', boss = () => import('./boss.js') } = {}) {
  const box = h('section', { class: 'boss-gate', 'aria-label': 'The final boss' }), draw = () => {
    const open = progress.get().open?.[key] || local, best = progress.get().beads[ID]; box.classList.toggle('open', !!open);
    const go = !open ? h('a', { class: 'btn go', href: `#${course}/${interview}`, text: 'Go to the interview' }) : h('button', { type: 'button', class: 'btn go', text: best ? 'Build it again' : 'Face the final boss', onclick: async (e) => { unlock(); const b = e.currentTarget; b.disabled = true; try { await (await boss()).fight(local ? { from: Math.max(0, +local - 1) } : {}); } catch (x) { console.error(x); note.textContent = 'The game didn’t load. Please try again.'; } b.disabled = false; } }), note = h('p', { class: 'small', role: 'status' });
    box.replaceChildren(h('img', { src: img, alt: '', width: 1280, height: 720, loading: 'lazy' }), h('div', {}, h('h2', { text: open ? 'The gate is open' : 'Locked' }), P(open ? text : 'Get all eight interview questions right in one go, and the gate opens.'), best ? beads(best) : null, go, note));
  };
  draw(); progress.onChange(() => { if (box.isConnected) draw(); }); return box;
}
