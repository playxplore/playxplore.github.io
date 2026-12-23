// The cast of the kitchen: six characters, painted with Nano Banana 3 in Google Flow, cut out and kept in art/kitchen/. One picture for every mood.
import { h } from '../lib/ui.js';

// w, h: size of the pictures. mid: where the middle of the body is, so nobody jumps when the mood changes
const CAST = {
  owl: { w: 728, h: 742, mid: 318, name: 'The inspector', moods: ['look', 'lens', 'alarm', 'puzzled', 'happy'] },
  dog: { w: 593, h: 698, mid: 293, name: 'The doorman', moods: ['calm', 'stop', 'happy'] },
  parrot: { w: 629, h: 666, mid: 202, name: 'The AI', moods: ['listen', 'talk', 'proud'] },
  cat: { w: 610, h: 693, mid: 353, name: 'The supplier', moods: ['calm', 'busy', 'angry'] },
  guest1: { w: 401, h: 528, mid: 200, name: 'Ben', moods: ['hungry', 'happy', 'bored', 'cross'] },
  guest2: { w: 377, h: 589, mid: 188, name: 'Aiko', moods: ['hungry', 'happy', 'bored', 'cross'] },
};
const src = (who, mood) => `art/kitchen/${who}-${mood}.webp`;
// for the small drawings: as part of an SVG, the middle at 0, the feet at `foot`
export const figure = (who, mood, tall = 240, foot = 124) => { const c = CAST[who], k = tall / c.h; return `<image href="${src(who, mood)}" x="${(-c.mid * k).toFixed(1)}" y="${foot - tall}" width="${(c.w * k).toFixed(1)}" height="${tall}"/>`; };
// for the big scenes: all moods lie on top of each other and one is shown, so nothing flickers. a.mood('happy') changes it
export function actor(who, first = CAST[who].moods[0]) {
  const c = CAST[who], all = c.moods.map((m) => h('img', { src: src(who, m), alt: '', width: c.w, height: c.h, draggable: 'false', decoding: 'async' })), el = h('div', { class: `kn-actor kn-${who}`, role: 'img', style: `aspect-ratio:${c.w}/${c.h}` }, all); let was = '';
  el.mood = (m) => { if (m === was) return; was = m; c.moods.forEach((x, i) => all[i].classList.toggle('on', x === m)); el.dataset.mood = m; el.setAttribute('aria-label', `${c.name}: ${m}`); el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }; el.mood(first); return el;
}
