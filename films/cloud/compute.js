// The films of part 3, "Run your programs"
import { clamp, mix, go, pop, between, along, fade, text, sign, cabinet, center, board, app, cable, typed, rows, mark, tag, card, zone, pen, top, GREEN, ORANGE, DIM, CREAM, RED, GROUND, INK } from './kit.js';

/* ---------- level 10: Virtual machines ---------- */
export const virtualmachines = (T) => {
  const cut = T.S(1, 'divided') - 0.2, pick = T.L(2) - 0.45, P = [['Image', 'image', 'Linux'], ['Size', 'size', '2 vCPU, 4 GB'], ['Disk', 'disk', '30 GB']].map(([s, w, v]) => [s, v, T.S(2, w) - 0.2]), on = T.S(3, 'running') - 0.1, ssh = T.L(4) - 0.45, stop = T.S(5, 'stop') - 0.1, disk = T.S(5, 'disk') - 0.2, bye = T.S(6, 'delete') - 0.1;
  return {
    after: 2.4, poster: T.E(4), sounds: [['slide', cut, 0.5, 0.6], ...P.map((p) => ['step', p[2] + 0.1, 0.6]), ['motor', on - 0.4, 0.4, 0.9], ['light', on, 0.6], ['keys', T.S(4, 'terminal') - 0.6, 0.6, 1.2, 14], ['press', stop + 0.1, 0.6], ['tick', disk + 0.1, 0.5], ['slide', bye + 0.2, 0.5, 0.9]],
    art(t) {
      const g = pen(); fade(1 - go(t, pick, 0.35), () => { cabinet(330, { s: 1.6, o: go(t, T.L(0) - 0.4, 0.4) }); sign(840, 128, 'Virtual machine', pop(t, T.S(0, 'virtual') - 0.3, 0.5), { size: 40 }); for (let i = 0; i < 6; i++) tag(690 + (i % 3) * 200, 330 + Math.floor(i / 3) * 130, `VM ${i + 1}`, go(t, cut + i * 0.13, 0.3), { w: 176, size: 31 }); cable([[430, 390], [588, 390]], { u: go(t, cut - 0.2, 0.4) }); });
      const gone = go(t, bye, 1), light = go(t, on, 0.2) * (1 - go(t, stop, 0.25)); fade(go(t, pick + 0.25, 0.3), () => {
        cabinet(1000, { s: 1.45, on: light, lift: 5 * gone, hang: go(t, bye - 0.3, 0.3), o: go(t, P[1][2], 0.3) * (gone < 0.98 ? 1 : 0) });
        fade(1 - go(t, ssh, 0.35), () => { board(140, 210, 560, 290, 1, (x, y) => P.forEach(([s, v, a], i) => fade(go(t, a, 0.3), () => { text(x + 34, y + 104 + i * 66, s, { size: 31, a: 'left', w: 800, f: ORANGE }); text(x + 526, y + 104 + i * 66, v, { size: 30, a: 'right' }); })), { title: 'New machine' }); fade(go(t, on, 0.3), () => tag(420, 546, `${Math.max(0, Math.floor((t - on) * 20))} seconds paid`, 1, { w: 330 })); });
        fade(between(t, ssh + 0.25, T.L(5) - 0.4, 0.3), () => { sign(420, 128, 'SSH', pop(t, T.S(4, 'SSH') - 0.2, 0.5), { size: 42 }); board(120, 210, 620, 250, 1, (x, y) => { typed(x + 26, y + 100, 'ssh ec2-user@203.0.113.25', t, T.S(4, 'terminal') - 0.8, 1.0, { size: 27 }); fade(go(t, T.S(4, 'terminal') + 0.6, 0.2), () => text(x + 26, y + 156, '[ec2-user@ip-10-0-1-8 ~]$', { size: 27, a: 'left', w: 500, font: 'Menlo, monospace', f: GREEN })); }, { title: 'Your computer' }); cable([[740, 335], [890, 335]], { u: go(t, T.S(4, 'terminal'), 0.5), run: go(t, T.S(4, 'terminal') + 0.4, 0.2) }); });
        fade(go(t, T.L(5) - 0.15, 0.3), () => { board(140, 210, 560, 230, 1, (x, y) => { const k = go(t, bye + 0.3, 0.4), a = go(t, stop, 0.4); text(x + 34, y + 108, 'Machine', { size: 32, a: 'left' }); text(x + 526, y + 108, a > 0.5 ? '$0' : '$29 a month', { size: 32, a: 'right', w: 800, f: a > 0.5 ? GREEN : ORANGE }); text(x + 34, y + 176, 'Disk', { size: 32, a: 'left' }); text(x + 526, y + 176, k > 0.5 ? '$0' : '$2 a month', { size: 32, a: 'right', w: 800, f: k > 0.5 ? GREEN : ORANGE }); if (t > disk && k < 0.5) { g.strokeStyle = ORANGE; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 16, y + 136, 528, 58, 5); g.stroke(); } }, { title: 'Your bill' }); });
      });
    },
  };
};
/* ---------- level 11: Load balancers and autoscaling ---------- */
export const scaling = (T) => {
  const many = T.S(0, 'many') - 0.3, lb = T.L(1) - 0.45, ask = T.S(2, 'asks') - 0.2, sick = T.L(3) - 0.2, cutoff = T.S(3, 'no') - 0.15, auto = T.S(4, 'adds') - 0.3, night = T.L(5) - 0.2, away = T.S(5, 'takes') - 0.2, last = T.L(6) - 0.3, X = [660, 800, 940, 1080, 1210].map((x) => x - 20);
  return {
    after: 2.6, poster: T.E(4), sounds: [['low', many + 0.4, 0.5], ['pop', T.S(1, 'load') - 0.1, 0.6], ['tick', ask + 0.2, 0.4], ['tick', ask + 0.5, 0.4], ['tick', ask + 0.8, 0.4], ['low', sick, 0.6], ['step', auto + 0.4, 0.5], ['step', auto + 0.7, 0.5], ['slide', away + 0.1, 0.5, 0.9]],
    art(t) {
      const three = go(t, lb, 0.6), dead = between(t, sick, T.L(4) - 0.1, 0.25), dark = go(t, night, 1.2), busy = clamp(0.25 + 0.75 * go(t, many, 0.6) - 0.55 * go(t, T.S(1, 'spreads'), 0.6) + 0.4 * go(t, T.L(4) - 0.4, 0.5) - 0.4 * go(t, auto + 0.6, 0.6) - 0.25 * dark);
      const g = pen(); board(60, 250, 230, 230, go(t, T.L(0) - 0.3, 0.4), (x, y) => { const n = Math.round(mix(mix(3, 26, go(t, many, 0.8)), 4, dark)); for (let i = 0; i < n; i++) { g.fillStyle = ['#ff9d4d', '#8fc1ff', '#7fe0b0', '#f8f1e8'][i % 4]; g.beginPath(); g.arc(x + 32 + (i % 7) * 28, y + 82 + Math.floor(i / 7) * 34, 8, 0, 7); g.fill(); } }, { title: 'Visitors' });
      const S = [[0, 1], [1, three], [2, three], [3, go(t, auto + 0.2, 0.6) * (1 - go(t, away, 0.7))], [4, go(t, auto + 0.5, 0.6) * (1 - go(t, away + 0.15, 0.7))]], hub = 420;
      if (three < 1) cable([[290, 365], [X[0], 365], [X[0], top(0.98) - 14]], { u: go(t, T.L(0), 0.4), run: 1 - three, o: 1 - three });
      fade(three, () => { cable([[290, 365], [hub - 60, 365]], { run: 1 }); S.forEach(([i, o]) => { if (o > 0.05) cable([[hub + 60, 365], [hub + 105, 365], [hub + 105, 214], [X[i], 214], [X[i], top(0.98) - 14]], { u: clamp(o), run: i === 1 ? 1 - Math.max(dead, 0) : o > 0.9 ? 1 : 0, o: i === 1 ? 1 - 0.7 * dead : 1 }); }); tag(hub, 365, 'Balancer', 1, { hot: 1, w: 140, size: 26, h: 76 }); });
      S.forEach(([i, o]) => cabinet(X[i], { s: 0.98, o: i ? o : go(t, T.L(0) - 0.1, 0.4), on: i === 1 ? 1 - dead : 1, warn: i === 1 ? dead : 0 }));
      fade(1 - go(t, last, 0.3), () => tag(420, 484, `${Math.round(busy * 100)}% busy`, go(t, T.L(0) + 0.3, 0.3), { w: 190, size: 27 }));
      [0, 1, 2].forEach((i) => mark(X[i], 312, i !== 1 || t < sick, between(t, ask + 0.2 + i * 0.3, T.L(4) - 0.4, 0.2), 1.1));
      sign(420, 112, 'Load balancer', pop(t, T.S(1, 'load') - 0.3, 0.5), { size: 36 }); sign(760, 112, 'Health check', pop(t, T.S(2, 'health') - 0.3, 0.5) * (1 - go(t, T.L(4) - 0.4, 0.3)), { size: 36, hot: false }); sign(940, 112, 'Autoscaling', pop(t, T.S(4, 'autoscaling') - 0.2, 0.5), { size: 36 });
      fade(go(t, last, 0.4), () => { tag(X[3], 470, '4 minutes', 1, { w: 180, size: 27, sub: 'to start' }); });
    },
  };
};
/* ---------- level 12: Containers ---------- */
export const containers = (T) => {
  const miss = T.S(0, 'missing') - 0.1, pack = T.L(1) - 0.45, close = T.S(1, 'everything') + 0.5, img = T.S(2, 'image') - 0.3, reg = T.S(3, 'push') - 0.1, run = T.S(4, 'starts') - 0.1, hund = T.S(4, 'hundred') - 0.3, same = T.L(5) - 0.2, bad = T.S(6, 'broken') - 0.15, back = T.S(6, 'start') - 0.1, P = [['Program', '#c8541f'], ['Python', '#2f6f9f'], ['Packages', '#1f7a68']];
  const box = (x, y, w, name, tagname, o, { c = '#2f4b73', dead = 0 } = {}) => fade(o, () => { const g = pen(), h = w * 0.62; g.fillStyle = dead > 0.5 ? '#6b2f22' : c; g.strokeStyle = dead > 0.5 ? RED : '#8fa3d6'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 6); g.fill(); g.stroke(); g.strokeStyle = '#ffffff33'; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(x - w / 2 + (i * w) / 8, y - h / 2 + 5); g.lineTo(x - w / 2 + (i * w) / 8, y + h / 2 - 5); g.stroke(); } g.fillStyle = '#f8f1e8'; g.fillRect(x - w * 0.36, y - h * 0.24, w * 0.72, h * 0.48); text(x, y + (tagname ? -1 : w * 0.05), name, { size: w * 0.14, w: 800, f: INK }); if (tagname) text(x, y + h * 0.17, tagname, { size: w * 0.12, f: '#4a5470' }); });
  return {
    after: 2.6, poster: T.E(4), sounds: [['low', miss, 0.6], ...P.map((p, i) => ['drop', T.L(1) + 0.3 + i * 0.35, 0.5]), ['press', close, 0.7], ['slide', reg, 0.5, 0.8], ['pop', T.S(3, 'registry') - 0.1, 0.5], ['step', run, 0.6], ['step', hund + 0.2, 0.5], ['step', hund + 0.4, 0.5], ['low', bad, 0.6], ['good', back + 0.4, 0.6]],
    art(t) {
      const g = pen(); fade(1 - go(t, pack, 0.35), () => { board(120, 220, 420, 260, go(t, T.L(0) - 0.4, 0.4), (x, y) => { P.forEach(([s, c], i) => { g.fillStyle = c; g.beginPath(); g.roundRect(x + 30, y + 66 + i * 60, 270, 48, 4); g.fill(); text(x + 48, y + 99 + i * 60, s, { size: 27, w: 700, a: 'left' }); }); mark(x + 360, y + 150, true, go(t, T.S(0, 'runs'), 0.2), 1.6); }, { title: 'Your computer' }); board(740, 220, 420, 260, go(t, T.S(0, 'server') - 0.4, 0.4), (x, y) => { P.forEach(([s, c], i) => { if (i) { g.strokeStyle = RED; g.setLineDash([9, 8]); g.lineWidth = 3; g.beginPath(); g.roundRect(x + 30, y + 66 + i * 60, 270, 48, 4); g.stroke(); g.setLineDash([]); text(x + 48, y + 99 + i * 60, s, { size: 27, w: 700, a: 'left', f: RED }); } else { g.fillStyle = c; g.beginPath(); g.roundRect(x + 30, y + 66, 270, 48, 4); g.fill(); text(x + 48, y + 99, s, { size: 27, w: 700, a: 'left' }); } }); mark(x + 360, y + 150, false, go(t, miss, 0.2), 1.6); }, { title: 'The server' }); });
      const mv = go(t, reg, 0.9), shut = go(t, close, 0.25); fade(go(t, pack + 0.3, 0.3) * (1 - go(t, reg - 0.05, 0.01)), () => { if (shut < 1) { g.strokeStyle = '#8fa3d6'; g.lineWidth = 4; g.fillStyle = '#1f2c52'; g.beginPath(); g.roundRect(465, 286, 350, 218, 6); g.fill(); g.stroke(); P.forEach(([s, c], i) => { const k = go(t, T.L(1) + i * 0.35, 0.4); fade(k, () => { g.fillStyle = c; g.beginPath(); g.roundRect(485, mix(120, 304 + i * 62, k), 310, 52, 4); g.fill(); text(640, mix(155, 339 + i * 62, k), s, { size: 28, w: 700 }); }); }); } box(640, 395, 350, 'shop', t > T.L(3) - 0.3 ? '1.0' : '', shut); });
      sign(640, 128, 'Image', pop(t, img, 0.5) * (1 - go(t, T.L(3) - 0.35, 0.3)), { size: 42 });
      const inreg = t >= reg - 0.05; fade(go(t, T.L(3) - 0.1, 0.4), () => { board(90, 250, 330, 300, 1, null, { title: 'All versions' }); sign(255, 128, 'Registry', pop(t, T.S(3, 'registry') - 0.3, 0.5), { size: 38 }); }); if (inreg) { box(mix(640, 255, mv), mix(395, 368, mv), mix(350, 150, mv), 'shop', '1.0', 1); box(255, 484, 150, 'shop', '2.0', go(t, T.L(6) - 0.2, 0.4), { c: '#7a4a2a' }); }
      const N = 9, v2 = between(t, T.L(6) + 0.2, back, 0.3), dead = between(t, bad, back, 0.2); fade(go(t, T.L(4) - 0.3, 0.3), () => { cable([[420, 400], [560, 400]], { u: go(t, T.L(4) - 0.2, 0.5), run: go(t, run, 0.2) }); sign(870, 128, 'Container', pop(t, T.S(4, 'container') - 0.3, 0.5), { size: 38 }); for (let i = 0; i < N; i++) box(670 + (i % 3) * 200, 262 + Math.floor(i / 3) * 124, 170, 'shop', v2 > 0.5 ? '2.0' : '1.0', go(t, i ? hund + i * 0.07 : run, 0.25), { c: v2 > 0.5 ? '#7a4a2a' : '#2f4b73', dead }); }); mark(1200, 390, true, between(t, same + 0.5, T.L(6) - 0.3, 0.3), 1.5);
    },
  };
};
/* ---------- level 13: Kubernetes ---------- */
export const kubernetes = (T) => {
  const write = T.L(0), nodes = T.S(1, 'machines') - 0.4, start = T.S(1, 'pod') - 0.2, loop = T.L(2) - 0.3, crash = T.S(3, 'crashes') - 0.05, renew = T.S(3, 'starts') - 0.1, fail = T.S(4, 'fails') - 0.1, move = T.S(4, 'started') - 0.2, roll = T.S(5, 'one') - 0.2, end = T.L(6) - 0.3, X = [520, 790, 1060];
  // pods: [node, place, when it comes, when it goes]
  const P = [[0, 0, start, crash], [1, 0, start + 0.2, 99], [2, 0, start + 0.4, fail], [0, 1, start + 0.6, 99], [1, 1, renew, 99], [0, 2, move, 99]];
  return {
    after: 2.6, poster: T.E(3) - 0.2, sounds: [['keys', write + 0.2, 0.6, 1.2, 13], ...P.map((p) => ['step', p[2] + 0.1, 0.5]), ['low', crash, 0.6], ['low', fail, 0.8], ['tick', roll + 0.3, 0.5], ['tick', roll + 0.9, 0.5], ['tick', roll + 1.5, 0.5]],
    art(t) {
      const g = pen(), have = P.filter((p) => t > p[2] + 0.3 && t < p[3]).length; board(60, 220, 330, 300, go(t, T.L(0) - 0.4, 0.4), (x, y) => { typed(x + 24, y + 96, 'image: shop', t, write + 0.1, 0.5, { size: 27 }); typed(x + 24, y + 140, 'replicas: 4', t, T.S(0, 'four') - 0.2, 0.5, { size: 27, f: ORANGE }); fade(go(t, loop, 0.3), () => { text(x + 24, y + 206, 'Wanted', { size: 27, a: 'left' }); text(x + 306, y + 206, '4', { size: 34, w: 800, a: 'right', f: ORANGE }); text(x + 24, y + 254, 'There', { size: 27, a: 'left' }); text(x + 306, y + 254, String(have), { size: 34, w: 800, a: 'right', f: have === 4 ? GREEN : RED }); }); }, { title: 'What you want' });
      X.forEach((x, i) => { const dead = i === 2 ? go(t, fail, 0.2) : 0; zone(x - 120, 230, 240, 350, `Node ${i + 1}`, go(t, nodes + i * 0.15, 0.35), { dark: dead }); });
      P.forEach(([n, k, a, b], i) => { const o = go(t, a, 0.3) * (1 - go(t, b + 0.35, 0.35)); if (o <= 0) return; const gone = t > b, v2 = t > roll + 0.3 + [0, 0, 0, 0.6, 1.2, 1.8][i] + (i === 1 ? 0 : 0) && t > roll, x = X[n], y = 322 + k * 84; fade(o, () => { g.fillStyle = gone ? '#5a1f16' : v2 ? '#1f7a68' : '#c8541f'; g.strokeStyle = gone ? RED : '#ffffff66'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 88, y - 32, 176, 64, 6); g.fill(); g.stroke(); text(x, y + 10, v2 ? 'shop 2.0' : 'shop 1.0', { size: 28, w: 800 }); }); mark(x + 70, y - 30, false, gone ? o : 0, 0.9); });
      sign(225, 116, 'Desired state', pop(t, T.S(0, 'want') - 0.2, 0.5), { size: 33 }); sign(520, 116, 'Pod', pop(t, T.S(1, 'pod') - 0.2, 0.5) * (1 - go(t, loop, 0.3)), { size: 36 }); sign(790, 116, 'Node', pop(t, T.S(1, 'nodes') - 0.3, 0.5) * (1 - go(t, loop, 0.3)), { size: 36 }); sign(790, 116, 'Kubernetes', pop(t, T.S(2, 'Kubernetes') - 0.1, 0.5), { size: 40 }); cable([[390, 400], [X[0] - 120, 400]], { u: go(t, loop, 0.4), run: go(t, loop + 0.3, 0.2) });
    },
  };
};
/* ---------- level 14: Serverless functions ---------- */
export const pail = (x, y, s, name, c, o = 1) => fade(o, () => { const g = pen(); g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.strokeStyle = '#ffffff55'; g.lineWidth = 3; g.beginPath(); g.moveTo(-82, -70); g.lineTo(-62, 78); g.quadraticCurveTo(0, 98, 62, 78); g.lineTo(82, -70); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#080e20'; g.beginPath(); g.ellipse(0, -70, 82, 22, 0, 0, 7); g.fill(); g.stroke(); g.restore(); text(x, y + 22 * s, name, { size: 27 * s, w: 800 }); });
export const photo = (x, y, s, o = 1) => fade(o, () => { const g = pen(); g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#f8f1e8'; g.fillRect(-44, -34, 88, 68); g.fillStyle = '#8fc1ff'; g.fillRect(-38, -28, 76, 56); g.fillStyle = '#1f7a68'; g.beginPath(); g.moveTo(-38, 28); g.lineTo(-10, -8); g.lineTo(8, 12); g.lineTo(20, 0); g.lineTo(38, 28); g.closePath(); g.fill(); g.fillStyle = '#ffb45e'; g.beginPath(); g.arc(20, -14, 8, 0, 7); g.fill(); g.restore(); });
export const functions = (T) => {
  const drop = T.S(0, 'arrives') - 0.5, wake = T.S(1, 'wakes') - 0.1, save = T.S(2, 'saves') - 0.1, bye = T.S(2, 'disappears') - 0.15, many = T.S(3, 'hundred') - 0.2, calm_ = T.L(4) - 0.2, cold = T.L(5) - 0.2, loop = T.L(6) - 0.3, never = T.S(6, 'stop') + 0.2;
  const fn = (x, y, o, s = 1, warm = 1) => fade(o, () => { const g = pen(), w = 170 * s, h = 120 * s; g.fillStyle = warm < 0.5 ? '#2f4b73' : ORANGE; g.strokeStyle = '#ffd9b0'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 8); g.fill(); g.stroke(); g.fillStyle = warm < 0.5 ? CREAM : INK; g.beginPath(); [[8, -40], [-24, 6], [-3, 6], [-9, 40], [25, -8], [3, -8]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s)); g.closePath(); g.fill(); });
  return {
    after: 2.6, poster: T.E(2) - 0.4, sounds: [['drop', drop + 0.7, 0.6], ['pop', wake + 0.1, 0.6], ['slide', save, 0.5, 0.6], ['step', many + 0.2, 0.5], ['step', many + 0.4, 0.5], ['step', many + 0.6, 0.5], ['tick', cold + 1.4, 0.4], ['low', never, 0.6]].filter((s) => s[1] > 0 && s[1] < 90),
    art(t) {
      const L = go(t, loop, 0.35), k = go(t, drop, 0.75), first = 1 - go(t, many - 0.2, 0.25), hundred = go(t, many, 0.4) * (1 - go(t, calm_, 0.4)); pail(230, 420, 1.35, 'photos', '#c8541f', go(t, T.L(0) - 0.4, 0.4)); fade(1 - L, () => pail(1050, 420, 1.35, 'small', '#2f6f9f', go(t, T.L(1) - 0.3, 0.4)));
      if (k < 1 || t < wake + 0.6) photo(230, mix(130, 322, k), 1, Math.min(1, k * 4) * (1 - go(t, wake, 0.4)));
      cable([[342, 400], [540, 400]], { u: go(t, wake - 0.3, 0.4), run: between(t, wake, bye, 0.2) + hundred }); fade(1 - L, () => cable([[740, 400], [938, 400]], { u: go(t, save - 0.2, 0.4), run: between(t, save, bye, 0.2) + hundred }));
      fn(640, 400, go(t, wake, 0.3) * (1 - go(t, bye, 0.45))); photo(mix(700, 1050, go(t, save, 0.8)), mix(400, 330, go(t, save, 0.8)), 0.55, go(t, save, 0.2) * (1 - go(t, save + 0.8, 0.3)));
      fade(hundred, () => { for (let i = 0; i < 12; i++) fn(555 + (i % 4) * 57, 290 + Math.floor(i / 4) * 76, go(t, many + i * 0.05, 0.2), 0.3); text(640, 536, '100 at the same time', { size: 29, w: 700 }); });
      fade(between(t, calm_ + 0.2, cold, 0.3), () => tag(640, 400, '$0', 1, { w: 180, size: 56, h: 110 }));
      fade(between(t, cold + 0.1, loop, 0.3), () => { const w = clamp((t - cold - 0.4) / 1.9); fn(640, 370, 1, 1, w); const g = pen(); g.fillStyle = '#080e20'; g.fillRect(540, 456, 200, 18); g.fillStyle = w < 1 ? '#8fc1ff' : GREEN; g.fillRect(540, 456, 200 * w, 18); text(640, 510, w < 1 ? 'starting …' : 'ready', { size: 26, w: 700, f: w < 1 ? DIM : GREEN }); });
      fade(L, () => { fn(780, 400, 1); cable([[342, 400], [694, 400]], { run: 1 }); cable([[780, 460], [780, 566], [420, 566], [420, 470], [344, 470]], { u: go(t, loop + 0.4, 0.7), run: 1, hue: RED, c: '#c98d78' }); const n = 1 + Math.round(2 ** Math.max(0, (t - loop - 1.2) * 3.2)); tag(1040, 400, `${Math.min(n, 999999).toLocaleString('en-US')} calls`, go(t, loop + 0.8, 0.3), { w: 280, size: 34, h: 84 }); mark(600, 566, false, go(t, never, 0.25), 2); });
      sign(230, 116, 'Event', pop(t, T.S(0, 'event') - 0.2, 0.5), { size: 38 }); sign(640, 116, 'Function', pop(t, T.S(1, 'function') - 0.2, 0.5) * (1 - go(t, cold - 0.2, 0.3)), { size: 38 }); sign(640, 116, 'Cold start', pop(t, T.S(5, 'cold') - 0.2, 0.5) * (1 - L), { size: 38, hot: false });
    },
  };
};
/* ---------- level 15: Choosing a compute service ---------- */
export const whichcompute = (T) => {
  const Q = [['Function', 'Short work after an event', 1, 'function'], ['Container', 'A web app', 2, 'container'], ['Virtual machine', 'Its own operating system', 3, 'virtual'], ['Kubernetes', 'Many services', 4, 'Kubernetes']], at = Q.map(([, , l, w]) => T.S(l, w) - 0.25), scale = T.L(5) - 0.4, simple = T.S(6, 'simplest') - 0.1, order = [0, 1, 3, 2];
  return {
    after: 2.6, poster: T.E(4), sounds: [...at.map((s) => ['step', s + 0.1, 0.6]), ['slide', scale + 0.2, 0.5, 1], ['good', simple + 0.2, 0.6]],
    art(t) {
      const m = go(t, scale, 0.8), g = pen(); sign(640, 112, 'Compute', pop(t, T.S(0, 'program') - 0.3, 0.5), { size: 40 }); Q.forEach(([s, q, l], i) => { const y = 226 + i * 92, X = mix(860, 210 + order.indexOf(i) * 287, m), Y = mix(y, 330, m), here = simple < t && i === 0 ? 1 : 0; fade(go(t, T.L(l) - 0.3, 0.35) * (1 - m), () => { text(420, y + 10, q, { size: 32, w: 700 }); cable([[640, y], [712, y]], { u: go(t, at[i] - 0.1, 0.3) }); }); tag(X, Y, s, go(t, at[i], 0.3), { w: 270, size: 30, h: 72, hot: m < 0.5 ? (T.L(l) < t && t < (T.L(l + 1) || 99) ? 1 : 0) : here }); });
      fade(go(t, scale + 0.6, 0.4), () => { const u = go(t, scale + 0.7, 1.1); g.fillStyle = '#5b6a92'; g.beginPath(); g.moveTo(90, 484); g.lineTo(90 + 1100 * u, 484); g.lineTo(90 + 1100 * u, 484 - 92 * u); g.closePath(); g.fill(); text(120, 526, 'little to look after', { size: 27, a: 'left', w: 700 }); text(1170, 526, 'much to look after', { size: 27, a: 'right', w: 700, o: u }); mark(210, 416, true, go(t, simple + 0.1, 0.25), 1.6); });
    },
  };
};
