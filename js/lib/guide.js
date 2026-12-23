// The talking guide of a game. You press "Play", and from then on the voice says what to do, what just happened and what it means.
// It listens to the texts that every game writes anyway, so a game doesn't have to do anything for it.
import { h } from './ui.js';
import { voice, speak, stop, unlock, read } from './voice.js';

const TEXT = 'h3, h4, p, li, .say, .after, .goal, .bench-goal, .rag-sheet, .opt:not(:disabled), [role="status"]', NOT = '.hud, .bench, .rag-lamps, .small-print, .no-voice, .beads, svg, .film';
export function guide(root, body, how) {
  const last = new WeakMap(), told = new Set(); let live = false, wait = 0, touched = 0, queue = null, mine = 0;
  // what is new since the last time, in the order of the page. The innermost elements only, so nothing is said twice
  const fresh = () => { const all = [...body.querySelectorAll(TEXT)].filter((e) => !e.closest(NOT) && !e.closest('[hidden]') && !e.dataset.quiet), out = []; for (const e of all) { if (all.some((x) => x !== e && x.contains(e) && !x.matches('.result, .after') && x.matches('p, li, h3, h4, .opt'))) continue; if (all.some((x) => x !== e && e.contains(x))) { const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()); if (!own) continue; } const t = read(e).text.trim(); if (last.get(e) === t) continue; last.set(e, t); if (e.matches('li, .opt')) { if (told.has(t)) continue; told.add(t); } if (t.length < 30 && /\d%?$/.test(t) && /^[^.!?:]*$/.test(t)) continue; if (/\p{L}{2}/u.test(t) && !/^Loading/.test(t) && !out.some((o) => o.contains(e))) out.push(e); } return out; };
  const talk = async (list) => { const me = ++mine; queue = null; const end = await speak(list); if (end && me === mine && queue && live) { const q = queue.filter((e) => e.isConnected !== false); queue = null; if (q.length) talk(q); } };
  const hear = () => { wait = 0; if (!live || !root.isConnected) return; const list = fresh(); if (!voice.on || !list.length) return; if (voice.talking && performance.now() - touched > 900) queue = list; else talk(list); };      // your own move interrupts the voice; the game itself waits its turn
  new MutationObserver((l) => { if (!live || l.every((m) => [...m.addedNodes, ...m.removedNodes].every((n) => n.classList?.contains('speak')) && m.type === 'childList' && m.addedNodes.length + m.removedNodes.length)) return; clearTimeout(wait); wait = setTimeout(hear, 170); }).observe(body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  for (const n of ['pointerdown', 'keydown']) root.addEventListener(n, () => { touched = performance.now(); }, true);
  const go = h('button', { type: 'button', class: 'btn go game-play', onclick: () => begin() }), flip = h('button', { type: 'button', class: 'game-voice', onclick: () => { unlock(); const quietly = voice.on; voice.set(!voice.on); if (quietly) begin(); } }), cover = h('div', { class: 'game-start' }, h('div', {}, go, flip));
  const show = () => { go.textContent = voice.on && voice.works ? 'Play with voice' : 'Play'; flip.textContent = voice.on ? 'Play without voice' : 'Turn the voice on'; }; show(); const off = voice.onChange((v) => { if (!cover.isConnected) { if (v && voice.works && live && root.isConnected && !voice.talking) { fresh(); talk([how, ...again()]); } return; } show(); });
  const again = () => [...body.querySelectorAll('.bench-goal, .goal, .big-q, .result')].filter((e) => !e.closest('[hidden]')).slice(0, 2);
  const begin = () => { unlock(); live = true; root.dataset.on = '1'; root.dispatchEvent(new Event('begin')); cover.remove(); body.inert = false; const list = fresh(); (body.querySelector('.bench') || body.querySelector('button, input, [tabindex]'))?.focus({ preventScroll: true }); if (voice.on) talk([how, ...list]); };
  body.inert = true; return { cover, begin, off, stop };
}
// wait until someone pressed Play on the game that this element belongs to
export const begun = (el) => new Promise((ok) => { const g = el.closest('.game'); if (!g || g.dataset.on) ok(); else g.addEventListener('begin', ok, { once: true }); });
