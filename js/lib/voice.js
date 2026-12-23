// The voice. Reads a piece of the page aloud and lights up every word as it is spoken. A tiny voice model makes the speech in the
// visitor's own browser (js/lib/speaker.js), so any text works. It loads when somebody first wants to hear something. If it can't run, the browser's own voice reads.
const KEY = 'edulater-voice', heard = new Set(); let on = true, now = null;
try { on = localStorage.getItem(KEY) !== '0'; } catch { /* private window */ }
export const voice = { get on() { return on; }, set(v) { if (v === on) return; on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* fine */ } if (!v) stop(); heard.forEach((f) => f(v)); }, onChange: (f) => { heard.add(f); return () => heard.delete(f); }, get talking() { return !!now; } };

/* ---------- text: what is said, and where it stands on the page ---------- */
const SKIP = '.speak, svg, canvas, [hidden], script, style, .beads, .game-start, button:not(.term):not(.rag-cite):not(.opt)', BLOCK = /^(P|DIV|LI|H[1-6]|UL|OL|TD|TH|TR|SMALL|BLOCKQUOTE|SECTION|DD|DT|BUTTON)$/;
// all characters of an element, each with its place, so that a word can be lit up again later
export function read(el) {
  const text = [], at = []; const put = (c, node, i) => { if (/\s/.test(c)) { if (c !== '\n' || node) c = ' '; if (!text.length || /\s/.test(text.at(-1))) { if (c === '\n' && text.length) text[text.length - 1] = '\n'; return; } } text.push(c); at.push([node, i]); };
  const walk = (n) => { if (n.nodeType === 3) { for (let i = 0; i < n.data.length; i++) put(n.data[i], n, i); return; } if (n.nodeType !== 1 || (n !== el && n.matches(SKIP))) return; const b = n !== el && (BLOCK.test(n.tagName) || getComputedStyle(n).display === 'block') && !n.matches('.term, .rag-cite'); if (b) put('\n'); const apart = n.children.length > 1 && /flex|grid/.test(getComputedStyle(n).display); n.childNodes.forEach((c) => { walk(c); if (apart) put(' '); }); if (b) put('\n'); };
  walk(el); return { text: text.join(''), at };
}
// one sentence at a time, each with the start of its words
export const sentences = (text) => { const out = []; for (const m of text.matchAll(/[^\n]+/g)) { let from = 0; const s = m[0], cut = (z) => { const raw = s.slice(from, z), lead = raw.length - raw.trimStart().length, t = raw.trim(); if (/[\p{L}\d]/u.test(t)) out.push({ t, a: m.index + from + lead }); from = z; }; for (const x of s.matchAll(/(?:[.!?]|(?<!\s)…)["”’)\]]*\s+(?=["“‘(]?[A-Z0-9])/g)) cut(x.index + x[0].length); cut(s.length); } return out; };
/* ---------- light: the CSS Custom Highlight API marks words without touching the page ---------- */
const can = typeof Highlight === 'function' && !!globalThis.CSS?.highlights, light = (name, node, a, b) => { if (!can) return; if (!node) { CSS.highlights.delete(name); return; } try { const r = new Range(); r.setStart(...a); r.setEnd(...b); CSS.highlights.set(name, new Highlight(r)); } catch { CSS.highlights.delete(name); } };
const mark = (src, name, a, z) => { const p = src?.at[a], q = src?.at[z - 1]; if (p?.[0] && q?.[0]) light(name, true, p, [q[0], q[1] + 1]); }, dark = () => { light('voice-word'); light('voice-line'); };

/* ---------- sound ---------- */
const british = () => document.documentElement.dataset.course === 'rag', kept = new Map(), asked = new Map(), wants = new Set(); let maker = null, broken = false, count = 0, loaded = 0;
// how much of the voice has arrived, from 0 to 1. For the note that says so
export const onLoad = (f) => { wants.add(f); f(loaded); return () => wants.delete(f); };
const worker = () => { if (maker) return maker; maker = new Worker(new URL('speaker.js', import.meta.url), { type: 'module' }); maker.onmessage = ({ data }) => { if (data.part != null) { loaded = Math.min(0.99, data.part); wants.forEach((f) => f(loaded)); return; } if (loaded < 1 && !data.error) { loaded = 1; wants.forEach((f) => f(1)); } const ok = asked.get(data.id); asked.delete(data.id); ok?.(data); }; maker.onerror = (e) => { console.warn('voice', e.message || e); broken = true; asked.forEach((ok) => ok({ error: 'the voice model didn’t start' })); asked.clear(); }; return maker; };
// the speech for a sentence: { url, times }, or null if this browser can't make it. The last ones are kept
const make = (text, gb) => { const k = `${gb ? 'gb' : 'us'} ${text}`; if (kept.has(k)) { const v = kept.get(k); kept.delete(k); kept.set(k, v); return v; } if (broken || typeof Worker !== 'function') return Promise.resolve(null);
  const v = new Promise((ok) => { const id = ++count; asked.set(id, ok); worker().postMessage({ id, text, gb }); }).then((r) => { if (r.error) { console.warn('voice', r.error); kept.delete(k); if (loaded < 1) broken = true; return null; } return r.wav ? { url: URL.createObjectURL(new Blob([r.wav], { type: 'audio/wav' })), times: r.times } : { times: [] }; }); kept.set(k, v); if (kept.size > 48) { const [old, x] = kept.entries().next().value; kept.delete(old); x.then((y) => y?.url && setTimeout(() => URL.revokeObjectURL(y.url), 60000)); } return v; };
const USED = 'edulater-voice-used', used = () => { try { localStorage.setItem(USED, '1'); } catch { /* fine */ } };
// who has used the voice before gets it ready in the background, so that it answers at once
export const warm = () => { try { if (on && localStorage.getItem(USED) && !navigator.connection?.saveData) make('Ready.', british()); } catch { /* fine */ } };
const player = globalThis.Audio ? new Audio() : {}; player.preload = 'auto'; let unlocked = false;
// a phone only lets a page speak after a tap: the first tap opens the one player that everything uses
export const unlock = () => { if (unlocked) return; unlocked = true; player.muted = true; player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='; player.play().catch(() => {}).finally(() => { player.muted = false; }); };
const clip = (job, url, times, light1) => new Promise((ok) => {
  player.src = url; let raf = 0, last = -1; const end = () => { cancelAnimationFrame(raf); player.onended = player.onerror = null; job.quit = null; ok(); }, step = () => { const t = player.currentTime + 0.04; let i = last; while (i + 1 < times.length && times[i + 1] <= t) i++; if (i !== last) { last = i; light1(i); } raf = requestAnimationFrame(step); };
  job.quit = () => { player.pause(); end(); }; player.onended = end; player.onerror = end; player.play().then(() => { raf = requestAnimationFrame(step); }).catch(end);
});
const own = (job, text, light1, starts) => new Promise((ok) => {
  const S = globalThis.speechSynthesis; if (!S) return ok(); const u = new SpeechSynthesisUtterance(text.replace(/[“”*]/g, '')), lang = british() ? 'en-GB' : 'en-US', all = S.getVoices().filter((v) => v.lang.replace('_', '-').startsWith('en')); u.lang = lang; u.voice = all.find((v) => v.lang.replace('_', '-') === lang && /natural|google|samantha|sonia|hazel|aria|jenny/i.test(v.name)) || all.find((v) => v.lang.replace('_', '-') === lang) || all[0] || null;
  let shut = 0; const end = () => { clearTimeout(shut); u.onend = u.onerror = null; job.quit = null; ok(); }; u.onend = u.onerror = end; u.onboundary = (e) => { let i = 0; while (i + 1 < starts.length && starts[i + 1] <= e.charIndex) i++; light1(i); }; job.quit = () => { S.cancel(); end(); }; shut = setTimeout(end, 3000 + text.length * 110); S.speak(u);
});
export function stop() { const j = now; now = null; if (!j) return; j.dead = true; j.quit?.(); dark(); j.done(false); }
// say everything in these elements, one after the other. Returns true when it got to the end
export function speak(list) {
  stop(); const job = { dead: false, quit: null }, gb = british(), parts = [list].flat().flatMap((x) => { const src = typeof x === 'string' ? { text: x, at: [] } : read(x); return sentences(src.text).map((s) => ({ ...s, src, el: typeof x === 'string' ? null : x })); }); now = job;
  return new Promise((done) => {
    job.done = done; (async () => {
      for (const [n, p] of parts.entries()) {
        const words = [...p.t.matchAll(/\S+/g)].map((m) => [m.index, m.index + m[0].length]), said = make(p.t, gb); if (parts[n + 1]) make(parts[n + 1].t, gb); const v = await said; if (job.dead) return; if (v && !v.url) continue;
        mark(p.src, 'voice-line', p.a, p.a + p.t.length); const one = (i) => { const w = words[i]; if (w && !job.dead) mark(p.src, 'voice-word', p.a + w[0], p.a + w[1]); };
        if (v) used(); if (v) await clip(job, v.url, v.times, one); else await own(job, p.t, one, words.map((w) => w[0])); if (job.dead) return; await new Promise((ok) => setTimeout(ok, 140)); if (job.dead) return;
      }
      dark(); if (now === job) now = null; done(true);
    })();
  });
}
if (globalThis.document) { addEventListener('hashchange', stop); addEventListener('pagehide', stop); document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }); document.addEventListener('play', (e) => { if (e.target.tagName === 'VIDEO') stop(); }, true); }
