// The films of "How to build and ship an AI app": what happens when. T.L(i): line i begins, T.E(i): it ends, T.S(i, word, k): a word is said.
export * from './one.js';
export * from './two.js';
export * from './three.js';
export * from './four.js';
import { clamp, mix, ease, go, pop, between, fade, at, text, box, dot, path, code, typed, term, request, response, askWidth, CH, INK, DARK, GOLD, SOFT, RED, GREEN, PAPER, MONO, HEAD, VERB } from './kit.js';

const mark = (t, a, b) => between(t, a, b, 0.22);

/* ---------- level 4: FastAPI, your first endpoint ---------- */
export const firstroute = (T) => {
  const S = 27, C = S * CH, X = 616, ROW = [236, 286, 336, 440, 490, 540], AT = (n) => X + n * C, MID = 471;      // C: how wide a letter of the code is
  const ONE = ['@app.get("/health")', 'def health():', '    return {"status": "ok"}'], TWO = ['@app.get("/chats/{chat_id}")', 'def read_chat(chat_id: int):', '    return {"id": chat_id}'];
  const send = T.S(0, 'sends') - 0.1, big = T.L(1) - 0.35, small = T.L(2) - 0.4, type1 = T.S(2, 'fastapi') + 0.35, join = T.S(2, 'connects'), type2 = T.S(2, 'python') - 0.1;
  const into = T.S(3, 'function') - 0.1, runs = T.S(3, 'runs'), dict = T.S(3, 'dictionary') - 0.08, home = T.S(3, 'goes'), landed = home + 0.95;
  const type3 = T.L(4) - 0.15, ask2 = T.S(4, 'gap') - 0.2, fit = T.S(4, 'whole') - 0.05, ok2 = T.S(4, 'fits'), home2 = T.E(4) + 0.05;
  const ask3 = T.S(5, 'somebody') - 0.12, hit = T.S(5, 'fastapi') - 0.1, no = T.S(5, 'four') - 0.15, home3 = T.S(5, 'never') + 0.35, docs = T.L(6) - 0.3, rows = [T.S(6, 'writes'), T.S(6, 'documentation')];

  // the chat page on the left. It's the program that asks
  function client(t) {
    const k = pop(t, T.L(0) - 0.35, 0.5), o = (1 - go(t, docs, 0.4)) * (1 - 0.72 * between(t, big, small + 0.35, 0.35)); if (k <= 0) return;
    fade(o * clamp(k * 2), () => at(202, 366, 0.9 + 0.1 * k, () => {
      box(-142, -230, 284, 460, PAPER, { r: 6, deep: 26 }); box(-142, -230, 284, 50, '#dcc59b', { r: 6 }); [0, 1, 2].forEach((i) => dot(-118 + i * 19, -205, 5.5, '#a98650')); text(-46, -197, 'Chat page', { size: 23, w: 800, f: DARK, a: 'left' });
      box(-118, -152, 178, 42, '#e6d3ae', { r: 9 }); box(-102, -135, 128, 8, '#b99f70', { r: 4 }); box(-30, -94, 148, 42, '#c98f3c', { r: 9 }); box(-14, -77, 104, 8, '#f3dcae', { r: 4 });
      const line = (y, s, state, k2) => fade(clamp(k2 * 2), () => { box(-118, y - 25, 236, 50, '#fffaf0', { r: 4 }); const f = state === 'wait' ? '#a98650' : state === 'ok' ? '#1f7044' : '#a8341f'; dot(-92, y, 13, f); if (state === 'ok') path([[-98, y], [-93.5, y + 5], [-85.5, y - 5]], '#fff', 3); else if (state === 'no') { path([[-97, y - 5], [-87, y + 5]], '#fff', 3); path([[-87, y - 5], [-97, y + 5]], '#fff', 3); } else text(-92, y + 6.5, '?', { size: 19, w: 800, f: '#fff' }); text(-68, y + 7.5, s, { size: 21, w: 600, f: DARK, a: 'left' }); });
      line(8, t < landed ? 'Server running?' : 'Server is running', t < landed ? 'wait' : 'ok', pop(t, T.S(0, 'whether') - 0.1, 0.4));
      line(68, t < home2 + 0.9 ? 'Chat 2' : 'Chat 2 is here', t < home2 + 0.9 ? 'wait' : 'ok', pop(t, ask2, 0.4)); line(128, t < home3 + 0.9 ? 'Chat “two”' : 'Not a number', t < home3 + 0.9 ? 'wait' : 'no', pop(t, ask3 - 0.05, 0.4));
    }));
  }
  // the server on the right, with the code
  function server(t) {
    const k = pop(t, T.S(0, 'your') - 0.1, 0.5), dim = 1 - 0.72 * between(t, big, small + 0.35, 0.35); if (k <= 0) return;
    fade(dim * clamp(k * 2), () => at(915, 366, 0.94 + 0.06 * k, () => { g0(t); }));
  }
  function g0(t) {
    const ox = -915, oy = -366, y = (i) => ROW[i] + oy, x = (n) => AT(n) + ox, glow = (i, a, b, f, o) => fade(o, () => box(x(a) - 5, y(i) - 26, (b - a) * C + 10, 36, f, { r: 3 }));
    box(590 + ox, 136 + oy, 650, 460, '#120b05', { r: 6, deep: 26, line: '#6d5334' }); text(616 + ox, 180 + oy, 'Your server', { size: 24, w: 800, a: 'left' }); text(750 + ox, 180 + oy, 'main.py', { size: 21, w: 400, f: SOFT, a: 'left', font: MONO, o: go(t, type1 - 0.2, 0.3) }); dot(1210 + ox, 172 + oy, 8, GREEN); fade(0.25 + 0.15 * Math.sin(t * 2.4), () => dot(1210 + ox, 172 + oy, 14, GREEN));
    // an endpoint: these three lines belong together
    const e = go(t, T.S(3, 'endpoint') - 0.12, 0.35) * (1 - go(t, type3 - 0.25, 0.3)); fade(e, () => box(602 + ox, 200 + oy, 626, 158, 'rgba(233,181,103,.10)', { line: GOLD, thick: 2.5 }));
    if (t < type1 && Math.sin(t * 5) > -0.2) box(X + ox, y(0) - 22, 3, 27, GOLD, { r: 0 });
    // which part of the code is meant
    glow(0, 5, 18, 'rgba(233,181,103,.40)', go(t, T.S(6, 'out') - 0.1, 0.25)); glow(3, 5, 26, 'rgba(233,181,103,.40)', go(t, T.S(6, 'code') - 0.15, 0.25));
    glow(0, 5, 8, 'rgba(90,160,220,.42)', mark(t, join + 0.35, type2 + 0.8)); glow(0, 9, 18, 'rgba(233,181,103,.38)', mark(t, join + 0.5, type2 + 0.8));
    glow(1, 0, 13, 'rgba(155,220,174,.30)', mark(t, into + 0.55, dict)); glow(2, 11, 27, 'rgba(233,181,103,.40)', mark(t, dict, home + 0.4));
    const good = mark(t, fit + 0.45, home2 + 0.2), bad = mark(t, hit + 0.55, home3 + 0.2); glow(3, 17, 26, 'rgba(233,181,103,.42)', mark(t, T.S(4, 'gap') - 0.1, fit + 0.55)); glow(3, 17, 26, 'rgba(70,170,110,.55)', good); glow(3, 17, 26, 'rgba(220,70,45,.55)', bad); glow(4, 23, 26, 'rgba(233,181,103,.42)', mark(t, T.S(4, 'type') - 0.1, home2)); glow(4, 23, 26, 'rgba(220,70,45,.55)', bad); glow(5, 11, 26, 'rgba(155,220,174,.30)', mark(t, ok2 + 0.05, home2 + 0.4));
    typed(X + ox, y(0), ONE[0], t, type1, 0.8, { size: S }); typed(X + ox, y(1), ONE[1], t, type2, 0.4, { size: S }); typed(X + ox, y(2), ONE[2], t, type2 + 0.42, 0.55, { size: S });
    const never = 1 - 0.68 * mark(t, T.S(5, 'function') - 0.1, docs + 0.3), full = go(t, fit + 0.42, 0.12) - go(t, home2 + 0.35, 0.25), word = go(t, hit + 0.5, 0.12) - go(t, home3 - 0.05, 0.25), gap = 1 - clamp(full + word);
    typed(X + ox, y(3), TWO[0], t, type3, 0.95, { size: S, o: full + word > 0 ? 0 : 1 }); if (full + word > 0) { code(X + ox, y(3), TWO[0].slice(0, 17), { size: S }); code(x(17), y(3), '{chat_id}', { size: S, o: gap }); text(x(21.5), y(3), full > word ? '2' : 'two', { size: S + 2, w: 700, f: '#fff', font: MONO, o: Math.max(full, word) }); code(x(26), y(3), '")', { size: S }); }
    typed(X + ox, y(4), TWO[1], t, type3 + 1.0, 0.6, { size: S, o: never }); typed(X + ox, y(5), TWO[2], t, type3 + 1.65, 0.5, { size: S, o: never });
  }
  // what travels between them
  function travels(t) {
    const from = [202, 480], dock = [MID, ROW[0] - 9];
    if (t > send && t < into + 0.65) {      // the first request
      const a = ease((t - big) / 0.7), b = ease((t - small) / 0.7), c = ease((t - into) / 0.55), k = pop(t, send, 0.45), x = mix(mix(mix(from[0], 640, a), dock[0], b), 760, c), y = mix(mix(mix(from[1], 356, a), dock[1], b), dock[1], c), z = mix(mix(1, 2.1, a), 1, b);
      request(x, y, '/health', { k: k * z, o: 1 - go(t, into + 0.3, 0.3), hot: [Math.max(mark(t, T.S(1, 'method') - 0.1, T.S(1, 'get') + 0.6), mark(t, join - 0.1, type2 + 0.4)), Math.max(mark(t, T.S(1, 'path') - 0.1, small), mark(t, join + 0.15, type2 + 0.4))] });
      const m = pop(t, T.S(1, 'method') - 0.08, 0.4), p = pop(t, T.S(1, 'path') - 0.08, 0.4), off = 1 - go(t, small - 0.05, 0.25), w = askWidth('/health') * 2.1 / 2; term(640 - w + 82, 236, 'Method', m, { to: [640 - w + 82, 306], o: off, size: 40 }); term(640 + 78, 482, 'Path', p, { to: [640 + 78, 408], o: off, size: 40 });
      // its two parts fly to their places in the decorator
      const w1 = askWidth('/health') / 2, fly = (d, x0, x1, draw) => { const u = ease((t - join - d) / 0.5); if (u > 0 && u < 1) fade(Math.min(1, 6 * u, 5 * (1 - u)), () => at(mix(dock[0] + x0, x1, u), dock[1] - 34 * Math.sin(Math.PI * u), 1, draw)); }; fly(0, -w1 + 39, AT(6.5), () => { box(-31, -17, 62, 34, VERB, { r: 3 }); text(0, 7.5, 'GET', { size: 22, w: 800, f: '#fff' }); }); fly(0.18, 30, AT(13.5), () => { box(-62, -18, 124, 36, GOLD, { r: 3 }); text(0, 9, '/health', { size: 26, w: 700, f: DARK, font: MONO }); });
    }
    const back = (when, y0, y1, status, body, k1, stay = when + 0.9) => { const u = ease((t - when) / 0.95); if (t < when || t > stay + 0.3) return; response(mix(860, 202, u), mix(y0, y1, u) - 30 * Math.sin(Math.PI * u), status, body, { k: mix(1, k1, u) * (0.6 + 0.4 * pop(t, when, 0.35)), o: Math.min(1, (t - when) * 6) * (1 - go(t, stay, 0.25)) }); };
    back(home, ROW[2], 480, 200, '{"status":"ok"}', 0.78, type3 - 0.15); back(home2, ROW[5], 434, 200, '{"id":2}', 0.95);
    // the second request: its number fits into the gap. The third brings a word
    const visit = (when, go2, y, p, last, bad) => { if (t < when || t > go2 + 1) return; const k = pop(t, when, 0.4), a = ease((t - when - 0.25) / 0.6), w = askWidth(p); request(mix(202, MID, a), mix(y, ROW[3] - 9, a), p, { k: k * Math.min(1, 236 / w), last, tail: 1 - clamp((t - go2) * 12), bad, o: 1 - go(t, go2 + 0.45, 0.35), hot: [0, 0] }); const u = ease((t - go2) / 0.5); if (u > 0 && u < 1) at(mix(MID + w / 2 - 22 - last * 8, AT(21.5), u), ROW[3] - 9 - 58 * Math.sin(Math.PI * u), 1, () => { const wide = last * 17 + 24; box(-wide / 2, -20, wide, 40, bad > 0.5 ? '#a8341f' : '#1f7044', { r: 3, deep: 12 }); text(0, 9, p.slice(-last), { size: 28, w: 700, f: '#fff', font: MONO }); }); };
    visit(ask2, fit, 434, '/chats/2', 1, 0); visit(ask3, hit, 494, '/chats/two', 3, go(t, T.S(5, 'word') - 0.1, 0.15));
    if (t > no) { const k = pop(t, no, 0.4), u = ease((t - home3) / 0.95); response(mix(MID, 202, u), mix(ROW[4] + 14, 494, u), 422, '{"detail": …}', { k: k * mix(0.94, 0.9, u), o: 1 - go(t, home3 + 0.9, 0.25) }); }
  }
  // the page /docs
  function page(t) {
    const k = pop(t, docs + 0.15, 0.5); if (k <= 0) return; fade(clamp(k * 2), () => at(306, 366, 0.92 + 0.08 * k, () => { box(-246, -230, 492, 460, '#fffaf0', { r: 6, deep: 26 }); box(-246, -230, 492, 50, '#dcc59b', { r: 6 }); text(-222, -197, '127.0.0.1:8000/docs', { size: 21, w: 400, f: DARK, a: 'left', font: MONO }); text(-222, -128, 'FastAPI', { size: 36, w: 800, f: DARK, a: 'left' }); }));
    [['/health', 'Health', 0], ['/chats/{chat_id}', 'Read Chat', 3]].forEach(([p, name, r], i) => { const u = ease((t - rows[i]) / 0.7); if (u <= 0) return; const x = mix(X, 84, u), y = mix(ROW[r] - 9, 306 + i * 96, u) - 30 * Math.sin(Math.PI * u), w = 444; fade(clamp(u * 5), () => { box(x, y - 26, mix(300, w, u), mix(44, 80, u), '#e3eef8', { r: 4, line: '#2b6ca3', deep: 14 * (1 - u) }); box(x + 10, y - 16, 62, 34, VERB, { r: 3 }); text(x + 41, y + 8.5, 'GET', { size: 22, w: 800, f: '#fff' }); text(x + 86, y + 9, p, { size: 23, w: 700, f: DARK, a: 'left', font: MONO }); text(x + 86, y + 40, name, { size: 20, f: '#5a4630', a: 'left', o: go(t, rows[i] + 0.55, 0.25) }); }); });
  }
  function links(t) { [[T.S(6, 'out') - 0.05, ROW[0], 320], [T.S(6, 'code') - 0.1, ROW[3], 416]].forEach(([when, a, b]) => { const u = ease((t - when) / 0.45); if (u <= 0) return; const from = [608, a - 9]; path([from, [mix(from[0], 530, u), mix(from[1], b, u)]], GOLD, 3.5); dot(from[0], from[1], 6, GOLD); dot(mix(from[0], 530, u), mix(from[1], b, u), 6, GOLD); }); }
  function terms(t) {
    const until = (a) => 1 - go(t, a, 0.25);
    term(1118, 226, 'Decorator', pop(t, T.S(2, 'decorator') - 0.08), { to: [AT(19) + 8, 227], from: [1028, 227], o: until(T.L(3) - 0.35), size: 30 }); term(1146, 374, 'Endpoint', pop(t, T.S(3, 'endpoint') - 0.08), { o: until(type3 - 0.25), size: 32 }); term(202, 566, 'JSON', pop(t, T.S(3, 'json') - 0.1), { to: [230, 502], o: until(type3 - 0.15), size: 32 }); term(202, 566, 'Request', pop(t, T.S(0, 'request') - 0.08), { to: [202, 508], o: until(big - 0.05), size: 32 });
    term(1110, 380, 'Path parameter', pop(t, T.S(4, 'path', 1) - 0.08), { to: [AT(23), 414], o: until(T.L(5) - 0.2), size: 29 }); term(1160, 560, 'Type hint', pop(t, T.S(4, 'type') - 0.08), { to: [AT(24.5), 500], from: [1098, 548], o: until(T.L(5) - 0.2), size: 29 });
    const s = go(t, T.S(5, 'never') - 0.1, 0.3) * until(docs); text(1200, 572, 'doesn’t run', { size: 23, w: 800, f: RED, a: 'right', o: s }); term(MID, 566, 'Status 422', pop(t, no + 0.25), { to: [MID, 526], o: until(home3 - 0.05), size: 30 });
  }
  return {
    rests: { 5: 0.4, 6: 0.7 },
    art: (t) => { if (t < T.L(0) - 0.4) return; client(t); server(t); page(t); links(t); travels(t); terms(t); }, poster: T.S(2, 'function') + 0.55, under: 18,
    sounds: [['pop', T.S(0, 'whether') - 0.1, 0.35], ['pop', send, 0.5], ['slide', big, 0.35, 0.6], ['tick', T.S(1, 'method') - 0.08, 0.4], ['tick', T.S(1, 'path') - 0.08, 0.4], ['slide', small, 0.35, 0.6], ['keys', type1, 0.5, 0.8, 10], ['tick', join + 0.45, 0.4], ['tick', join + 0.65, 0.4], ['keys', type2, 0.5, 0.95, 11], ['slide', into, 0.35, 0.5], ['slide', home, 0.35, 0.8], ['good', landed, 0.35], ['keys', type3, 0.5, 2.1, 22], ['pop', ask2, 0.4], ['tick', fit + 0.45, 0.45], ['slide', home2, 0.3, 0.8], ['pop', ask3, 0.4], ['low', hit + 0.5, 0.4], ['slide', home3, 0.3, 0.8], ['slide', rows[0], 0.35, 0.6], ['slide', rows[1], 0.35, 0.6], ['tick', T.S(6, 'out') + 0.3, 0.4], ['tick', T.S(6, 'code') + 0.25, 0.4]],
  };
};
