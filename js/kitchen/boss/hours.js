// The seven hours before midnight. Each one is a small game with one disaster, and each one gives you a part of the program (js/kitchen/code/night.py, night.ts).
// start(S, api) gives back { tick(dt), draw(), hits(), hint(), live() }. api: miss(text), say(text), sound(name), win(). tag: the time that marks its lines in the program
import { clamp, mix, ease, out, back, hash, any, INK } from './stage.js';
import { language } from '../code.js';
const rand = (a, b) => a + Math.random() * (b - a), mixUp = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- 18:00 six pots ---------- */
const pots = {
  time: '18:00', part: 'All together', name: 'Doors open', pics: ['stove', 'cook-stir', 'cook-run', 'cook-joy', 'cook-shock'],
  story: 'The doors open, and twelve guests are hungry. You’ve got six pots and one cook.', how: '**Tap a pot to put noodles in. Tap it again when it’s ready.** Don’t wait next to a pot: keep all six going. If you forget one, it burns.',
  learned: 'Start everything that can wait, and come back when it’s ready. That’s **gather** in Python and **Promise.all** in TypeScript. This program uses the kind that also keeps the errors, so that one burnt pot doesn’t spoil the rest.',
  start(S, api) {
    const all = Array.from({ length: 6 }, () => ({ s: 'empty', t: 0, need: 3 })), GOAL = 12, late = S.quiet ? 6 : 3.4; let served = 0, mood = 1, at = 2, x = 0, busy = 0, face = 'cook-stir', until = 0;
    // where the pots are. On a narrow screen, the painting is cut into two rows of three
    const wide = () => S.W / S.H > 1.5, spot = (i) => { if (wide()) { const [a, b, k] = S.at(208 + i * 303, 640); return [a, b, k]; } const k = Math.min(S.W / 912, (S.H - 170) / 1010), left = (S.W - 912 * k) / 2; return [left + (152 + (i % 3) * 303) * k, (60 + Math.floor(i / 3) * 505 + 200) * k, k]; };
    const tap = (i) => {
      const p = all[i]; at = i; if (busy > 0) { api.sound('tap'); return; } busy = 0.16;
      if (p.s === 'empty') { Object.assign(p, { s: 'boil', t: 0, need: rand(2.3, 5) }); api.sound('place'); face = 'cook-stir'; until = 0.5; } else if (p.s === 'ready') { p.s = 'empty'; served++; mood = Math.min(1, mood + 0.09); api.sound('hit'); const [a, b, k] = spot(i); S.burst(a, b - 150 * k, 'star', 10, 0.8); face = 'cook-joy'; until = 0.7; if (served >= GOAL) api.win(); } else if (p.s === 'burnt') { p.s = 'empty'; api.sound('drop'); } else { api.sound('tap'); api.say('Not ready yet. Do something else in the meantime.'); }
    };
    return {
      tick(dt) { busy -= dt; until -= dt; mood -= dt / (S.quiet ? 70 : 34); if (mood <= 0) { mood = 0.6; api.miss('The guests are getting nervous. Are all six pots busy?'); } for (const [i, p] of all.entries()) { p.t += dt; if (p.s === 'boil' && p.t >= p.need) { p.s = 'ready'; p.t = 0; api.sound('ready'); } else if (p.s === 'ready' && p.t > late) { p.s = 'burnt'; const [a, b, k] = spot(i); S.burst(a, b - 170 * k, 'smoke', 9, k); face = 'cook-shock'; until = 1; api.miss('Burnt! Come back as soon as a pot is ready.'); } } },
      draw() {
        if (wide()) S.place('stove', { fy: 0.62, dim: 0.06 }); else { S.place('stove', { blur: true, dim: 0.35 }); const k = Math.min(S.W / 912, (S.H - 170) / 1010), left = (S.W - 912 * k) / 2; for (const r of [0, 1]) { S.g.fillStyle = INK; S.g.fillRect(left - 6, (60 + r * 505) * k - 6, 912 * k + 12, 492 * k + 12); S.cut('stove', 56 + r * 909, 440, 908, 490, left, (60 + r * 505) * k, 912 * k, 492 * k); } }
        all.forEach((p, i) => { const [a, b, k] = spot(i), y = b - 172 * k; if (p.s === 'empty') { S.g.fillStyle = 'rgba(20,12,24,.42)'; S.g.beginPath(); S.g.roundRect(a - 122 * k, b - 112 * k, 244 * k, 268 * k, 26 * k); S.g.fill(); } if (p.s === 'boil') { S.flames(a, b + 196 * k, 190 * k, k * 1.1); S.steam(a, b - 110 * k, 4, 0.22, k); } if (p.s === 'ready') { S.glow(a, b, 230 * k, '#8dff7a', 0.35 + 0.2 * Math.sin(S.t * 9)); } if (p.s === 'burnt') { S.fire(a, b - 60 * k, 150 * k); for (let n = 0; n < 3; n++) { const q = (S.t * 0.4 + n / 3) % 1; S.puff(a + Math.sin(q * 6) * 24, b - (120 + q * 160) * k, Math.sin(q * 3.14) * 46 * k, 1, n); } }
          const r = Math.max(46, 62 * k), pop = p.s === 'ready' ? 1 + 0.08 * Math.sin(S.t * 12) : 1; if (p.s === 'empty') S.dial(a, y + 150 * k, r, 0, '', '+', { size: r * 1.3 }); else if (p.s === 'boil') S.dial(a, y + 150 * k, r, p.t / p.need, '#ffb02e'); else if (p.s === 'ready') S.dial(a, y + 150 * k, r * pop, 1 - p.t / late, '#55c24a', '!', { size: r * 1.2, back: '#d9ffd0' }); else S.dial(a, y + 150 * k, r, 0, '', '×', { size: r * 1.3, back: '#ff9c86' }); });
        const [px] = spot(at), base = S.H + 40, tall = Math.min(300, S.H * 0.27); x += (px - 130 - x) * 0.14; const run = Math.abs(px - 130 - x) > 26; S.figure(until > 0 && !run ? face : run ? 'cook-run' : 'cook-stir', clamp(x, 90, S.W - 90), base, tall, { hop: run ? 16 : 0, flip: px - 130 < x - 26 ? -1 : 1 });
        const w = Math.min(420, S.W * 0.44); S.text('The guests', S.W - w - 26, 30, 26, { align: 'left', color: '#fff3d6', edge: INK }); S.bar(S.W - w - 26, 50, w, 22, mood, mood < 0.35 ? '#e0402c' : '#55c24a');
      },
      hits: () => all.map((_, i) => { const [x1, y1, k] = spot(i); return { id: `pot${i}`, x: x1, y: y1, r: 150 * k, tap: () => tap(i), good: ['empty', 'ready', 'burnt'].includes(all[i].s) && busy <= 0 }; }),
      hint: () => (all.some((p) => p.s === 'empty') ? 'There’s an empty pot. Every empty pot is time you’re giving away.' : 'All pots are busy. Now watch for the green ones.'), live: () => [`${served} of ${GOAL}`, 'bowls'],
    };
  },
};

/* ---------- 19:00 everything freezes ---------- */
const LINES = {
  py: { bad: [['time.sleep(5)', '**time.sleep** never lets go. The one that waits is asyncio.sleep.'], ['requests.get(url)', '**requests** holds the cook until the whole page is there.'], ['subprocess.run(job)', '**subprocess.run** stands there until the other program is done.'], ['big_sum(range(10**9))', 'That’s pure work. Give it to a helper, with asyncio.to_thread or a process of its own.'], ['input("Your order?")', '**input** waits for a person, and everything else waits, too.']], good: ['await asyncio.sleep(5)', 'await client.get(url)', 'await asyncio.gather(*jobs)', 'async with gate:', 'await asyncio.to_thread(work)', 'await queue.get()', 'messages.append(text)', 'total = 9 * 2'] },
  ts: { bad: [['readFileSync("menu.txt")', '**Sync** at the end of a name means: everybody stands still until it’s done.'], ['execSync("print bill")', '**execSync** stands there until the other program is done.'], ['while (Date.now() < end) {}', 'An empty loop is the busiest way to do nothing. Use a pause with await.'], ['bigSum(1_000_000_000)', 'That’s pure work. Give it to a worker.'], ['pbkdf2Sync(password, …)', 'A long calculation, and **Sync** says it: nobody else gets a turn.']], good: ['await sleep(5000)', 'await fetch(url)', 'await Promise.all(jobs)', 'await readFile("menu.txt")', 'for await (const word of answer)', 'await worker.run(job)', 'messages.push(text)', 'const total = 9 * 2'] },
};
const ice = {
  time: '19:00', part: 'Await', name: 'The kitchen freezes', pics: ['ice', 'inside', 'cook-ice', 'cook-joy', 'cook-shock'],
  story: 'Somebody changed the program in the afternoon. Now everything is frozen, and the cook most of all.', how: '**Break the lines that block the cook: three taps each.** Leave the others alone. They wait politely, or they’re done in no time.',
  learned: 'There’s only one cook. A line that waits without **await** keeps it from everybody else. So every line of this program that waits has an await in front.',
  start(S, api) {
    const L = LINES[language()], bad = mixUp(L.bad), good = mixUp(L.good), WAVES = [1, 2, 2]; let wave = -1, rows = [], cold = 1, thaw = 0, shown = 0, over = 0, face = 0;
    const next = () => { wave++; const b = bad.splice(0, WAVES[wave]).map(([s, why]) => ({ s, why, hp: 3 })), n = 4 - b.length; while (good.length < n) good.push(...mixUp(L.good)); rows = mixUp([...b, ...good.splice(0, n).map((s) => ({ s, ok: true, hp: 3 }))]).map((r, i) => ({ ...r, in: -i * 0.1, hit: 9 })); cold = 1; api.sound('whoosh'); }; next();
    const box = (i) => { const w = S.wide ? Math.min(780, S.W * 0.52) : S.W - 60, h = S.wide ? 150 : Math.min(150, S.H * 0.135); return S.wide ? [w / 2 + 40, 160 + i * 178, w, h] : [S.W / 2, S.H * 0.47 + i * (h + 16), w, h]; };
    const tap = (r, i) => {
      if (r.gone || over > 0) return; const [x, y, w] = box(i); r.hit = 0;
      if (r.ok) { api.miss('That line is fine. It either waits with an await, or it’s done at once.'); cold = Math.max(0.05, cold - 0.12); return; }
      r.hp--; S.jolt(0.35); S.burst(x + rand(-0.4, 0.4) * w, y, 'ice', 9, 0.8); api.sound(r.hp ? 'crack' : 'shatter'); if (r.hp) return;
      r.gone = 0.001; S.burst(x, y, 'ice', 40, 1.3); S.jolt(1); S.flash('#dff6ff', 0.5); api.say(r.why); if (rows.every((q) => q.ok || q.gone)) { over = 1.6; shown = Math.max(shown, wave + 1); if (wave === WAVES.length - 1) { S.shout('Thawed!', S.W * (S.wide ? 0.72 : 0.5), S.H * 0.2, { color: '#ffd66b' }); face = 1; } }
    };
    return {
      tick(dt) { thaw += clamp(shown / 3 - thaw, 0, dt * 0.6); rows.forEach((r) => { r.in += dt; r.hit += dt; if (r.gone) r.gone += dt; }); if (over > 0) { over -= dt; if (over <= 0) { if (wave < WAVES.length - 1) next(); else api.win(); } return; } cold -= dt / (S.quiet ? 40 : 17); if (cold <= 0) { cold = 0.6; api.miss('It’s getting even colder. Look for a line that waits without an await.'); S.flash('#dff6ff', 0.6); } },
      draw() {
        const o = { fx: S.wide ? 0.5 : 0.6 }; S.place('inside', o); if (thaw < 1) S.place('ice', { ...o, alpha: 1 - thaw }); const cx = S.wide ? S.W * 0.79 : S.W * 0.56, base = S.wide ? S.H - 20 : S.H * 0.44, tall = S.wide ? 560 : S.H * 0.34; S.glow(cx, base - tall / 2, tall * 0.8, face ? '#ffd98a' : '#8fd8ff', 0.4); S.figure(face ? 'cook-joy' : 'cook-ice', cx, base, face ? tall * 0.92 : tall, { breathe: face ? 1 : 0, shake: face ? 0 : 1.5, hop: face ? 26 : 0 });
        if (!S.quiet && thaw < 1) { S.g.fillStyle = '#f4fdff'; for (let i = 0; i < 46; i++) { const q = (S.t * (0.1 + hash(i) * 0.12) + hash(i * 5)) % 1; S.g.globalAlpha = 0.8 * (1 - thaw); S.g.beginPath(); S.g.arc(hash(i * 7) * (S.W + 60) + Math.sin(S.t + i) * 24, q * (S.H + 40) - 20, 2 + hash(i * 3) * 6, 0, 7); S.g.fill(); } S.g.globalAlpha = 1; }
        rows.forEach((r, i) => { if (r.gone || r.in < 0) return; const [x, y, w, h] = box(i), k = out(r.in / 0.35), sh = r.hit < 0.25 && !S.quiet ? Math.sin(S.t * 80) * 8 * (1 - r.hit / 0.25) : 0, left = over > 0 ? clamp(over - 0.8) : 1; if (left <= 0) return; const { g } = S; g.save(); g.globalAlpha = left; g.translate(x + sh, mix(-200, y, k)); S.code(r.s, 0, 0, Math.min(46, h * 0.36), { w: w - 34, h: h - 34, color: '#cfe8ff' }); const c = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); c.addColorStop(0, '#e9fbff99'); c.addColorStop(0.45, '#9fdcf244'); c.addColorStop(1, '#6db9dc88'); S.shape([[-w / 2, -h / 2 + 10], [-w / 2 + 16, -h / 2], [w / 2 - 22, -h / 2 + 3], [w / 2, -h / 2 + 20], [w / 2 - 4, h / 2 - 14], [w / 2 - 26, h / 2], [-w / 2 + 22, h / 2 - 3], [-w / 2 + 2, h / 2 - 18]], c, 6, '#2d6483'); g.strokeStyle = '#ffffffcc'; g.lineWidth = 5; g.beginPath(); g.moveTo(-w / 2 + 26, -h / 2 + 18); g.lineTo(-w / 2 + 130, -h / 2 + 15); g.moveTo(-w / 2 + 20, -h / 2 + 32); g.lineTo(-w / 2 + 22, -h / 2 + 66); g.stroke(); for (let n = 0; n < 6; n++) { const a = -w / 2 + 40 + hash(n + i * 9) * (w - 80), l = 14 + hash(n * 3 + i) * 26; S.shape([[a - 9, h / 2 - 4], [a + 9, h / 2 - 4], [a, h / 2 + l]], '#cdefff', 3, '#2d6483'); } for (let n = 0; n < 3 - r.hp; n++) { const a = (hash(i * 7 + n) - 0.5) * w * 0.7; g.strokeStyle = '#17394e'; g.lineWidth = 5; g.beginPath(); g.moveTo(a, -h / 2); g.lineTo(a + 30, -h * 0.1); g.lineTo(a - 24, h * 0.1); g.lineTo(a + 14, h / 2); g.moveTo(a + 30, -h * 0.1); g.lineTo(a + 96, h * 0.05); g.stroke(); } g.restore(); });
        const w = Math.min(420, S.W * 0.44); S.text('Warmth', S.W - w - 26, 30, 26, { align: 'left', color: '#fff3d6', edge: INK }); S.bar(S.W - w - 26, 50, w, 22, cold, cold < 0.35 ? '#5aa9dd' : '#ff9d3c');
      },
      hits: () => (over > 0 ? [] : rows.map((r, i) => { const [x, y, w, h] = box(i); return { id: `line${i}`, x, y, w, h, tap: () => tap(r, i), off: r.gone, good: !r.ok }; }).filter((h) => !h.off)),
      hint: () => { const r = rows.find((q) => !q.ok && !q.gone); return r ? `Look at “${r.s}”. Does it say await?` : 'Everything here is thawing.'; }, live: () => [`${rows.filter((r) => !r.ok && !r.gone).length}`, 'still blocking'],
    };
  },
};

/* ---------- 20:00 the cat ---------- */
const cat = {
  time: '20:00', part: 'The gate', name: 'The cat loses patience', pics: ['depot', 'shut', 'cat-calm', 'cat-busy', 'cat-angry', 'cat-thumb', 'cat-roar', 'crate-shut', 'cook-stir', 'cook-shock', 'cook-joy'],
  story: 'You need fourteen crates from the supplier, as fast as you can. But the cat only takes so many orders at once.', how: '**Tap to send the next crate.** Keep the cat busy, but never send more at once than the sign says. And watch the sign: it changes.',
  learned: 'As many at once as allowed, and not one more. In Python, a **semaphore** counts for you. And if the answer is “too many” all the same, you wait, and then a little longer each time.',
  start(S, api) {
    const GOAL = 14; let inside = [], done = 0, cap = 3, flash = 9, mood = 1, roar = 0, shut = 0, pause = 1, roars = 0, fly = [];
    const slot = (i) => S.at(640 + i * 176, 602), front = () => (S.wide ? [S.W * 0.13, S.H - 150] : [S.W * 0.2, S.H - 190]), size = () => (S.wide ? 170 : 150);
    const send = () => {
      if (roar > 0) return; if (shut > 0) { api.sound('bad'); api.say(`Closed. Knocking now doesn’t help. Wait ${Math.ceil(shut)} more seconds.`); return; }
      if (inside.length >= cap && roars >= 3) { api.sound('tap'); api.say(`Full: ${inside.length} of ${cap}. The cat gives you a warning look this time. Wait for the next free place.`); return; }      // after three times it's kinder
      if (inside.length >= cap) { roars++; roar = 1.5; shut = S.quiet ? 1 : pause; pause = Math.min(4, pause * 2); inside = []; S.jolt(1.4); S.flash('#fff', 0.9); api.sound('roar'); api.miss(`That was number ${cap + 1}. **429** means: too many at once. All crates on the counter are gone.`); return; }
      const free = [0, 1, 2, 3].find((n) => !inside.some((c) => c.n === n)); inside.push({ n: free, t: -0.35, need: rand(1.3, 3.4) }); api.sound('place');
    };
    return {
      tick(dt) {
        flash += dt; mood -= dt / (S.quiet ? 90 : 46); if (mood <= 0) { mood = 0.5; api.miss('The kitchen is waiting for its crates. Send the next one as soon as one comes back.'); } if (roar > 0) { roar -= dt; return; } if (shut > 0) { shut -= dt; if (shut <= 0) { api.sound('hit'); api.say('The window is open again.'); } return; }
        for (const c of [...inside]) { c.t += dt; if (c.t >= c.need) { inside.splice(inside.indexOf(c), 1); done++; mood = Math.min(1, mood + 0.07); fly.push({ n: c.n, t: 0 }); api.sound('hit'); const want = done >= 10 ? 4 : done >= 5 ? 2 : 3; if (want !== cap) { cap = want; flash = 0; api.sound('bell'); api.say(cap < 3 ? 'Careful, the sign has changed. The cat is tired: **only two at once.**' : 'The cat’s had a coffee. **Now four at once!**'); } if (done >= GOAL) api.win(); } } for (const f of fly) f.t += dt * 1.7; fly = fly.filter((f) => f.t < 1);
      },
      draw() {
        const { g } = S, o = { fx: 0.462, fy: 0.45 };
        if (roar > 0) { S.place('depot', { ...o, blur: true, dim: 0.45 }); S.glow(S.W / 2, S.H * 0.45, S.H * 0.8, '#ff3a1a', 0.55); const k = back((1.5 - roar) / 0.2, 2.4), tall = Math.min(S.H * 1.12, S.W * 1.15); S.figure('cat-roar', S.W * (S.wide ? 0.6 : 0.5), S.H + tall * 0.12, tall * k, { shake: 5, breathe: 2 }); S.rush(S.W / 2, S.H * 0.45, { inner: Math.min(S.W, S.H) * 0.5 }); S.text('429', S.W * (S.wide ? 0.2 : 0.5), S.H * (S.wide ? 0.4 : 0.13), S.wide ? 230 : 190, { color: '#ff5a3c', edge: INK }); return; }
        if (shut > 0) { S.place('shut', o); const [x, y] = S.at(890, 430); S.note(x, y, 400, 170, [['Closed', 70, '#b5352c'], [`back in ${Math.ceil(shut)} s`, 42]], { rot: -0.03 }); S.figure('cook-shock', front()[0] + 240, S.H + 26, S.H * 0.36); } else {
          S.place('depot', o); const [cx, cy, k] = S.at(890, 800); S.figure(inside.length >= cap ? 'cat-busy' : inside.length ? 'cat-calm' : done > GOAL - 3 ? 'cat-thumb' : 'cat-angry', cx, cy, 520 * k, { shake: inside.length ? 0 : 1.5 }); S.again('depot', [[440, 676], [1400, 642], [1400, 1080], [440, 1080]]);
          for (const c of inside) { const [x, y] = slot(c.n), [fx, fy] = front(), q = ease((c.t + 0.35) / 0.35), h = 128 * k; const X = mix(fx, x, q), Y = mix(fy, y, q) - Math.sin(q * 3.14) * 130; const im = h; S.figure('crate-shut', X, Y + im / 2, im, { breathe: 0 }); if (c.t > 0) S.dial(X, Y - 96 * k, 34, c.t / c.need, '#55c24a'); }
          for (const f of fly) { const [x, y] = slot(f.n), q = ease(f.t); S.figure('crate-shut', mix(x, S.W + 90, q), y + 60 - Math.sin(q * 3.14) * 200 + q * 260, 118 * k, { rot: q * 2, breathe: 0 }); }
        }
        const [sx, sy] = S.at(890, S.wide ? 236 : 150), p = flash < 1.6 && !S.quiet ? 1 + 0.16 * Math.abs(Math.sin(flash * 9)) : 1; g.save(); g.translate(sx, Math.max(82, sy)); g.scale(p, p); S.board(`${cap} at once`, 0, 0, 330, 100, { size: 60, on: flash < 1.6 }); g.restore();
        const [fx, fy] = front(), s = size(), left = GOAL - done - inside.length; for (let i = Math.min(3, left) - 1; i >= 0; i--) S.figure('crate-shut', fx - i * 26, fy + s / 2 - i * 58, s * (1 - i * 0.05), { breathe: 0 }); if (left > 0) { const go = inside.length < cap && shut <= 0; S.board('Send', fx, fy + s / 2 + 28, 190, 62, { size: 38, on: go }); if (go) S.glow(fx, fy, s, '#ffe08a', 0.25 + 0.15 * Math.sin(S.t * 6)); } if (shut <= 0) S.figure(done > GOAL - 3 ? 'cook-joy' : 'cook-stir', S.wide ? fx + 230 : S.W * 0.72, S.H + 30, S.wide ? 260 : 300, { hop: done > GOAL - 3 ? 18 : 0 });
        const w = Math.min(380, S.W * 0.42); S.text('The kitchen', S.W - w - 26, 30, 26, { align: 'left', color: '#fff3d6', edge: INK }); S.bar(S.W - w - 26, 50, w, 22, mood, mood < 0.35 ? '#e0402c' : '#55c24a');
      },
      hits: () => { const [x, y] = front(); return done + inside.length < GOAL || inside.length ? [{ id: 'send', x, y, r: size() * 0.75, tap: () => { if (done + inside.length < GOAL) send(); }, good: inside.length < cap && shut <= 0 && done + inside.length < GOAL }] : []; },
      hint: () => (inside.length < cap ? `${inside.length} on the counter, ${cap} allowed. There’s room for one more.` : 'It’s full. Wait until a crate leaves the counter.'), live: () => [`${done} of ${GOAL}`, 'crates'],
    };
  },
};

/* ---------- 21:00 nonsense ---------- */
const DISH = ['ramen', 'udon', 'soba'], slipOf = (bad = []) => { const v = { dish: `"${any(DISH)}"`, bowls: String(1 + Math.floor(Math.random() * 6)), table: String(1 + Math.floor(Math.random() * 12)) }, wrong = {}; const W = { dish: [['"pizza"', 'There’s no pizza here. Tell the AI what’s on the menu.'], ['""', 'An empty dish. Nobody can cook that.'], ['null', 'null means: nothing there. The dish is missing.']], bowls: [['"two"', 'That’s a word. Bowls must be a whole number.'], ['2.5', 'Half a bowl? It must be a whole number.'], ['-1', 'Minus one bowl. The rule says 1 to 20.'], ['400', 'Four hundred bowls! The rule says 1 to 20.']], table: [['99', 'There’s no table 99. The rule says 1 to 12.'], ['"by the window"', 'That’s a text. The table must be a number.'], ['0', 'There’s no table 0. The rule says 1 to 12.']], chat: [['Sure! Coming up:', 'Friendly, but a program can’t read it. Only the JSON, please.']] }; for (const b of bad) { const [t, why] = any(W[b]); if (b === 'chat') wrong.chat = [t, why]; else { wrong[b] = [v[b], why]; v[b] = t; } } return { v, wrong, chat: wrong.chat?.[0], t: 0, state: 'in' }; };
const door = {
  time: '21:00', part: 'The doorman', name: 'The AI talks nonsense', pics: ['alley', 'dog-calm', 'dog-stop', 'dog-happy', 'parrot-talk', 'parrot-listen', 'parrot-proud'],
  story: 'The parrot takes the orders now. It’s fast and friendly, and not every order makes sense.', how: '**Tap the line that breaks a rule**, and the parrot repairs exactly that. If everything is right, tap **Let it in**.',
  learned: 'Whatever comes from outside gets checked at the door, with **Pydantic** or **Zod**. And if something is wrong, you send back exactly what it was. “Try again” alone doesn’t help anybody.',
  start(S, api) {
    const PLAN = [[], ['bowls'], ['dish'], ['chat'], [], ['table'], ['bowls', 'table'], ['chat', 'bowls']], GOAL = 8; let list = [...PLAN], ok = 0, slip = null, face = 'dog-calm', bird = 'parrot-talk', until = 0, again = 0, still = 1;
    const take = () => { slip = slipOf(list.shift() || []); bird = 'parrot-talk'; api.sound('whoosh'); still = 1; }; take();
    const dim = () => { const w = S.wide ? 640 : Math.min(700, S.W - 90), h = S.wide ? 440 : Math.min(470, S.H * 0.42); return [S.W * (S.wide ? 0.47 : 0.5), S.H * (S.wide ? 0.47 : 0.42), w, h]; }, rows = () => (slip.chat ? ['chat'] : []).concat(['dish', 'bowls', 'table']), rowY = (i, n) => { const [, y, , h] = dim(); return y - h / 2 + 64 + (i + 0.5) * (h - 100) / n; };
    const mark = (k) => { if (slip.state !== 'on') return; if (!slip.wrong[k]) { api.miss(`This line is fine: ${k === 'dish' ? 'it’s on the menu' : k === 'bowls' ? 'a whole number from 1 to 20' : 'a table from 1 to 12'}.`); return; } api.sound('hit'); api.say(slip.wrong[k][1]); slip.mark = k; slip.state = 'back'; slip.t = 0; face = 'dog-stop'; until = 1.6; bird = 'parrot-listen'; };
    const let1 = () => { if (slip.state !== 'on') return; const w = Object.keys(slip.wrong); if (w.length) { S.jolt(1); S.burst(S.W * 0.5, S.H * 0.45, 'smoke', 16, 1.2); S.flash('#fff6dc', 0.7); api.sound('boom'); api.miss(`It exploded in the kitchen. ${slip.wrong[w[0]][1]}`); list.push([w[0]]); slip.state = 'boom'; slip.t = 0; return; } ok++; slip.state = 'go'; slip.t = 0; face = 'dog-happy'; until = 1; api.sound('done'); if (ok >= GOAL) api.win(); };
    return {
      tick(dt) { slip.t += dt; until -= dt; if (until <= 0) face = 'dog-calm'; if (slip.state === 'in' && slip.t > 0.4) { slip.state = 'on'; slip.t = 0; } else if (slip.state === 'on') { still -= dt / (S.quiet ? 40 : Math.max(8, 15 - ok)); if (still <= 0) { still = 1; api.miss('The queue at the door is getting long. Read line by line: menu, bowls, table.'); } } else if (slip.state === 'back' && slip.t > 1.25) { const k = slip.mark; if (k === 'chat') slip.chat = null; else slip.v[k] = slip.wrong[k][0]; delete slip.wrong[k]; slip.mark = null; slip.state = 'in'; slip.t = 0; bird = 'parrot-proud'; still = Math.min(1, still + 0.5); api.sound('whoosh'); } else if ((slip.state === 'go' || slip.state === 'boom') && slip.t > 0.55) take(); },
      draw() {
        const { g } = S; S.place('alley', { fx: 0.52, dim: 0.18 }); const [x, y, w, h] = dim(), low = S.wide ? 0 : S.H * 0.02, bx = S.W * (S.wide ? 0.13 : 0.2), dx = S.W * (S.wide ? 0.85 : 0.76), bt = S.wide ? 520 : S.H * 0.3, dt = S.wide ? 700 : S.H * 0.36; S.figure(bird, bx, S.H + 10 + low, bt, { hop: bird === 'parrot-talk' ? 8 : 0 }); S.figure(face, dx, S.H + 60 + low, dt);
        S.note(S.wide ? S.W * 0.5 : S.W / 2, S.wide ? 62 : 84, S.wide ? Math.min(1100, S.W * 0.72) : S.W - 50, S.wide ? 78 : 120, S.wide ? [['dish: ramen, udon or soba    bowls: whole number, 1 to 20    table: 1 to 12', 33, '#7a2a20']] : [['dish: ramen, udon or soba', 33, '#7a2a20'], ['bowls: whole number, 1 to 20 · table: 1 to 12', 33, '#7a2a20']], { rot: -0.008, color: '#f6dfa6' });
        const q = slip.t, s = slip.state; let X = x, Y = y, R = -0.012, k = 1; if (s === 'in') { const e = out(q / 0.4); X = mix(bx, x, e); Y = mix(S.H * 0.6, y, e); k = mix(0.2, 1, e); R = mix(-0.7, -0.012, e); } else if (s === 'back') { const e = ease((q - 0.75) / 0.45); X = mix(x, bx, e); Y = mix(y, S.H * 0.6, e); k = mix(1, 0.2, e); R = mix(-0.012, -0.8, e); } else if (s === 'go') { const e = ease(q / 0.5); X = mix(x, dx, e); Y = mix(y, S.H * 0.55, e); k = mix(1, 0.15, e); R = e * 0.8; } else if (s === 'boom') k = 1 - clamp(q / 0.12); if (k <= 0.02) return;
        g.save(); g.translate(X, Y); g.rotate(R); g.scale(k, k); g.translate(-x, -y); S.paper(x, y, w, h); S.text('order.json', x, y - h / 2 + 36, 26, { color: '#a2836a', weight: 600 }); const all = rows(); all.forEach((r, i) => { const yy = rowY(i, all.length), rh = (h - 100) / all.length - 12; g.beginPath(); g.roundRect(x - w / 2 + 26, yy - rh / 2, w - 52, rh, 12); g.fillStyle = '#fff8e6'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#d9bf94'; g.stroke(); const size = Math.min(48, rh * 0.5); if (r === 'chat') S.text(slip.chat, x - w / 2 + 54, yy, size, { align: 'left', max: w - 110 }); else { S.text(`${r}:`, x - w / 2 + 54, yy, size, { align: 'left', color: '#8a5a3c', weight: 600 }); S.text(slip.v[r], x - w / 2 + 54 + size * 3.6, yy, size, { align: 'left', max: w - 110 - size * 3.6 }); } if (slip.mark === r) { g.strokeStyle = '#d8301f'; g.lineWidth = 10; g.beginPath(); g.ellipse(x, yy, (w / 2 - 34) * out(q / 0.3), rh * 0.52, -0.02, 0, 6.6); g.stroke(); } }); g.restore();
        const by = y + h / 2 + (S.wide ? 74 : 66); S.board('Let it in', x, by, 340, 92, { size: 50, on: s === 'on' }); S.bar(x - w / 2, y - h / 2 - 34, w, 14, still, still < 0.3 ? '#e0402c' : '#ffb02e');
      },
      hits: () => { if (slip.state !== 'on') return []; const [x, y, w, h] = dim(), all = rows(), rh = (h - 100) / all.length - 6; return [...all.map((r, i) => ({ id: r, x, y: rowY(i, all.length), w: w - 40, h: rh, tap: () => mark(r), good: !!slip.wrong[r] })), { id: 'ok', x, y: y + h / 2 + (S.wide ? 74 : 66), w: 340, h: 92, tap: let1, good: !Object.keys(slip.wrong).length }]; },
      hint: () => { const k = Object.keys(slip.wrong)[0]; return !k ? 'Everything on this order is right.' : k === 'chat' ? 'Is every line of it JSON?' : `Compare the line “${k}” with the rules above.`; }, live: () => [`${ok} of ${GOAL}`, 'orders'],
    };
  },
};

/* ---------- 22:00 water ---------- */
const water = {
  time: '22:00', part: 'Always clean up', name: 'Water!', pics: ['inside2', 'flood', 'cook-run', 'cook-boat', 'cook-shock', 'cook-joy'],
  story: 'Five taps, and somebody keeps forgetting them. Every time something goes wrong, they’re all open again.', how: '**A tap closes with a quick tap. But hold it until the ribbon is on, and it always closes by itself.** You get a new ribbon every few seconds.',
  learned: 'If you close things by hand, you forget it exactly when something goes wrong. **with** in Python and **finally** in TypeScript close them every time, even after an error.',
  start(S, api) {
    const NAMES = ['menu file', 'database', 'phone line', 'printer', 'cash box'], all = NAMES.map((name, i) => ({ name, on: i % 2 ? 0 : 1, run: i % 2 ? 0 : 1, tied: 0, next: rand(1.5, 3) })), NEED = S.quiet ? 0.7 : 1; let level = 0.28, ribbon = 0.6, bang = 6, boomT = 9, over = 0, won = false;
    const pos = (i) => (S.wide ? [S.W * (0.15 + i * 0.186), S.H * 0.25, Math.min(1, S.W / 1650)] : [S.W * (i < 3 ? 0.24 + i * 0.3 : 0.39 + (i - 3) * 0.3), i < 3 ? S.H * 0.15 : S.H * 0.44, 0.78]);
    const close = (i) => { const p = all[i]; if (p.tied) return; if (p.on) { p.on = 0; p.next = rand(2.2, 4.5); api.sound('tap'); } }, tie = (i) => { const p = all[i]; if (p.tied || ribbon > 0) return; p.tied = 0.01; p.on = 0; ribbon = 2.8; const [x, y] = pos(i); S.burst(x, y, 'star', 16, 0.9); api.sound('done'); const left = all.filter((q) => !q.tied).length; api.say(left ? `The ${p.name} is safe now. ${left} to go.` : 'All five close by themselves now. Let it bang!'); if (!left) { over = 2.4; bang = 0.7; } };
    return {
      tick(dt) {
        boomT += dt; ribbon -= dt; bang -= dt; for (const p of all) { p.run += clamp(p.on - p.run, -dt * 5, dt * 5); if (p.tied) p.tied = Math.min(1, p.tied + dt * 3); else if (!p.on && (p.next -= dt) <= 0) { p.on = 1; api.sound('drip'); } }
        const n = all.filter((p) => p.on).length; level = clamp(level + dt * (n ? n * (S.quiet ? 0.008 : 0.021) : -0.06), 0.06, 1.01);
        if (bang <= 0) { bang = 7; boomT = 0; S.jolt(1.2); S.flash('#fff6dc', 0.7); const [x, y] = [S.W * 0.5, S.H * 0.6]; S.burst(x, y, 'smoke', 14, 1.2); api.sound('boom'); if (S.hold) { S.hold = null; } let k = 0; for (const p of all) if (!p.tied) { p.on = 1; k++; } if (k) api.say(`Bang! An error, and ${k === 1 ? 'one tap is' : `${k} taps are`} open again. The ones with a ribbon don’t care.`); }
        if (level >= 1) { level = 0.55; api.miss('The kitchen is under water. Close a few by hand, then tie the next ribbon.'); S.burst(S.W / 2, S.H * 0.5, 'drop', 40, 1.3); } if (over > 0 && !won && (over -= dt) <= 0) { won = true; api.win(); }
      },
      draw() {
        const { g } = S; S.place('inside2', { fx: 0.55 }); if (level > 0.45) S.place('flood', { fx: 0.55, alpha: clamp((level - 0.45) * 3) }); const wy = mix(S.H + 10, S.H * 0.34, level), [k0] = [boomT < 1 ? 1 : 0];
        S.g.fillStyle = 'rgba(12,7,16,.22)'; g.fillRect(0, 0, S.W, S.H); const boat = level > 0.42, cx = S.W * 0.5 + Math.sin(S.t * 0.8) * S.W * 0.12; if (!boat) S.figure(over > 0 ? 'cook-joy' : k0 ? 'cook-shock' : 'cook-run', cx, S.H + 20, S.H * 0.33, { hop: k0 ? 0 : 18, flip: Math.cos(S.t * 0.8) > 0 ? 1 : -1 });
        all.forEach((p, i) => { const [x, y, k] = pos(i); S.tap(x + 60 * k, y, k * 0.82, p.run, Math.max(130, wy - y)); }); if (boat) S.figure(over > 0 ? 'cook-joy' : 'cook-boat', cx, wy + S.H * 0.09 + Math.sin(S.t * 2.4) * 9, S.H * 0.33, { rot: Math.sin(S.t * 1.8) * 0.05 }); if (level > 0.07) { S.duck(S.W * 0.82 - (S.t * 26) % (S.W * 0.6), wy + 4 + Math.sin(S.t * 2) * 6, S.wide ? 0.85 : 0.8); S.water(wy); }
        all.forEach((p, i) => { const [x, y, k] = pos(i); S.board(p.name, x, y - 118 * k - 8, 250 * k, 58 * k, { size: 34 * k, on: !p.tied && p.on }); if (p.tied) { const e = back(p.tied, 2.4); g.save(); g.translate(x + 10 * k, y + 10 * k); g.scale(e * k, e * k); for (const s of [-1, 1]) { S.shape([[0, 0], [s * 66, -44], [s * 78, 4], [s * 62, 40]], '#e0402c', 7); S.shape([[0, 6], [s * 26, 74], [s * 48, 60], [s * 14, 2]], '#b82e22', 7); } g.beginPath(); g.arc(0, 2, 17, 0, 7); g.fillStyle = '#ff7a5c'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); S.text(language() === 'py' ? 'with' : 'finally', x + 10 * k, y + 104 * k, 40 * k, { color: '#fff3d6', edge: INK }); } else if (S.hold?.id === `tap${i}`) S.dial(x, y + 10, 78 * k, S.hold.t / S.hold.need, ribbon > 0 ? '#9b8d84' : '#e0402c'); else if (ribbon <= 0) S.glow(x, y, 130 * k, '#ffe08a', 0.22 + 0.14 * Math.sin(S.t * 6)); });
        const rx = S.W - 80, ry = S.H - 74; S.dial(rx, ry, 52, ribbon > 0 ? 1 - ribbon / 2.8 : 1, '#e0402c'); S.text(ribbon > 0 ? 'Next ribbon' : 'Ribbon ready: hold a tap', rx - 74, ry, 32, { align: 'right', color: ribbon > 0 ? '#e9dcc8' : '#ffd66b', edge: INK });
      },
      hits: () => all.map((p, i) => { const [x, y, k] = pos(i); return { id: `tap${i}`, x, y, r: 128 * k, off: p.tied, hold: NEED, good: ribbon <= 0 ? 'hold' : !!p.on, down: () => close(i), held: () => { if (ribbon > 0) api.say('The next ribbon isn’t ready yet.'); else tie(i); } }; }).filter((h) => !h.off),
      hint: () => (ribbon > 0 ? 'Close the open taps with quick taps until the next ribbon is there.' : 'A ribbon is ready. Hold any tap for a second.'), live: () => [`${all.filter((p) => p.tied).length} of 5`, 'ribbons'],
    };
  },
};

/* ---------- 23:00 smoke ---------- */
const smoke = {
  time: '23:00', part: 'Never hide an error', name: 'Something smells odd', pics: ['cellar', 'office', 'inside2', 'owl-lens', 'owl-shock', 'owl-happy'], steer: true,
  story: 'The lights are out, and there’s smoke in the house. Somebody has hidden the errors instead of reporting them.', how: '**Move the lantern, follow the smoke to where it begins, and tap the error to write it down.** Don’t touch the sign that says “except: pass”.',
  learned: 'An error tells you what happened, and where. Catch it, keep going if you can, but always **say it out loud**: in the log, or to the guest. A closed door only hides the fire.',
  start(S, api) {
    const ts = language() === 'ts', ROOMS = [{ bg: 'cellar', spots: [[800, 850], [1290, 560]], trap: [1080, 300] }, { bg: 'office', spots: [[690, 780], [1230, 420]], trap: [1010, 900] }, { bg: 'inside2', spots: [[1150, 640]], trap: [830, 330] }], ERR = mixUp(ts ? [['TypeError: price is undefined', 'bill.ts, line 12'], ['TimeoutError', 'supplier.ts, line 31'], ['Error: ENOENT, no menu.txt', 'menu.ts, line 4'], ['SyntaxError: not valid JSON', 'order.ts, line 8'], ['Error: table 7 is taken', 'tables.ts, line 22']] : [['KeyError: "price"', 'bill.py, line 12'], ['TimeoutError', 'supplier.py, line 31'], ['FileNotFoundError: menu.txt', 'menu.py, line 4'], ['JSONDecodeError', 'order.py, line 8'], ['ValueError: table 7 is taken', 'tables.py, line 22']]);
    let room = 0, spot = 0, n = 0, near = 0, open = false, light = [S.W / 2, S.H * 0.7], swap = 0, slow = 0, note = 0; const dark = document.createElement('canvas'), d = dark.getContext('2d'), door1 = ts ? 'catch {}' : 'except: pass';
    const here = () => S.at(...ROOMS[room].spots[Math.min(spot, ROOMS[room].spots.length - 1)]), found = () => { if (!open) return; const [x, y] = here(); n++; api.sound('done'); S.burst(x, y, 'star', 18); api.say(`Written down: ${ERR[n - 1][0]}, in ${ERR[n - 1][1]}. Now somebody can repair it.`); open = false; near = 0; slow = 0; if (n >= 5) { note = 1; api.win(); return; } spot++; if (spot >= ROOMS[room].spots.length) { swap = 1; } };
    S.ptr.x = light[0]; S.ptr.y = light[1];
    return {
      steer: true,
      tick(dt) { const [ax, ay] = S.dir(); if (ax || ay) { S.ptr.x = clamp(S.ptr.x + ax * dt * 620, 20, S.W - 20); S.ptr.y = clamp(S.ptr.y + ay * dt * 620, 20, S.H - 20); } const q = 1 - Math.exp(-dt * 11); light[0] += (S.ptr.x - light[0]) * q; light[1] += (S.ptr.y - light[1]) * q; if (swap > 0) { const was = swap; swap -= dt * 1.4; if (was > 0.5 && swap <= 0.5) { room++; spot = 0; api.sound('whoosh'); } return; } if (note || open) return; const [x, y] = here(); near = Math.hypot(light[0] - x, light[1] - y) < 120 ? near + dt : Math.max(0, near - dt); if (near > 0.3) { open = true; api.sound('bell'); api.say('Here it is! Tap it, and write it down.'); } slow += dt; if (slow > (S.quiet ? 60 : 24)) { slow = 0; api.miss('The smoke is getting thicker. It always comes from the place where it began.'); } },
      draw() {
        const { g } = S, R = ROOMS[Math.min(room, 2)], [lx, ly] = light, r = Math.min(S.W, S.H) * 0.31, fl = S.quiet ? 0 : Math.sin(S.t * 11) * 5; S.place(R.bg, { fx: 0.52, fy: 0.6 }); const [x, y, k] = here();
        if (!note && swap <= 0) { S.glow(x, y, 120, '#ff6a2a', 0.5); S.fire(x, y + 34, 74 * Math.max(0.8, k)); }
        // the dark, with a hole where the lantern is
        const w = Math.ceil(S.W / 4), h = Math.ceil(S.H / 4); if (dark.width !== w || dark.height !== h) { dark.width = w; dark.height = h; } d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, w, h); d.fillStyle = note ? 'rgba(8,5,14,.3)' : 'rgba(8,5,14,.95)'; d.fillRect(0, 0, w, h); d.globalCompositeOperation = 'destination-out'; const c = d.createRadialGradient(lx / 4, ly / 4, r / 14, lx / 4, ly / 4, (r + fl) / 4); c.addColorStop(0, '#000'); c.addColorStop(0.55, '#000d'); c.addColorStop(1, '#0000'); d.fillStyle = c; d.fillRect(0, 0, w, h); g.drawImage(dark, 0, 0, S.W, S.H); S.glow(lx, ly, r * 1.1, '#ffb85a', 0.2);
        // smoke: it starts at the fire and drifts away, and you can just see it in the dark
        if (!note && swap <= 0) { const s = n % 2 ? -1 : 1; for (let i = 0; i < 15; i++) { const q = (S.t * 0.085 + i / 15) % 1, X = x + s * q * S.W * 0.62 + Math.sin(q * 9 + i) * 24, Y = y - 20 - q * S.H * 0.33 + Math.sin(q * 6 + n) * 60 * q, lit = Math.hypot(X - lx, Y - ly) < r * 0.8; g.globalAlpha = Math.sin(q * 3.14) * (lit ? 0.8 : 0.3) + 0.05; S.puff(X, Y, 20 + q * 46, 1, i); } g.globalAlpha = 1; }
        const [tx, ty] = S.at(...R.trap); if (!note) { g.globalAlpha = Math.hypot(tx - lx, ty - ly) < r ? 1 : 0.45; S.code(door1, tx, ty, 38, { color: '#ff8f7a', edge: '#ff5a3c' }); g.globalAlpha = 1; }
        if (open) { const e = back(clamp((near - 0.3) * 0 + 1), 2), wd = Math.min(620, S.W * 0.84), nx = clamp(x, wd / 2 + 20, S.W - wd / 2 - 20), ny = clamp(y - 130, 100, S.H - 120); S.note(nx, ny, wd, 150, [[ERR[n][0], 44, '#b5352c'], [ERR[n][1], 32, '#7a5a48']], { k: e, rot: -0.02 }); S.glow(nx, ny, 260, '#ffe08a', 0.14 + 0.08 * Math.sin(S.t * 8)); }
        S.figure(note ? 'owl-happy' : open ? 'owl-shock' : 'owl-lens', clamp(mix(S.W * 0.5, lx, 0.45) + (lx > S.W / 2 ? -1 : 1) * S.W * 0.2, 130, S.W - 130), S.H + 40, S.H * (S.wide ? 0.42 : 0.27), { breathe: 1.4 }); if (swap > 0) { g.fillStyle = `rgba(8,5,14,${1 - Math.abs(swap - 0.5) * 2})`; g.fillRect(0, 0, S.W, S.H); }
      },
      hits: () => { if (note || swap > 0) return []; const out1 = [], [tx, ty] = S.at(...ROOMS[room].trap); if (open) { const [x, y] = here(), wd = Math.min(620, S.W * 0.84); out1.push({ id: 'error', x: clamp(x, wd / 2 + 20, S.W - wd / 2 - 20), y: clamp(y - 130, 100, S.H - 120), w: wd, h: 150, tap: found, good: true }, { id: 'fire', x, y, r: 80, tap: found }); } out1.push({ id: 'trap', x: tx, y: ty, w: 300, h: 80, tap: () => { S.jolt(0.7); api.miss('Now it’s quiet, and the fire is still burning. An error that nobody hears is the worst kind.'); } }); return out1.filter((h) => S.keys ? Math.abs(h.x - S.ptr.x) < 330 && Math.abs(h.y - S.ptr.y) < 170 : true); },
      hint: () => { const [x, y] = here(), dx = x - light[0], dy = y - light[1]; return open ? 'You’ve found it. Tap the note.' : `It’s further ${Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'to the right' : 'to the left') : dy > 0 ? 'down' : 'up'}.`; }, live: () => [`${n} of 5`, 'errors'],
    };
  },
};

/* ---------- 23:30 clocks ---------- */
const limit = {
  time: '23:30', part: 'Limits', name: 'Nobody comes back', pics: ['office', 'cook-bored', 'cook-run', 'cook-joy', 'parrot-talk'],
  story: 'Six tools are out for you. Most of them come back in time. Some never will, and the AI likes to go in circles.', how: '**When a hand runs into the red, tap that clock quickly.** But don’t cut anybody off too early: a green answer may still come.',
  learned: 'Nothing may run for ever. Every tool gets a **time limit**, and the loop gets a **limit for the rounds**. When it’s over, you know about it, and the evening goes on.',
  start(S, api) {
    const NAMES = ['price list', 'supplier', 'weather', 'the AI', 'reservations', 'printer'], GOAL = 9, GRACE = S.quiet ? 4 : 1.7, MAX = 0.75; let cut = 0, cheer = 0;
    const fresh = (c, wait) => Object.assign(c, { s: 'rest', t: -wait, long: rand(2.6, 5.2), back: Math.random() < 0.42 ? rand(0.35, 0.97) : 9 }), all = NAMES.map((name, i) => fresh({ name, ai: i === 3 }, 0.4 + i * 0.55));
    const pos = (i) => { const c = S.wide ? 3 : 2, rows = 6 / c, r = Math.min(S.W / c * 0.33, (S.H - 60) / rows * 0.33, 165); return [S.W * (S.wide ? 0.4 : 0.5) + (i % c - (c - 1) / 2) * (S.W * (S.wide ? 0.78 : 1) / c), 46 + (Math.floor(i / c) + 0.46) * ((S.H - 60) / rows), r]; };
    const tap = (c, i) => { const [x, y, r] = pos(i); if (c.s === 'late') { cut++; cheer = 0.8; c.s = 'cut'; c.t = 0; S.burst(x, y, 'star', 14); api.sound('hit'); if (cut >= GOAL) api.win(); } else if (c.s === 'run') { api.miss(`Too early. The ${c.name === 'the AI' ? 'AI' : c.name} still had time.`); fresh(c, 0.8); S.burst(x, y - r * 0.2, 'smoke', 5, 0.7); } };
    return {
      tick(dt) { cheer -= dt; all.forEach((c, i) => { c.t += dt; if (c.s === 'rest' && c.t >= 0) { c.s = 'run'; c.t = 0; } else if (c.s === 'run') { const k = c.t / c.long; if (k >= c.back) { c.s = 'home'; c.t = 0; api.sound('ready'); } else if (k >= 1) { c.s = 'late'; c.t = 0; api.sound('drip'); } } else if (c.s === 'late' && c.t > GRACE) { const [x, y] = pos(i); S.burst(x, y, 'smoke', 7, 0.8); S.jolt(0.5); api.miss(c.ai ? 'The AI has asked the same thing all evening. Cut it off when the rounds are over.' : `The ${c.name} has blocked a whole evening. Cut it off in the red.`); fresh(c, 1); } else if ((c.s === 'home' || c.s === 'cut') && c.t > 0.9) fresh(c, rand(0.3, 1.3)); }); },
      draw() {
        const { g } = S; S.place('office', { blur: true, dim: 0.3 }); if (S.wide) S.figure(cheer > 0 ? 'cook-joy' : all.some((c) => c.s === 'late') ? 'cook-run' : 'cook-bored', S.W * 0.89, S.H + 20, 400, { hop: cheer > 0 ? 22 : 0 });
        all.forEach((c, i) => { const [x, y, r] = pos(i), k = c.s === 'run' ? c.t / c.long : c.s === 'late' ? 1 + c.t / GRACE * 0.33 : 0, sh = c.s === 'late' && !S.quiet ? Math.sin(S.t * 60) * 5 : 0, face = c.s === 'late' ? '#ffd9cc' : c.s === 'home' ? '#d9ffd0' : '#f8ecd0', turn = c.ai ? Math.floor(k * 5) / 5 * MAX : k * MAX; if (c.s === 'late') S.glow(x, y, r * 1.7, '#ff4a2a', 0.5); S.clock(x + sh, y, r, turn, { face, from: MAX, to: 1, color: c.ai ? '#a83a6a' : '#8a4f2c' });
          if (c.s === 'home') S.mark(x, y, r * 1.1, true, back(c.t / 0.2)); else if (c.s === 'cut') S.text('Stop!', x, y, r * 0.62, { color: '#ffd66b', edge: INK }); else if (c.s === 'rest') { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#1a0f1899'; g.fill(); } else if (c.ai) S.text(`round ${Math.min(9, Math.floor(k * 5) + 1)} of 5`, x, y + r * 0.42, r * 0.25, { color: INK });
          S.board(c.name, x, y + r + 26, Math.min(290, r * 2.1), 50, { size: 32, on: c.s === 'late' }); });
      },
      hits: () => all.map((c, i) => { const [x, y, r] = pos(i); return { id: `clock${i}`, x, y, r: r + 14, tap: () => tap(c, i), good: c.s === 'late' }; }),
      hint: () => (all.some((c) => c.s === 'late') ? 'One hand is in the red right now!' : 'Nobody is late at the moment. Keep an eye on the hand that’s closest to the red.'), live: () => [`${cut} of ${GOAL}`, 'stopped'],
    };
  },
};

export const HOURS = [pots, ice, cat, door, water, smoke, limit];
