// Midnight: every disaster of the evening comes back, one right after the other, and you reach for the right part of your program. The scenes get faster.
import { clamp, mix, ease, out, back, hash, INK } from './stage.js';
import { language } from '../code.js';
import { HOURS } from './hours.js';
const mixUp = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PARTS = ['All together', 'Await', 'The gate', 'The doorman', 'Clean up', 'Say it out loud', 'Limits'];

export const MIDNIGHT = {
  time: '0:00', part: 'Midnight', name: 'Everything at once', pics: ['stove', 'ice', 'depot', 'alley', 'flood', 'inside2', 'cellar', 'office', 'inside', 'cook-bored', 'cook-ice', 'cook-boat', 'cook-shock', 'cook-run', 'cook-joy', 'cat-roar', 'cat-angry', 'parrot-talk', 'dog-stop', 'dog-calm', 'dog-happy', 'owl-shock', 'owl-lens', 'owl-happy', 'crate-shut', 'guests', 'ben-fury', 'cat-thumb', 'parrot-proud', 'cook-bow'],
  story: 'Midnight. The whole town is at your door, and everything that went wrong today comes back at the same time. But now you’ve got a program with seven good parts.', how: '**Something goes wrong: tap the part of your program that helps.** The bar shows how much time you have.',
  start(S, api) {
    const py = language() === 'py', { g } = S, big = (s, color = '#ffd66b', y = 0.2) => S.text(s, S.W / 2, area() * y, S.wide ? 92 : 78, { color, edge: INK, max: S.W * 0.9 });
    // the part of the stage above the buttons
    const cols = () => (!S.wide ? 2 : S.W > 1560 ? 7 : 4), bh = () => (S.wide ? 104 : 82), area = () => S.H - Math.ceil(7 / cols()) * (bh() + 14) - 16;
    const feet = () => area() + 26, tall = (k) => area() * k, note = (rows, y = 0.42) => S.note(S.W / 2, area() * y, Math.min(760, S.W * 0.86), rows.length * 74 + 46, rows, { rot: -0.015 }), code = (s, y = 0.4, bad = true) => S.code(s, S.W / 2, area() * y, S.wide ? 60 : 50, { color: bad ? '#ff8f7a' : '#cfe8ff', edge: bad ? '#ff5a3c' : INK, k: Math.min(1, S.W * 0.92 / (s.length * (S.wide ? 32 : 27))) });
    // the disasters: [which part helps, what you see, why]
    const LIST = [
      [0, () => { S.place('stove', { fy: 0.6, dim: 0.12 }); S.figure('cook-bored', S.W * (S.wide ? 0.72 : 0.6), feet(), tall(0.62)); big('One pot after the other …'); }, 'Six pots, one after the other? Start them **all together**.'],
      [1, () => { S.place('ice', { fx: 0.62 }); S.figure('cook-ice', S.W * (S.wide ? 0.72 : 0.5), feet(), tall(0.6), { breathe: 0, shake: 1.5 }); code(py ? 'time.sleep(10)' : 'readFileSync("menu.txt")', 0.24); }, 'This line blocks the thread. It needs an **await**, and a version that can wait.'],
      [2, () => { S.place('depot', { blur: true, dim: 0.4 }); S.glow(S.W / 2, area() * 0.5, area(), '#ff3a1a', 0.5); S.figure('cat-roar', S.W * (S.wide ? 0.62 : 0.5), feet() + 40, tall(1.05), { shake: 4 }); S.rush(S.W / 2, area() * 0.5, { inner: 380 }); S.text('429', S.W * (S.wide ? 0.22 : 0.5), area() * (S.wide ? 0.4 : 0.14), S.wide ? 220 : 150, { color: '#ff5a3c', edge: INK }); }, 'Too many at once. **The gate**, a semaphore, lets only a few through.'],
      [3, () => { S.place('alley', { dim: 0.2 }); S.figure('parrot-talk', S.W * (S.wide ? 0.24 : 0.22), feet(), tall(0.62), { hop: 8 }); note([['dish: "ramen"', 54], ['bowls: "two"', 54, '#b5352c']], 0.32); }, 'A word instead of a number. **The doorman**, your validation, sends it back and says why.'],
      [4, () => { S.place('flood', { fx: 0.55 }); S.figure('cook-boat', S.W * 0.55 + Math.sin(S.t) * 60, area() * 0.95 + Math.sin(S.t * 2.4) * 10, tall(0.62), { rot: Math.sin(S.t * 1.8) * 0.05 }); big('Who left the taps open?', '#8fe0f5', 0.14); }, 'An error came, and nobody closed the taps. **Cleaning up** has to happen by itself.'],
      [5, () => { S.place('cellar', { fx: 0.62, fy: 0.55 }); const [x, y] = S.at(1290, 600); S.glow(x, y, 300, '#ff5a2a', 0.6); for (let i = 0; i < 9; i++) { const q = (S.t * 0.2 + i / 9) % 1; S.puff(x - q * S.W * 0.4, y - q * 130, 24 + q * 60, 1, i); } code(py ? 'except: pass' : 'catch {}', 0.24); }, 'Somebody closed the door on a fire. An error has to be **said out loud**.'],
      [6, () => { S.place('office', { blur: true, dim: 0.3 }); S.clock(S.W / 2, area() * 0.52, area() * 0.3, S.t * 0.9, { face: '#ffd9cc', from: 0.75, to: 1 }); big('Still no answer …', '#ff8f7a', 0.12); }, 'It never comes back. Without a **limit**, you’d wait until morning.'],
      [0, () => { S.place('inside', { blur: true, dim: 0.2 }); ['The weather?', 'The price?', 'The menu?'].forEach((s, i) => { const w = Math.min(560, S.W * 0.6); S.note(S.W / 2, area() * (0.2 + i * 0.24), w, 110, [[s, 56]], { rot: (i - 1) * 0.02 }); S.text(`${(i + 1) * 2} s`, S.W / 2 + w / 2 + 60, area() * (0.2 + i * 0.24), 50, { color: '#ffd66b', edge: INK }); }); }, 'Three questions that don’t need each other. Ask them **all together**, and it takes 2 seconds instead of 6.'],
      [1, () => { S.place('inside', { fx: 0.62, dim: 0.1 }); S.figure('cook-shock', S.W * (S.wide ? 0.74 : 0.5), feet(), tall(0.6)); code(py ? 'page = client.get(url)' : 'const page = fetch(url)', 0.24, false); big('“page” is empty!', '#ff8f7a', 0.44); }, 'You’re holding a promise, not a page. The **await** is missing.'],
      [2, () => { S.place('depot', { fx: 0.462, fy: 0.45 }); const [x, y, k] = S.at(890, 800); S.figure('cat-angry', x, y, 520 * k, { shake: 3 }); S.again('depot', [[440, 676], [1400, 642], [1400, 1080], [440, 1080]]); for (let i = 0; i < (S.wide ? 16 : 6); i++) S.figure('crate-shut', S.W * (S.wide ? 0.06 + (i % 8) * 0.125 : 0.1 + i * 0.16), area() * (0.98 - Math.floor(i / 8) * 0.13), area() * 0.17, { breathe: 0 }); big('100 orders, right now!', '#ffd66b', 0.12); }, 'The cat would be angry before you’ve finished counting. Send them through **the gate**.'],
      [3, () => { S.place('inside2', { blur: true, dim: 0.15 }); S.figure('parrot-talk', S.W * (S.wide ? 0.24 : 0.24), feet(), tall(0.66), { hop: 8 }); S.bubble(S.W * (S.wide ? 0.62 : 0.56), area() * 0.3, Math.min(740, S.W * 0.8), area() * 0.36, ['Sure! Two bowls', 'of ramen, coming up!'], { tail: [-S.W * 0.22, area() * 0.24], size: S.wide ? 62 : 48 }); }, 'Lovely, but your program wanted JSON. **The doorman** says exactly what’s missing.'],
      [4, () => { S.place('inside2', { dim: 0.25 }); code(py ? 'menu = open("menu.txt")' : 'const db = await connect()', 0.2, false); S.tap(S.W * 0.5, area() * 0.5, 1.1, 1, area() * 0.5); big('… and never closed', '#8fe0f5', 0.36); }, 'Whatever you open has to be closed again. **Clean up**, whatever happens.'],
      [5, () => { S.place('inside', { blur: true, dim: 0.12 }); S.figure('ben-fury', S.W * (S.wide ? 0.72 : 0.5), feet(), tall(0.74), { shake: 2 }); S.bubble(S.W * (S.wide ? 0.34 : 0.5), area() * 0.2, Math.min(640, S.W * 0.86), area() * 0.28, ['Nobody told me that', 'my ramen burnt!'], { tail: [S.wide ? S.W * 0.22 : 0, area() * 0.2], size: S.wide ? 52 : 46 }); }, 'It failed, and Ben never heard about it. **Say it out loud.** An honest sorry is better than silence.'],
      [6, () => { S.place('office', { blur: true, dim: 0.25 }); S.figure('parrot-talk', S.W * 0.28, feet(), tall(0.66), { hop: 14 }); const n = 41 + Math.floor(S.t * 2.2) % 50; S.text(`Round ${n}`, S.W * (S.wide ? 0.66 : 0.6), area() * 0.3, S.wide ? 150 : 110, { color: '#ff8f7a', edge: INK, max: S.W * 0.62 }); S.text('find_order, find_order, …', S.W * (S.wide ? 0.66 : 0.6), area() * 0.5, 46, { color: '#fff3d6', edge: INK, max: S.W * 0.66 }); }, 'The AI goes in circles. A **limit** for the rounds ends that.'],
    ];
    let list = [...mixUp(LIST.slice(0, 7)), ...mixUp(LIST.slice(7))]; const ALL = list.length; let now = list.shift(), done = 0, t = 0, left = 1, right = 0, wrong = -1, wrongT = 9, saved = null, won = 0;
    const time = () => (S.quiet ? 22 : mix(9, 4.4, done / ALL)), btn = (i) => { const c = cols(), row = Math.floor(i / c), n = row === Math.floor(6 / c) ? 7 - row * c : c, w = (S.W - 24) / n, y = area() + 14 + (row + 0.5) * (bh() + 14); return n === 1 ? [S.W / 2, y, S.W - 34, bh()] : [12 + (i % c + 0.5) * w, y, w - 14, bh()]; };
    const pick = (i) => {
      if (saved || won || t < 0.25) return;
      if (i !== now[0]) { wrong = i; wrongT = 0; S.jolt(0.8); api.miss('That doesn’t help here. What exactly is going wrong?'); left = Math.max(left, 0.45); return; }
      right = i; saved = { t: 0 }; done++; api.sound('done'); api.say(now[2]); S.shout(PARTS[i], S.W / 2, area() * 0.62, { size: S.wide ? 150 : 104, time: 1.15 }); S.burst(S.W / 2, area() * 0.6, 'star', 26, 1.3); S.flash('#fff3c4', 0.45);
    };
    return {
      tick(dt) {
        t += dt; wrongT += dt; if (won) { won += dt; return; }
        if (saved) { saved.t += dt; if (saved.t > 1.7 && !(api.talking() && saved.t < 7)) { saved = null; if (!list.length) { won = 0.01; api.win(); return; } now = list.shift(); t = 0; left = 1; api.sound('whoosh'); api.say(''); } return; }
        left -= dt / time(); if (left <= 0) { api.miss(`Too slow. ${now[2]}`); S.jolt(1); list.splice(Math.min(3, list.length), 0, now); now = list.shift(); t = 0; left = 1; }
      },
      draw() {
        if (won) { finale(S, won); return; } g.save(); g.beginPath(); g.rect(-20, -20, S.W + 40, area() + 20); g.clip(); const k = 1 + 0.12 * (1 - out(t / 0.25)); g.translate(S.W / 2, area() / 2); g.scale(k, k); g.translate(-S.W / 2, -area() / 2); now[1](); g.restore(); if (t < 0.16 && !S.quiet) { g.fillStyle = `rgba(255,244,220,${1 - t / 0.16})`; g.fillRect(0, 0, S.W, area()); }
        g.fillStyle = '#1a0f18'; g.fillRect(-20, area(), S.W + 40, S.H - area() + 40); g.fillStyle = INK; g.fillRect(-20, area() - 5, S.W + 40, 10); if (!saved) S.bar(14, area() - 26, S.W - 28, 16, left, left < 0.35 ? '#e0402c' : '#ffb02e');
        PARTS.forEach((p, i) => { const [x, y, w, h] = btn(i), sh = wrong === i && wrongT < 0.4 && !S.quiet ? Math.sin(S.t * 70) * 9 : 0; S.board(p, x + sh, y, w, h, { size: S.wide ? Math.min(cols() === 4 ? 50 : 40, w / 5) : 42, on: saved && right === i }); });
      },
      hits: () => (won ? [] : PARTS.map((p, i) => { const [x, y, w, h] = btn(i); return { id: `part${i}`, x, y, w, h, tap: () => pick(i), good: i === now[0] && !saved }; })), digit: (n) => { if (n <= 7) pick(n - 1); },
      hint: () => `Think of ${HOURS[now[0]].time}: ${HOURS[now[0]].name.toLowerCase().replace('the ai', 'the AI')}.`, live: () => [`${done} of ${ALL}`, 'saved'],
    };
  },
};

// the last picture: the sun comes up, everybody is there, and nobody is hungry any more
export function finale(S, t) {
  const { g } = S, k = ease(t / 2.5), base = S.H + 30, u = Math.min(S.H, S.W * (S.wide ? 0.6 : 0.95)); S.place('inside', { fx: 0.5, dim: 0 }); g.globalCompositeOperation = 'lighter'; const q = g.createLinearGradient(0, 0, 0, S.H); q.addColorStop(0, '#ffb35c'); q.addColorStop(1, '#ff8a4a00'); g.globalAlpha = 0.34 * k; g.fillStyle = q; g.fillRect(0, 0, S.W, S.H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; S.glow(S.W / 2, S.H * 0.3, u, '#ffd98a', 0.4 * k);
  const come = (d) => (1 - out((t - d) / 0.6)) * S.H * 0.8, X = (f) => S.W / 2 + f * u;
  if (S.wide) { S.figure('owl-happy', X(-0.66), base + come(0.5), u * 0.72, { seed: 1 }); S.figure('parrot-proud', X(0.68), base - 20 + come(0.65), u * 0.66, { seed: 2 }); S.figure('dog-happy', X(-0.33), base + 40 + come(0.3), u * 0.84, { seed: 3 }); S.figure('cat-thumb', X(0.33), base + 30 + come(0.4), u * 0.8, { seed: 4 }); S.figure('cook-joy', X(0), base + come(0.1), u * 0.56, { hop: 30 }); } else { S.figure('owl-happy', X(-0.3), S.H * 0.52 + come(0.5), u * 0.56, { seed: 1 }); S.figure('parrot-proud', X(0.26), S.H * 0.5 + come(0.65), u * 0.52, { seed: 2 }); S.figure('dog-happy', X(-0.27), base + come(0.3), u * 0.78, { seed: 3 }); S.figure('cat-thumb', X(0.25), base + come(0.4), u * 0.74, { seed: 4 }); S.figure('cook-joy', X(0), base + come(0.1), u * 0.5, { hop: 26 }); }
  if (t > 0.9) S.text('What a night!', S.W / 2, S.H * (S.wide ? 0.13 : 0.09), (S.wide ? 120 : 104) * back((t - 0.9) / 0.35, 2.4), { color: '#ffd66b', edge: INK, max: S.W * 0.9 });
}
