// The films of "Python, part 2": what happens when. T.L(i): line i begins, T.E(i): it ends, T.S(i, word, k): a word is said.
import { clamp, mix, ease, go, pop, between, fade, text, typed, tiles, spots, long, lands, falls, mark, quotes, label, name, CH, STEP, DIM, GOLD } from './kit.js';

const SMALL = new Set([' ']), glow = (t, a, b) => between(t, a, b, 0.22);

/* ---------- level 1: Working with text ---------- */
export const textwork = (T) => {
  const RAW = '  ada LOVELACE ', DONE = '  Ada Lovelace ', S = 50, X = 206, P = 112, Y1 = 182, Y2 = 376, C2 = 300, F = 36, ends = [0, 1, 14], spaces = [0, 1, 5, 14], at1 = spots(RAW, X, Y1, S), at2 = spots(RAW, X, Y2, S);
  const come = T.S(0, 'typed') - 0.15, copy = T.S(1, 'strip') + 0.02, drop = [T.S(1, 'spaces'), T.S(1, 'spaces') + 0.12, T.S(1, 'both')], turn = T.S(2, 'gives') - 0.05, away = T.L(4) - 0.72;
  // split() and join()
  const LINE = 'Ada,Grace,Alan', NAMES = ['Ada', 'Grace', 'Alan'], M = 46, row = spots(LINE, X, Y1, M), low = spots(LINE, X, Y2, M), start4 = T.L(4) - 0.42, copy4 = T.S(4, 'string') + 0.05, out4 = T.S(4, 'separator') + 0.42, list4 = T.S(4, 'makes') - 0.12, up5 = T.L(5) - 0.62;
  // where the items stand as a list: with a bracket at each end, quotation marks round each item and commas between them
  const inList = (() => { let x = X + 30; return NAMES.map((n) => { x += 20; const a = x, w = long(n.length, M); x += w + 20 + 34; return { a, b: a + w }; }); })(), listEnd = inList.at(-1).b + 38;
  const SEP = ' & ', JOINED = NAMES.join(SEP), joined = spots(JOINED, X - 18, Y2, M), copy5 = T.S(5, 'puts') + 0.05, sep5 = T.S(5, 'separator') - 0.12;
  // the end
  const E1 = 172, E2 = 424, CODE = 'name = name.strip().title()', D = 44, old = spots(RAW, 640 - long(15, D) / 2, E1, D), NEW = 'Ada Lovelace', fresh = spots(NEW, 640 - long(12, D) / 2, E2, D), begin = T.L(6) - 0.5, make = T.S(6, 'method') + 0.05, hop = T.S(6, 'back') + 0.02;

  function first(t) {      // lines 1 to 4: one name, two methods
    const gone = 1 - go(t, away, 0.35), dim = 1 - 0.58 * between(t, T.S(3, 'old') - 0.25, T.S(3, 'always') + 0.1, 0.4);
    fade(gone, () => {
      name(X - 4, P, 'name', { k: pop(t, come - 0.3, 0.45) });
      const seen = go(t, come + 1.35, 0.25); quotes(X, X + long(15, S), Y1, S, seen);
      tiles(at1.map((q, i) => ({ ...lands(q, t, come + i * 0.092), hot: spaces.includes(i) ? 0.95 * glow(t, T.S(0, 'space') - 0.1 + 0.07 * i, T.E(0) + 0.35) : 0.55 * glow(t, T.S(3, 'old') + 0.02 * i, T.S(3, 'strings') + 0.1) })));
      for (let i = 0; i < 15; i++) text(at1[i].x, Y1 + 56, String(i + 1), { size: 20, w: 600, f: spaces.includes(i) ? GOLD : DIM, o: between(t, T.S(0, 'character') - 0.15 + 0.03 * i, T.L(1) - 0.35 + 0.012 * i, 0.2) });
      typed(X - 4, C2, 'name.strip()', t, T.S(1, 'methods') - 0.12, 0.62); if (t > T.S(2, 'title') - 0.1) typed(X - 4 + 12 * F * CH, C2, '.title()', t, T.S(2, 'title') - 0.1, 0.45);
      label(985, C2 - 11, 'String', pop(t, T.S(1, 'string') - 0.08), { to: [X + long(15, S) - 78, Y1 + 34], o: 1 - go(t, copy - 0.25, 0.3) });
      label(770, C2 - 11, 'Method', pop(t, T.S(1, 'methods') + 0.12), { to: [X + 12 * F * CH + 14, C2 - 11], from: [700, C2 - 11], o: 1 - go(t, T.E(1) + 0.2, 0.3) });
      // below: what the methods give back
      if (t >= copy) fade(dim, () => {
        const inn = go(t, drop[1] + 0.35, 0.35), inn2 = go(t, drop[2] + 0.35, 0.35), a = mix(X, at2[2].x - S / 2, inn), b = mix(X + long(15, S), at2[13].x + S / 2, inn2); quotes(a, b, Y2, S, go(t, copy + 0.45, 0.25));
        tiles(at2.map((q, i) => { const u = ease((t - copy - 0.012 * i) / 0.5), new1 = DONE[i], swap = new1 !== RAW[i], v = clamp((t - turn - 0.055 * (i - 2)) / 0.34), e = ends.indexOf(i), on = { ...q, y: mix(Y1, Y2, u), lift: 0.5 * Math.sin(Math.PI * u), o: clamp(u * 6), ...(swap ? { flip: v, to: new1, lift: Math.max(0.5 * Math.sin(Math.PI * u), 0.34 * Math.sin(Math.PI * v)) } : {}), hot: i === 2 || i === 6 ? 0.9 * glow(t, T.S(2, 'capital') - 0.1, T.E(2) + 0.35) : 0.5 * glow(t, T.S(3, 'new') - 0.12 + 0.02 * i, away) }; return e < 0 ? on : falls({ ...on, hot: 0.9 * glow(t, copy + 0.45, drop[e] + 0.5), f: 'rgba(255,110,70,.62)' }, t, drop[e], e < 2 ? -1 : 1); }));
      });
      label(918, C2 - 11, 'Immutable', pop(t, T.S(3, 'immutable') - 0.05), { size: 47, to: [X + long(15, S) - 108, Y1 + 34], o: 1 - go(t, away - 0.1, 0.3) });
    });
  }
  function second(t) {      // line 5 and 6: split() makes a list, join() makes a string
    const up = ease((t - up5) / 0.55), gone = 1 - go(t, begin - 0.35, 0.35), four = 1 - go(t, up5, 0.35); if (t < start4 || gone <= 0) return;
    fade(gone, () => {
      fade(four, () => {
        name(X - 4, P, 'line', { k: pop(t, start4, 0.4) }); quotes(X, X + long(14, M), Y1, M, go(t, start4 + 0.4, 0.2));
        tiles(row.map((q, i) => ({ ...lands(q, t, start4 + 0.02 * i), kind: q.c === ',' ? 'brass' : 'stone', hot: q.c === ',' ? 0.7 * glow(t, T.S(4, 'separator') - 0.05, out4 + 0.5) : 0 })));
        typed(X - 4, C2, 'line.split(",")', t, T.S(4, 'split') - 0.1, 0.62);
        label(884, C2 - 11, 'Separator', pop(t, T.S(4, 'separator') - 0.08), { to: [row[9].x + 4, Y1 + 31], o: 1 - go(t, list4 + 0.35, 0.3) });
      });
      // the list: first below the line, then it moves up, because join() begins with it
      if (t >= copy4) {
        const y = mix(Y2, Y1, up), apart = ease((t - list4) / 0.55), shown = go(t, list4 + 0.35, 0.3); let k = 0;
        const parts = NAMES.flatMap((n, j) => { const from = LINE.indexOf(n); return [...n].map((c, i) => { const u = ease((t - copy4 - 0.012 * (from + i)) / 0.5), q = low[from + i]; return { ...q, x: mix(q.x, inList[j].a + M * (0.5 + i * STEP), apart), y: mix(Y1, y, u), lift: 0.5 * Math.sin(Math.PI * u) + 0.25 * Math.sin(Math.PI * clamp((t - up5) / 0.55)), o: clamp(u * 6), hot: 0.45 * glow(t, T.S(4, 'list') - 0.1 + 0.05 * k++, T.E(4) + 0.3) }; }); });
        const commas = [3, 9].map((i, j) => { const u = ease((t - copy4 - 0.012 * i) / 0.5); return falls({ ...low[i], kind: 'brass', y: mix(Y1, Y2, u), lift: 0.5 * Math.sin(Math.PI * u), o: clamp(u * 6), hot: 0.7 * glow(t, copy4 + 0.5, out4 + 0.5) }, t, out4 + 0.14 * j, j ? 1 : -1); });
        quotes(X, X + long(14, M), Y2, M, go(t, copy4 + 0.42, 0.2) * (1 - go(t, list4, 0.2))); mark(X + 6, y, '[', M, { f: '#d5dbd6', o: shown }); mark(listEnd, y, ']', M, { f: '#d5dbd6', o: shown });
        inList.forEach(({ a, b }, j) => { quotes(a, b, y, M, shown); if (j < 2) mark(b + 40, y, ',', M, { f: '#d5dbd6', o: shown }); text((a + b) / 2, y + 56, String(j), { size: 22, w: 700, f: DIM, o: shown * (1 - go(t, up5, 0.3)) }); }); tiles([...parts, ...commas]);
        label(900, 470, 'List', pop(t, T.S(4, 'list') - 0.08), { to: [listEnd + 2, Y2 + 30], o: 1 - go(t, up5 - 0.15, 0.3) });
      }
      if (t >= up5 + 0.3) {
        name(X - 4, P, 'names', { k: pop(t, up5 + 0.35, 0.4) }); typed(X - 4, C2, '" & ".join(names)', t, T.S(5, 'join') - 0.08, 0.66);
        if (t >= copy5) {
          let n = 0; const all = NAMES.flatMap((w, j) => { const from = JOINED.indexOf(w); return [...w].map((c, i) => { const u = ease((t - copy5 - 0.02 * n++) / 0.6), q = joined[from + i]; return { ...q, nr: low[LINE.indexOf(w) + i].nr, x: mix(inList[j].a + M * (0.5 + i * STEP), q.x, u), y: mix(Y1, Y2, u), lift: 0.55 * Math.sin(Math.PI * u), o: clamp(u * 6), hot: 0.45 * glow(t, T.S(5, 'items') - 0.08 + 0.12 * j, T.E(5) + 0.45) }; }); });
          const seps = [...JOINED].map((c, i) => ({ c, i })).filter(({ i }) => i >= 3 && i < 6 || i >= 11 && i < 14).map(({ c, i }, k) => { const q = lands(joined[i], t, sep5 + 0.07 * k + (k > 2 ? 0.16 : 0)); return { ...q, kind: 'brass', hot: 0.6 * glow(t, sep5 + 0.6, T.S(5, 'items') - 0.05) }; });
          tiles([...all, ...seps]); quotes(joined[0].x - M / 2, joined.at(-1).x + M / 2, Y2, M, go(t, sep5 + 0.75, 0.25));
        }
      }
    });
  }
  function third(t) {      // the last line: the name moves on to the new string
    if (t < begin) return; const u = ease((t - hop) / 0.6), x = old[0].x - D / 2 - 6, x2 = fresh[0].x - D / 2 - 6, dim = 1 - 0.5 * go(t, hop + 0.35, 0.5) + 0.32 * glow(t, T.S(6, 'string') - 0.1, T.E(6) + 0.6);
    fade(dim, () => { quotes(old[0].x - D / 2, old[14].x + D / 2, E1, D, go(t, begin + 0.45, 0.2)); tiles(old.map((q, i) => ({ ...lands(q, t, begin + 0.02 * i), hot: 0.4 * glow(t, T.S(6, 'string') - 0.1 + 0.02 * i, T.E(6) + 0.6) }))); });
    typed(640 - CODE.length * 40 * CH / 2, 292, CODE, t, begin + 0.45, 0.75, { size: 40 });
    const o = go(t, make + 0.5, 0.25); quotes(fresh[0].x - D / 2, fresh[11].x + D / 2, E2, D, o); tiles(fresh.map((q, i) => { const from = old[i + 2], v = ease((t - make - 0.02 * i) / 0.55); return { ...q, x: mix(from.x, q.x, v), y: mix(E1, E2, v), lift: 0.6 * Math.sin(Math.PI * v), o: clamp(v * 5), hot: 0.5 * glow(t, hop + 0.4 + 0.02 * i, hop + 1.5) }; }));
    name(mix(x, x2, u) - 118 * Math.sin(Math.PI * u), mix(E1 - 66, E2 - 66, u), 'name', { k: pop(t, begin + 0.2, 0.4), down: u > 0 && u < 1 ? 0 : 19, lift: Math.sin(Math.PI * u) });
  }
  const taps = (from, step, n, v = 0.5) => Array.from({ length: n }, (_, i) => ['stone', from + 0.3 + i * step, v]);
  return {
    art: (t) => { if (t < T.L(0) - 0.45) return; if (t < away + 0.4) first(t); if (t >= start4 && t < begin + 0.1) second(t); third(t); },
    cam: [[640, [T.L(0) - 0.3, 600, 1.2], [T.S(3, 'old') - 0.6, 590, 0.9], [T.S(3, 'always') - 0.1, 610, 0.9], [T.L(4) - 0.6, 640, 0.9], [T.S(4, 'separator') - 0.4, 640, 0.9], [T.L(6) - 0.6, 640, 0.9]], [360, [T.L(0) - 0.3, 322, 1.2], [T.S(3, 'old') - 0.6, 262, 0.9], [T.S(3, 'always') - 0.1, 322, 0.9], [T.L(6) - 0.6, 330, 0.9]], [1, [T.L(0) - 0.3, 1.12, 1.2], [T.S(3, 'old') - 0.6, 1.2, 0.9], [T.S(3, 'always') - 0.1, 1.12, 0.9], [T.L(4) - 0.6, 1.08, 0.9], [T.L(6) - 0.6, 1.1, 0.9]]],
    licks: [1.1, T.E(0) + 0.1, T.E(2) + 0.1, T.E(4) + 0.15, T.E(6) + 0.7], poster: T.E(2) + 0.1,
    sounds: [...taps(come, 0.184, 8), ['keys', T.S(1, 'methods') - 0.12, 0.6, 0.62, 8], ['slide', copy, 0.6, 0.6], ['stone', drop[0] + 0.35, 0.6], ['stone', drop[2] + 0.35, 0.6], ['keys', T.S(2, 'title') - 0.1, 0.6, 0.45, 6], ...taps(turn - 0.3, 0.11, 5, 0.45), ['slide', away, 0.5, 0.5], ...taps(start4, 0.07, 5, 0.4), ['keys', T.S(4, 'split') - 0.1, 0.6, 0.62, 8], ['slide', copy4, 0.6, 0.6], ['stone', out4 + 0.4, 0.6], ['slide', list4, 0.5, 0.55], ['slide', up5, 0.5, 0.6], ['keys', T.S(5, 'join') - 0.08, 0.6, 0.66, 9], ['slide', copy5, 0.6, 0.7], ...taps(sep5 - 0.05, 0.12, 6, 0.55), ...taps(begin, 0.09, 4, 0.4), ['keys', begin + 0.45, 0.6, 0.75, 10], ['slide', make, 0.6, 0.6], ['stone', hop + 0.58, 0.8]],
  };
};
