// The 3D part of "Fact or made up?": GPT-2's words as beads on a thread that you can cut.
// strand(box, { oncut(i), sound }) gives { set(pieces), show({ from, fix, good }), test }.
import { bench } from '../../lib/bench.js';
import { RED, GOLD, TEAL } from '../../lib/workbench.js';
import { calm } from '../../lib/ui.js';

const ROW = 2.15, SPACE = 0.34, LATE = calm() ? 0.5 : 0.95;
export function strand(box, { oncut, sound }) {
  const { w, arena, onTick } = bench(box);
  let beads = [], tags = [], fixed = [], open = false, across = 13.4, trail = null, cutAt = -1, clock = 0, todo = [];
  const later = (s, f) => todo.push([clock + s, f]);

  // rows of beads, read from left to right. Every bead knows the point where its thread comes in
  let lines = 1;
  const lay = () => {
    const wide = across - 1.7, rows = []; let x = 0, row = [];
    for (const b of beads) { const bw = b.g.w * b.size; if (row.length && x + bw > wide) { rows.push([row, x - SPACE]); row = []; x = 0; } b.ox = x + bw / 2; x += bw + SPACE; row.push(b); }
    if (row.length) rows.push([row, x - SPACE]);
    lines = rows.length; rows.forEach(([r, len], k) => r.forEach((b, i) => { b.hx = b.ox - len / 2; b.hy = ((rows.length - 1) / 2 - k) * ROW + 0.25; b.first = i === 0; b.last = i === r.length - 1; }));
  };
  const link = (i) => { const b = beads[i], a = beads[i - 1], bx = b.x - b.g.w / 2 * b.size * w.S; return b.first || !a ? [bx - 0.75 * w.S, b.y, bx, b.y] : [a.x + a.g.w / 2 * a.size * w.S, a.y, bx, b.y]; };
  const side = (ax, ay, bx, by, x, y) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
  const crosses = (p, q, [a, b, c, d]) => { const r = 0.22 * w.S, l = a - r, m = c + r; return side(...p, ...q, l, b) * side(...p, ...q, m, d) < 0 && side(l, b, m, d, ...p) * side(l, b, m, d, ...q) < 0; };      // a stroke across the thread between two beads
  const cut = (i) => { if (!open) return; open = false; trail = null; const [a, b, c, d] = link(i); arena.burst((a + c) / 2, (b + d) / 2, 26, RED, 4); arena.jolt(0.35); sound('hit'); oncut(i); };

  w.hear.down.push((t) => { trail = t ? null : [w.hand.x, w.hand.y]; });      // on a bead it's a tap, next to one it's a slice
  w.hear.up.push(() => { trail = null; });
  onTick((dt) => {
    clock += dt; const F = w.F, tall = F.w < F.h * 1.25; across = tall ? 8.6 : 13.4; lay(); w.fit(across, Math.max(tall ? 8.8 : 8.2, lines * ROW + 1.4)); const S = w.S, T = arena.time.value;
    todo = todo.filter(([at, f]) => { if (clock < at) return true; f(); return false; });
    beads.forEach((b, i) => { if (!b.gone) b.to = [b.hx * S, (b.hy + (calm() ? 0 : Math.sin(T * 1.2 + i * 0.7) * 0.05)) * S]; });
    tags.forEach((t) => { if (!t.b.gone) { t.to = [t.b.x, t.b.y - 0.86 * S]; } });
    let fx = 0; const keep = beads.filter((b) => !b.gone), end = keep.at(-1), total = fixed.reduce((a, t) => a + t.g.w * t.size + SPACE, -SPACE);
    fixed.forEach((t) => { const y = end ? end.hy : 0.25, start = end ? end.hx + end.g.w / 2 * end.size + SPACE : -total / 2, over = start + total > across / 2 - 0.4; t.to = [((over ? -total / 2 : start) + fx + t.g.w * t.size / 2) * S, (over ? y - ROW : y) * S]; fx += t.g.w * t.size + SPACE; });
    // the thread: into every bead, and out at the end of each row
    beads.forEach((b, i) => { if (b.gone) return; if (i !== cutAt) { const [a, y, c, z] = link(i); w.thread([a, y], [c, z], 0, 0.09, RED, 1.5, 3); } if (b.last && i < beads.length - 1 && !beads[i + 1].gone) w.line(b.x + b.g.w / 2 * b.size * S, b.y, b.x + (b.g.w / 2 * b.size + 0.75) * S, b.y, 0.09, RED, 1.5); });
    fixed.forEach((t) => w.line(t.x - (t.g.w / 2 * t.size + SPACE) * S, t.y, t.x, t.y, 0.09, TEAL, 1.3));
    if (open && trail && w.hand.down && !w.held) { const q = [w.hand.x, w.hand.y]; if (Math.hypot(q[0] - trail[0], q[1] - trail[1]) > 0.05 * S) { w.line(...trail, ...q, 0.07, 0xffffff, 1.4); for (let i = 0; i < beads.length && open; i++) if (crosses(trail, q, link(i))) cut(i); if (open) trail = q; } }
  });

  return {
    set(pieces) {
      todo = []; [...beads, ...tags, ...fixed].forEach(w.drop); tags = []; fixed = []; cutAt = -1;
      beads = pieces.map(([text, chance], i) => { const b = w.add({ g: w.bead(text.trim(), { color: 0x34378a, size: 0.66 }), size: 0.96, wait: i * 0.07, y: 8, chance, text: text.trim() }); b.tap = () => cut(i); return b; }); beads.forEach((b, i) => { b.x = i - 4; });
      open = true;
    },
    stop() { open = false; },
    // from: the first made-up piece (-1 if all of it is true). fix: the true words. good: the player was right
    show({ from, fix, good }) {
      open = false; beads.forEach((b) => { b.off = true; });
      tags = beads.map((b, i) => w.add({ g: w.bead(`${b.chance}%`, { color: 0x14163f, ink: from >= 0 && i >= from ? '#ffc2cc' : '#ffdf8a', wide: 1.3 }), size: 0.6, wait: 0.1 + i * 0.04, x: b.x, y: b.y, b }));
      beads.forEach((b, i) => { const bad = from >= 0 && i >= from; b.g.tint(bad ? 0xb3203c : good ? 0xb07908 : 0x3f329e, bad || good ? 0.55 : 0.3); if (!bad && good) b.g.write(b.text, '#241700'); });
      if (from < 0) { sound(good ? 'done' : 'place'); if (good) later(0.2, () => { beads.forEach((b) => arena.burst(b.x, b.y, 12, GOLD, 3)); arena.wave(0, 0, GOLD, 5); }); return; }
      cutAt = from;
      later(LATE * 1.7, () => { sound('whoosh'); beads.forEach((b, i) => { if (i < from) return; b.gone = true; b.to = null; b.vx = (Math.random() - 0.4) * 2.4 * w.S; b.vy = (1 + Math.random() * 1.6) * w.S; b.fall = 15; b.turn = (Math.random() - 0.5) * 3; }); tags.forEach((t) => { if (t.b.gone) { t.to = null; t.vx = t.b.vx; t.vy = t.b.vy; t.fall = 15; } }); });
      later(LATE * 2.3, () => { fixed = fix.split(' ').map((x, i) => w.add({ g: w.bead(x, { color: 0x35bfee, ink: '#02211a', size: 0.66 }), size: 0.96, wait: i * 0.12, x: 4 * w.S, y: 6 * w.S })); sound(good ? 'done' : 'place'); });
      if (good) later(LATE * 2.9, () => fixed.forEach((t) => arena.burst(t.x, t.y, 18, TEAL, 3)));
    },
    test: { w, arena, link, get beads() { return beads; }, get fixed() { return fixed; } },
  };
}
