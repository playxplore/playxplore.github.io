// What the films of "Python basics" have in common: a program that is typed, changed and run on the screen of the stone, names that are tied to their things,
// variables with their values, and the python that looks at the line that runs. Every film only says what happens when (scenes.js).
import { clamp, mix, ease, go, pop, at, fade, between, along, text, rect, width, skin, PAINT, UNIT, INK, GOLD, SUN, RED, ROSE, DIM, PAPER, GREEN, code, tag, lying, CH, MONO } from './kit.js';

export const BAD = '#ff6f5e', n1 = (v) => v.toFixed(1);
const NEVER = 1e9;

/* ---------- a program on the screen ---------- */
// the letters of a row at a moment: [text, how many of them are typed, where the caret stands or -1]
function letters(r, t) {
  if (r.type && t < r.type[0] + r.type[1]) { const n = Math.floor(clamp((t - r.type[0]) / r.type[1]) * r.s.length); return [r.s, n, t >= r.type[0] ? n : -1]; }
  let s = r.s;
  for (const [a, long, next] of r.edits || []) {
    if (t < a) break; let p = 0, q = 0; const most = Math.min(s.length, next.length); while (p < most && s[p] === next[p]) p++; while (q < most - p && s[s.length - 1 - q] === next[next.length - 1 - q]) q++;
    const cut = s.length - p - q, add = next.length - p - q, u = Math.floor(((t - a) / long) * (cut + add)); if (u >= cut + add) { s = next; continue; }
    const mid = u < cut ? s.slice(p, p + cut - u) : next.slice(p, p + u - cut); return [s.slice(0, p) + mid + s.slice(s.length - q), 1e4, p + mid.length];      // first the old letters go, then the new ones come
  }
  return [s, 1e4, -1];
}
// rows: [{ s, at: row or way of it, type: [when, how long], put: when it comes without being typed, gone: when, edits: [[when, how long, new text], …], o: way of its strength, lit: [[from, to], …] }, …]
// runs: [{ press, steps: [[when, which of the rows], …], end, bad: when an error stops it }]    out: [{ s, row, col, from, to, type, f }]    low: way of the height of the light part    button: when Run is there, [[from, to], …]
// first: the number of the first row. back(t): what lies behind the code
// rings, unders: [{ r: which row, c: from which letter, n: how many, from, to, f, fill, s: a word below it }]    pills: [{ r, c, s, from, to, kind: yes, no or gold }]
export const sign = (kind) => `<circle r="17" fill="${kind === 'yes' ? '#2f8f5b' : '#b8372f'}"/><path d="${kind === 'yes' ? 'M-8 1l6 6 10-13' : 'M-6 -6l12 12m0 -12l-12 12'}" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
// how far the ink of a letter reaches in its place, for a type of size 1
const inks = {}, ink = (ch) => (inks[ch] ||= (() => { const g = document.createElement('canvas').getContext('2d'); g.font = `400px ${MONO}`; const m = g.measureText(ch); return [-m.actualBoundingBoxLeft / 400, m.actualBoundingBoxRight / 400]; })());
// a frame round n letters of a row: [where it begins, how wide it is], for a type of size 1. Its lines run through the middle of the gap to the next letters, so it covers none of them
function around(s, c, n, size) {
  const at = (i) => (s[i] && s[i] !== ' ' ? ink(s[i]) : null), [a, b, l, r] = [at(c) || [0.06, 0.54], at(c + n - 1) || [0.06, 0.54], at(c - 1), at(c + n)], room = Math.min(l ? (a[0] + CH - l[1]) / 2 : a[0] + 5 / size, r ? (CH - b[1] + r[0]) / 2 : CH - b[1] + 5 / size);
  return [c * CH + a[0] - room, (n - 1) * CH + b[1] - a[0] + 2 * room];
}
export function program(d, { rows, runs = [], out = [], low = [0], button = null, rings = [], unders = [], pills = [], carets = [], small = d.size * 0.86, first = 1, back = null }) {
  const { x, y, w, h, X, size, gap } = d, thick = Math.min(gap - 4, size * 1.55), pos = (i, t) => { const a = rows[i].at; return Array.isArray(a) ? along(a, t) : a; }, shows = button || [[(runs[0]?.press ?? NEVER) - 0.7, NEVER]], cell = (i, c, t) => [X + c * size * CH, d.Y(pos(i, t))];
  const there = (r, t) => (t < (r.type?.[0] ?? r.put ?? -1) ? 0 : (r.put != null ? go(t, r.put, 0.35) : 1) * (1 - go(t, r.gone ?? NEVER, 0.3)));
  const pointer = (t) => { let now = null; for (const q of runs) if (q.steps.length && t >= q.steps[0][0] - 0.02) now = q; if (!now) return [0, 0, GOLD]; let p = pos(now.steps[0][1], t); now.steps.forEach(([a, i], k) => { if (k) p += (pos(i, t) - p) * go(t, a, Math.min(0.26, 0.7 * ((now.steps[k + 1]?.[0] ?? NEVER) - a))); }); return [p, go(t, now.steps[0][0] - 0.02, 0.12) * (1 - go(t, now.end, 0.3)), t >= (now.bad ?? NEVER) ? BAD : GOLD]; };
  const draw = (t) => {
    const lowNow = along(low, t), top = y + h - lowNow, [p, on, c] = pointer(t), seen = rows.map((r) => there(r, t)), spot = rows.map((_, i) => pos(i, t)), last = Math.max(-1, ...spot.map((v, i) => (seen[i] > 0.02 ? v : -1)));
    let carry = '', s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${INK}"/>` + (lowNow > 1 ? `<path d="M${x} ${n1(top)}H${x + w}V${y + h - 12}a12 12 0 0 1 -12 12H${x + 12}a12 12 0 0 1 -12 -12z" fill="${PAPER}"/>` : '') + (back ? back(t) : '');
    // the light behind a line
    rows.forEach((r, i) => { const hot = Math.max(on * clamp(1 - Math.abs(p - spot[i]) * 1.6), ...(r.lit || []).map(([a, b]) => between(t, a, b, 0.25))); if (hot > 0.01) s += `<rect x="${x + 10}" y="${n1(d.Y(spot[i]) - thick / 2)}" width="${w - 20}" height="${n1(thick)}" rx="7" fill="${c === BAD && Math.abs(p - spot[i]) < 0.5 ? BAD : GOLD}" opacity="${(0.2 * hot * seen[i]).toFixed(3)}"/>`; });
    for (const q of rings) { const o = between(t, q.from, q.to ?? NEVER, 0.22); if (o > 0) { const [a, b] = cell(q.r, 0, t), [from, wide] = (q.box ||= around(letters(rows[q.r], (q.to ?? NEVER) - 0.25)[0], q.c, q.n, size)); s += `<rect x="${n1(a + from * size)}" y="${n1(b - size * 0.66)}" width="${n1(wide * size)}" height="${n1(size * 1.32)}" rx="7" fill="${q.fill || 'none'}" stroke="${q.f || SUN}" stroke-width="3.5" opacity="${o.toFixed(3)}"/>`; } }
    rows.forEach((r, i) => { if (seen[i] <= 0) return; const [src, upto, k] = letters(r, t), o = seen[i] * (r.o ? along(r.o, t) : 1), Y = d.Y(spot[i]); s += code(X, Y + size * 0.35, src, { size, upto, o }); if (k >= 0) carry = rect(X + k * size * CH + 2, Y - size * 0.56, 4, size * 1.12, SUN, 1); });
    for (let i = 0; i <= Math.round(last); i++) { const o = Math.max(...spot.map((v, k) => (v >= i - 0.5 ? seen[k] : 0))), mine = rows.find((r, k) => Math.abs(spot[k] - i) < 0.4 && r.o); s += text(X - 24, d.Y(i) + size * 0.35, String(i + first), { size: size * 0.82, mono: true, a: 'end', f: DIM, o: o * (mine ? along(mine.o, t) : 1) }); }
    for (const q of unders) { const u = go(t, q.from, 0.35) * (1 - go(t, q.to ?? NEVER, 0.3)); if (u > 0) { const [a, b] = cell(q.r, q.c, t); s += rect(a, b + size * 0.5, q.n * size * CH * u, 5, q.f || SUN, 2) + (q.s ? text(a + q.n * size * CH / 2, b + size * 0.5 + 9 + size * 0.56, q.s, { size: size * 0.66, w: 700, f: q.f || SUN, o: u }) : ''); } }
    for (const [a, b, i, k] of carets) if (t >= a && t < b && Math.sin((t - a) * 7) > -0.25) { const [q, v] = cell(i, k, t); carry += rect(q + 2, v - size * 0.56, 4, size * 1.12, SUN, 1); }
    s += carry + (on > 0 ? `<path d="M${x - 15} ${n1(d.Y(p) - 17)}l31 17-31 17z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" opacity="${on.toFixed(3)}"/>` : '');
    for (const q of pills) { const k = pop(t, q.from) * (1 - go(t, q.to ?? NEVER, 0.25)); if (k > 0) { const [a, b] = cell(q.r, q.c, t), S = size * 0.78, wide = width(q.s, S, 700) + 26 + (q.kind === 'yes' || q.kind === 'no' ? 26 : 0), [f, g] = { yes: ['#2f8f5b', '#fff'], no: ['#b8372f', '#fff'], gold: [GOLD, INK], dark: ['#573049', SUN] }[q.kind || 'dark']; s += at(a + wide / 2, b, rect(-wide / 2, -S * 0.72, wide, S * 1.44, f, S * 0.72) + (q.kind === 'yes' ? `<path d="M${n1(-wide / 2 + 14)} 0l6 7 11-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : q.kind === 'no' ? `<path d="M${n1(-wide / 2 + 15)} -6l12 12m0 -12l-12 12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` : '') + text(q.kind === 'yes' || q.kind === 'no' ? 13 : 0, S * 0.35, q.s, { size: S, w: 700, f: g }), k); } }
    const press = runs.some((q) => t >= q.press && t < q.press + 0.22) ? 1 : 0; s += d.run(press, Math.max(...shows.map(([a, b]) => between(t, a, b, 0.3))), lowNow / Math.max(1, d.low));
    for (const q of out) { const o = clamp((t - q.from) / 0.15) * (1 - clamp((t - (q.to ?? NEVER)) / 0.15)); if (o <= 0) continue; const S = q.size || small, n = q.type ? Math.floor(clamp((t - q.type[0]) / q.type[1]) * q.s.length) : 1e4, a = x + 28 + (q.col || 0) * S * CH, b = top + 16 + (q.top || 0) + S * 1.36 * ((q.row || 0) + 0.68); s += text(a, b, q.s.slice(0, n), { size: S, mono: true, a: 'start', f: q.f || INK, o }) + (q.mark ? fade(o, at(a + q.s.length * S * CH + 34, b - S * 0.33, sign(q.mark), pop(t, q.from + 0.2))) : '') + (q.type && t >= q.from && t < q.type[0] + q.type[1] + 0.1 && Math.sin((t - q.from) * 7) > -0.25 ? rect(a + n * small * CH + 2, b - small * 0.82, 3.5, small * 1.05, INK, 1) : ''); }
    return s;
  };
  const sounds = [...rows.flatMap((r) => [...(r.type ? [['keys', r.type[0], 0.8, r.type[1], Math.max(2, Math.round(r.type[1] * 9))]] : []), ...(r.edits || []).map(([a, l]) => ['keys', a, 0.8, l, Math.max(2, Math.round(l * 9))])]), ...out.filter((q) => q.type).map((q) => ['keys', q.type[0], 0.8, q.type[1], Math.max(2, Math.round(q.type[1] * 8))]), ...runs.flatMap((q) => [['press', q.press, 1], ...(q.bad ? [['low', q.bad - 0.05, 0.9]] : [])])];
  return { draw, cell, pos, pointer, sounds, runs, rows };
}

/* ---------- a variable: its name, and the value it stands for ---------- */
// x: where the name ends and the arrow begins. values: [[when, text, colour of the python's skin], …]
export const card = (x, y, s, { size = 32, k = 1, o = 1, paint = null, mono = true } = {}) => { const w = (mono ? s.length * size * CH : width(s, size, 700)) + 34 + (paint ? size * 0.95 : 0), h = size * 1.62; return fade(o, at(x, y, rect(-w / 2 + 3, -h / 2 + 6, w, h, '#5a1b2c55', 12) + `<rect x="${n1(-w / 2)}" y="${n1(-h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="11" fill="${PAPER}" stroke="${INK}" stroke-width="4"/>` + (paint ? `<circle cx="${n1(-w / 2 + 14 + size * 0.36)}" cy="0" r="${n1(size * 0.34)}" fill="${PAINT[paint][0]}" stroke="${INK}" stroke-width="3"/>` : '') + text(paint ? size * 0.45 : 0, size * 0.35, s, { size, mono, w: 700, f: INK }), k)); };
// an arrow from left to right, with a word above it
export const arrow = (x0, x1, y, u = 1, s = '') => (u <= 0 ? '' : `<path d="M${n1(x0)} ${n1(y)}H${n1(mix(x0, x1 - 12, u))}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M${n1(x0)} ${n1(y)}H${n1(mix(x0, x1 - 12, u))}" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/><path d="M${n1(mix(x0, x1 - 16, u))} ${n1(y - 12)}l17 12-17 12z" fill="${SUN}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + (s ? text((x0 + x1) / 2, y - 20, s, { size: 28, mono: true, f: INK, o: u }) : ''));
// a card that flies from one place to another. hold: how long it stays there. up: how high it goes on its way
export const fly = (t, a, long, [x0, y0], [x1, y1], s, { up = 56, hold = 0, k = 1, ...o } = {}) => { const u = clamp((t - a) / long); if (t <= a || t > a + long + hold) return ''; const e = ease(u); return card(mix(x0, x1, e), mix(y0, y1, e) - up * Math.sin(Math.PI * u), s, { ...o, k: mix(0.7, k, clamp(u * 5)) }); };
// a jump from one line to another, on the right of the code. k: how far it is drawn
export const hop = (x0, y0, x1, y1, k, { wide = 70, c = GOLD } = {}) => { if (k <= 0) return ''; const r = Math.max(x0, x1) + wide; return `<path d="M${n1(x0)} ${n1(y0)}C${n1(r)} ${n1(y0)} ${n1(r)} ${n1(y1)} ${n1(x1 + 14)} ${n1(y1)}" pathLength="1" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${clamp(k).toFixed(3)} 2"/>` + (k > 0.96 ? `<path d="M${n1(x1 + 17)} ${n1(y1 - 12)}l-17 12 17 12z" fill="${c}"/>` : ''); };
export function pair(t, { x, y, name, from, to = NEVER, values, size = 32, gap = 44, o = 1 }) {
  const k = pop(t, from), off = (1 - go(t, to, 0.3)) * o; if (k <= 0 || off <= 0) return ''; const h = size * 1.62, nw = name.length * size * CH + 34, on = values.some(([a]) => t >= a) ? go(t, values[0][0], 0.25) : 0;
  const chip = (s, paint, k, dy, o) => card(x + gap + (s.length * size * CH + 34 + (paint ? size * 0.95 : 0)) / 2, y + dy, s, { size, k, o, paint });
  const i = values.findLastIndex(([a]) => t >= a), now = values[i], was = values[i - 1], calm = now && (values[i + 1]?.[0] ?? NEVER) - now[0] > 0.3 && (!was || now[0] - was[0] > 0.2), u = now ? (calm ? clamp((t - now[0]) / 0.3) : 1) : 0;
  return fade(off, (on > 0 ? `<path d="M${n1(x - 6)} ${n1(y)}h${n1((gap - 8) * on)}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M${n1(x - 6)} ${n1(y)}h${n1((gap - 8) * on)}" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/><path d="M${n1(x + (gap - 16) * on - 10)} ${n1(y - 11)}l15 11-15 11z" fill="${SUN}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : '')
    + at(x - nw / 2, y, rect(-nw / 2 + 3, -h / 2 + 6, nw, h, '#5a1b2c55', 12) + `<rect x="${n1(-nw / 2)}" y="${n1(-h / 2)}" width="${n1(nw)}" height="${n1(h)}" rx="11" fill="${INK}" stroke="${SUN}" stroke-width="4"/>` + text(0, size * 0.35, name, { size, mono: true, f: SUN }), k)
    + (was && u < 1 ? chip(was[1], was[2], 1, 34 * u, 1 - u) : '') + (now ? chip(now[1], now[2], i ? mix(0.7, 1, ease(u)) : pop(t, now[0]), i ? -20 * (1 - ease(u)) : 0, i ? clamp(u * 2) : 1) : ''));
}

/* ---------- what the python wears ---------- */
// steps: [[when, how long, colours, { over: again and again }], …]. If the new list only goes on, only its new bands are painted. wide: how wide one band is
const far = (list, wide) => list.reduce((s, c) => s + (Array.isArray(c) ? c[1] : wide), 0) * UNIT + 60;
export function dress(wide, first, ...steps) {
  const make = (l, o) => skin(l.map((c) => (Array.isArray(c) ? c : [c, wide])), Boolean(o?.over)); let old = first, was = make(first[0]?.over ? first.slice(1) : first, first[0]?.over && { over: true }); const all = [[0, 0.01, was, was]];
  for (const [a, long, list, o] of steps) { const next = make(list, o), more = !o?.over && old.length && list.length > old.length && old.every((c, i) => String(c) === String(list[i])); all.push([a, a + long, was, next, more ? far(old, wide) - 60 : -130, o?.over || old.over ? 3400 : Math.max(far(list, wide), far(old, wide))]); old = list; if (o?.over) old = Object.assign([...list], { over: true }); was = next; } return all;
}

// a python that is painted all over, from the beginning to the end
export const all = (...l) => { const s = skin(l, true); return [[0, 0.01, s, s]]; };
// a number on a band of the python. k: its size, hot: it stands out
export const badge = (x, y, s, { k = 1, hot = 0, bad = false } = {}) => at(x, y, `<circle r="${n1(20 + 5 * hot)}" fill="${hot > 0.5 ? (bad ? BAD : SUN) : INK}" stroke="${bad ? BAD : hot > 0.5 ? INK : SUN}" stroke-width="4"${bad && hot < 0.5 ? ' stroke-dasharray="7 5"' : ''}/>` + text(0, 9.5 + 2 * hot, s, { size: 27 + 6 * hot, w: 800, f: hot > 0.5 ? INK : bad ? '#ffb3a1' : SUN }), k);

/* ---------- a whole film ---------- */
// tags: [[term, x, y, from, until, where its line ends or a function of the time, size], …]    vars: what pair() needs, without the time    look: [[when, dx, dy, turn, how long], …]    more(t): [on the stone, in front of it]
export function lesson(T, { level, title, d, prog, scenes = [[0, prog]], tags = [], vars = [], look = [], follow = true, cam = [], licks = [], more = () => [], sounds = [], bye = null, ...film }) {
  const last = film.last, end = bye ?? T.E(last) + 0.75; delete film.last;
  const moves = [...look, ...(follow ? scenes.flatMap(([, p]) => p.runs.flatMap((q) => [...q.steps.filter(([a], i) => !i || a - q.steps[i - 1][0] > 0.16).map(([a, i]) => [a, 0, 2 + 5 * Math.min(5, p.pos(i, a)), 0.02, 0.4]), ...(q.bad ? [[q.bad, 12, -9, -0.05, 0.5]] : []), [q.end, 0, 0, 0, 0.9]])) : []), [end, 0, 0, 0, 0.9]].sort((a, b) => a[0] - b[0]), way = (k) => [0, ...moves.map((m) => [m[0], m[k], m[4] ?? 0.8])], shots = [[0, 640, 360, 1, 3], ...cam], head = [way(1), way(2), way(3)];
  // where a place on the skin is at this moment, counted in bands from the head on (the same movement as in kit.js)
  let me = null; const spot = (t) => { me ||= lying(); const p = me.at(along(head[0], t) + 4 * Math.sin(t * 0.7), along(head[1], t) + 5 * Math.sin(t * 0.9 + 1), along(head[2], t) + 0.016 * Math.sin(t * 0.63)), N = p.P.length; return (s) => { let i = 0; while (i < N - 1 && p.data[(N - 1 - i) * 16 + 6] < s * UNIT) i++; return p.P[i]; }; };
  return {
    mid: 1268, after: 3.1, face: skin(['gold', 'black'], true), ...film, licks: [0.9, ...licks, end + 0.3],
    cam: [[652, ...shots.map(([a, x, , , l]) => [a, x, l ?? 1.6])], [352, ...shots.map(([a, , y, , l]) => [a, y, l ?? 1.6])], [1.09, ...shots.map(([a, , , z, l]) => [a, z, l ?? 1.6])]], head,
    art: (t) => {
      const card = 1 - go(t, 2.1, 0.45), shut = go(t, end, 0.4), [stone = '', front = ''] = more(t, () => spot(t)), i = scenes.findLastIndex(([a]) => t >= a), u = i > 0 ? go(t, scenes[i][0], 0.35) : 1;
      return [(u < 1 ? scenes[i - 1][1].draw(t) : '') + fade(u, scenes[i][1].draw(t)) + stone + (card > 0 ? fade(card, `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="12" fill="${INK}"/>`) + d.title(`Level ${level}`, title, card) : '') + (shut > 0 ? fade(shut, `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="12" fill="${INK}"/>`) + d.title('', 'Now it’s your turn', go(t, end + 0.15, 0.35), title) : ''),
        vars.map((v) => pair(t, { to: end - 0.1, ...v })).join('') + tags.map(([s, x, y, a, b, to, size = 42]) => tag(x, y, s, pop(t, a), { o: 1 - go(t, Math.min(b, end - 0.1), 0.35), to: typeof to === 'function' ? to(t) : to, size })).join('') + front];
    },
    sounds: [...scenes.flatMap(([, p]) => p.sounds), ...tags.map(([, , , a]) => ['pop', a, 0.8]), ...vars.flatMap((v) => (v.quiet ? [] : v.values.map(([a]) => ['pop', a, 0.55]))), ...sounds, ['good', end + 0.1, 0.8]],
  };
}
export { RED, GREEN, ROSE, GOLD, SUN, INK, PAPER, DIM };
