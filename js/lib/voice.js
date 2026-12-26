// The voice. Reads a piece of the page aloud, and every word grows as it is spoken (pop.js). A tiny voice model makes the speech in the
// visitor's own browser (js/lib/speaker.js), so any text works, and there is only this one voice. It loads together with the page, in the background. If a browser can't run it, the site stays silent.
import { grow, settle } from './pop.js';

const KEY = 'edulater-voice', heard = new Set(); let on = true, now = null;
try { on = localStorage.getItem(KEY) !== '0'; } catch { /* private window */ }
export const voice = { get on() { return on; }, set(v) { if (v === on) return; on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* fine */ } if (!v) stop(); heard.forEach((f) => f(v)); }, onChange: (f) => { heard.add(f); return () => heard.delete(f); }, get talking() { return !!now; }, get works() { return !broken; } };

/* ---------- text: what is said, and where it stands on the page ---------- */
const SKIP = '.speak, svg, canvas, [hidden], script, style, .game-start, button:not(.term):not(.rag-cite):not(.opt)', BLOCK = /^(P|DIV|LI|H[1-6]|UL|OL|TD|TH|TR|SMALL|BLOCKQUOTE|SECTION|DD|DT|BUTTON)$/;
// all characters of an element, each with its place, so that a word can be lit up again later
export function read(el) {
  const text = [], at = []; const put = (c, node, i) => { if (c === '\u2060') return; /* keeps GPT-2 on one line, but the voice would stumble over it */ if (/\s/.test(c)) { if (c !== '\n' || node) c = ' '; if (!text.length || /\s/.test(text.at(-1))) { if (c === '\n' && text.length) text[text.length - 1] = '\n'; return; } } text.push(c); at.push([node, i]); };
  const walk = (n) => { if (n.nodeType === 3) { for (let i = 0; i < n.data.length; i++) put(n.data[i], n, i); return; } if (n.nodeType !== 1 || (n !== el && n.matches(SKIP))) return; const b = n !== el && (BLOCK.test(n.tagName) || getComputedStyle(n).display === 'block') && !n.matches('.term, .rag-cite'); if (b) put('\n'); const apart = n.children.length > 1 && /flex|grid/.test(getComputedStyle(n).display); n.childNodes.forEach((c) => { walk(c); if (apart) put(' '); }); if (b) put('\n'); };
  walk(el); return { text: text.join(''), at };
}
// one sentence at a time, each with the start of its words
export const sentences = (text) => { const out = []; for (const m of text.matchAll(/[^\n]+/g)) { let from = 0; const s = m[0], cut = (z) => { const raw = s.slice(from, z), lead = raw.length - raw.trimStart().length, t = raw.trim(); if (/[\p{L}\d]/u.test(t)) out.push({ t, a: m.index + from + lead }); from = z; }; for (const x of s.matchAll(/[.!?…]["”’)\]]*\s+(?=["“‘(]?[A-Z0-9])/g)) if (x[0][0] !== '…' || /\S/.test(s[x.index - 1] || ' ')) cut(x.index + x[0].length); cut(s.length); } return out; };
/* ---------- sound ---------- */
const british = () => document.documentElement.dataset.course === 'rag', kept = new Map(), asked = new Map(), wants = new Set(); let maker = null, broken = false, count = 0, loaded = 0;
// how much of the voice has arrived, from 0 to 1, whether somebody is waiting for it, whether it can't run here, and a hint: 'slow' (a sentence takes a moment) or 'tap' (the phone wants a tap first)
let hint = ''; const tip = (h) => { if (h !== hint) { hint = h; news(); } };
const news = () => { wants.forEach((f) => f(loaded, !!now, broken, hint)); if (broken) heard.forEach((f) => f(on)); };
export const onLoad = (f) => { wants.add(f); f(loaded, !!now, broken, hint); return () => wants.delete(f); };
// the speaker works beside the page. If it stumbles before it ever spoke (a file didn't come through), a new one takes over its work, a few times
let falls = 0; const give = () => { broken = true; news(); asked.forEach(({ ok }) => ok({ error: 'the voice can’t run here' })); asked.clear(); };
const fall = (why) => { if (!maker) return; maker.terminate?.(); maker = null; console.warn('voice', why); if (++falls > 4) return give(); setTimeout(() => { try { asked.forEach(({ job }) => worker().postMessage(job)); } catch { give(); } }, 500 * 2 ** falls); };
const worker = () => { if (maker) return maker; const m = maker = new Worker(new URL('speaker.js', import.meta.url), { type: 'module' }); if (held) m.postMessage({ hold: true });
  m.onmessage = ({ data }) => { if (m !== maker) return; if (data.part != null) { if (loaded < 1) { loaded = Math.max(loaded, Math.min(0.99, data.part)); news(); } return; } if (data.error && loaded < 1) return fall(data.error); if (loaded < 1) { loaded = 1; news(); } const a = asked.get(data.id); asked.delete(data.id); a?.ok(data); };
  m.onerror = (e) => { if (m === maker) fall(e.message || 'the speaker didn’t start'); }; return m; };
// the speech for a sentence: { url, times }, or null if this browser can't make it. The last ones are kept
const make = (text, gb) => { const k = `${gb ? 'gb' : 'us'} ${text}`; if (kept.has(k)) { const v = kept.get(k); kept.delete(k); kept.set(k, v); return v; } if (!broken && (typeof Worker !== 'function' || typeof WebAssembly !== 'object')) { broken = true; news(); } if (broken) return Promise.resolve(null);
  const v = new Promise((ok) => { const job = { id: ++count, text, gb }; asked.set(job.id, { ok, job }); try { if (!falls || maker) worker().postMessage(job); } catch { give(); } }).then((r) => { if (r.error) { console.warn('voice', r.error); kept.delete(k); return null; } return r.wav ? { url: URL.createObjectURL(new Blob([r.wav], { type: 'audio/wav' })), times: r.times } : { times: [] }; }); kept.set(k, v); if (kept.size > 48) { const [old, x] = kept.entries().next().value; kept.delete(old); x.then((y) => y?.url && setTimeout(() => URL.revokeObjectURL(y.url), 60000)); } return v; };
// gets the voice ready while the page loads, with the words of this course, so that it answers at once
export const warm = () => { make('Ready.', british()); };
// A film goes first, and so does Python (js/python/py.js): while one of them is loading, the download of the voice waits. When somebody is waiting for the voice, a film no longer holds it up. Python still goes first: it's smaller, and the voice is ready at the same time either way
let held = false; const holds = new Set(), tellHold = () => { const yes = holds.size > 0; if (yes === held) return; held = yes; maker?.postMessage({ hold: yes }); };
export const hold = (yes, who = 'film') => { if (yes) { if (loaded >= 1 || (now && who === 'film')) return; holds.add(who); } else holds.delete(who); tellHold(); };
const film = (e) => { const v = e.target.closest?.('video'); if (!v) return; const b = v.buffered, all = b.length && v.duration && b.end(b.length - 1) >= v.duration - 0.5; if (e.type === 'play') stop(); if (/^(play|waiting)$/.test(e.type)) hold(!all); else if (e.type !== 'progress' || all) hold(false); };
const player = globalThis.Audio ? new Audio() : {}; player.preload = 'auto'; let unlocked = false;
// a phone only lets a page speak after a tap: the first tap opens the one player that everything uses
// (a moment of real silence: on an iPhone a muted sound wouldn't count)
export const unlock = () => { if (unlocked) return; unlocked = true; const n = 1600, v = new DataView(new ArrayBuffer(44 + n)), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true); new Uint8Array(v.buffer, 44).fill(128);
  player.src = URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' })); player.play().catch((e) => { if (e.name === 'NotAllowedError') unlocked = false; }); };
const clip = (job, url, times, light1) => new Promise((ok) => {
  player.src = url; let raf = 0, last = -1; const end = () => { cancelAnimationFrame(raf); player.onended = player.onerror = null; job.quit = null; ok(); }, step = () => { const t = player.currentTime + 0.04; let i = last; while (i + 1 < times.length && times[i + 1] <= t) i++; if (i !== last) { last = i; light1(i); } raf = requestAnimationFrame(step); };
  const again = () => { tip(''); go(); }, go = () => player.play().then(() => { unlocked = true; raf = requestAnimationFrame(step); }).catch((e) => { if (e.name !== 'NotAllowedError' || job.dead) return end(); tip('tap'); document.addEventListener('click', again, { once: true, capture: true }); });
  job.quit = () => { document.removeEventListener('click', again, { capture: true }); player.pause(); end(); }; player.onended = end; player.onerror = end; go();
});
export function stop() { const j = now; now = null; if (!j) return; j.dead = true; j.quit?.(); settle(); tip(''); j.done?.(false); }
// say everything in these elements, one after the other. Returns true when it got to the end
export function speak(list) {
  stop(); hold(false); const job = { dead: false, quit: null }, gb = british(), parts = [list].flat().flatMap((x) => { const src = typeof x === 'string' ? { text: x, at: [] } : read(x); return sentences(src.text).map((s) => ({ ...s, src, el: typeof x === 'string' ? null : x })); }); now = job;
  return new Promise((done) => {
    job.done = done; if (loaded < 1 && !broken) news(); (async () => {
      for (const [n, p] of parts.entries()) {
        const words = [...p.t.matchAll(/\S+/g)].map((m) => [m.index, m.index + m[0].length]), said = make(p.t, gb); if (parts[n + 1]) make(parts[n + 1].t, gb); const slow = setTimeout(() => { if (!job.dead && loaded >= 1) tip('slow'); }, 900), v = await said; clearTimeout(slow); if (job.dead) return; tip(''); if (v && !v.url) continue;
        const one = (i) => { const w = words[i]; if (w && !job.dead) grow(p.src, p.a + w[0]); }; if (location.hostname === 'localhost') globalThis.voiceSays?.(p.t);
        if (v) await clip(job, v.url, v.times, one); else break; if (job.dead) return; settle(); await new Promise((ok) => setTimeout(ok, 140)); if (job.dead) return;
      }
      settle(); if (now === job) now = null; news(); done(true);
    })();
  });
}
if (globalThis.document) { addEventListener('online', () => { if (broken) { broken = false; falls = 0; news(); warm(); } }); addEventListener('hashchange', () => { stop(); hold(false); }); for (const t of ['play', 'waiting', 'progress', 'suspend', 'pause', 'ended', 'error']) document.addEventListener(t, film, true); addEventListener('pagehide', stop); document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }); }
