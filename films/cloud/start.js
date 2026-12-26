// The films of part 1, "Start safely": what happens when. T.L(i): line i begins, T.E(i): it ends, T.S(i, word, k): a word is said.
import { clamp, mix, go, pop, between, along, fade, text, sign, cabinet, center, board, app, cable, typed, rows, top, pen, GROUND, GREEN, ORANGE, DIM, CREAM, RED } from './kit.js';

/* ---------- level 1: What is the cloud? ---------- */
export const whatcloud = (T) => {
  const out = [1, 2, 3, 4, 5, 6].map((i) => T.L(i) - 0.45), rows2 = ['pay', 'wait', 'repair'].map((w) => T.S(1, w) - 0.1), names = [['AWS', 'AWS'], ['Azure', 'Azure'], ['Google Cloud', 'Google']].map(([s, w]) => [s, T.S(2, w) - 0.15]), land = T.S(4, 'moments') + 0.55, X = [150, 345, 540, 735, 930];
  // visitors: how many come, from 0 to 1 along the board
  const many = (x) => 0.14 + 0.74 * Math.exp(-(((x - 0.47) / 0.17) ** 2)), a6 = T.L(5) - 0.1, b6 = T.S(5, 'elasticity') - 0.1, more = T.S(5, 'add') - 0.35, less = T.S(5, 'give') - 0.3, end = T.S(6, 'use') + 0.15;
  return {
    after: 2.6, poster: T.E(3), sounds: [['pop', T.S(0, 'server') - 0.1, 0.6], ...rows2.map((t) => ['tick', t, 0.6]), ...names.map(([, t]) => ['step', t, 0.6]), ['keys', T.L(4), 0.7, 1.1, 14], ['drop', land, 0.7], ['light', T.S(4, 'runs'), 0.6], ...[0, 1, 2, 3].map((i) => ['step', more + 0.55 + i * 0.16, 0.45]), ['low', end + 0.3, 0.6]],
    art(t) {
      const one = 1 - go(t, out[1], 0.4); fade(one, () => {
        const a = go(t, T.L(0) - 0.45, 0.5) * (1 - go(t, out[0], 0.35)), move = go(t, out[0], 0.8), x = mix(900, 350, move); if (a > 0) { app(180, 250, 380, 250, a); cable([[560, 400], [690, 400], [690, 530], [x - 78, 530]], { u: go(t, T.S(0, 'needs') - 0.1, 0.6), o: a, run: go(t, T.S(0, 'computer'), 0.5) }); }
        cabinet(x, { s: 1.55, on: go(t, T.S(0, 'computer') - 0.1, 0.8), o: go(t, T.L(0) - 0.3, 0.5) }); sign(900, 150, 'Server', pop(t, T.S(0, 'server') - 0.25, 0.55) * (1 - go(t, out[0], 0.4)));
        board(600, 200, 500, 270, go(t, T.S(1, 'buy') - 0.2, 0.4), (x0, y0) => rows(x0 + 36, y0 + 110, ['Pay first', 'Wait for weeks', 'Repair it yourself'].map((s, i) => [s, go(t, rows2[i], 0.35), { size: 34 }]), 60), { title: 'Your own server' });
      });
      const two = go(t, out[1] + 0.2, 0.2) * (1 - go(t, out[3], 0.4)); fade(two, () => {
        const c = pop(t, T.S(2, 'cloud') - 0.25, 0.55) * (1 - go(t, out[2], 0.35)); [230, 640, 1050].forEach((x, i) => { center(x, { s: 0.86, o: go(t, T.S(3, 'stand') - 0.5 + 0.12 * i, 0.5) }); sign(x, 268, names[i][0], pop(t, names[i][1], 0.55), { hot: false, size: 34, w: 270 }); }); sign(640, 130, 'Cloud provider', c); sign(640, 130, 'Data center', pop(t, T.S(3, 'data') - 0.25, 0.55));
      });
      const three = go(t, out[3] + 0.25, 0.2) * (1 - go(t, out[4], 0.35)); fade(three, () => {
        board(90, 230, 660, 170, go(t, out[3] + 0.25, 0.4), (x, y) => { typed(x + 24, y + 92, 'gcloud compute instances create web', t, T.L(4), 1.15, { size: 27 }); text(x + 24, y + 138, 'web   RUNNING', { size: 27, a: 'left', f: GREEN, w: 500, font: 'Menlo, monospace', o: go(t, T.S(4, 'runs') - 0.1, 0.2) }); }, { title: 'Terminal' });
        const lift = 4.6 * (1 - go(t, land - 1.0, 1.0)); cabinet(985, { s: 1.35, lift, hang: 1 - go(t, land + 0.25, 0.3), on: go(t, T.S(4, 'runs') - 0.1, 0.7), o: t > land - 1.0 ? 1 : 0 }); sign(420, 150, 'On demand', pop(t, T.S(4, 'demand') - 0.35, 0.55));
      });
      const four = go(t, out[4] + 0.38, 0.25) * (1 - go(t, out[5], 0.35)); fade(four, () => {
        const u = clamp((t - a6) / (b6 - a6)), w = 660, g = pen(); X.forEach((x, i) => { const k = i, up = i ? go(t, more + 0.14 * k, 0.6) : 1, away = i ? go(t, less + 0.14 * (4 - k), 0.6) : 0, lift = 4.2 * (1 - up + away); if (lift < 4.15) cabinet(x + 90, { s: 1.0, lift, hang: i ? clamp(between(t, more + 0.14 * k, more + 0.14 * k + 0.95, 0.2) + go(t, less + 0.14 * (4 - k) - 0.2, 0.2)) : 0, on: up }); });
        board(80, 96, 760, 232, 1, (x, y) => { const P = (k) => [x + 40 + k * (w + 20), y + 208 - 140 * many(k)]; g.beginPath(); g.moveTo(x + 40, y + 208); for (let k = 0; k <= u + 1e-6; k += 0.01) g.lineTo(...P(k)); g.lineTo(P(u)[0], y + 208); g.closePath(); g.fillStyle = '#3f6ea8aa'; g.fill(); g.beginPath(); for (let k = 0; k <= u + 1e-6; k += 0.01) g[k ? 'lineTo' : 'moveTo'](...P(k)); g.strokeStyle = ORANGE; g.lineWidth = 5; g.stroke(); g.fillStyle = CREAM; g.beginPath(); g.arc(...P(u), 8, 0, 7); g.fill(); }, { title: 'Visitors' });
        sign(1050, 190, 'Elasticity', pop(t, T.S(5, 'elasticity') - 0.3, 0.55));
      });
      const five = go(t, out[5] + 0.2, 0.25); fade(five, () => {
        const gone = go(t, end + 0.15, 1.0), sum = clamp((t - T.L(6)) / (end - T.L(6))), h = Math.round(sum * 26); cabinet(300, { s: 1.35, lift: 4.9 * gone, hang: go(t, end - 0.45, 0.3), on: 1 - go(t, end - 0.05, 0.2), o: gone < 0.99 ? 1 : 0 });
        board(560, 236, 560, 250, 1, (x, y) => { text(x + 40, y + 92, 'Your server ran for', { size: 27, a: 'left', f: DIM }); text(x + 520, y + 92, `${h} hours`, { size: 30, a: 'right', w: 700 }); text(x + 40, y + 134, 'Price for each hour', { size: 27, a: 'left', f: DIM }); text(x + 520, y + 134, '$0.0104', { size: 30, a: 'right', w: 700 }); text(x + 40, y + 210, 'You pay', { size: 38, a: 'left', w: 800 }); text(x + 520, y + 210, `$${(h * 0.0104).toFixed(2)}`, { size: 46, a: 'right', w: 800, f: ORANGE }); }, { title: 'Your bill' });
        sign(840, 140, 'Pay as you go', pop(t, T.S(6, 'pay', 1) - 0.25, 0.55));
      });
    },
  };
};

/* ---------- level 2: IaaS, PaaS and SaaS ---------- */
export const servicemodels = (T) => {
  const L = ['Your data', 'The app', 'Runtime', 'Operating system', 'Virtual machines', 'Servers and disks', 'The building'], X = 640, w = 470, h = 56, y = (i) => 142 + i * (h + 5), at = [T.S(1, 'IaaS'), T.S(2, 'PaaS'), T.S(3, 'SaaS')], mine = (t) => 7 - 3 * go(t, at[0] - 0.1, 0.7) - 2 * go(t, at[1] - 0.1, 0.7) - go(t, at[2] - 0.1, 0.6), last = T.S(6, 'data') - 0.2;
  return {
    after: 2.4, poster: T.E(2) - 0.1, sounds: [...L.map((_, i) => ['step', T.L(0) + 0.3 + (6 - i) * 0.24, 0.4]), ...at.map((a) => ['slide', a, 0.5, 0.5]), ['pop', T.S(5, 'shared'), 0.6], ['light', last, 0.6]],
    art(t) {
      const g = pen(), m = mine(t), all = go(t, T.L(6) - 0.4, 0.5); L.forEach((s, i) => { const k = pop(t, T.L(0) + 0.2 + (6 - i) * 0.24, 0.4); if (k <= 0) return; const you = clamp(m - i), Y = y(i) - (1 - k) * 60, keep = i === 0 ? 1 : 1 - 0.55 * all; fade(clamp(k) * keep, () => { const known = go(t, T.L(1) - 0.5, 0.4), c = (a, b) => { g.fillStyle = a; g.beginPath(); g.roundRect(X - w / 2, Y, w, h, 4); g.fill(); }; g.save(); g.shadowColor = '#0008'; g.shadowBlur = 12; g.shadowOffsetY = 5; c('#2b3a63'); g.restore(); fade(known, () => { c('#2f6aa8'); if (you > 0) fade(you, () => c(ORANGE)); }); text(X - w / 2 + 24, Y + 38, s, { size: 29, w: 700, a: 'left', f: known > 0.5 && you > 0.5 ? '#1b1220' : CREAM }); fade(known, () => text(X + w / 2 - 22, Y + 37, you > 0.5 ? 'You' : 'Provider', { size: 25, w: 800, a: 'right', f: you > 0.5 ? '#1b1220' : CREAM })); }); });
      const off = 1 - go(t, T.L(4) - 0.3, 0.35), N = [['IaaS', 'Rent the machine'], ['PaaS', 'Bring your app'], ['SaaS', 'Just use it']]; N.forEach(([s, sub], i) => sign(205, 190 + i * 128, s, 1 > 0 ? pop(t, at[i] - 0.3, 0.5) : 0, { sub, size: 40, w: 290, hot: i === 2 ? t > at[i] - 0.3 : t > at[i] - 0.3 && t < at[i + 1] - 0.3 }));
      cable([[1010, 520], [1010, 180]], { u: go(t, T.S(4, 'more') - 0.1, 0.9), o: 1 - go(t, T.L(5) - 0.4, 0.4), w: 8, c: GREEN }); text(1036, 330, 'Less work', { size: 32, w: 800, a: 'left', o: between(t, T.S(4, 'work') - 0.2, T.L(5) - 0.1, 0.3) }); text(1036, 374, 'Less control', { size: 32, w: 800, a: 'left', f: ORANGE, o: between(t, T.S(4, 'change') - 0.3, T.L(5) - 0.1, 0.3) });
      sign(1075, 250, 'Shared', pop(t, T.S(5, 'shared') - 0.3, 0.55), { sub: 'responsibility', size: 44 }); cable([[X + w / 2 + 14, y(0) + h / 2], [1075, y(0) + h / 2]], { u: 0 });
    },
  };
};

/* ---------- level 3: Regions and availability zones ---------- */
const zone = (x, y, w, h, name, o, { dark = 0, c = '#1f2c52' } = {}) => fade(o, () => { const g = pen(); g.fillStyle = dark > 0.5 ? '#5a1f16ee' : `${c}ee`; g.strokeStyle = dark > 0.5 ? RED : '#8fa3d6'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x, y, w, h, 6); g.fill(); g.stroke(); text(x + w / 2, y + 36, name, { size: 26, w: 700 }); });
export const regions = (T) => {
  const X = [120, 480, 840], w = 320, dark = T.S(3, 'power') - 0.05, spread = T.L(4) - 0.2, again = T.S(4, 'app') - 0.25, two = T.L(5) - 0.45, end = T.L(6) - 0.45, Q = ['law', 'distance', 'services', 'price'].map((s) => T.S(6, s) - 0.12);
  return {
    after: 2.4, poster: T.E(4) - 0.1, sounds: [['pop', T.S(1, 'region') - 0.1, 0.6], ['drop', T.S(1, 'sooner', 0), 0.4], ...[0, 1, 2].map((i) => ['step', T.S(2, 'several') + i * 0.18, 0.5]), ['low', dark, 0.7], ['slide', spread, 0.5, 0.7], ['light', again + 0.3, 0.6], ...Q.map((t) => ['tick', t, 0.6])],
    art(t) {
      fade(1 - go(t, T.L(2) - 0.45, 0.35), () => { const a = go(t, T.L(0) - 0.4, 0.5); center(230, { s: 0.95, o: a }); center(1050, { s: 0.95, o: a }); sign(230, 250, 'Frankfurt', pop(t, T.S(0, 'place') - 0.4, 0.5), { hot: false, size: 32 }); sign(1050, 250, 'Tokyo', pop(t, T.S(0, 'place') - 0.2, 0.5), { hot: false, size: 32 });
        const b = go(t, T.L(1) + 0.9, 0.4); board(500, 360, 180, 84, b, (x, y) => { text(x + 90, y + 38, 'You', { size: 27, w: 800 }); text(x + 90, y + 68, 'in Berlin', { size: 24, f: DIM }); }); cable([[500, 402], [424, 402], [424, 520], [402, 520]], { u: go(t, T.S(1, 'close') - 0.3, 0.4), o: b, run: go(t, T.S(1, 'low') - 0.1, 0.3) }); cable([[680, 402], [846, 402], [846, 520], [864, 520]], { u: go(t, T.S(1, 'close') - 0.3, 0.4), o: b, run: go(t, T.S(1, 'low') - 0.1, 0.3), hue: RED });
        text(455, 340, '4 ms', { size: 34, w: 800, f: GREEN, o: go(t, T.S(1, 'latency') - 0.1, 0.3) }); text(778, 340, '89 ms', { size: 34, w: 800, f: RED, o: go(t, T.S(1, 'latency') - 0.1, 0.3) }); const r = pop(t, T.S(1, 'region') - 0.3, 0.5), k = go(t, T.S(1, 'latency') - 0.45, 0.3); sign(640, 145, 'Region', r * (1 - k)); sign(640, 145, 'Latency', pop(t, T.S(1, 'latency') - 0.25, 0.5)); });
      fade(go(t, T.L(2) - 0.2, 0.3) * (1 - go(t, two, 0.35)), () => { const down = go(t, dark, 0.15) * (1 - go(t, spread - 0.1, 0.4)), down2 = go(t, again - 0.4, 0.15); X.forEach((x, i) => zone(x, 214, w, 412, `Zone ${'abc'[i]}`, pop(t, T.S(2, 'several') - 0.2 + i * 0.18, 0.45), { dark: i === 0 ? Math.max(down, down2) : 0 }));
        [0, 1, 2].forEach((i) => { const m = go(t, spread + 0.12 * i, 0.8), from = 190 + i * 92, to = X[i] + w / 2; cabinet(mix(from, to, m), { s: 1.02, o: go(t, T.L(3) - 0.5, 0.35), on: i === 0 ? 1 - Math.max(down, down2) : 1 - down }); });
        sign(640, 130, 'Availability zone', pop(t, T.S(2, 'availability') - 0.25, 0.5)); });
      fade(go(t, two + 0.25, 0.3) * (1 - go(t, end, 0.35)), () => { center(300, { s: 1.05 }); center(980, { s: 1.05, o: go(t, T.S(5, 'copy') - 0.3, 0.4) }); sign(300, 210, 'Region 1', 1, { hot: false, size: 34 }); sign(980, 210, 'Region 2', pop(t, T.S(5, 'second') - 0.4, 0.5), { hot: true, size: 34 }); cable([[492, 500], [788, 500]], { u: go(t, T.S(5, 'copy') - 0.1, 0.6), run: go(t, T.S(5, 'copy') + 0.4, 0.3), w: 6 }); text(640, 470, 'Copies', { size: 30, w: 800, o: go(t, T.S(5, 'copy'), 0.3) }); });
      board(390, 190, 500, 330, go(t, end + 0.3, 0.35), (x, y) => rows(x + 60, y + 112, ['Law', 'Distance', 'Services', 'Price'].map((s, i) => [s, go(t, Q[i], 0.3), { size: 38 }]), 60), { title: 'How to choose a region' });
    },
  };
};
/* ---------- level 4: Accounts, projects and subscriptions ---------- */
export const accounts = (T) => {
  const B = [['AWS', 'Account', 'AWS'], ['Azure', 'Subscription', 'Azure'], ['Google Cloud', 'Project', 'Google']], X = [230, 640, 1050], own = ['access', 'limits', 'costs'], bang = T.S(3, 'mistake') - 0.05, tree = T.L(4) - 0.45, rule = T.S(5, 'rule') - 0.1, below = T.S(5, 'below') - 0.35;
  const item = (x, y, s, o, { hot = 0, w = 250, sub = '' } = {}) => fade(o, () => { const g = pen(); g.fillStyle = hot > 0.5 ? ORANGE : '#1f2c52'; g.strokeStyle = hot > 0.5 ? '#ffc48c' : '#8fa3d6'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x - w / 2, y - 33, w, 66, 6); g.fill(); g.stroke(); text(x, y + 10, s, { size: 29, w: 800, f: hot > 0.5 ? '#1b1220' : CREAM }); });
  return {
    after: 2.4, poster: T.S(1, 'project') + 0.7, sounds: [...B.map(([, , w]) => ['step', T.S(1, w) - 0.1, 0.6]), ...own.map((w) => ['tick', T.S(2, w) - 0.1, 0.5]), ['low', bang, 0.7], ['pop', T.S(4, 'organization') - 0.1, 0.6], ['light', below + 0.2, 0.6]],
    art(t) {
      fade(1 - go(t, T.L(3) - 0.45, 0.35), () => { X.forEach((x, i) => { const at = i === 1 ? T.L(0) - 0.4 : T.L(1) - 0.45, o = go(t, at, 0.4), nr = T.S(1, B[i][2]) - 0.25; zone(x - 170, 262, 340, 366, '', o); cabinet(x, { s: 0.98, o }); sign(x, 160, B[i][1], pop(t, nr + 0.2, 0.5), { sub: B[i][0], size: 36, w: 300 }); }); });
      board(150, 292, 980, 84, between(t, T.L(2) - 0.3, T.L(3) - 0.4, 0.3), (x, y) => own.forEach((s, i) => text(x + 170 + i * 320, y + 54, ['Access', 'Limits', 'Costs'][i], { size: 34, w: 800, f: ORANGE, o: go(t, T.S(2, s) - 0.15, 0.25) })));
      fade(go(t, T.L(3) - 0.2, 0.3) * (1 - go(t, tree, 0.35)), () => { const d = go(t, bang, 0.15); zone(120, 190, 480, 436, 'Development', 1, { dark: d }); zone(680, 190, 480, 436, 'Production', 1); [240, 360, 480].forEach((x, i) => cabinet(x, { s: 1.05, on: 1 - go(t, bang + i * 0.1, 0.1), warn: d })); [800, 920, 1040].forEach((x) => cabinet(x, { s: 1.05 })); });
      fade(go(t, tree + 0.25, 0.3), () => { const all = go(t, below, 0.5), top_ = pop(t, T.S(4, 'organization') - 0.3, 0.45), Y = [226, 372, 520], P = [[340, 'Shops'], [940, 'Offices']], C = [[190, 'Development'], [490, 'Production'], [790, 'Finance'], [1090, 'Staff']]; const u = go(t, T.S(4, 'connects') - 0.2, 0.7), run = go(t, below - 0.1, 0.3);
        P.forEach(([x]) => cable([[640, Y[0] + 33], [640, 300], [x, 300], [x, Y[1] - 33]], { u, run })); C.forEach(([x], i) => { const p = P[i < 2 ? 0 : 1][0]; cable([[p, Y[1] + 33], [p, 447], [x, 447], [x, Y[2] - 33]], { u, run }); });
        item(640, Y[0], 'Organization', clamp(top_), { hot: t > T.S(4, 'organization') - 0.3 ? 1 : 0, w: 290 }); P.forEach(([x, s]) => item(x, Y[1], s, u, { hot: all > 0.4 ? 1 : 0 })); C.forEach(([x, s], i) => item(x, Y[2], s, go(t, tree + 0.3 + i * 0.12, 0.35), { hot: all > 0.8 ? 1 : 0, w: 260 })); sign(640, 118, 'Rule', pop(t, rule, 0.5), { hot: false, size: 32, w: 150 }); });
    },
  };
};

/* ---------- level 5: Free accounts and budgets ---------- */
export const costalarm = (T) => {
  const code = T.S(1, 'second') - 0.2, mail = T.S(2, 'mail') - 0.1, warn = T.L(3) - 0.2, off = T.S(4, 'stopped') - 0.1, last = T.L(6) - 0.45, bye = T.S(6, 'delete') - 0.15;
  return {
    after: 2.6, poster: T.E(3) - 0.1, sounds: [['pop', T.S(0, 'credits') - 0.1, 0.6], ['keys', code, 0.6, 0.6, 6], ['light', T.S(1, 'MFA'), 0.6], ['note', mail, 0.7], ['low', T.S(3, 'stop'), 0.5], ['tick', off, 0.6], ['step', T.S(5, 'gateways'), 0.5], ['step', T.S(5, 'load'), 0.5], ['slide', bye + 0.2, 0.6, 1]],
    art(t) {
      const g = pen(); fade(1 - go(t, T.L(1) - 0.45, 0.35), () => { ['AWS', 'Azure', 'Google Cloud'].forEach((s, i) => sign([230, 640, 1050][i], 210, s, pop(t, T.L(0) - 0.3 + i * 0.14, 0.5), { hot: false, size: 36, w: 270 })); sign(640, 380, 'Credits', pop(t, T.S(0, 'credits') - 0.25, 0.5), { sub: 'to try things for free', size: 46 }); });
      fade(go(t, T.L(1) - 0.2, 0.3) * (1 - go(t, T.L(2) - 0.45, 0.35)), () => { board(390, 214, 500, 290, 1, (x, y) => { const f = (k, s, v, o) => fade(o, () => { text(x + 34, y + 96 + k * 82, s, { size: 25, a: 'left', f: DIM }); g.fillStyle = '#080e20'; g.beginPath(); g.roundRect(x + 190, y + 62 + k * 82, 276, 52, 4); g.fill(); text(x + 210, y + 98 + k * 82, v, { size: 30, a: 'left', w: 700, font: 'Menlo, monospace' }); }); f(0, 'Password', '••••••••', 1); f(1, 'Code', '482 917'.slice(0, Math.round(7 * clamp((t - code) / 0.6))), go(t, code - 0.3, 0.3)); text(x + 250, y + 256, 'Logged in', { size: 30, w: 800, f: GREEN, o: go(t, T.S(1, 'MFA') + 0.1, 0.3) }); }, { title: 'Login' }); sign(640, 130, 'MFA', pop(t, T.S(1, 'MFA') - 0.3, 0.5)); });
      fade(go(t, T.L(2) - 0.2, 0.3) * (1 - go(t, T.L(4) - 0.45, 0.35)), () => { const u = clamp((t - T.L(2)) / (T.E(3) - T.L(2))); board(130, 200, 640, 350, 1, (x, y) => { const P = (k) => [x + 50 + k * 540, y + 310 - 270 * (0.16 * k + 0.72 * Math.max(0, k - 0.3))]; g.strokeStyle = ORANGE; g.lineWidth = 4; g.setLineDash([12, 9]); g.beginPath(); g.moveTo(x + 50, y + 170); g.lineTo(x + 590, y + 170); g.stroke(); g.setLineDash([]); text(x + 54, y + 156, 'Budget', { size: 25, w: 700, a: 'left', f: ORANGE }); g.beginPath(); for (let k = 0; k <= u; k += 0.01) g[k ? 'lineTo' : 'moveTo'](...P(k)); g.strokeStyle = P(u)[1] < y + 170 ? RED : '#8fc1ff'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); }, { title: 'Costs this month' });
        sign(950, 160, 'Budget', pop(t, T.S(2, 'budget') - 0.3, 0.5)); board(820, 270, 340, 120, go(t, mail, 0.3), (x, y) => { text(x + 24, y + 50, 'Mail', { size: 24, a: 'left', f: DIM }); text(x + 24, y + 88, '80% is used up', { size: 32, a: 'left', w: 800 }); }); cabinet(1000, { s: 0.98, o: go(t, warn - 0.1, 0.4) }); });
      const three = go(t, T.L(4) - 0.2, 0.3), clean = go(t, bye, 1.1); fade(three, () => { cabinet(260, { s: 1.35, on: 1 - go(t, off, 0.3), lift: 5 * go(t, bye, 1.1), hang: go(t, bye - 0.3, 0.3), o: clean < 0.98 ? 1 : 0 }); const tag = (x, y, s, sub, k) => fade(clamp(k) * (1 - go(t, bye + 0.2, 0.5)), () => { g.fillStyle = '#1f2c52'; g.strokeStyle = '#8fa3d6'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x - 170, y - 52, 340, 104, 6); g.fill(); g.stroke(); text(x, y - 6, s, { size: 31, w: 800 }); text(x, y + 32, sub, { size: 25, f: ORANGE, w: 700 }); }); tag(620, 260, 'Disk', '$8 a month', go(t, T.S(4, 'disk') - 0.15, 0.3)); tag(620, 392, 'Gateway', '$32 a month', go(t, T.S(5, 'gateways') - 0.1, 0.3)); tag(620, 524, 'Load balancer', '$18 a month', go(t, T.S(5, 'load') - 0.1, 0.3));
        board(860, 290, 330, 190, 1, (x, y) => { const sum = (8 * go(t, T.S(4, 'disk'), 0.3) + 32 * go(t, T.S(5, 'gateways'), 0.4) + 18 * go(t, T.S(5, 'load'), 0.4)) * (1 - go(t, bye + 0.2, 0.7)); text(x + 165, y + 118, `$${Math.round(sum)}`, { size: 66, w: 800, f: sum < 0.5 ? GREEN : ORANGE }); text(x + 165, y + 160, 'a month', { size: 25, f: DIM }); }, { title: 'Your bill' }); });
    },
  };
};
/* ---------- level 6: Console, CLI and Cloud Shell ---------- */
export const threeways = (T) => {
  const N = [['Console', 'console', 1], ['CLI', 'CLI', 2], ['SDK', 'SDK', 3]], X = [226, 640, 1054], on = N.map(([, w, l]) => T.S(l, w) - 0.25), meet = T.L(4) - 0.4, api = T.S(4, 'API') - 0.25, may = T.S(5, 'permissions') - 0.15, shell = T.L(6) - 0.45;
  return {
    after: 2.6, poster: T.E(5) - 0.1, sounds: [['press', T.S(1, 'click'), 0.7], ['keys', T.S(2, 'type') - 0.1, 0.6, 1.1, 12], ['tick', T.S(3, 'program'), 0.6], ['pop', api + 0.1, 0.6], ['good', may + 0.2, 0.6], ['open', T.S(6, 'Cloud'), 0.5]],
    art(t) {
      const g = pen(); fade(1 - go(t, shell, 0.35), () => {
        N.forEach(([s], i) => sign(X[i], 118, s, pop(t, on[i], 0.5), { size: 38, w: 220 }));
        X.forEach((x, i) => board(x - 185, 176, 370, 170, go(t, T.L(0) - 0.3 + i * 0.2, 0.4), (a, b) => { if (i === 0) { const k = go(t, T.S(1, 'click') - 0.1, 0.15) * (1 - go(t, T.S(1, 'click') + 0.25, 0.3)); g.fillStyle = '#2f3e6b'; g.fillRect(a + 24, b + 62, 220, 14); g.fillRect(a + 24, b + 90, 150, 14); g.fillStyle = k > 0.5 ? '#ffd2a6' : ORANGE; g.beginPath(); g.roundRect(a + 24, b + 118, 116, 38, 4); g.fill(); text(a + 82, b + 145, 'Create', { size: 23, w: 800, f: '#1b1220' }); const m = go(t, T.S(1, 'click') - 0.8, 0.7), cx = mix(a + 300, a + 118, m), cy = mix(b + 80, b + 136, m); g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + 27); g.lineTo(cx + 7, cy + 20); g.lineTo(cx + 18, cy + 20); g.closePath(); g.fill(); g.stroke(); }
          else if (i === 1) { typed(a + 20, b + 88, 'gcloud storage buckets', t, T.S(2, 'type') - 0.2, 0.7, { size: 23 }); typed(a + 20, b + 124, '  create gs://photos', t, T.S(2, 'type') + 0.5, 0.6, { size: 23 }); }
          else { text(a + 20, b + 88, 'client.create_bucket(', { size: 23, a: 'left', w: 500, font: 'Menlo, monospace', o: go(t, T.S(3, 'your') - 0.1, 0.3) }); text(a + 20, b + 124, '    "photos")', { size: 23, a: 'left', w: 500, font: 'Menlo, monospace', o: go(t, T.S(3, 'your') + 0.1, 0.3) }); } }, { title: ['A web page', 'A terminal', 'Your program'][i] }));
        X.forEach((x) => cable([[x, 346], [x, 408], [640, 408], [640, 462]], { u: go(t, meet, 0.8), run: go(t, meet + 0.7, 0.3) })); board(500, 462, 280, 116, go(t, meet, 0.4), (x, y) => { text(x + 140, y + 74, 'API', { size: 54, w: 800, f: ORANGE, o: go(t, api, 0.3) }); }); board(812, 474, 360, 92, go(t, may, 0.3), (x, y) => { text(x + 28, y + 56, 'Permission', { size: 30, w: 700, a: 'left' }); text(x + 330, y + 57, 'yes', { size: 32, w: 800, a: 'right', f: GREEN }); });
      });
      fade(go(t, shell + 0.25, 0.3), () => { board(250, 190, 780, 350, 1, (x, y) => { typed(x + 34, y + 110, 'aws --version', t, T.S(6, 'terminal') - 0.1, 0.6); typed(x + 34, y + 170, 'az version', t, T.S(6, 'browser') - 0.1, 0.5); typed(x + 34, y + 230, 'gcloud version', t, T.S(6, 'everything') - 0.1, 0.5); }, { title: 'A terminal in the browser' }); sign(640, 122, 'Cloud Shell', pop(t, T.S(6, 'Cloud') - 0.25, 0.5)); });
    },
  };
};
