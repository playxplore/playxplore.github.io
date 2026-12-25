// The clear pictures in the films of "LangChain & LangGraph": boxes, arrows, a record with fields, messages. Everything carries its real name, and everything stays long enough to read.
// kit(K, T): K is the drawing table of films/paper.js, T knows when each line is said. Times are given as at(line, part of the line).
export const kit = (K, T) => {
  const { g, save, C, strip, note, clamp, ease, out, line: svg, tick } = K, HEAD = '"Times New Roman", Times, serif', TYPE = '"Courier New", Courier, monospace', TEXT = 'Barlow, Arial, sans-serif';
  const at = (i, f = 0) => T.L(i) + f * (T.E(i) - T.L(i)), pop = (t, a) => (t < a ? 0 : out(clamp((t - a) / 0.36))), during = (t, list) => list.some(([p, q = 1e9]) => t >= p && t < q), P = (x, y, X, Y) => `M${x} ${y}L${X} ${Y}`;
  // the largest writing that fits: phones show these films only a hand wide
  const fit = (list, size, w, weight, face) => { g.font = `${weight} ${size}px ${face}`; const long = Math.max(1, ...list.map((l) => g.measureText(l).width)); return size * Math.min(1, w / long); };
  // a step, a model, a thing. on: [[from, to]] when it's working. dim: when it steps back. done: when it gets its check mark
  const box = (text, x, y, t, { w = 370, h = 150, a = -9, b = 1e9, size = 50, sub = '', on = [], dim = [], red = false, dark = false, done = 1e9 } = {}) => {
    const k = pop(t, a); if (!k || t >= b) return; const hot = during(t, on), low = during(t, dim), L = text.split('\n'); size = fit(L, size * 1.24, w - 30, 700, HEAD); size = Math.min(size, (h - (sub ? 62 : 16)) / L.length / 1.08); const small = sub ? fit([sub], 42, w - 24, 600, TEXT) : 0, lh = size * 1.08, all = L.length * lh + (sub ? small * 1.2 : 0);
    save(() => {
      g.translate(x, y + (1 - k) * 34); g.scale(0.93 + 0.07 * k, 0.93 + 0.07 * k); g.globalAlpha = k * (low ? 0.3 : 1); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-w / 2 + 9, -h / 2 + 13, w, h); if (hot) { g.fillStyle = C.gold; g.fillRect(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24); }
      g.fillStyle = red ? C.red : dark ? '#2b3040' : C.white; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = red || dark ? C.white : C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${size}px ${HEAD}`; let Y = -all / 2 + lh / 2 + size * 0.04; for (const l of L) { g.fillText(l, 0, Y); Y += lh; } if (sub) { g.font = `600 ${small}px ${TEXT}`; g.fillStyle = red || dark ? 'rgba(251,247,236,.9)' : '#5b513e'; g.fillText(sub, 0, Y - lh / 2 + small * 0.6); }
      if (t >= done) { g.fillStyle = '#2f6b45'; g.beginPath(); g.arc(w / 2 - 4, -h / 2 + 4, 34, 0, 7); g.fill(); tick(w / 2 - 4, -h / 2 + 6, 17, t, done); }
    });
  };
  // an arrow along a path. on: when it lights up. text: what's on it, at tx, ty
  const arrow = (d, t, { a = -9, b = 1e9, on = [], text = '', tx = 0, ty = 0, dash = false, dim = [], size = 54, head = true } = {}) => {
    if (t < a || t >= b) return; const S = svg(d), q = ease(clamp((t - a) / 0.5)), hot = during(t, on), col = hot ? C.gold : '#efe6d0';
    save(() => { if (during(t, dim)) g.globalAlpha = 0.28; g.lineJoin = 'round'; g.lineCap = dash ? 'butt' : 'round'; const e = S.p.getPointAtLength(Math.max(0, S.l * q - (head ? 20 : 0))), z = S.p.getPointAtLength(S.l * q), y = S.p.getPointAtLength(Math.max(0, S.l * q - 26)), r = Math.atan2(z.y - y.y, z.x - y.x); void e; for (const [c, w, o] of [['rgba(0,0,0,.6)', 24, 3], [col, hot ? 14 : 11, 0]]) { save(() => { g.translate(o, o * 2); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = w; const long = Math.max(0.01, S.l * q - (head ? 26 : 0)); g.setLineDash(dash && q === 1 ? [30, 22] : [long, S.l * 2]); if (dash && q === 1) { g.beginPath(); g.save(); g.stroke(S.path); g.restore(); } else g.stroke(S.path); g.setLineDash([]); if (head && q > 0.15) { g.translate(z.x, z.y); g.rotate(r); const k = c === col ? 1 : 1.2; g.beginPath(); g.moveTo(4 * k, 0); g.lineTo(-38 * k, -25 * k); g.lineTo(-38 * k, 25 * k); g.closePath(); g.fill(); } }); } });
    if (text) strip(text, tx, ty, size, t, { a: a + 0.35, red: false, tilt: 0.003 });
  };
  // data on its way along an arrow
  const ball = (d, t, a, dur = 0.9, color = C.red) => { if (t < a || t > a + dur) return; const S = svg(d), p = S.p.getPointAtLength(S.l * ease((t - a) / dur)); save(() => { g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(p.x + 4, p.y + 8, 27, 0, 7); g.fill(); g.fillStyle = C.white; g.beginPath(); g.arc(p.x, p.y, 27, 0, 7); g.fill(); g.fillStyle = color; g.beginPath(); g.arc(p.x, p.y, 19, 0, 7); g.fill(); }); };
  // a record with fields: the state, the store, a checkpoint. rows: [field, [[time, value, kind]]]. The newest value counts, and it's marked yellow for a moment. kind: 'bad' is red
  const record = (title, rows, x, y, t, { a = -9, b = 1e9, w = 760, size = 44, mid = 0.42, red = false } = {}) => {
    const k = pop(t, a); if (!k || t >= b) return; const rh = size * 1.62, h = 92 + rows.length * rh + 18; save(() => {
      g.translate(x, y + (1 - k) * 34); g.globalAlpha = k; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-w / 2 + 9, -h / 2 + 13, w, h); g.fillStyle = C.white; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = red ? C.red : '#2b3040'; g.fillRect(-w / 2, -h / 2, w, 76); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = C.white; g.font = `700 44px ${HEAD}`; g.fillText(title, -w / 2 + 26, -h / 2 + 41);
      rows.forEach(([key, list], i) => { const Y = -h / 2 + 92 + rh * (i + 0.5), now = list.filter(([z]) => t >= z).at(-1); if (now && now[0] > -5 && t < now[0] + 1.5) { g.fillStyle = now[2] === 'bad' ? '#f5c9c4' : '#ffe7a0'; g.fillRect(-w / 2 + 10, Y - rh / 2 + 3, w - 20, rh - 6); } if (i) { g.fillStyle = 'rgba(20,22,29,.18)'; g.fillRect(-w / 2 + 22, Y - rh / 2, w - 44, 2); } g.fillStyle = '#5b513e'; g.font = `700 ${fit([key], size * 0.95, w * mid - 40, 700, TYPE)}px ${TYPE}`; g.fillText(key, -w / 2 + 28, Y); g.fillStyle = now?.[2] === 'bad' ? C.red : now?.[1] ? C.ink : 'rgba(20,22,29,.35)'; const word = now?.[1] || '–'; g.font = `700 ${fit([word], size * 1.12, w * (1 - mid) - 22, 700, HEAD)}px ${HEAD}`; g.fillText(word, -w / 2 + w * mid, Y); });
    });
  };
  // a chat message with its role
  const msg = (role, text, x, y, t, { a = -9, b = 1e9, w = 900, dim = [], bad = false } = {}) => { const k = pop(t, a); if (!k || t >= b) return; save(() => { g.translate(x, y + (1 - k) * 30); g.globalAlpha = k * (during(t, dim) ? 0.25 : 1); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-w / 2 + 8, -52 + 11, w, 108); g.fillStyle = bad ? '#f5c9c4' : C.white; g.fillRect(-w / 2, -52, w, 108); g.fillStyle = role === 'assistant' ? C.red : role === 'system' ? '#3c4a7d' : '#8b7340'; g.fillRect(-w / 2, -52, 16, 108); g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `700 34px ${TYPE}`; g.fillText(role, -w / 2 + 40, -27); g.fillStyle = C.ink; g.font = `700 ${fit([text], 52, w - 70, 700, HEAD)}px ${HEAD}`; g.fillText(text, -w / 2 + 40, 20); }); };
  const head = (text, t, a = -9) => strip(text, 960, 124, 86, t, { a, tilt: -0.006 }), say = (text, y, t, o = {}) => strip(text, o.x ?? 960, y, (o.size ?? 62) * 1.12, t, { red: false, tilt: 0.003, ...o }), code = (lines, x, y, size, t, o = {}) => note(lines, x, y, size, t, o);
  return { ...K, at, box, arrow, ball, record, msg, head, say, code, P, during, pop };
};
// a film: one picture for each line. tear: the page is torn away because something quite new comes. cues: [line, part of it, sound, how loud]
export const film = (pictures, { tears = [], cues = [], use = [] } = {}) => ({
  use, time: { lead: 2.7, gap: 1.05, tail: 2.6 },
  sfx: (T) => [...T.at.map((a, i) => (tears.includes(i) || !i ? ['whoosh', a - 0.3, 0.2] : ['pop', a - 0.05, 0.22])), ...cues.map(([i, f, n, v = 0.3]) => [n, T.L(i) + f * (T.E(i) - T.L(i)), v])],
  scenes: (K, T) => { const D = kit(K, T), P = pictures(D, T); return P.map((front, i) => ({ from: T.L(i) - 0.35, way: i && !tears.includes(i) ? 'cut' : 'tear', dark: 0.66, front })); },
});
