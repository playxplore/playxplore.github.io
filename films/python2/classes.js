// The films of levels 10 to 13: special methods, data classes, inheritance or composition, context managers. How it works: films/python2/scenes.js and kit.js.
// The board: x from 168 to 1114, y from 72 to 506, its middle is 641, 289.
import { clamp, mix, ease, go, pop, fade, text, code, typed, label, name, slab, frame, arrow, light, block, tick, ring, calm, beat, stones, keys, slide, fly, plain, inCode, stroke, pen, CH, DIM, GOLD, RED, GREEN, CREAM } from './kit.js';
const mid = (s, size, x = 641) => x - s.length * size * CH / 2;

/* ---------- level 10: Properties and special methods ---------- */
// a coin with a number on it
const coin = (x, y, r, s, k = 1, hot = 0) => { if (k <= 0) return; fade(clamp(k * 2), () => { const g = pen(); g.save(); g.translate(x, y); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.save(); g.shadowColor = '#000b'; g.shadowBlur = 12; g.shadowOffsetX = 9; g.shadowOffsetY = 10; g.fillStyle = '#8f5d16'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); const m = g.createLinearGradient(-r, -r, r, r); m.addColorStop(0, '#ffe9a8'); m.addColorStop(0.45, '#e3ad46'); m.addColorStop(1, '#a56a1a'); g.fillStyle = m; g.beginPath(); g.arc(0, 0, r - 1.5, 0, 7); g.fill(); g.strokeStyle = '#7d5412'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r * 0.83, 0, 7); g.stroke(); g.strokeStyle = '#fff0c4aa'; g.lineWidth = 1.5; g.beginPath(); g.arc(1, 1.5, r * 0.83, 0, 7); g.stroke(); g.font = `800 ${r * 0.78}px Barlow, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#fff3cf99'; g.fillText(s, 1, r * 0.28 + 2); g.fillStyle = '#3a220a'; g.fillText(s, 0, r * 0.28); g.restore(); }); if (hot > 0.01) ring(x, y, r + 5, hot); };
export const special = (T) => {
  const at = beat(T), ERR = "TypeError: unsupported operand type(s) for +: 'Money' and 'Money'", CLASS = ['class Money:', '    def __add__(self, other):', '        return Money(self.euros + other.euros)'], X = 190, S = 27, GAP = 1.75, ROWS = [['Money(5) + Money(7)', '__add__', 'Money(12)', 9], ['Money(5) == Money(5)', '__eq__', 'True', 9], ['Money(5) < Money(7)', '__lt__', 'True', 9]], rowY = (i) => 140 + i * 92, when = [T.L(2) - 0.35, T.S(2, 'equal') - 0.35, T.S(2, 'smaller') - 0.45], PROP = ['@property', 'def price(self):', '    return self.net * 1.2'];
  const PAIRS = [['5 + 7', 'Money(5) + Money(7)'], ['5 < 7', 'Money(5) < Money(7)'], ['sorted(numbers)', 'sorted(prices)']];
  return {
    art: (t) => {
      const { S: W, P, G, H, act } = at(t);
      fade(act(null, 1), () => {
        const bad = G(0, 'python'); name(196, 100, 'Money', { k: P(0, 'class'), down: 0, size: 32 }); text(342, 111, 'your own class', { size: 30, w: 600, f: DIM, a: 'left', o: P(0, 'money') });
        coin(374, 262, 78, '5 €', P(0, 'five')); text(548, 288, '+', { size: 88, w: 700, f: bad > 0.5 ? RED : CREAM, o: G(0, 'plus') }); coin(722, 262, 78, '7 €', P(0, 'seven')); text(884, 284, '=', { size: 74, w: 700, o: bad }); text(976, 292, '?', { size: 104, w: 800, f: RED, o: bad }); plain(641, 448, ERR, { size: 23.5, f: RED, a: 'center', o: G(0, 'doesn\'t') });
      });
      fade(act(1, 2), () => {
        const add = W(1, 'add'), plus = W(1, 'plus') - 0.1; light(inCode(X, 8, S) - 4, 143, 7 * S * CH + 8, 40, H(add, 1e4)); block(X, 124, CLASS, t, { at: T.L(1) - 0.4, size: S, gap: GAP, pace: 0.012 }); label(860, 118, 'Special method', P(1, 'special'), { size: 40, to: [inCode(X, 29, S) + 10, 163], from: [780, 142], o: 1 - G(1, 'sees', -0.1) });
        coin(374, 372, 68, '5 €', go(t, T.L(1) - 0.2, 0.4)); text(542, 396, '+', { size: 84, w: 700, f: t > plus ? GOLD : CREAM, o: go(t, T.L(1), 0.3) }); ring(541, 370, 38, H(plus, 1e4) * 0.9); coin(706, 372, 68, '7 €', go(t, T.L(1) - 0.1, 0.4)); label(541, 274, '__add__', pop(t, plus + 0.05, 0.42), { size: 27, mono: true, to: [541, 331] }); text(850, 392, '=', { size: 70, w: 700, o: go(t, plus + 0.45, 0.25) }); coin(976, 372, 68, '12 €', pop(t, plus + 0.5, 0.45), 0.8 * H(plus + 0.6, 1e4));
      });
      fade(act(2, 4), () => {
        const op = H(W(3, 'operator') - 0.05, W(3, 'and')), me = H(W(3, 'method') - 0.35, W(3, 'called')); ROWS.forEach(([s, m, r, n], i) => {
          const y = rowY(i), a = when[i], w = s.split(' ')[1].length; light(inCode(X, n, 30) - 4, y - 24, w * 30 * CH + 8, 46, op); typed(X, y + 10, s, t, a, 0.45, { size: 30 }); arrow([570, y], [652, y], go(t, a + 0.4, 0.3), { w: 4 }); name(668, y, m, { size: 30, down: 0, k: pop(t, a + 0.55, 0.4), lift: 0.7 * me }); arrow([842, y], [902, y], go(t, a + 0.8, 0.25), { w: 4 }); slab(1004, y, r, { size: 28, k: pop(t, a + 0.95, 0.35), nr: i + 1, w: r.length > 5 ? 0 : 110 });
        }); label(641, 440, 'Operator overloading', P(3, 'overloading', -0.35), { size: 50 });
      });
      fade(act(4, 5), () => {
        const open = W(4, 'behind'), k = go(t, open, 0.4); typed(204, 134, 'ticket.price', t, W(4, 'property'), 0.4, { size: 50 }); light(inCode(204, 7, 50) - 4, 88, 5 * 50 * CH + 8, 64, H(W(4, 'attribute') - 0.3, open + 0.2)); label(850, 118, 'Property', P(4, 'property', 0.2), { size: 46, to: [inCode(204, 12, 50) + 14, 118], from: [750, 118] });
        text(208, 188, 'no brackets, like an attribute', { size: 29, w: 600, f: DIM, a: 'left', o: H(W(4, 'attribute') - 0.3, open + 0.1) }); arrow([380, 160], [380, 232], k, { o: k }); frame(204, 244, 560, 216, { k, deep: 0.6 }); block(232, 304, PROP, t, { at: open + 0.1, size: 31, gap: 1.8, pace: 0.014, lit: [[0, open + 0.2, W(4, 'works')], [2, W(4, 'works'), 1e4]], wide: 520 }); arrow([778, 352], [868, 352], G(4, 'value', -0.25)); slab(962, 352, '12.0', { kind: 'brass', size: 44, k: P(4, 'value', -0.05), hot: 0.8 * H(W(4, 'value'), 1e4) });
      });
      fade(act(5), () => {
        text(352, 118, 'came with Python', { size: 32, w: 700, f: DIM, o: G(5, 'ones', -0.2) }); text(846, 118, 'your own', { size: 32, w: 700, f: GOLD, o: G(5, 'your') }); PAIRS.forEach(([a, b], i) => { const y = 192 + i * 104, k = go(t, W(5, 'own') + 0.14 * i, 0.35); frame(622, y - 40, 448, 80, { k }); typed(mid(b, 32, 846), y + 11, b, t, W(5, 'own') + 0.14 * i, 0.4, { size: 32 }); const v = go(t, W(5, 'ones') - 0.2 + 0.14 * i, 0.35); frame(196, y - 40, 312, 80, { k: v }); if (v > 0.5) code(mid(a, 32, 352), y + 11, a, { size: 32, o: v * 2 - 1 }); text(565, y + 14, '=', { size: 44, w: 700, f: GOLD, o: go(t, W(5, 'came') + 0.1 * i, 0.3) }); });
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(1) + 0.4,
    sounds: [...stones([T.S(0, 'class'), T.S(0, 'five'), T.S(0, 'seven')], 0.6), ...stones([T.S(0, 'doesn\'t')], 0.8), keys(T.L(1) - 0.4, 60), ...stones([T.S(1, 'special')]), slide(T.S(1, 'plus'), 0.5), ...stones([T.S(1, 'plus') + 0.45], 0.65), ...when.flatMap((a) => [keys(a, 18), ...stones([a + 0.5, a + 0.9], 0.45)]), ...stones([T.S(3, 'overloading') - 0.35], 0.7), keys(T.S(4, 'property'), 12), slide(T.S(4, 'behind'), 0.5), keys(T.S(4, 'behind') + 0.1, 40), ...stones([T.S(4, 'value') - 0.05], 0.65), keys(T.S(5, 'own'), 30), ...stones([0, 1, 2].map((i) => T.S(5, 'ones') - 0.3 + 0.14 * i), 0.4)],
  };
};

/* ---------- level 11: Data classes ---------- */
export const dataclass = (T) => {
  const at = beat(T), OLD = ['class Book:', '    def __init__(self, title, pages):', '        self.title = title', '        self.pages = pages'], NEW = ['@dataclass', 'class Book:', '    title: str', '    pages: int'], S = 37, GAP = 1.66, X = 206, Y0 = 150, y = (i) => Y0 + i * S * GAP, hits = [[1, 23, 5], [2, 13, 5], [2, 21, 5]], K = [['__init__', 1], ['__repr__', 2], ['__eq__', 3]], ky = (i) => 138 + i * 134, own = T.S(3, 'use') - 0.1;
  const book = (x, yy, a, b, k, hot = 0, w = 250) => { frame(x, yy, w, 96, { title: 'Book', k, hot, size: 20, deep: 0.55 }); plain(x + 16, yy + 57, `title: ${a}`, { size: 21, o: clamp(k * 2 - 1) }); plain(x + 16, yy + 84, `pages: ${b}`, { size: 21, o: clamp(k * 2 - 1) }); };
  return {
    art: (t) => {
      const { S: W, P, G, H, act } = at(t);
      fade(act(null, 1), () => { const three = W(0, 'three') - 0.35; hits.forEach(([i, n, w], j) => { const a = three + 0.26 * j; light(inCode(X, n, S) - 5, y(i) - 38, w * S * CH + 10, 52, go(t, a, 0.2)); }); hits.forEach(([i, n, w], j) => slab(inCode(X, n + w, S) + 6, y(i) - 39, String(j + 1), { kind: 'brass', size: 22, w: 30, h: 30, k: pop(t, three + 0.26 * j, 0.35) })); block(X, Y0, OLD, t, { at: T.L(0) - 0.25, size: S, gap: GAP, pace: 0.021 }); });
      fade(act(1, 2), () => {
        light(X - 12, y(0) - 39, 260, 54, H(W(1, 'data'), W(1, 'you'))); light(inCode(X, 4, S) - 6, y(2) - 39, 5 * S * CH + 12, 114, H(W(1, 'list') + 0.1, W(1, 'each'))); light(inCode(X, 11, S) - 6, y(2) - 39, 3 * S * CH + 12, 114, H(W(1, 'type') - 0.2, W(1, 'python')));
        block(X, Y0, NEW, t, { at: [T.S(1, 'data') - 0.1, T.L(1) - 0.4, W(1, 'list') - 0.1, W(1, 'fields') - 0.05], size: S, gap: GAP, pace: 0.022 }); label(446, 448, 'Type hint', P(1, 'type'), { size: 42, to: [inCode(X, 12.5, S), y(3) + 14], o: 1 }); K.forEach(([s], i) => { name(800, 168 + i * 92, s, { size: 36, down: 0, k: pop(t, W(1, 'writes') - 0.15 + 0.14 * i, 0.4) }); }); arrow([590, 260], [776, 260], G(1, 'python', 0.1, 0.4));
      });
      fade(act(2, 3), () => {
        const a = [W(2, 'init'), W(2, 'repr'), W(2, 'equal', 0)]; K.forEach(([s], i) => name(186, ky(i), s, { size: 32, down: 0, k: 1, lift: 0.8 * H(a[i], a[i + 1] ?? 1e4) }));
        typed(420, ky(0) + 10, 'Book("Dune", 412)', t, a[0], 0.4, { size: 29 }); arrow([738, ky(0)], [806, ky(0)], go(t, a[0] + 0.4, 0.25), { w: 4 }); book(826, ky(0) - 48, '"Dune"', '412', go(t, a[0] + 0.55, 0.35), 0.8 * H(W(2, 'fields') - 0.1, W(2, 'and', 0) + 0.2));
        typed(420, ky(1) - 12, 'print(book)', t, a[1], 0.3, { size: 29 }); plain(420, ky(1) + 34, "Book(title='Dune', pages=412)", { size: 29, f: GOLD, o: G(2, 'shows', 0.1) });
        const e = a[2]; book(420, ky(2) - 48, '"Dune"', '412', go(t, e, 0.35), 0.8 * H(W(2, 'values') - 0.4, 1e4)); text(703, ky(2) + 13, '==', { size: 42, w: 700, f: GOLD, o: go(t, e + 0.2, 0.25) }); book(736, ky(2) - 48, '"Dune"', '412', go(t, e + 0.1, 0.35), 0.8 * H(W(2, 'values') - 0.4, 1e4)); slab(1058, ky(2), 'True', { size: 29, k: pop(t, W(2, 'values') - 0.1, 0.35) });
      });
      fade(act(3, 4), () => {
        const BAD = 'tags: list = []', GOOD = 'tags: list = field(default_factory=list)', no = 1 - go(t, own, 0.35), sh = W(3, 'share') - 0.35, k1 = go(t, W(3, 'all') - 0.15, 0.35); fade(no, () => { typed(X, 126, BAD, t, T.L(3) - 0.3, 0.4, { size: 40 }); tick(640, 112, false, P(3, 'isn\'t'), { size: 34 }); });
        light(inCode(X, 19, 33) - 4, 92, 15 * 33 * CH + 8, 48, H(W(3, 'default', 1) - 0.1, 1e4)); typed(X, 126, GOOD, t, own + 0.1, 0.55, { size: 33 }); for (const [i, x] of [[0, 230], [1, 822]]) { frame(x, 196, 232, 92, { title: `book ${i + 1}`, k: k1, size: 23 }); plain(x + 16, 264, 'tags', { size: 25, o: k1 }); }
        fade(no, () => { frame(531, 384, 220, 84, { k: k1, f: RED, hot: 0 }); plain(641, 437, '["new"]', { size: 30, a: 'center', o: k1 }); arrow([346, 296], [540, 378], go(t, sh, 0.45), { f: RED }); arrow([938, 296], [742, 378], go(t, sh + 0.1, 0.45), { f: RED }); text(641, 350, 'the same list', { size: 28, w: 700, f: RED, o: go(t, sh + 0.35, 0.25) }); });
        for (const [i, x] of [[0, 236], [1, 828]]) { const k = go(t, own + 0.45 + 0.12 * i, 0.35); arrow([x + 110, 296], [x + 110, 372], k); frame(x, 384, 220, 84, { k }); plain(x + 110, 437, i ? '[]' : '["new"]', { size: 30, a: 'center', o: k }); }
      });
      fade(act(4, 5), () => {
        const no = W(4, 'change') - 0.1; light(inCode(X, 11, 40) - 4, 80, 11 * 40 * CH + 8, 58, H(W(4, 'frozen') - 0.05, W(4, 'can'))); typed(X, 122, '@dataclass(frozen=True)', t, T.L(4) - 0.3, 0.5, { size: 40 }); book(250, 200, '"Dune"', '412', go(t, T.L(4) - 0.2, 0.4), 0, 300); typed(X, 398, 'book.pages = 500', t, W(4, 'nobody') + 0.1, 0.4, { size: 40 }); tick(666, 384, false, pop(t, no + 0.1, 0.4), { size: 34 }); plain(X, 460, "FrozenInstanceError: cannot assign to field 'pages'", { size: 28, f: RED, o: go(t, no + 0.35, 0.25) }); label(850, 246, 'frozen', P(4, 'frozen', 0.1), { size: 46, mono: true, to: [554, 246], from: [760, 246] });
      });
      fade(act(5), () => {
        const no = G(5, 'only'); light(inCode(X, 11, S) - 6, 164, 3 * S * CH + 12, 114, H(W(5, 'types') - 0.1, 1e4)); block(X, 142, ['class Book:', '    title: str', '    pages: int'], t, { at: -9, size: S, gap: GAP }); label(760, 212, 'Type hint', P(5, 'types', 0.05), { size: 44, to: [inCode(X, 14, S) + 12, 212], from: [646, 212] }); typed(X, 376, 'Book(title=42, pages="many")', t, W(5, 'python') - 0.25, 0.5, { size: 38 }); tick(900, 360, true, P(5, 'check', 0.05), { size: 30 }); text(X, 446, 'no error', { size: 34, w: 700, f: GREEN, a: 'left', o: G(5, 'them', -0.1) });
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(1) + 0.15,
    sounds: [keys(T.L(0) - 0.25, 90), ...stones([0, 1, 2].map((j) => T.S(0, 'three') - 0.5 + 0.26 * j), 0.5), keys(T.S(1, 'data') - 0.1, 10), keys(T.S(1, 'list') - 0.1, 22), ...stones([T.S(1, 'type')]), ...stones([0, 1, 2].map((i) => T.S(1, 'writes') - 0.15 + 0.14 * i), 0.6), keys(T.S(2, 'init'), 17), ...stones([T.S(2, 'init') + 0.6]), keys(T.S(2, 'repr'), 11), ...stones([T.S(2, 'equal', 0), T.S(2, 'equal', 0) + 0.1, T.S(2, 'values') - 0.1]), keys(T.L(3) - 0.3, 15), ...stones([T.S(3, 'isn\'t')], 0.7), slide(T.S(3, 'share') - 0.35, 0.5), keys(own + 0.1, 40), ...stones([own + 0.55, own + 0.67], 0.45), keys(T.L(4) - 0.3, 23), keys(T.S(4, 'nobody') + 0.1, 16), ...stones([T.S(4, 'change')], 0.75), keys(T.S(5, 'python') - 0.25, 28), ...stones([T.S(5, 'check')], 0.5)],
  };
};

/* ---------- level 12: Inheritance or composition ---------- */
// a class: its name on brass and its methods below. rows: [[text, how strongly, colour, dashed], …]
const classy = (x, y, w, h, s, k, { hot = 0, f = '#d9a94a', rows = [] } = {}) => { frame(x - w / 2, y, w, h, { k, hot, f, deep: 0.6 }); slab(x, y, s, { kind: 'brass', size: 30, k, w: Math.max(150, s.length * 30 * CH + 34), h: 50 }); rows.forEach(([r, o, c = CREAM, dash], i) => { if (o <= 0) return; if (dash) frame(x - w / 2 + 16, y + 36 + i * 44, w - 32, 38, { o: o * 0.8, dash: true, deep: 0.2, f: c }); plain(x - w / 2 + 30, y + 63 + i * 44, r, { size: 26, f: c, o: o * clamp(k * 2 - 1) }); }); };
export const isorhas = (T) => {
  const at = beat(T), PART = [['wheels', 0], ['doors', 1]], swap = T.S(4, 'exchange') - 0.1;
  return {
    art: (t) => {
      const { S, P, G, H, act } = at(t);
      fade(act(null, 1), () => {
        const two = S(0, 'two') - 0.1, u = ease((t - two) / 0.6), k = P(0, 'classes', -0.25); for (const [x, y, n] of [[mix(454, 340, u), mix(289, 176, u), 'A'], [mix(828, 340, u), mix(289, 402, u), 'B']]) slab(x, y, n, { kind: 'brass', size: 44, w: 150, h: 78, k, nr: 1 }); text(641, 314, '?', { size: 96, w: 800, f: GOLD, o: k * (1 - u) }); arrow([340, 356], [340, 224], go(t, two + 0.5, 0.35));
        const v = go(t, two + 0.35, 0.45); frame(738, 150, 326, 280, { k: v, f: '#e8b957' }); slab(901, 150, 'A', { kind: 'brass', size: 44, w: 150, h: 70, k: v }); slab(901, 310, 'B', { kind: 'brass', size: 44, w: 150, h: 78, k: go(t, two + 0.6, 0.4), nr: 2 });
      });
      fade(act(1, 2), () => {
        const got = S(1, 'everything') - 0.1, base = H(S(1, 'everything'), T.E(1) + 0.4); classy(440, 118, 340, 132, 'Account', P(1, 'account', -0.2, 1), { hot: 0.8 * base, rows: [['deposit()', 1], ['withdraw()', 1]] }); classy(440, 322, 340, 176, 'SavingsAccount', P(1, 'savings'), { rows: [['add_interest()', 1]] });
        [0, 1].forEach((i) => { const f = fly(t, got + 0.14 * i, 0.7, [300, 181 + 44 * i], [300, 429 + 44 * i], 0); if (f.u > 0) plain(f.x, f.y, ['deposit()', 'withdraw()'][i], { size: 26, f: GOLD, o: clamp(f.u * 4) }); });
        arrow([440, 292], [440, 256], P(1, 'is') * 1, { w: 5.5 }); text(466, 284, 'is an', { size: 29, w: 700, f: GOLD, a: 'left', o: G(1, 'is') }); label(866, 200, 'Inheritance', P(1, 'inheritance'), { size: 50, to: [614, 200], from: [732, 200] }); text(866, 292, 'gets everything from above', { size: 29, w: 600, f: DIM, o: go(t, got + 0.3, 0.3) });
      });
      fade(act(2, 3), () => {
        const not = 1 - go(t, S(2, 'it') - 0.15, 0.3), inn = ease((t - S(2, 'has') + 0.1) / 0.7), ex = mix(888, 440, inn), ey = mix(300, 352, inn); classy(440, 134, 420, 350, 'Car', P(2, 'car'), { hot: 0.8 * H(S(2, 'holds') - 0.4, 1e4), rows: [['drive()', 1]] }); classy(ex, ey - 24 - 26 * Math.sin(Math.PI * inn), 300, 98, 'Engine', P(2, 'engine', 0, 0), { hot: 0.7 * H(S(2, 'has'), S(2, 'that\'s')) + 0.6 * H(S(2, 'another'), 1e4), rows: [['start()', 1]] });
        arrow([660, 330], [728, 330], G(2, 'isn\'t'), { o: not, dash: true, f: '#cdb98d' }); tick(692, 330, false, P(2, 'isn\'t', 0.15), { size: 28, o: not }); label(886, 190, 'Composition', P(2, 'composition'), { size: 50, to: [654, 190], from: [744, 190] }); text(886, 282, 'has an engine', { size: 32, w: 700, f: GOLD, o: G(2, 'has', 0.4) * go(t, S(2, 'has') + 0.5, 0.2) });
      });
      fade(act(3, 4), () => {
        const every = S(3, 'every') - 0.1, bad = S(3, 'wrong') - 0.35, fly2 = go(t, every + 0.35, 0.35); classy(641, 112, 300, 96, 'Bird', go(t, T.L(3) - 0.35, 0.4), { hot: 0.8 * H(every, bad), rows: [['fly()', go(t, every - 0.1, 0.3), GOLD]] }); classy(380, 330, 300, 122, 'Sparrow', go(t, T.L(3) - 0.1, 0.4), { rows: [['fly()', fly2, GOLD, 1]] }); classy(902, 330, 300, 122, 'Penguin', P(3, 'penguin'), { f: t > bad ? RED : '#d9a94a', rows: [['fly()', fly2, t > bad ? RED : GOLD, 1]] });
        arrow([420, 296], [560, 216], go(t, T.L(3) + 0.15, 0.4)); label(310, 150, 'Inheritance', P(3, 'inheritance'), { size: 38, o: 1 - go(t, every - 0.2, 0.3) }); arrow([862, 296], [722, 216], P(3, 'is')); text(884, 262, 'is a', { size: 29, w: 700, f: GOLD, o: G(3, 'is') }); tick(1002, 386, false, pop(t, bad, 0.45), { size: 34 });
      });
      fade(act(4, 5), () => {
        const out = ease((t - swap) / 0.6), inn = ease((t - swap - 0.35) / 0.65), stay = 0.8 * H(S(4, 'rest'), 1e4); classy(440, 134, 420, 350, 'Car', go(t, T.L(4) - 0.4, 0.4), {}); PART.forEach(([s, i]) => slab(332 + 204 * i, 214, s, { size: 29, k: go(t, T.L(4) - 0.25, 0.35), nr: i + 1, hot: stay }));
        frame(272, 288, 336, 132, { k: go(t, T.L(4) - 0.3, 0.4), dash: true, deep: 0.3 }); slab(mix(440, 860, out), mix(354, 214, out), 'PetrolEngine', { kind: 'brass', size: 31, h: 84, k: go(t, T.L(4) - 0.2, 0.4), lift: 0.6 * Math.sin(Math.PI * out), o: 1 - 0.55 * out }); slab(mix(860, 440, inn), mix(424, 354, inn), 'ElectricMotor', { kind: 'brass', size: 31, h: 84, nr: 3, k: P(4, 'you'), lift: 0.6 * Math.sin(Math.PI * inn), hot: 0.8 * H(swap + 0.8, S(4, 'rest')) }); label(870, 316, 'Composition', P(4, 'composition'), { size: 42, o: 1 - go(t, swap - 0.2, 0.25) });
      });
      fade(act(5), () => {
        const a = go(t, S(5, 'is') - 0.15, 0.4), b = go(t, S(5, 'have') - 0.35, 0.4); text(394, 124, 'Is it one?', { size: 42, w: 700, o: a }); text(888, 124, 'Does it have one?', { size: 42, w: 700, o: b });
        slab(394, 204, 'Account', { size: 29, kind: 'brass', k: a, w: 220 }); arrow([394, 292], [394, 238], a); slab(394, 326, 'SavingsAccount', { size: 27, kind: 'brass', k: a, w: 280 }); frame(748, 192, 280, 162, { k: b }); slab(888, 192, 'Car', { size: 29, kind: 'brass', k: b, w: 150 }); slab(888, 286, 'Engine', { size: 29, kind: 'brass', k: b, w: 176 }); label(394, 440, 'Inheritance', pop(t, S(5, 'one', 0) - 0.05, 0.42), { size: 46 }); label(888, 440, 'Composition', pop(t, S(5, 'one', 1) + 0.05, 0.42), { size: 46 });
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(2) + 0.1,
    sounds: [...stones([T.S(0, 'classes') - 0.25]), slide(T.S(0, 'two'), 0.6), ...stones([T.S(0, 'two') + 0.45, T.S(0, 'two') + 0.7]), ...stones([T.S(1, 'savings'), T.S(1, 'account', 1) - 0.2, T.S(1, 'inheritance')], 0.6), slide(T.S(1, 'everything'), 0.8), ...stones([T.S(2, 'car'), T.S(2, 'engine', 0), T.S(2, 'isn\'t') + 0.15], 0.55), slide(T.S(2, 'has') - 0.1, 0.7), ...stones([T.S(2, 'has') + 0.45, T.S(2, 'composition')], 0.65), ...stones([T.S(3, 'penguin'), T.L(3) - 0.3, T.L(3)], 0.55), slide(T.S(3, 'every') + 0.3, 0.5), ...stones([T.S(3, 'wrong') - 0.35], 0.8), ...stones([T.S(4, 'composition')]), slide(swap, 1), ...stones([swap + 0.8], 0.7), ...stones([T.S(5, 'is') - 0.1, T.S(5, 'one', 0), T.S(5, 'have') - 0.3, T.S(5, 'one', 1) + 0.05], 0.6)],
  };
};

/* ---------- level 13: Context managers ---------- */
export const ownwith = (T) => {
  const at = beat(T), A = ['file = open("log.txt", "w")', 'file.write(line)', 'file.close()'], B = ['with open("log.txt", "w") as file:', '    file.write(line)'], C = ['@contextmanager', 'def opened(path):', '    file = open(path, "w")', '    yield file', '    file.close()'], D = ['    file = open(path, "w")', '    try:', '        yield file', '    finally:', '        file.close()'], X = 200, S = 31, GAP = 1.9;
  // the file, and if it's open or closed. state: 0 closed, 1 open, 2 open and nobody closes it
  const file = (x, y, k, state, o = 1) => { const c = ['#9aa39c', GREEN, RED][state]; frame(x - 118, y - 62, 236, 124, { k, o, f: c, title: 'log.txt', deep: 0.5, size: 24 }); fade(o * clamp(k * 2 - 1), () => { const g = pen(); g.save(); if (state) { g.shadowColor = c; g.shadowBlur = 18; } g.fillStyle = c; g.beginPath(); g.arc(x - 88, y + 22, 10, 0, 7); g.fill(); g.restore(); text(x - 64, y + 33, state ? 'open' : 'closed', { size: 33, w: 700, f: c, a: 'left' }); }); };
  return {
    art: (t) => {
      const { S: W, P, G, H, act } = at(t), oops = W(0, 'error') - 0.15, out = W(1, 'jumps') - 0.05;
      fade(act(null, 2), () => {
        const end = t > W(0, 'close') && t < W(0, 'but'), bad = go(t, oops, 0.25), yy = (i) => 150 + i * S * GAP; block(X, 150, A, t, { at: T.L(0) - 0.4, size: S, gap: GAP, pace: 0.013, wide: 520, lit: [[0, W(0, 'open'), W(0, 'write') - 0.05], [1, W(0, 'write') - 0.05, W(0, 'close') - 0.05], [2, W(0, 'close') - 0.05, W(0, 'but')], [1, oops, 1e4, '255,96,60']] });
        file(950, 190, go(t, W(0, 'open') + 0.1, 0.4), t < W(0, 'open') + 0.25 || end ? 0 : t > W(1, 'stays') - 0.1 ? 2 : 1); plain(X + 330, yy(1), '← error', { size: S, f: RED, o: bad }); arrow([674, yy(1) - 10], [772, 338], go(t, out, 0.5), { f: RED, bend: -34 }); fade(go(t, out + 0.2, 0.3), () => { stroke(X - 6, X + 12 * S * CH + 6, yy(2) - 10, go(t, out + 0.2, 0.35), { f: RED, w: 5 }); }); text(772, 380, 'the program jumps out', { size: 31, w: 600, f: DIM, o: go(t, out + 0.35, 0.3) });
      });
      fade(act(2, 3), () => {
        const inn = W(2, 'whatever'), bad = W(2, 'happens') + 0.05, shut = W(2, 'closed') - 0.25; light(X - 8, 109, 4 * 35 * CH + 14, 50, H(W(2, 'with'), W(2, 'whatever'))); block(X, 146, B, t, { at: T.L(2) - 0.4, size: 35, gap: 1.9, pace: 0.012, wide: 736, lit: [[1, inn, bad + 0.05], [1, bad + 0.05, shut, '255,96,60']] }); plain(X + 470, 146 + 35 * 1.9, '← error', { size: 33, f: RED, o: H(bad, 1e4) });
        frame(X + 66, 178, 660, 66, { o: H(W(2, 'block') - 0.2, 1e4), k: 1, deep: 0, dash: true }); file(860, 384, go(t, T.L(2), 0.4), t < shut ? 1 : 0); arrow([470, 256], [470, 372], go(t, W(2, 'file') - 0.1, 0.45), { f: RED }); text(488, 340, 'always', { size: 31, w: 700, f: GOLD, a: 'left', o: go(t, shut - 0.1, 0.3) }); arrow([486, 392], [726, 392], go(t, shut - 0.15, 0.35)); slab(400, 392, 'close()', { kind: 'brass', size: 33, k: go(t, shut - 0.3, 0.3), hot: 0.8 * H(shut, 1e4) });
      });
      fade(act(3, 4), () => {
        const e1 = W(3, 'enter'), e2 = W(3, 'exit'), bl = W(3, 'block') - 0.1; label(641, 126, 'Context manager', P(3, 'context'), { size: 52 }); name(180, 300, '__enter__', { size: 32, down: 0, k: pop(t, e1, 0.42), lift: 0.8 * H(e1, bl) }); frame(476, 224, 330, 152, { k: go(t, T.L(3) - 0.2, 0.4), hot: 0.8 * H(bl, W(3, 'and')), title: 'the block', mono: false }); if (t > T.L(3)) code(504, 322, 'file.write(line)', { size: 28, o: go(t, T.L(3), 0.3) }); name(896, 300, '__exit__', { size: 32, down: 0, k: pop(t, e2, 0.42), lift: 0.8 * H(e2, 1e4) });
        arrow([392, 300], [466, 300], go(t, bl - 0.25, 0.3)); arrow([816, 300], [888, 300], go(t, e2 + 0.15, 0.3)); arrow([641, 384], [984, 334], go(t, W(3, 'any') - 0.3, 0.55), { f: RED, bend: 46 }); text(800, 474, 'after an error, too', { size: 31, w: 700, f: RED, o: G(3, 'any', 0.1) });
      });
      const code5 = (y0, list, from, lit, more) => { block(X, y0, list, t, { at: from, size: S, gap: GAP * 0.94, pace: 0.012, wide: 470, lit }); more?.(); };
      fade(act(4, 5), () => {
        const a = [W(4, 'above') - 0.2, W(4, 'below') - 0.2], y = (i) => 128 + i * S * GAP * 0.94; code5(128, C, T.L(4) - 0.4, [[1, W(4, 'function') - 0.2, W(4, 'what\'s', 0)], [2, a[0], W(4, 'and')], [3, W(4, 'yield'), W(4, 'runs', 0) + 0.2], [4, a[1], 1e4]]);
        const box = (yy, s, k, hot) => { frame(790, yy - 34, 270, 68, { k, hot }); text(925, yy + 11, s, { size: 32, w: 700, f: hot > 0.4 ? GOLD : CREAM, o: clamp(k * 2 - 1) }); }; box(y(2) - 48, 'before', go(t, a[0] + 0.1, 0.35), H(W(4, 'before') - 0.3, W(4, 'and'))); box(y(3) - 10, 'the block', go(t, W(4, 'yield'), 0.35), 0); box(y(4) + 28, 'after', go(t, a[1] + 0.1, 0.35), H(W(4, 'after') - 0.4, 1e4)); for (const [i, o, from] of [[2, -48, a[0]], [3, -10, W(4, 'yield') - 0.1], [4, 28, a[1]]]) arrow([[700, 476, 512][i - 2], y(i) - 10], [780, y(i) + o], go(t, from, 0.35), { w: 4 });
      });
      fade(act(5), () => {
        const shut = W(5, 'nothing') - 0.1; block(X, 128, ['@contextmanager', 'def opened(path):', ...D].slice(2), t, { at: [-9, W(5, 'try') - 0.15, T.L(5) - 0.35, W(5, 'finally') - 0.15, T.L(5) - 0.3], size: S, gap: GAP * 0.94, pace: 0.014, wide: 470, lit: [[2, W(5, 'yield'), W(5, 'try')], [1, W(5, 'try'), W(5, 'and', 0)], [3, W(5, 'finally'), shut], [4, shut, 1e4]] }); file(918, 210, go(t, T.L(5) - 0.3, 0.4), t < shut + 0.15 ? 1 : 0); tick(918, 356, true, pop(t, W(5, 'left'), 0.45), { size: 42 });
      });
    },
    cam: calm(T, [[T.L(1) - 0.4, 640, 312, 1.12]]), licks: [1.1, T.E(0) + 0.3, T.E(2) + 0.2, T.E(4) + 0.3, T.E(5) + 0.8], poster: T.E(3) + 0.05,
    sounds: [keys(T.L(0) - 0.4, 55), ...stones([T.S(0, 'open') + 0.1, T.S(0, 'close')], 0.55), ...stones([T.S(0, 'error') - 0.15], 0.8), slide(T.S(1, 'jumps'), 0.6), ...stones([T.S(1, 'stays')], 0.6), keys(T.L(2) - 0.4, 50), ...stones([T.S(2, 'happens') + 0.05], 0.7), slide(T.S(2, 'file') - 0.1, 0.5), ...stones([T.S(2, 'closed') - 0.25], 0.75), ...stones([T.S(3, 'context'), T.S(3, 'enter'), T.S(3, 'exit')], 0.65), slide(T.S(3, 'any') - 0.3, 0.6), keys(T.L(4) - 0.4, 85), ...stones([T.S(4, 'above'), T.S(4, 'yield'), T.S(4, 'below')], 0.5), keys(T.S(5, 'try') - 0.15, 8), keys(T.S(5, 'finally') - 0.15, 12), ...stones([T.S(5, 'nothing'), T.S(5, 'left')], 0.6)],
  };
};
