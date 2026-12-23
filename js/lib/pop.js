// The word that is being spoken grows and gets bolder, and its neighbours make room for it. Then everything slides back.
// The page itself never moves: the line that is being read is drawn once more on top, word by word, in the same fonts and colours, while the original
// is made invisible for that moment (CSS Custom Highlight API). grow(src, a) shows the word at letter a of a text from read() in voice.js; settle() ends it.
const calm = matchMedia('(prefers-reduced-motion: reduce)'), can = typeof Highlight === 'function' && !!globalThis.CSS?.highlights, BACK = 260;
const LOOK = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'letterSpacing', 'textTransform', 'fontVariantNumeric', 'fontFeatureSettings', 'color'];
const lines = new Set(); let line = null, raf = 0, hidden = null;
// a shadow root of its own, so that nothing on the page notices. In a dialog it has to be inside, or it would be behind
const shelf = (el) => { const home = el.closest('dialog') || document.body; let host = home.querySelector(':scope > .voice-pops'); if (!host) { host = document.createElement('div'); host.className = 'voice-pops'; host.setAttribute('aria-hidden', 'true'); host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:40;pointer-events:none'; host.attachShadow({ mode: 'open' }).innerHTML = `<style>
  b { position: fixed; left: 0; top: 0; white-space: pre; font-weight: inherit; }
  i { display: block; font-style: inherit; transform: translateX(var(--x, 0px)); transform-origin: 50% 80%; -webkit-text-stroke: 0 currentColor; paint-order: stroke fill; transition: transform ${BACK}ms cubic-bezier(.3, .75, .3, 1), -webkit-text-stroke-width ${BACK}ms ease; }
  .big { z-index: 1; } .big i { transform: scale(var(--k)); -webkit-text-stroke-width: .055em; transition: transform .19s cubic-bezier(.25, 1.6, .45, 1), -webkit-text-stroke-width .13s ease; }
  .calm i { transition: none; transform: none !important; }</style>`; home.append(host); } return host.shadowRoot; };
const range = (src, a, z) => { const p = src.at[a], q = src.at[z - 1]; if (!p?.[0]?.isConnected || !q?.[0]?.isConnected) return null; try { const r = new Range(); r.setStart(...p); r.setEnd(q[0], q[1] + 1); return r; } catch { return null; } };
const rect = (r) => { const l = [...r.getClientRects()].filter((x) => x.width > 0); if (!l.length) return null; const f = l[0], same = l.filter((x) => Math.abs(x.top - f.top) < f.height / 2); return { left: Math.min(...same.map((x) => x.left)), right: Math.max(...same.map((x) => x.right)), top: f.top, height: f.height, mid: f.top + f.height / 2 }; };
const veil = () => { if (!can) return; if (!hidden) { hidden = new Highlight(); CSS.highlights.set('voice-word', hidden); } hidden.clear(); for (const l of lines) for (const w of l.words) hidden.add(w.range); };
// the number of a source is a little sign: it stays where it is, and nothing slides over it
const chip = (src, [a, z]) => { for (let i = a; i < z; i++) if (src.at[i]?.[0]?.parentElement?.matches('.rag-cite')) return true; return false; };
// one word again, piece by piece: a part of it can be bold, or a link
const copy = (src, a, z, r) => { const box = document.createElement('b'), word = document.createElement('i'); let run = null, node = null; for (let i = a; i < z; i++) { const [n, k] = src.at[i]; if (!n) continue; if (n !== node) { node = n; run = document.createElement('span'); const s = getComputedStyle(n.parentElement); for (const x of LOOK) run.style[x] = s[x]; word.append(run); } run.append(n.data[k]); } if (calm.matches) box.className = 'calm'; box.append(word); return { a, z, range: r, box, word }; };
const put = (w) => { const r = rect(w.range); if (!r) return false; w.wide = r.right - r.left; w.box.style.transform = `translate(${r.left}px, ${r.top}px)`; w.box.style.lineHeight = `${r.height}px`; return true; };
const follow = () => { raf = 0; for (const l of [...lines]) for (const w of l.words) if (!w.range.startContainer.isConnected || !put(w)) { drop(l); break; } if (lines.size) raf = requestAnimationFrame(follow); };
const drop = (l) => { clearTimeout(l.end); if (!lines.delete(l)) return; l.words.forEach((w) => w.box.remove()); if (line === l) line = null; veil(); };
const rest = (l) => { l.words.forEach((w) => { w.box.classList.remove('big'); w.word.style.setProperty('--x', '0px'); }); };
export const settle = () => { const l = line; line = null; if (!l || l.end) return; rest(l); l.end = setTimeout(drop, calm.matches ? 0 : BACK, l); };
export const grow = (src, a) => {
  if (!src?.at?.length || !can) return; const start = src.at[a]?.[0], el = start?.parentElement; if (!el || el.closest('.rag-aloud')) return settle();
  if (!src.words) src.words = [...src.text.matchAll(/\S+/g)].map((m) => [m.index, m.index + m[0].length]); const n = src.words.findIndex(([x, z]) => a >= x && a < z); if (n < 0 || chip(src, src.words[n])) return settle();
  if (line?.src !== src || !line.words.some((w) => w.a === src.words[n][0])) {
    settle(); const mine = range(src, ...src.words[n]), r = mine && rect(mine); if (!r) return; const l = { src, words: [], end: 0 };
    // all words that stand in the same line
    const beside = (i, step) => { const out = []; for (let k = i + step; k >= 0 && k < src.words.length; k += step) { const q = range(src, ...src.words[k]), t = q && rect(q); if (!t || Math.abs(t.mid - r.mid) > r.height * 0.45 || (step > 0 ? t.left < r.left : t.left > r.left)) break; if (chip(src, src.words[k])) { l[step > 0 ? 'wallR' : 'wallL'] = true; break; } out.push(copy(src, ...src.words[k], q)); } return out; };
    l.words = [...beside(n, -1).reverse(), copy(src, ...src.words[n], mine), ...beside(n, 1)]; const at = shelf(el); l.words.forEach((w) => { put(w); at.append(w.box); }); for (const o of [...lines]) if (o.end && o.words.some((w) => l.words.some((x) => x.a === w.a && o.src === src))) drop(o); lines.add(l); line = l; veil(); at.host.getBoundingClientRect();
  }
  const i = line.words.findIndex((w) => w.a === src.words[n][0]), me = line.words[i], k = 1 + Math.max(0.17, Math.min(0.36, 24 / me.wide)), room = (k - 1) * me.wide / 2 + 1.2;
  line.words.forEach((w, j) => { const far = Math.abs(j - i), wall = j < i ? line.wallL && i + 1 : line.wallR && line.words.length - i, soft = Math.min(7, wall || 7); w.box.classList.toggle('big', !far); w.word.style.setProperty('--x', `${far ? Math.sign(j - i) * room * Math.max(0, 1 - (far - (wall && wall < 8 ? 0 : 1)) / soft) : 0}px`); }); me.word.style.setProperty('--k', k.toFixed(3)); if (!raf) raf = requestAnimationFrame(follow);
};
