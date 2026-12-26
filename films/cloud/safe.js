// The films of part 8, "Safe and affordable"
import { clamp, mix, ease, go, pop, between, along, fade, text, sign, cabinet, center, board, cable, typed, mark, tag, door, card, key, zone, pen, top, rnd, GREEN, ORANGE, DIM, CREAM, RED, INK, BLUE } from './kit.js';
import { drum, paper, platter } from './data.js';
import { pail } from './compute.js';

const mono = (x, y, s, c = CREAM, size = 26, o = 1) => text(x, y, s, { size, a: 'left', f: c, font: 'Menlo, monospace', w: 400, o });
const person = (x, y, s, c, o = 1) => fade(o, () => { const g = pen(); g.fillStyle = c; g.beginPath(); g.arc(x, y - 13 * s, 10 * s, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 16 * s, y + 20 * s); g.arc(x, y + 16 * s, 16 * s, Math.PI, 0); g.lineTo(x + 16 * s, y + 20 * s); g.closePath(); g.fill(); });
const padlock = (x, y, s, c, o = 1, up = 0) => fade(o, () => { const g = pen(); g.strokeStyle = c; g.lineWidth = 9 * s; g.beginPath(); g.moveTo(x - 17 * s, y - 2 * s); g.lineTo(x - 17 * s, y - (20 + up * 12) * s); g.arc(x, y - (20 + up * 12) * s, 17 * s, Math.PI, 0); g.lineTo(x + 17 * s, y - (up > 0.5 ? 16 : 2) * s); g.stroke(); g.fillStyle = c; g.beginPath(); g.roundRect(x - 28 * s, y - 6 * s, 56 * s, 42 * s, 5 * s); g.fill(); });
const NOISE = Array.from({ length: 6 }, (_, i) => Array.from({ length: 26 }, (_, k) => '0123456789abcdef'[Math.floor(rnd(i * 31 + k * 7.3) * 16)]).join(''));
/* ---------- level 33: Encryption and secrets ---------- */
export const encryption = (T) => {
  const rest = T.S(1, 'Encrypted') - 0.2, noise = T.S(1, 'noise') - 0.3, tr = T.L(2) - 0.35, tls = T.S(2, 'TLS') - 0.2, km = T.L(3) - 0.35, wr = T.S(3, 'writes') - 0.3, pw = T.L(4) - 0.35, code = T.S(4, 'code') - 0.3, st = T.L(5) - 0.2, fetch = T.S(5, 'fetches') - 0.3, out = T.L(6) - 0.2, neu = T.S(6, 'new') - 0.2;
  return {
    after: 2.6, poster: T.E(3) - 0.1, sounds: [['press', noise, 0.7], ['slide', tls, 0.5, 0.8], ['press', km + 0.5, 0.5], ['tick', wr + 0.2, 0.5], ['tick', wr + 0.7, 0.5], ['low', code + 0.3, 0.5], ['drop', st + 0.4, 0.6], ['slide', fetch, 0.5, 0.6], ['low', out + 0.2, 0.5], ['good', neu + 0.3, 0.6]],
    art(t) {
      const g = pen(), a = go(t, 0.1, 0.4) * (1 - go(t, tr, 0.35)), b = go(t, tr + 0.2, 0.35) * (1 - go(t, km, 0.35)), c = go(t, km + 0.2, 0.35) * (1 - go(t, pw, 0.35)), d = go(t, pw + 0.2, 0.35);
      fade(a, () => { platter(330, 420, 1.7, 1); const n = go(t, noise, 0.7); board(560, 230, 560, 260, 1, (x, y) => { ['Mia Berg', 'Lindenweg 12', 'card 4242'].forEach((s, i) => { mono(x + 30, y + 100 + i * 50, s, CREAM, 30, 1 - n); mono(x + 30, y + 100 + i * 50, NOISE[i], '#7f8db5', 30, n); }); }, { title: 'What’s on the disk' }); padlock(1050, 430, 1.5, ORANGE, n); });
      fade(b, () => { cabinet(250, { s: 1.1, y: 540 }); cabinet(1030, { s: 1.1, y: 540 }); cable([[320, 380], [960, 380]], { run: 1, w: 9 }); const p = go(t, tls, 0.4); g.save(); g.globalAlpha *= p * 0.9; g.fillStyle = '#16203f'; g.strokeStyle = '#8fc1ff'; g.lineWidth = 3; g.beginPath(); g.roundRect(370, 336, 540, 88, 44); g.fill(); g.stroke(); g.restore(); mono(456, 390, NOISE[3].slice(0, 18), '#8fb4e8', 32, p); padlock(415, 380, 0.8, ORANGE, p); });
      fade(c, () => { board(130, 200, 420, 330, 1, () => key(300, 370, 2, ORANGE), { title: 'Key service' }); text(340, 480, 'main key', { size: 28, w: 700 }); board(650, 200, 500, 330, 1, (x, y) => { [['10:02  shop-app   opened', wr + 0.1], ['10:07  shop-app   opened', wr + 0.6], ['10:09  test-user  denied', wr + 1.1]].forEach(([s, w], i) => mono(x + 28, y + 100 + i * 60, s, /denied/.test(s) ? '#ffb39b' : CREAM, 27, go(t, w, 0.25))); }, { title: 'Who has used it?' }); });
      fade(d, () => { const s = go(t, st, 0.5), g2 = go(t, out, 0.3); board(90, 230, 460, 250, 1, (x, y) => { mono(x + 26, y + 96, 'host = "db"', DIM, 27); fade(1 - s, () => mono(x + 26, y + 146, 'password = "Kuchen1"', go(t, code, 0.2) > 0.5 ? '#ffb39b' : CREAM, 27)); fade(s, () => mono(x + 26, y + 146, 'password = secret(db)', GREEN, 27)); }, { title: 'The code' }); fade(go(t, st, 0.35), () => { board(780, 230, 400, 250, 1, () => { key(930, 372, 1.6, t > neu ? GREEN : ORANGE); mark(1080, 368, false, g2 * (1 - go(t, neu - 0.1, 0.2)), 2.2); }, { title: 'Secret store' }); text(980, 448, t > neu ? 'new key' : 'password', { size: 26, w: 700 }); cable([[780, 356], [550, 356]], { u: go(t, fetch, 0.5), run: go(t, fetch + 0.5, 0.2), w: 7 }); }); [600, 660, 720].forEach((x, i) => person(x, 370, 1.7, '#9aa6c6', go(t, code + i * 0.12, 0.3) * (1 - go(t, st - 0.3, 0.3)))); });
      sign(840, 116, 'At rest', pop(t, rest, 0.5) * (1 - go(t, tr, 0.3)), { size: 42 }); sign(640, 116, 'In transit', pop(t, T.S(2, 'transit') - 0.2, 0.5) * (1 - go(t, km, 0.3)), { size: 42 }); sign(340, 104, 'KMS', pop(t, T.S(3, 'KMS') - 0.2, 0.5) * (1 - go(t, pw, 0.3)), { size: 42 }); sign(980, 116, 'Secret store', pop(t, T.S(5, 'secret') - 0.2, 0.5), { size: 40 });
    },
  };
};
/* ---------- level 34: Threat protection and compliance ---------- */
export const threats = (T) => {
  const zt = T.S(0, 'Zero') - 0.2, att = T.S(1, 'attacker') - 0.3, waf = T.S(2, 'first') - 0.3, mfa = T.S(3, 'second') - 0.3, inn = T.S(4, 'gets') - 0.3, role = T.S(4, 'role') - 0.2, fail = T.S(5, 'fail') - 0.3, deep = T.S(5, 'defense') - 0.2, det = T.S(6, 'detection') - 0.3;
  const W = [[470, waf, 'WAF', 'web requests'], [690, mfa, 'MFA', 'second factor'], [910, role, 'Role', 'few rights']];
  return {
    after: 2.6, poster: T.E(5) - 0.2, sounds: [['low', att, 0.5], ...W.map(([, a]) => ['press', a + 0.1, 0.7]), ['low', fail, 0.6], ['good', deep + 0.5, 0.5], ['bell', det + 0.3, 0.6]],
    art(t) {
      const g = pen(); drum(1120, 420, 1.1, go(t, 0.1, 0.4)); tag(1120, 526, 'customers’ data', go(t, T.S(1, "customers'") - 0.4, 0.3), { w: 250, size: 25, h: 48 });
      const o1 = go(t, zt, 0.35) * (1 - go(t, att, 0.3)); fade(o1, () => { [330, 520, 710].forEach((x, i) => { person(x, 390, 2.4, '#9aa6c6'); tag(x, 484, ['who?', 'which device?', 'for what?'][i], go(t, zt + 0.4 + i * 0.35, 0.3), { w: 176, size: 23, h: 46 }); }); });
      const wx = mix(mix(mix(200, 400, go(t, att + 0.3, 0.8)), 620, go(t, inn - 0.2, 0.5)), 840, go(t, inn + 0.3, 0.5)), back = go(t, fail - 0.5, 0.4), x2 = mix(wx, 200, back), x3 = mix(x2, 620, go(t, fail, 0.7)); person(x3, 395, 2.6, RED, go(t, att, 0.3)); tag(200, 526, 'attacker', go(t, att, 0.3), { w: 170, size: 25, h: 48 });
      W.forEach(([x, a, n, s], i) => { const o = go(t, a, 0.4), gone = i === 0 ? go(t, fail, 0.3) : 0; g.save(); g.globalAlpha *= o * (1 - gone * 0.65); g.translate(0, (1 - ease(o)) * -60); g.fillStyle = gone > 0.5 ? '#54332c' : '#1d6b57'; g.strokeStyle = gone > 0.5 ? '#ffb39b' : '#a5ecc9'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 26, 216, 52, 316, 6); g.fill(); g.stroke(); g.restore(); sign(x, 160, n, pop(t, a + 0.05, 0.5) * (1 - 0.6 * gone), { size: 32 }); if (gone > 0.5) mark(x, 370, false, gone, 1.7); });
      sign(640, 100, 'Zero Trust', pop(t, zt, 0.5) * (1 - go(t, att, 0.3)), { size: 42 }); tag(690, 96, 'Defense in depth', go(t, deep, 0.35), { w: 330, size: 32, h: 54, hot: 1 }); fade(go(t, det, 0.35), () => { cable([[620, 330], [620, 286], [320, 286], [320, 268]], { u: go(t, det, 0.4), run: 1, w: 4, c: ORANGE }); tag(290, 240, 'Strange login, 03:12', 1, { w: 330, size: 27, h: 56, hot: 1 }); });
    },
  };
};
/* ---------- level 35: Governance ---------- */
export const governance = (T) => {
  const teams = T.S(0, 'teams') - 0.3, pub = T.S(1, 'public') - 0.3, stop = T.S(1, 'stops') - 0.2, gr = T.S(2, 'guardrail') - 0.2, all = T.S(2, 'accounts') - 0.4, can = T.L(3) - 0.1, rep = T.S(4, 'report') - 0.3, blk = T.S(4, 'block') - 0.2, tg = T.S(5, 'tag') - 0.2, X = [250, 640, 1030], N = ['shop', 'sales', 'data'];
  return {
    after: 2.6, poster: T.E(5) - 0.1, sounds: [...X.map((_, i) => ['stone', teams + i * 0.15, 0.45]), ['low', pub + 0.2, 0.7], ['press', gr, 0.8], ...X.map((_, i) => ['tick', all + i * 0.15, 0.5]), ['press', can + 0.6, 0.7], ['pop', rep, 0.5], ['press', blk, 0.6], ...X.map((_, i) => ['pop', tg + i * 0.2, 0.5])],
    art(t) {
      const g = pen(), top = go(t, gr, 0.45), open = go(t, pub, 0.3) * (1 - go(t, can + 0.4, 0.3)), mode = t > rep && t < blk ? 'only reports' : 'blocks';
      X.forEach((x, i) => { const on = go(t, all + i * 0.15, 0.4); cable([[640, 206], [640, 226], [x, 226], [x, 256]], { u: on, run: top > 0.9 ? 1 : 0, w: 6 }); zone(x - 160, 256, 320, 300, `Account “${N[i]}”`, go(t, teams + i * 0.15, 0.4), { c: i === 1 && open > 0.5 ? '#3a1c22' : '#1a2444' }); fade(go(t, teams + 0.25 + i * 0.15, 0.4), () => { cabinet(x - 72, { s: 0.86, y: 538 }); if (i !== 1) (i ? drum(x + 72, 456, 0.74, 1) : pail(x + 72, 456, 0.8, '', '#c8541f', 1)); }); });
      fade(go(t, pub - 0.3, 0.3) * (1 - go(t, can + 0.5, 0.35)), () => pail(712, 456, 0.8, '', '#c8541f', 1)); tag(712, 380, 'public', open, { w: 116, size: 24, h: 44, hot: 1 }); mark(712, 462, false, go(t, can + 0.6, 0.25), 2.4);
      tag(640, 176, 'No public buckets', top, { w: 340, size: 31, h: 62 }); tag(940, 176, mode, go(t, rep, 0.3), { w: 200, size: 26, h: 50, hot: mode === 'blocks' ? 1 : 0 }); N.forEach((n, i) => tag(X[i], 322, `team: ${n}`, go(t, tg + i * 0.2, 0.3), { w: 190, size: 25, h: 46, hot: 1 }));
      sign(330, 116, 'Guardrail', pop(t, gr, 0.5) * (1 - go(t, tg - 0.2, 0.3)), { size: 40 }); sign(330, 116, 'Tag', pop(t, tg, 0.5), { size: 42 });
    },
  };
};
/* ---------- level 36: Paying less ---------- */
export const payless = (T) => {
  const LOAD = [3, 3, 3, 3, 3, 3, 4, 5, 7, 8, 8, 8, 9, 9, 8, 8, 8, 9, 10, 9, 7, 5, 4, 3], del = T.S(1, 'delete') - 0.2, size = T.S(1, 'size') - 0.3, night = T.S(2, 'night') - 0.3, base = T.L(3) - 0.1, sg = T.S(4, 'commitment') - 0.3, cheap = T.S(4, 'cheaper') - 0.2, spot = T.S(5, 'spot') - 0.4, end = T.S(6, 'half') - 0.3;
  const pay = (t) => 12000 - 420 * go(t, del, 0.5) - 1600 * go(t, size, 0.5) - 1780 * go(t, night, 0.5) - 1163 * go(t, cheap, 0.6) - 1610 * go(t, spot, 0.6);
  return {
    after: 2.6, poster: T.E(5) - 0.1, sounds: [['press', del, 0.6], ['press', size, 0.6], ['low', night, 0.5], ['slide', base, 0.5, 0.6], ['press', sg + 0.2, 0.6], ['pop', spot, 0.5], ['good', end, 0.6]],
    art(t) {
      const g = pen(), one = 1 - go(t, base - 0.3, 0.35), two = go(t, base - 0.1, 0.35), sm = mix(1, 0.72, go(t, size, 0.5));
      board(880, 190, 320, 230, go(t, 0.2, 0.4), (x, y) => { text(x + 160, y + 128, `$${(Math.round(pay(t) / 10) * 10).toLocaleString('en-US')}`, { size: 60, w: 800, f: pay(t) < 6000 ? '#7fe0b0' : CREAM }); text(x + 160, y + 178, 'a month', { size: 26, f: DIM }); }, { title: 'The bill' });
      fade(one * go(t, 0.1, 0.4), () => { [170, 290].forEach((x) => cabinet(x, { s: 1.1 * sm, y: 545 })); fade(1 - go(t, del, 0.5), () => { platter(460, 470, 0.95, 1); tag(460, 372, 'not used', 1, { w: 150, size: 24, h: 44 }); }); mark(460, 470, false, go(t, del - 0.1, 0.15) * (1 - go(t, del + 0.5, 0.3)), 2.6); const off = go(t, night, 0.4); cabinet(630, { s: 1, y: 545, on: 1 - off }); cabinet(735, { s: 1, y: 545, on: 1 - off }); tag(682, 300, off > 0.5 ? 'off at night' : 'tests', 1, { w: 170, size: 25, h: 46, hot: off > 0.5 }); tag(230, 262, 'web servers', 1, { w: 180, size: 25, h: 46 }); });
      fade(two, () => { board(90, 190, 740, 330, 1, (x, y) => { const up = go(t, base, 0.7), s = go(t, sg, 0.4); LOAD.forEach((l, i) => { for (let k = 0; k < Math.max(l, 5 * (s > 0.5)); k++) { const low = k < 5; g.fillStyle = low ? (up > k / 5 ? (k < l ? '#1f8a6d' : '#3c4a5f') : '#46598a') : '#46598a'; g.fillRect(x + 32 + i * 28.6, y + 268 - k * 21, 23, 17); } }); [0, 6, 12, 18].forEach((q) => text(x + 44 + q * 28.6, y + 312, `${q}:00`, { size: 21, f: DIM })); }, { title: 'Servers over a day' }); tag(980, 480, 'signed for 1 year', go(t, sg, 0.3) * (1 - go(t, spot - 0.2, 0.3)), { w: 280, size: 27, h: 54, hot: 1 }); });
      fade(go(t, spot, 0.35), () => { tag(1040, 480, 'nightly work', 1, { w: 220, size: 26, h: 52 }); });
      sign(480, 116, 'Right-sizing', pop(t, size, 0.5) * one, { size: 40 }); sign(460, 104, 'Commitment', pop(t, sg, 0.5) * (1 - go(t, spot - 0.3, 0.3)), { size: 40 }); sign(1040, 104, 'Spot', pop(t, spot, 0.5), { size: 42 });
    },
  };
};
/* ---------- level 37: Moving to the cloud ---------- */
export const migrate = (T) => {
  const X = [150, 270, 390, 510], show = T.S(0, 'four') - 0.4, re = T.S(2, 'Rehost') - 0.2, mv = T.S(2, 'move') - 0.2, rp = T.S(3, 'Replatform') - 0.2, db = T.S(3, 'database') - 0.4, rf = T.S(4, 'refactor') - 0.2, parts = T.S(4, 'small') - 0.2, ret = T.S(5, 'fourth') - 0.2, off = T.S(5, 'retire') - 0.2, first = T.S(6, 'small') - 0.3, back = T.S(6, 'way') - 0.2;
  const Q = [[750, mv], [868, rp + 0.4], [1090, parts]];
  return {
    after: 2.6, poster: T.E(5) - 0.1, sounds: [...X.map((_, i) => ['stone', show + i * 0.12, 0.45]), ['slide', mv, 0.5, 0.9], ['slide', rp + 0.4, 0.5, 0.9], ['pop', db + 0.2, 0.5], ...[0, 1, 2, 3].map((i) => ['tick', parts + i * 0.14, 0.5]), ['low', off, 0.6], ['good', first + 0.2, 0.5]],
    art(t) {
      zone(80, 210, 500, 350, 'The cellar', go(t, 0.1, 0.4), { c: '#241e2c' }); zone(690, 210, 510, 350, 'The cloud', go(t, T.L(1) - 0.2, 0.4), { c: '#1a2850' });
      X.forEach((x, i) => { const o = go(t, show + i * 0.12, 0.4); if (i === 3) return cabinet(x, { s: 0.96, y: 540, o: o * (1 - 0.55 * go(t, off, 0.4)), on: 1 - go(t, off, 0.3) }); const [to, a] = Q[i], u = ease(go(t, a, 0.9)), gone = i === 2 ? 1 - go(t, a, 0.4) : 1; if (i === 2) return cabinet(x, { s: 0.96, y: 540, o: o * gone }); cabinet(mix(x, to, u), { s: 0.96 , y: 540, o, lift: Math.sin(Math.PI * u) * 130 }); });
      mark(X[3], 440, false, go(t, off, 0.25), 2.6); drum(956, 484, 0.56, go(t, db, 0.4), { c: '#1d6b57' }); [[1085, 400], [1152, 400], [1085, 478], [1152, 478]].forEach(([x, y], i) => { const o = go(t, parts + i * 0.14, 0.35), g = pen(); g.save(); g.globalAlpha *= o; g.fillStyle = ['#c8541f', '#2f4b73', '#1d6b57', '#8d2f14'][i]; g.strokeStyle = '#cfe0ff'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x - 26, y - 26, 52, 52, 6); g.fill(); g.stroke(); g.restore(); });
      cable([[690, 300], [580, 300]], { u: go(t, back, 0.5), run: go(t, back + 0.4, 0.2), w: 7 }); tag(640, 246, 'way back', go(t, back + 0.1, 0.3), { w: 160, size: 25, h: 46, hot: 1 });
      const z = (a, b) => 1 - go(t, b - 0.2, 0.3); sign(762, 116, 'Rehost', pop(t, re, 0.5) * z(0, back), { size: 30 }); sign(938, 116, 'Replatform', pop(t, rp, 0.5) * z(0, back), { size: 30 }); sign(1118, 116, 'Refactor', pop(t, rf, 0.5) * z(0, back), { size: 30 }); sign(510, 116, 'Retire', pop(t, off, 0.5) * z(0, back), { size: 34 }); tag(750, 326, '1.', go(t, first, 0.3), { w: 60, size: 28, h: 48, hot: 1 });
    },
  };
};
/* ---------- level 38: AI services ---------- */
const chip = (x, y, s, o = 1, hot = 0) => fade(o, () => { const g = pen(); g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#8fc1ff'; g.lineWidth = 7; [-34, 0, 34].forEach((d) => { g.beginPath(); g.moveTo(d, -56); g.lineTo(d, -78); g.moveTo(d, 56); g.lineTo(d, 78); g.moveTo(-56, d); g.lineTo(-78, d); g.moveTo(56, d); g.lineTo(78, d); g.stroke(); }); g.fillStyle = '#2f4b73'; g.beginPath(); g.roundRect(-58, -58, 116, 116, 10); g.fill(); g.fillStyle = hot ? ORANGE : '#ffd9a0'; g.beginPath(); g.roundRect(-28, -28, 56, 56, 5); g.fill(); g.restore(); });
export const cloudai = (T) => {
  const ask = T.L(0) - 0.1, send = T.S(1, 'send') - 0.2, big = T.S(1, 'big') - 0.3, guess = T.S(2, 'guesses') - 0.3, own = T.S(2, 'own') - 0.4, rag = T.S(3, 'RAG') - 0.2, page = T.S(3, 'right') - 0.3, ans = T.S(4, 'answer') - 0.2, src = T.S(4, 'where') - 0.2, tr = T.L(5) - 0.35, ex = T.S(5, 'examples') - 0.7, easy = T.L(6) - 0.3;
  return {
    after: 2.6, poster: T.E(4) - 0.1, sounds: [['keys', ask, 0.4, 0.9, 9], ['slide', send, 0.5, 0.7], ['low', guess, 0.5], ['pop', page, 0.6], ['good', ans + 0.2, 0.5], ...[0, 1, 2, 3, 4].map((i) => ['tick', ex + i * 0.12, 0.45]), ['press', easy + 0.4, 0.5]],
    art(t) {
      const g = pen(), a = 1 - go(t, tr, 0.35), b = go(t, tr + 0.2, 0.35) * (1 - go(t, easy, 0.35)), c = go(t, easy + 0.2, 0.35), docs = go(t, own, 0.35), r = go(t, rag, 0.4);
      fade(a, () => { board(70, 220, 400, 230, go(t, 0.1, 0.4), (x, y) => { typed(x + 24, y + 96, 'How many days of', t, ask, 0.6, { size: 26 }); typed(x + 24, y + 134, 'holiday do I have?', t, ask + 0.6, 0.6, { size: 26 }); const w = go(t, guess, 0.3) * (1 - go(t, ans, 0.2)), ok = go(t, ans, 0.3); mono(x + 24, y + 194, '32?', '#ffb39b', 38, w); mono(x + 24, y + 194, '28', '#7fe0b0', 38, ok); text(x + 90, y + 192, 'rules, page 12', { size: 24, a: 'left', f: DIM, o: go(t, src, 0.3) }); }, { title: 'The question' }); chip(1010, 350, 1.25, go(t, big, 0.4), t > ans - 0.6); text(1010, 494, 'big model', { size: 27, w: 700, o: go(t, big, 0.4) }); cable([[470, 350], [912, 350]], { u: go(t, send, 0.6), run: go(t, send + 0.5, 0.2), w: 7 }); fade(docs, () => { [0, 1, 2].forEach((i) => paper(620 + i * 76, 492, 0.95, '', i === 1 && t > page ? 1 : 1 - 0.55 * go(t, page, 0.3), i === 1 && t > page ? '#ffb574' : undefined)); }); cable([[696, 446], [696, 358]], { u: go(t, page + 0.1, 0.4), run: go(t, page + 0.4, 0.2), w: 6, c: ORANGE }); });
      fade(b, () => { [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((i) => { const x = 170 + (i % 5) * 90, y = 290 + Math.floor(i / 5) * 140; paper(x, y, 0.95, '', go(t, ex + (i % 5) * 0.12, 0.3)); mark(x + 24, y + 40, true, go(t, ex + 0.4 + (i % 5) * 0.1, 0.2), 1.1); }); cable([[600, 360], [892, 360]], { u: go(t, ex, 0.6), run: go(t, ex + 0.6, 0.2), w: 7 }); chip(990, 360, 1.25, 1, 1); text(990, 502, 'your own model', { size: 27, w: 700 }); });
      const S = ['1. Finished service', '2. Model behind an API', '3. With your documents', '4. Your own training']; fade(c, () => S.forEach((s, i) => tag(330 + i * 60, 210 + i * 86, s, go(t, easy + 0.25 + i * 0.12, 0.3) * (i > 1 ? mix(1, 0.45, go(t, T.S(6, 'enough') - 0.3, 0.4)) : 1), { w: 400, size: 30, h: 62, hot: i === 0 })));
      sign(690, 116, 'Model behind an API', pop(t, T.S(1, 'API') - 0.2, 0.5) * (1 - go(t, rag - 0.2, 0.3)), { size: 38 }); sign(690, 116, 'RAG', pop(t, rag, 0.5) * a, { size: 44 }); sign(740, 116, 'Training', pop(t, T.S(5, 'Training') - 0.1, 0.5) * (1 - go(t, easy, 0.3)), { size: 40 });
    },
  };
};
