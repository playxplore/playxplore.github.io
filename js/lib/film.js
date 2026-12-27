// A short film: watch it, or read its words. A tap on a sentence jumps there. The video loads only when played.
import { h } from './ui.js';
import { house } from './filmhouse.js';
const secs = (t) => { const [m, s] = t.split(':').slice(-2); return +m * 60 + +s; };
const cues = (text) => text.split(/\r?\n\r?\n/).slice(1).map((b) => { const [t, ...say] = b.trim().split(/\r?\n/), [a, z] = (t || '').split(' --> '); return z && { a: secs(a), z: secs(z), say: say.join(' ') }; }).filter(Boolean);

export function film(id, name, length, version = '') {
  const src = (x) => new URL(`${house(id)}/${id}.${x}${version}`, document.baseURI).href;
  const v = h('video', { playsinline: true, preload: 'none', poster: src('jpg'), width: 1280, height: 720, 'aria-label': `Film: ${name}, ${length} seconds, with captions` },
    h('source', { src: src('mp4'), type: 'video/mp4' }), h('track', { kind: 'captions', src: src('vtt'), srclang: 'en', label: 'English', default: true }));
  const play = h('button', { type: 'button', class: 'film-play', onclick: () => start() }, h('span', { text: `Watch the film (${length} seconds)` }));
  const say = h('ol', { class: 'film-say' }), read = h('details', { class: 'film-read' }, h('summary', { text: 'Read it instead' }), say);
  const root = h('section', { class: 'film', 'aria-label': `Film: ${name}` }, h('div', { class: 'film-box' }, v, play), read);
  const start = (at) => {
    play.remove(); v.controls = true;
    if (at != null) { const to = () => { v.currentTime = at; }; if (v.readyState) to(); else v.addEventListener('loadedmetadata', to, { once: true }); }
    v.play().catch((e) => console.warn('film', e)); v.focus({ preventScroll: true });
  };
  let list = null;
  const words = async () => {
    if (list) return;
    try {
      const r = await fetch(src('vtt')); if (!r.ok) throw new Error(r.status);
      list = cues(await r.text());
      say.replaceChildren(...list.map((c) => h('li', {}, h('button', { type: 'button', text: c.say, onclick: () => start(c.a) }))));
    } catch (e) { console.warn('film words', e); say.replaceChildren(h('li', { text: 'The words didn’t load. Close this and open it again.' })); }
  };
  read.addEventListener('toggle', () => { if (read.open) words(); });
  v.addEventListener('timeupdate', () => list?.forEach((c, i) => say.children[i].classList.toggle('on', v.currentTime >= c.a - 0.05 && v.currentTime < c.z)));
  addEventListener('hashchange', () => v.pause(), { once: true });
  return root;
}
