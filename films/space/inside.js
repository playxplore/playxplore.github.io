// The films of levels 5 to 8. The moments (in seconds) follow the voice: see film/<name>.vtt.
import { C, data, clamp, mix, ease, go, pop, rnd, seq, nice, width, text, wide, word, row, g, scene, title, thread, arch, orb, cells, card, bars, slab, tower, film } from './kit.js';

const at = (t, list) => { let k = -1; list.forEach((s, i) => { if (t >= s) k = i; }); return k; };

export function position(t) {
  const W = ['Dog', 'bites', 'man'], X = [350, 640, 930];
  const swap = () => {      // the two words change places
    const u = go(t, 3.3, 0.9), h = Math.sin(u * Math.PI) * 120, news = go(t, 4.6, 0.4);
    const two = go(t, 5.65, 0.7), y = mix(330, 440, two);
    return [
      g(two, seq(3, (i) => thread([[X[i], 268], [X[i], 340], [X[2 - i], 360], [X[2 - i], y - 34]], { c: [C.gold, C.violet, C.cyan][i], u: go(t, 5.8 + i * 0.15, 0.7), t, w: 4 })) + W.map((w, i) => word(X[i], 236, w, { f: [C.gold, C.word, C.cyan][i], size: 42 })).join('')),
      word(mix(X[0], X[2], u), y - h, u > 0.5 ? 'dog' : 'Dog', { f: C.gold, size: 42, k: pop(t, 0.7) }), word(X[1], y, 'bites', { size: 42, k: pop(t, 1.0) }), word(mix(X[2], X[0], u), y + h * 0.8, u > 0.5 ? 'Man' : 'man', { f: C.cyan, size: 42, k: pop(t, 1.3) }),
      text(640, 470, 'a normal day', { size: 34, f: '#cfceff', o: go(t, 1.95) * (1 - go(t, 3.2, 0.3)) }), text(640, 470, 'That’s news!', { size: 40, f: C.gold, o: news * (1 - two) }),
    ].join('');
  };
  const bags = () => [330, 950].map((cx, b) => {
    const u = go(t, 10.3, 0.9), Y = 320;
    return `<circle cx="${cx}" cy="${Y}" r="${170 * u}" fill="#1b1d55" fill-opacity=".75" stroke="${C.line}" stroke-width="3"/>` + W.map((w, i) => { const p = b ? 2 - i : i, a = t * 0.7 + i * 2.1, k = mix(0.82, 1, u); return word(mix(cx + (p - 1) * 172, cx + Math.cos(a) * 84, u), mix(Y, Y + Math.sin(a) * 92, u), w.toLowerCase(), { f: [C.gold, C.word, C.cyan][i], size: 32, k, r: u * Math.sin(t * 1.3 + i) * 14 }); }).join('');
  }).join('') + text(640, 338, '=', { size: 74, f: C.gold, o: go(t, 11.4) }) + text(640, 535, 'the same words, so the same result', { size: 28, f: '#cfceff', o: go(t, 11.6) });
  const places = () => W.map((w, i) => {
    const u = go(t, 15.3 + i * 0.25, 0.7), first = i !== 1 && t > 17.4, y = mix(560, 316, go(t, 13.6 + i * 0.35, 0.7));
    return cells(X[i] - mix(0, 0, u), 288, i + 3, { c: C.cyan, n: 8, o: go(t, 13.1) }) + cells(X[i] + mix(96, 0, u), mix(y - 28, 288, u), i + 40, { c: C.gold, n: 8, o: go(t, 13.6 + i * 0.35) * (1 - 0.35 * u) })
      + text(X[i] + 50, 395, '+', { size: 38, f: C.gold, o: go(t, 14.1 + i * 0.35) * (1 - u) }) + word(X[i], 226, w.toLowerCase(), { size: 38, f: u > 0.5 && first ? C.gold : C.word, k: first ? 1 + 0.12 * Math.sin(clamp((t - (i ? 19.4 : 17.8)) / 0.8) * Math.PI) : 1 })
      + orb(X[i] + wide(w, 38) / 2 + 4, 196, 20 * pop(t, 15.8 + i * 0.25), C.gold) + text(X[i] + wide(w, 38) / 2 + 4, 205, i + 1, { size: 25, f: C.night, o: go(t, 15.9 + i * 0.25, 0.3) })
      + (i === 1 ? '' : text(X[i], 545, i ? 'last' : 'first', { size: 34, f: C.gold, o: go(t, i ? 19.4 : 17.6) }));
  }).join('');
  const curve = () => {      // GPT-2's own position numbers, 768 squeezed to three
    const P = data.position.helix, a = t * 0.35, n = Math.round(P.length * go(t, 21.7, 3.6)), pts = P.slice(0, n).map(([x, y, z], i) => { const X1 = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a); return { x: 640 + X1 * 330, y: 338 - y * 205 + Z * 40, z: Z, i }; }).sort((p, q) => p.z - q.z);
    return pts.map((p) => { const v = p.i / P.length, c = `rgb(${255},${Math.round(mix(128, 215, v))},${Math.round(mix(196, 70, v))})`; return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(6 + p.z * 2).toFixed(1)}" fill="${c}"/>`; }).join('') + text(640, 562, 'each dot is one place in a text', { size: 28, f: '#cfceff', o: go(t, 23.4) });
  };
  return film(t, 29.6, title(t, [[0.3, 5.6, 'Who bit whom?'], [5.6, 7.8, 'Same words, another order'], [7.8, 13.1, 'What attention sees'], [13.1, 21.3, 'Every place has its own numbers'], [21.3, 23.4, 'Nobody wrote these lists'], [23.4, 30, '1,024 places, all learned']])
    + scene(t, 0.2, 7.85, swap) + scene(t, 7.8, 13.2, bags) + scene(t, 13.1, 21.4, places) + scene(t, 21.3, 30, curve));
}

const SAID = 'The animal didn’t cross the street because it'.split(' ');
export function attention(t) {
  const sentence = () => {
    const A = 'The animal didn’t cross the'.split(' '), B = 'street because it was too scared'.split(' '), xa = row(A, 640, 36), xb = row(B, 640, 36), know = go(t, 5.1, 0.6) * (1 - go(t, 6.2, 0.4)), q = pop(t, 4.1);
    return thread([[xb[2], 376], [xb[2], 310], [xa[1], 390], [xa[1], 284]], { c: C.gold, u: know, o: know, t, w: 7 }) + A.map((w, i) => word(xa[i], 252, w, { size: 36, k: pop(t, 0.7 + i * 0.25), f: i === 1 && know > 0.5 ? C.gold : C.word })).join('') + B.map((w, i) => word(xb[i], 410, w, { size: 36, k: pop(t, 1.9 + i * 0.27), f: i === 2 && t > 4 ? C.gold : C.word })).join('')
      + text(xb[2], 520, t > 6.2 ? '???' : 'Who?', { size: 46, f: C.gold, o: q * (1 - know) });
  };
  const net = () => {
    const r = data.attention.looks[0].grid[7], P = SAID.slice(0, 7).map((_, i) => { const a = (i - 3) * 0.4; return [640 + 520 * Math.sin(a), 480 - 262 * Math.cos(a)]; }), base = [640, 500], value = go(t, 22.8, 0.6), show = go(t, 17.3, 0.8);
    return P.map((p, i) => { const u = go(t, 15 + i * 0.12, 0.9), hot = i === 1; return thread([[p[0], p[1] + 20], [mix(p[0], 640, 0.35), p[1] + 90], [640, 400], [640, 470]], { c: hot ? C.gold : C.line, w: hot ? 3 + r[i] * 0.13 * mix(0.6, 1, show) : 2 + r[i] * 0.13, u, t: value ? t * 1.6 : t, run: hot || value > 0, sparks: value && hot ? 5 : 1 }); }).join('')
      + P.map((p, i) => word(p[0], p[1] + 4 * Math.sin(t + i), SAID[i], { f: i === 1 && t > 15.4 ? C.gold : C.cyan, size: 30, k: pop(t, 8 + i * 0.1) })
        + word(p[0], p[1] - 54 + 4 * Math.sin(t + i), i === 1 ? 'a living thing' : i === 5 ? 'a place' : '· · ·', { size: 21, f: C.deep, k: pop(t, 11.9 + i * 0.14) * (1 - go(t, 17, 0.4)) })
        + text(p[0], p[1] - 40, r[i] < 1 ? 'under 1%' : `${Math.round(r[i] * show)}%`, { size: i === 1 ? 40 : 24, f: i === 1 ? C.gold : '#cfceff', o: show * (1 - value) })).join('')
      + word(640, 500, 'it', { f: value > 0.5 ? C.gold : C.word, size: 44, k: pop(t, 7.9) * (1 + 0.16 * value) }) + `<circle cx="640" cy="500" r="${70 + 5 * Math.sin(t * 5)}" fill="none" stroke="${C.gold}" stroke-width="4" opacity="${value * 0.6}"/>`
      + word(860, 515, 'Who here matters to me?', { size: 24, f: C.gold, k: pop(t, 9.2) * (1 - go(t, 17, 0.4)) });
  };
  const mask = () => {
    const W = [...SAID.slice(5), 'was', 'too', 'scared'], x = row(W, 640, 38, 18), y = 330, k = 3, lid = go(t, 27.4, 0.8), left = (x[k - 1] + wide(W[k - 1], 38) / 2) + 9, q = go(t, 29, 0.5);
    return [0, 1].map((i) => thread(arch(x[2], y - 34, x[i], y - 34, 96), { c: C.gold, t, u: go(t, 26.9, 0.6), w: 6 })).join('') + W.map((w, i) => word(x[i], y, w, { size: 38, f: i === 2 ? C.gold : C.word })).join('')
      + g(lid, `<rect x="${left}" y="${mix(120, 262, lid)}" width="${x.at(-1) + 120 - left}" height="136" rx="24" fill="#24206a" stroke="${C.pink}" stroke-width="4"/>` + text((left + x.at(-1) + 120) / 2, 346, q > 0.5 ? 'guess!' : 'hidden', { size: 44, f: q > 0.5 ? C.gold : C.pink })) + text(640, 500, 'Every word sees only what came before it', { size: 30, f: '#cfceff', o: go(t, 28.2) });
  };
  return film(t, 32.93, title(t, [[0.3, 7.8, 'Who is “it”?'], [7.8, 11.8, 'Query: the question'], [11.8, 14.8, 'Key: the label'], [14.8, 22.7, 'Better match, stronger thread'], [22.7, 26.4, 'Value: the message'], [26.4, 33, 'No looking ahead']])
    + scene(t, 0.2, 7.9, sentence) + scene(t, 7.8, 26.5, net) + scene(t, 26.4, 33, mask));
}

export function heads(t) {
  const W = data.heads.text.split(' '), show = (kind) => data.heads.show.find((s) => s.kind === kind).grid, P4 = [C.pink, C.cyan, C.gold, C.violet];
  const x = (() => { const one = row(W, 640, 25, 8); return one; })(), y = 420;
  const words = (hot = -1) => W.map((w, i) => word(x[i], y, w, { size: 25, f: i === hot ? C.gold : C.word })).join('');
  const arcs = (grid, c, from) => grid.map((r, i) => { const m = r.indexOf(Math.max(...r)); return m === i ? '' : thread(arch(x[i], y - 24, x[m], y - 24, 46 + Math.abs(x[i] - x[m]) * 0.21), { c, w: 1.5 + r[m] * 0.045, u: go(t, from + i * 0.07, 0.6), t, sparks: 1 }); }).join('');
  const one = () => { const k = Math.floor(clamp((t - 1) * 3.4, 0, 11)); return thread([[640, 236], [640, 330], [x[k], 330], [x[k], y - 26]], { c: C.gold, w: 6, t }) + words(k) + `<path d="M560,206Q640,126 720,206Q640,286 560,206Z" fill="#eef0ff"/><circle cx="${640 + (x[k] - 640) * 0.045}" cy="212" r="30" fill="#6549cc"/><circle cx="${640 + (x[k] - 640) * 0.052}" cy="214" r="14" fill="${C.night}"/>`; };
  // twelve small windows, one for each head. The patterns stand for the idea; u: 0 is a mess, 1 is a pattern
  const windows = (from, u) => seq(12, (h) => { const cx = 205 + (h % 6) * 174, cy = 245 + Math.floor(h / 6) * 178, c = P4[h % 4], k = pop(t, from + h * 0.18), px = (i) => -56 + i * 28; return k <= 0 ? '' : `<g transform="translate(${cx} ${cy}) scale(${k})"><rect x="-78" y="-72" width="156" height="150" rx="18" fill="#1b1d55" stroke="${c}" stroke-width="3"/>${seq(4, (j) => { const i = j + 1, goal = [i - 1, 0, i % 2, Math.max(0, i - 2)][h % 4], mess = rnd(h * 9 + j) * 4, m = mix(mess, goal, u), a = px(i), b = px(m), hh = mix(20 + 44 * rnd(h + j * 5), 16 + Math.abs(a - b) * 0.42, u); return `<path d="M${a},30C${a},${30 - hh * 1.4} ${b},${30 - hh * 1.4} ${b},30" fill="none" stroke="${c}" stroke-width="${mix(2, 5, u)}" stroke-linecap="round" opacity="${mix(0.6, 1, u)}"/>`; })}${seq(5, (i) => `<circle cx="${px(i)}" cy="38" r="8" fill="#eef0ff"/>`)}<text y="68" font-size="17" font-weight="600" fill="#cfceff" text-anchor="middle">head ${h + 1}</text></g>`; });
  const weave = () => { const u = go(t, 19.9, 2.8); return seq(12, (i) => { const c = P4[i % 4], d = 'M' + Array.from({ length: 61 }, (_, k) => { const X = 90 + k * 18.4, z = ease((X - 330) / 420) , own = 190 + i * 32, wove = 366 + (i - 5.5) * 13 + Math.sin(X * 0.021 + i * 2.1 - t * 1.2) * 34; return `${X.toFixed(0)},${mix(own, wove, z).toFixed(1)}`; }).slice(0, 1 + Math.round(60 * u)).join('L'); return `<path d="${d}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2" opacity=".45"/>`; }); };
  const off = () => {      // real numbers: one quiet head, and the one that matters most for our sentence
    const D = data.heads.off, big = t > 27, quiet = [6, 4], loud = [0, 10], [L, H] = big ? loud : quiet, u = go(t, big ? 27.3 : 24.7, 0.6), v = mix(data.heads.base, D[L][H][0], u);
    return seq(144, (i) => { const l = Math.floor(i / 12), h = i % 12, me = l === L && h === H; return `<rect x="${170 + h * 34}" y="${530 - l * 34}" width="27" height="27" rx="7" fill="${me && u > 0.4 ? '#111638' : P4[(h + l) % 4]}" opacity="${me ? 1 : 0.75}" ${me ? `stroke="${C.gold}" stroke-width="4"` : ''}/>`; })
      + text(855, 240, `floor ${L + 1}, head ${H + 1} is off`, { size: 32, f: C.gold, o: u }) + bars([['scared', v, `${v.toFixed(1)}%`]], { x: 790, y: 300, w: 270, most: 20, size: 34 }) + text(855, 420, big ? `With all heads on: ${data.heads.base.toFixed(1)}%` : 'Hardly any difference', { size: 28, f: '#cfceff', o: u });
  };
  const look = (kind, c, from) => () => arcs(show(kind), c, from) + words();
  return film(t, 30.4, title(t, [[0.3, 4, 'One pair of eyes isn’t enough'], [4, 9.7, 'Twelve heads, side by side'], [9.7, 11.95, 'The word just before'], [11.95, 14, 'The first word'], [14, 16.35, 'The same word, earlier'], [16.35, 19.75, 'Nobody gave them these jobs'], [19.75, 24, 'Like threads in one cloth'], [24, 27, 'Switch one off'], [27, 31, 'A few matter a lot']])
    + scene(t, 0.2, 4.1, one) + scene(t, 4, 9.75, () => windows(4.3, 1)) + scene(t, 9.7, 12, look('previous', C.pink, 9.9)) + scene(t, 11.95, 14.05, look('first', C.violet, 12.05)) + scene(t, 14, 16.4, look('same', C.gold, 14.1))
    + scene(t, 16.35, 19.85, () => windows(10, go(t, 17.9, 1.3))) + scene(t, 19.75, 24.05, weave) + scene(t, 24, 31, off));
}

export function block(t) {
  const W = ['animal', 'was', 'too'], X = [470, 640, 810];
  const parts = () => {
    const net = go(t, 4.6, 0.7), one = go(t, 9.4, 0.7), cut = go(t, 11.5, 1.1), add = pop(t, 14.1), y1 = 402, y2 = 232;
    const slabs = (y, s, c, o) => g(o, `<rect x="360" y="${y - 46}" width="560" height="104" rx="22" fill="${{ pink: '#bb3f85', cyan: '#2b7fbe' }[c]}"/><rect x="360" y="${y - 52}" width="560" height="100" rx="22" fill="#1b1d55" stroke="${C[c]}" stroke-width="4"/>` + text(948, y + 6, s, { a: 'start', size: 28, f: C[c] }));
    return g(one, `<rect x="250" y="150" width="${cut > 0 || one ? 900 : 0}" height="340" rx="34" fill="#ffffff0a" stroke="#fff" stroke-width="3" stroke-dasharray="10 10"/>`)
      + slabs(y1, 'attention', 'pink', go(t, 0.5)) + slabs(y2, 'small network', 'cyan', net)
      + X.map((x, i) => thread([[x, 505], [x, y1 + 50]], { w: 4, c: C.line, t }) + thread([[x, y1 - 54], [x, y2 + 50]], { w: 4, c: C.line, t, o: net }) + thread([[x, y2 - 54], [x, 140]], { w: 4, c: C.line, t, o: net })).join('')
      + thread([[X[2], 479], [300, 479]], { c: C.gold, w: 7, u: go(t, 11.5, 0.5), t }) + thread([[300, 479], [300, 154]], { c: C.gold, w: 7, u: go(t, 12, 0.7), t, sparks: 3 }) + [y1 - 82, y2 - 78].map((y, k) => thread([[300, y], [X[2] - 20, y]], { c: C.gold, w: 5, u: go(t, 12.6 + k * 0.3, 0.6), t }) + orb(X[2], y, 19 * add, C.gold) + text(X[2], y + 11, '+', { size: 32, f: C.night, o: add })).join('')
      + [0, 1].map((i) => thread(arch(X[2], y1 + 26, X[i], y1 + 26, 62), { c: i ? C.line : C.gold, w: i ? 3 : 8, u: go(t, 1.1 + i * 0.3, 0.8), t })).join('') + X.map((x, i) => orb(x, y1 + 26, 11, i === 2 ? C.gold : C.pink, go(t, 0.7))).join('')
      + X.map((x, i) => g(net, [-1, 0, 1].map((k) => `<path d="M${x},${y2 + 32}L${x + k * 40},${y2}L${x},${y2 - 34}" fill="none" stroke="${C.cyan}" stroke-width="3" opacity="${0.55 + 0.45 * Math.sin(t * 4 + i + k)}"/>` + orb(x + k * 40, y2, 8, C.cyan)).join(''))).join('')
      + W.map((w, i) => word(X[i], 526, w, { size: 32, f: i === 2 ? C.gold : C.word, k: pop(t, 0.4 + i * 0.15) })).join('');
  };
  const climb = () => {
    const F = data.block.floors, k = at(t, [22.6, 24.72, 25.33, 25.98, 27.73]), f = [0, 3, 8, 10, 12][Math.max(0, k)], was = [0, 0, 3, 8, 10][Math.max(0, k)], since = [22.6, 24.72, 25.33, 25.98, 27.73][Math.max(0, k)], pos = k < 0 ? 0 : mix(was, f, go(t, since - 0.05, 0.4)), y = 520 - pos * 26, [w, v] = F[f][0];
    return tower(470, 506, { up: (t - 18.1) / 0.32, lit: k > 0 ? f - 1 : -1, w: 140, step: 26 }) + (k < 0 ? text(850, 350, '12 floors', { size: 54, f: C.gold, o: go(t, 20.5) }) : thread([[700, 548], [700, y]], { c: C.gold, w: 6, t }) + orb(700, y, 17, C.gold) + (k ? word(880, y, w, { f: f === 12 ? C.gold : C.word, size: f === 12 ? 50 : 40, k: pop(t, since, 0.35) }) + text(880, y + 78, `after floor ${f}: ${v.toFixed(0)}%`, { size: 26, f: '#cfceff', o: go(t, since, 0.3) }) : ''));
  };
  return film(t, 29.8, title(t, [[0.3, 4.7, 'Attention collects'], [4.7, 9.4, 'The network works with it'], [9.4, 11.5, 'One block'], [11.5, 14, 'The shortcut'], [14, 18, 'Each part only adds'], [18, 22.6, 'Twelve blocks, like floors'], [22.6, 30, 'The best guess changes']])
    + scene(t, 0.2, 18.1, parts) + scene(t, 18, 30, climb));
}
