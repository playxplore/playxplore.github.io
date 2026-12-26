// The films of part 2, "Who may do what"
import { clamp, mix, go, pop, between, along, fade, text, sign, cabinet, board, cable, typed, rows, mark, tag, door, key, card, zone, pen, GREEN, ORANGE, DIM, CREAM, RED } from './kit.js';

/* ---------- level 7: IAM: users, groups and roles ---------- */
export const iamroles = (T) => {
  const who = T.S(1, 'Who') - 0.1, in1 = T.S(1, 'second') + 0.35, may = T.S(2, 'may') - 0.1, in2 = T.E(2) - 0.2, role = T.L(3) - 0.45, group = T.L(4) - 0.45, give = T.S(4, 'gets') - 0.15, join = T.S(5, 'joins') - 0.3, work = T.S(5, 'start') - 0.1, leave = T.S(6, 'old') - 0.2;
  return {
    after: 2.6, poster: in2 + 0.3, sounds: [['pop', T.S(1, 'authentication') - 0.1, 0.5], ['open', in1, 0.6], ['pop', T.S(2, 'authorization') - 0.1, 0.5], ['open', in2, 0.6], ['tick', T.S(3, 'permissions'), 0.5], ['slide', join, 0.5, 0.8], ['good', work, 0.6], ['low', leave + 0.2, 0.5]],
    art(t) {
      fade(1 - go(t, role, 0.35), () => { const x = mix(150, 530, go(t, in1 + 0.2, 0.9)) + 400 * go(t, in2 + 0.25, 1.0); [[370, in1, 'Who are you?', who, 'Authentication', 1], [790, in2, 'May you do this?', may, 'Authorization', 2]].forEach(([X, open, q, at, name, l], i) => { door(X - 62, 300, 124, 296, go(t, open, 0.6), go(t, T.L(0) - 0.3 + i * 0.25, 0.4)); text(X, 270, q, { size: 31, w: 700, o: go(t, at, 0.3) }); sign(X, 128, name, pop(t, T.S(l, name.toLowerCase()) - 0.3, 0.5), { size: 37, w: 330 }); }); card(clamp(x, 0, 1010), 470, 'Anna', go(t, T.L(0), 0.4)); cabinet(1140, { s: 1.15, o: go(t, T.L(0) + 0.3, 0.4) }); });
      const g2 = go(t, group, 0.5); fade(go(t, role + 0.25, 0.3), () => { const X = mix(640, 1000, g2), P = ['Read files', 'Start machines', 'Delete the database']; board(X - 190, 238, 380, 244, 1, (x, y) => P.forEach((s, i) => { const o = go(t, T.S(3, 'list') + i * 0.22, 0.25); text(x + 26, y + 98 + i * 56, s, { size: 28, a: 'left', o }); mark(x + 340, y + 89 + i * 56, i < 2, o, 0.8); }), { title: 'Developer' }); sign(X, 128, 'Role', pop(t, T.S(3, 'role') - 0.3, 0.5), { size: 40 }); });
      fade(go(t, group + 0.4, 0.4), () => { const out = go(t, leave, 0.9), inn = go(t, join, 0.8), w = mix(420, 560, inn * (1 - out)); zone(90, 214, w, 300, '', 1); sign(300, 128, 'Group', pop(t, T.S(4, 'group') - 0.3, 0.5), { size: 40 }); [['Ben', '#2f6f9f'], ['Chen', '#1f7a68']].forEach(([n, c], i) => card(200 + i * 180, 366, n, 1, { c })); cable([[90 + w, 360], [810, 360]], { u: go(t, give, 0.6), run: go(t, give + 0.6, 0.2) }); const ax = 560, ay = mix(660, 366, inn) + 330 * out; if (inn > 0 && out < 1) card(ax, ay, 'Anna', Math.min(1, inn * 3)); mark(560, 262, true, between(t, work, leave, 0.25), 1.1); });
    },
  };
};
/* ---------- level 8: Policies and least privilege ---------- */
export const leastpriv = (T) => {
  const D = ['Read', 'Save', 'Delete', 'Read'], S = ['Photos', 'Photos', 'Photos', 'Salaries'], X = [200, 460, 720, 980], one = T.S(1, 'opens') - 0.1, star = T.S(2, 'star') - 0.1, all = T.S(2, 'opens') - 0.1, small = T.S(3, 'only') - 0.2, thief = T.L(4) - 0.2, deny = T.S(5, 'denies') - 0.15, last = T.L(6) - 0.3, add = T.S(6, 'add') - 0.1;
  return {
    after: 2.6, poster: T.E(3) - 0.1, sounds: [['press', T.S(0, 'forbidden') - 0.1, 0.6], ['open', one, 0.6], ['low', all + 0.1, 0.7], ['press', small + 0.1, 0.6], ['step', thief + 0.4, 0.5], ['press', deny + 0.1, 0.8], ['open', add + 0.1, 0.6]],
    art(t) {
      const wide = between(t, all, small, 0.5), first = between(t, one, deny, 0.6), again = go(t, add, 0.6); D.forEach((d, i) => { const open = Math.max(i === 0 ? Math.max(first, again) : 0, wide); door(X[i], 296, 116, 300, open, go(t, T.L(0) - 0.35 + i * 0.12, 0.4), { c: i === 3 ? '#6b2f22' : '#2f4b73' }); text(X[i] + 58, 250, d, { size: 28, w: 800, o: go(t, T.L(0) + i * 0.12, 0.3) }); text(X[i] + 58, 281, S[i], { size: 24, f: DIM, o: go(t, T.L(0) + i * 0.12, 0.3) }); });
      const P = between(t, T.S(1, 'policy') - 0.25, T.L(3) - 0.4, 0.35); fade(P, () => { board(330, 86, 620, 118, 1, (x, y) => { const s = t > star ? 'Allow  *  on  *' : 'Allow  Read  on  Photos'; text(x + 310, y + 92, s, { size: 31, w: 700, font: 'Menlo, monospace', f: t > star ? ORANGE : CREAM }); }, { title: 'Policy' }); });
      sign(640, 128, 'Least privilege', pop(t, T.S(3, 'least') - 0.3, 0.5) * (1 - go(t, T.L(5) - 0.4, 0.3)), { size: 42 });
      const T4 = between(t, thief, T.L(5) - 0.3, 0.4); fade(T4, () => { const k = go(t, thief + 0.4, 1.0); card(mix(90, 258, k), 500, 'Stranger', 1, { c: '#b3361a', w: 146 }); [1, 2, 3].forEach((i) => mark(X[i] + 58, 446, false, go(t, thief + 1.1 + i * 0.12, 0.2), 1.6)); });
      fade(between(t, T.L(5) - 0.2, last, 0.3), () => { tag(330, 150, 'Allow', 1, { w: 180 }); tag(540, 150, 'Allow', 1, { w: 180 }); tag(790, 150, 'Deny', go(t, deny, 0.25), { hot: 1, w: 220, size: 38 }); mark(X[0] + 58, 446, false, go(t, deny + 0.4, 0.2), 1.6); });
    },
  };
};
/* ---------- level 9: Identities for programs ---------- */
export const machineid = (T) => {
  const k1 = T.S(1, 'key') - 0.25, copy = T.S(2, 'copied') - 0.15, thief = T.S(2, 'stranger') - 0.2, on = T.S(3, 'works') - 0.1, off = T.S(3, 'deletes') - 0.05, id = T.L(4) - 0.45, badge = T.S(4, 'identity') - 0.25, temp = T.S(5, 'temporary') - 0.25, end = T.S(5, 'end') - 0.1, last = T.L(6) - 0.2;
  return {
    after: 2.6, poster: T.E(5) - 0.1, sounds: [['keys', T.S(1, 'write') - 0.1, 0.6, 0.8, 9], ['slide', copy, 0.5, 0.7], ['low', thief + 0.4, 0.6], ['press', off, 0.7], ['pop', badge + 0.1, 0.6], ['light', temp + 0.3, 0.5], ['tick', end + 0.4, 0.5], ['good', T.S(6, 'nobody'), 0.6]],
    art(t) {
      cabinet(220, { s: 1.35, o: go(t, T.L(0) - 0.3, 0.4) });
      fade(1 - go(t, id, 0.35), () => { board(380, 220, 440, 230, go(t, T.L(0) + 0.1, 0.4), (x, y) => { typed(x + 24, y + 100, 'client = connect(', t, T.L(0) + 0.3, 0.6, { size: 26 }); typed(x + 24, y + 146, '  key="AKIA…")', t, T.S(1, 'write') - 0.1, 0.7, { size: 26, f: t < off ? ORANGE : DIM }); }, { title: 'The code' }); sign(600, 128, 'Access key', pop(t, k1, 0.5) , { size: 40 });
        fade(go(t, copy, 0.4), () => { const u = go(t, copy, 0.8), dead = go(t, off, 0.3); cable([[820, 340], [980, 340]], { u, run: between(t, on, off, 0.2), hue: RED }); card(1076, 360, 'Stranger', go(t, thief, 0.3), { c: '#b3361a', w: 170 }); key(1040, 500, 1, dead > 0.5 ? '#7a86a6' : RED, go(t, thief + 0.3, 0.3)); mark(1076, 500, false, dead, 1.7); }); });
      fade(go(t, id + 0.3, 0.35), () => { sign(480, 128, 'Identity', pop(t, badge, 0.5), { size: 40 }); board(370, 236, 230, 210, go(t, badge, 0.3), (x, y) => { const g = pen(); g.fillStyle = '#7fe0b0'; g.beginPath(); g.arc(x + 115, y + 88, 24, 0, 7); g.fill(); text(x + 115, y + 154, 'web-1', { size: 30, w: 800 }); text(x + 115, y + 186, 'may read photos', { size: 22, f: DIM }); }, { title: 'Badge' });
        fade(go(t, temp, 0.35), () => { sign(940, 128, 'Temporary credentials', pop(t, temp, 0.5), { size: 36, w: 420 }); board(700, 236, 480, 210, 1, (x, y) => { const g = pen(), n = Math.floor(Math.max(0, t - end) / 1.9), k = clamp(((t - end) / 1.9) % 1), left = t < end ? 1 : 1 - k; text(x + 30, y + 92, `Number ${n + 1}`, { size: 30, w: 800, a: 'left' }); text(x + 450, y + 92, left < 0.06 ? 'ended' : 'valid', { size: 28, w: 700, a: 'right', f: left < 0.06 ? RED : GREEN }); g.fillStyle = '#080e20'; g.fillRect(x + 30, y + 122, 420, 24); g.fillStyle = left < 0.2 ? ORANGE : GREEN; g.fillRect(x + 30, y + 122, 420 * left, 24); text(x + 30, y + 186, 'ends by itself', { size: 24, a: 'left', f: DIM }); }, { title: 'Login data' }); });
        fade(go(t, last, 0.35), () => { board(370, 482, 810, 92, 1, (x, y) => { text(x + 28, y + 57, 'client = connect()', { size: 29, a: 'left', w: 500, font: 'Menlo, monospace' }); text(x + 770, y + 57, 'no key in the code', { size: 27, a: 'right', w: 700, f: GREEN, o: go(t, T.S(6, 'no') - 0.1, 0.3) }); }); }); });
    },
  };
};
