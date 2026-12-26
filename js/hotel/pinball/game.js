// "The night shift", the final boss of "SQL basics" as a real game: a pinball table that builds SQL queries. Three rounds of about two minutes.
// You shoot the ball at the missing piece of a query. The hotel's real database runs it, right or wrong, and shows what comes out.
// ball.js moves the ball, table.js draws, steps.js has the questions. The calm version is ../boss/night.js: the same case, step by step, without a ball.
import { h, P, btn, ticks } from '../../lib/ui.js';
import { progress } from '../../lib/progress.js';
import { toggle } from '../../lib/sound.js';
import { voiceToggle } from '../../lib/reader.js';
import { voice, speak, stop, unlock } from '../../lib/voice.js';
import { sfx } from '../../lib/sfx.js';
import { ask } from '../db.js';
import { pic } from '../parts.js';
import { serenade } from '../boss/serenade.js';
import { STATIONS } from '../stations.js';
import { table, SPOTS } from './ball.js';
import { table3d } from './table.js';
import { round, plates, fill, whole } from './steps.js';

const ID = 'frontdesk-boss', KEY = 'edulater-night-shift', WRONG = 5, LOST = 5, SAVE = 6, PIET = 5;
// slow: how slowly time runs while you aim. speed: how fast the ball is
const LEVELS = { easy: { name: 'Easy', about: 'Time nearly stands still while you aim', slow: 0.22, speed: 0.86, post: true }, normal: { name: 'Normal', about: 'Time slows down while you aim', slow: 0.4, speed: 1, post: true }, hard: { name: 'Hard', about: 'Fast, and no post between the flippers', slow: 0.75, speed: 1.16, post: false } };
const ROUNDS = [{ name: 'One table', about: 'SELECT, WHERE, NULL, ORDER BY, LIMIT', time: '23:52' }, { name: 'Several tables', about: 'JOIN, GROUP BY, HAVING', time: '0:06' }, { name: 'Close the book', about: 'UPDATE, transactions, and a storm of keys', time: '0:19' }];
// which level explains it, for "What cost you the most"
const LEVEL = { WHERE: 'only', FROM: 'keyrack', 'ORDER BY': 'showme', LIMIT: 'showme', SELECT: 'howmany', LIKE: 'only', 'JOIN … ON': 'match', JOIN: 'match', 'GROUP BY': 'piles', HAVING: 'sieve', 'after GROUP BY': 'sieve', 'after FROM': 'piles', OVER: 'ranking', 'first JOIN': 'match', 'second JOIN': 'match', 'and then': 'change' };
const T = (t, cls) => ticks(P(t, cls)), clock = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`, many = (n, a, b = `${a}s`) => `${n} ${n === 1 ? a : b}`;
const store = { all() { let v = null; try { v = JSON.parse(localStorage.getItem(KEY)); } catch { /* private window */ } return { best: {}, done: {}, seen: [], level: 'normal', ...v }; }, put(f) { const v = store.all(); f(v); try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private window */ } } };
const WORDS = /\b(SELECT|FROM|WHERE|AND|OR|ORDER BY|GROUP BY|HAVING|LIMIT|LEFT JOIN|CROSS JOIN|JOIN|ON|AS|IS NULL|LIKE|COUNT|SUM|AVG|MAX|MIN|DISTINCT|RANK|OVER|BEGIN|UPDATE|SET|DESC|ASC|COMMIT|ROLLBACK|UNION)\b/g;
const paint = (t) => { const out = []; let at = 0; for (const m of t.matchAll(WORDS)) { if (m.index > at) out.push(t.slice(at, m.index)); out.push(h('b', { text: m[0] })); at = m.index + m[0].length; } out.push(t.slice(at)); return out; };
const style = () => new Promise((ok) => { if (document.querySelector('link[data-pinball]')) return ok(); document.head.append(h('link', { rel: 'stylesheet', href: 'css/pinball.css', 'data-pinball': '', onload: ok, onerror: ok })); });

export async function fight() {
  const from = document.activeElement; await style(); await Promise.all(['700 20px Josefin', '600 18px Outfit'].map((f) => document.fonts.load(f).catch(() => {})));
  let gone = false, view = null, B = null, st = null, mode = 'menu', raf = 0, last = 0, fx = null, level = store.all().level, music = null, texts = 0; if (!LEVELS[level]) level = 'normal';
  const phone = () => innerWidth < 760 || innerHeight > innerWidth, sound = (n, k) => { fx ||= sfx(); fx.play(n, k); };

  /* ---------- the screen ---------- */
  const stage = h('div', { class: 'pb-stage' }), time = h('b', { class: 'pb-time', text: '0:00.0' }), plus = h('span', { class: 'pb-plus' }), counts = h('span', { class: 'pb-counts' }), kick = h('p', { class: 'pb-kick' }), quest = h('p', { class: 'pb-quest', role: 'status' }), query = h('code', { class: 'pb-sql' }), out = h('div', { class: 'pb-out' }), say = h('div', { class: 'pb-say', role: 'status' }), labels = SPOTS.map(() => h('div', { class: 'pb-label' })), chip = h('div', { class: 'pb-chip', hidden: true }), bellTag = h('div', { class: 'pb-label bell', text: 'Run the query' }), sheet = h('div', { class: 'pb-sheet' }), pips = h('ol', { class: 'pb-pips', 'aria-hidden': 'true' });
  const pad = (s, t, label) => { const b = h('button', { type: 'button', class: `pb-pad ${s < 0 ? 'l' : 'r'}`, 'aria-label': label }, t); return b; }, pads = h('div', { class: 'pb-pads' }, pad(-1, '◀', 'Left flipper'), pad(1, '▶', 'Right flipper'));
  const panel = h('div', { class: 'pb-panel' }, kick, quest, query, h('div', { class: 'pb-news' }, out, say)), help = h('p', { class: 'pb-help' }, h('kbd', { text: '←' }), h('kbd', { text: '→' }), 'Flippers. Hold one up to catch the ball, let go to aim.'), top = h('div', { class: 'pb-top' }, h('div', { class: 'pb-clock' }, time, plus), pips, counts), hud = h('div', { class: 'pb-hud', hidden: true }, top, panel, ...labels, bellTag, chip, help, h('p', { class: 'pb-turn', text: 'Hold your phone upright: then the table is much bigger.' }), pads);
  const halt = h('button', { type: 'button', class: 'pb-icon', 'aria-label': 'Pause', hidden: true, onclick: () => pause() }, h('i', { class: 'pb-bars' })), box = h('dialog', { class: 'pb no-voice', tabindex: -1, 'data-course': 'sql', 'aria-label': 'The night shift' }, stage, hud, h('div', { class: 'pb-tools' }, voiceToggle(), toggle(), halt, h('button', { type: 'button', class: 'pb-icon', 'aria-label': 'Leave the game', text: '×', onclick: () => box.close() })), sheet);
  document.body.append(box); document.documentElement.classList.add('pb-lock'); box.showModal(); const off = () => box.close(), away = () => { if (document.hidden) pause(); }, sized = () => rooms(); addEventListener('hashchange', off); addEventListener('resize', sized); document.addEventListener('visibilitychange', away);
  box.addEventListener('cancel', (e) => { if (mode === 'run') { e.preventDefault(); pause(); } });
  box.addEventListener('close', () => { gone = true; cancelAnimationFrame(raf); removeEventListener('hashchange', off); removeEventListener('resize', sized); document.removeEventListener('visibilitychange', away); stop(); music?.stop(); fx?.free(); view?.free(); box.remove(); document.documentElement.classList.remove('pb-lock'); ask('ROLLBACK', { book: 'sand' }); const b = from?.isConnected && from !== document.body ? from : document.querySelector('.boss-gate .btn.go'); b?.focus({ preventScroll: true }); });
  const tell = (t, kind = '', secs = 5) => { say.className = `pb-say ${kind}`; say.replaceChildren(T(t)); st.quiet = st.real + secs; }, aloud = (t) => { if (voice.on) speak([t.replace(/\*\*/g, '')]); };
  // where the table may stand: next to the words, or below them
  const rooms = () => { if (!view) return; const r = box.getBoundingClientRect(); box.classList.toggle('tall', phone()); if (phone()) view.room({ l: 4, r: 4, t: Math.max(150, Math.min(r.height * 0.36, panel.getBoundingClientRect().bottom || 0)) + 48, b: matchMedia('(pointer: coarse)').matches ? 74 : 16 }); else view.room({ l: Math.min(430, r.width * 0.36), r: Math.min(150, r.width * 0.05), t: 34, b: 26 }); };

  /* ---------- sheets ---------- */
  const show = (...kids) => { sheet.replaceChildren(h('div', { class: 'pb-paper' }, ...kids)); sheet.scrollTop = 0; sheet.hidden = false; hud.hidden = halt.hidden = true; sheet.querySelector('.go')?.focus({ preventScroll: true }); }, row = (...k) => h('div', { class: 'pb-row' }, ...k), small = (t) => h('p', { class: 'pb-small', text: t });
  function menu() {
    mode = 'menu'; const v = store.all(), next = ROUNDS.findIndex((_, i) => !v.done[i]);
    show(h('h2', { text: 'The night shift' }), P('A key is missing, and the manager wakes up at half past midnight. The answer is in the database. Shoot the missing pieces into the query, and ring the bell to run it.'),
      h('div', { class: 'pb-rounds' }, ROUNDS.map((r, i) => { const best = v.best[`${i}-${level}`]; return h('button', { type: 'button', class: i === Math.max(0, next) ? 'btn go' : 'btn', onclick: () => how(i) }, h('i', { text: String(i + 1) }), h('span', {}, h('b', { text: r.name }), h('small', { text: r.about })), h('em', { text: best ? clock(best) : '' })); })),
      h('div', { class: 'pb-levels', role: 'group', 'aria-label': 'How hard?' }, Object.entries(LEVELS).map(([k, l]) => h('button', { type: 'button', 'aria-pressed': String(k === level), onclick: () => { level = k; store.put((x) => { x.level = k; }); menu(); sheet.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); } }, h('b', { text: l.name }), h('small', { text: l.about })))), row(btn('Calm version', () => calmer())), small('The calm version has the same case, step by step, without a ball and without a clock.'));
  }
  async function calmer() { box.close(); const { fight: f } = await import('../boss/night.js'); f(); }
  function how(i) { mode = 'menu'; const touch = matchMedia('(pointer: coarse)').matches; show(small(`Round ${i + 1} of 3, ${ROUNDS[i].time}`), h('h2', { text: ROUNDS[i].name }), h('ul', { class: 'pb-how' }, [['Catch', touch ? 'Hold the left or the right half of the screen. The flipper stays up, and the ball rolls into its corner.' : 'Hold ← or →. The flipper stays up, and the ball rolls into its corner.'], ['Aim', 'Let go. The ball rolls down the flipper, and a line of light shows where it would fly right now.'], ['Shoot', 'Press again when the line points at the right piece. A wrong piece runs too, and you see what comes out.'], ['Run', 'Is the query complete? Then hit the bell.']].map(([a, t]) => h('li', {}, h('b', { text: a }), h('span', { text: t })))), i === 1 ? T('**New here:** in a JOIN, the ball carries a key. Hit the row with the same key.') : i === 2 ? T('**New here:** somebody is about to forget a WHERE. Get ready.') : null, row(btn('Start', () => go(i), 'go'), btn('Back', menu))); }
  const resume = () => { sheet.hidden = true; hud.hidden = halt.hidden = false; mode = 'run'; last = 0; box.focus({ preventScroll: true }); requestAnimationFrame(rooms); };
  function pause() { if (mode !== 'run') return; mode = 'pause'; B.flips.forEach((f) => { f.held = false; }); stop(); show(h('h2', { text: 'Pause' }), P(st.step.ask), row(btn('Go on', resume, 'go'), btn('Start again', () => go(st.n)), btn('All rounds', () => { mode = 'menu'; menu(); }))); }
  function result() {
    mode = 'end'; stop(); const k = `${st.n}-${level}`, v = store.all(), old = v.best[k], record = !old || st.t < old, first = !ROUNDS.every((_, i) => v.done[i]); store.put((x) => { x.done[st.n] = Math.max(x.done[st.n] || 0, st.wrong.length ? st.wrong.length < 4 ? 2 : 1 : 3); if (record) x.best[k] = Math.round(st.t * 100) / 100; x.seen = [...st.steps.filter((s) => s.call).map((s) => s.id), ...x.seen].slice(0, 6); });
    const now = store.all(), all = ROUNDS.every((_, i) => now.done[i]), next = ROUNDS.findIndex((_, i) => !now.done[i]); if (all) progress.bead(ID, Math.round(ROUNDS.reduce((s, _, i) => s + now.done[i], 0) / 3)); if (all && (first || st.n === 2)) return finale(record, old);
    show(small(`Round ${st.n + 1} of 3: ${ROUNDS[st.n].name}`), h('h2', { text: record && old ? 'A new best time' : 'The books have answered' }), big(record, old), lessons(), row(next >= 0 ? btn(`On to round ${next + 1}`, () => how(next), 'go') : null, btn('Again', () => go(st.n), next >= 0 ? '' : 'go'), btn('All rounds', menu)));
  }
  const big = (record, old) => h('p', { class: 'pb-big' }, h('b', { text: clock(st.t) }), h('span', { text: `${record ? old ? `${(old - st.t).toFixed(1)} seconds faster than before` : 'Your first time' : `Best time ${clock(old)}`}. ${many(st.wrong.length, 'wrong piece')}, ${many(st.lost, 'lost ball')}.` }));
  function lessons() { const by = new Map(); for (const w of st.wrong) { const x = by.get(w.why) || { ...w, n: 0 }; x.n++; by.set(w.why, x); } const list = [...by.values()].sort((a, b) => b.n - a.n).slice(0, 3); return list.length ? h('div', {}, h('h3', { text: 'What cost you the most' }), h('ul', { class: 'pb-wrong' }, list.map((w) => h('li', {}, h('code', { text: w.piece || '(nothing)' }), T(w.why), w.level ? small(`Level: ${STATIONS.find((s) => s.id === w.level)?.name}`) : null)))) : T('**Not a single wrong piece.** Every query was right the first time.'); }
  async function finale(record, old) {
    hud.hidden = halt.hidden = true; box.classList.add('final'); view.violin(true); view.mood('bow'); view.light(0.8); setTimeout(() => { if (!gone) sound('finale'); }, 1200); show(h('img', { src: pic('suite'), alt: 'Vera Quist stands on the balcony of suite 312', class: 'pb-suite' }), small('Half past midnight'), h('h2', { text: 'The case is solved!' }), P('On the balcony of suite 312, a violin begins to play. Vera Quist came under another name to surprise her old friend, Madame Odile, on her birthday. She only wanted her own violin back.'), big(record, old), lessons(), T('**What you can take with you:** a query says **what** you want. **WHERE** chooses rows, **GROUP BY** makes groups, **HAVING** chooses groups, and **JOIN** puts rows with the same key side by side. Before you change data, start a **transaction**: then you can take a mistake back.'), row(btn('Play again', menu, 'go'), btn('Leave', () => box.close())), small('The pictures were painted with an AI, Nano Banana. The serenade is our own melody, played by your browser.')); music = await serenade(); if (gone) music?.stop();
  }

  /* ---------- the queries ---------- */
  const draw = () => { const s = st.step; let i = 0; query.replaceChildren(...s.sql.split('◻').flatMap((t, k, all) => { const list = paint(t); if (k < all.length - 1) { const p = st.pieces[i], now = i === st.pieces.length && st.phase === 'gap'; list.push(p !== undefined ? h('mark', { class: 'in', text: p || '' }) : h('mark', { class: now ? 'now' : '', text: '?' })); i++; } return list; })); };
  // on an upright phone, an answer stands in front of the table, so it goes away by itself
  const show2 = (r, sql, kind) => { const cut = 4; const n = st.news = (st.news || 0) + 1; if (r && phone()) after(4.2, () => { if (st.news === n) out.replaceChildren(); }); out.className = `pb-out ${kind}`; if (!r) { out.replaceChildren(); return; }
    if (r.error) { out.replaceChildren(h('p', { class: 'pb-err' }, h('b', { text: 'Error ' }), r.says || r.error)); return; } if (!r.columns?.length) { out.replaceChildren(h('p', {}, h('b', { text: many(r.changed, 'row') }), ' changed')); return; }
    out.replaceChildren(r.rows.length ? h('table', {}, h('thead', {}, h('tr', {}, r.columns.slice(0, 3).map((c) => h('th', { text: c })))), h('tbody', {}, r.rows.slice(0, cut).map((x) => h('tr', {}, x.slice(0, 3).map((c) => h('td', { class: c === null ? 'nul' : '', text: c === null ? 'NULL' : typeof c === 'number' ? String(Math.round(c * 100) / 100) : String(c) })))))) : '', h('p', {}, h('b', { text: many(r.rows.length, 'row') }), r.rows.length > cut ? `, here are the first ${cut}` : '')); };
  const head = () => { const s = st.step; kick.textContent = s.storm ? 'Alarm' : s.call ? 'The phone rings' : 'The case'; quest.textContent = s.ask; [...pips.children].forEach((li, i) => { li.className = i < st.i ? 'was' : i === st.i ? 'now' : ''; }); counts.textContent = [st.wrong.length ? `${st.wrong.length} wrong` : '', st.lost ? many(st.lost, 'ball') + ' lost' : ''].filter(Boolean).join(', '); };
  // new pieces on the plates. They come up as soon as no ball is in the way
  const raise = (list, look = 'ask') => { st.opts = list; st.up = [0, 1, 2].map((i) => (list[i] ? look : null)); };
  const lower = () => { st.up = [null, null, null]; st.opts = []; [0, 1, 2].forEach((i) => { B.plates[i].on = false; view.plate(i, null); labels[i].classList.remove('on'); }); };
  const after = (secs, f) => st.jobs.push({ at: st.real + secs, f }), dead = (s) => gone || st !== s;

  async function next() {
    const me = st; st.i++; if (st.i >= st.steps.length) { st.phase = 'over'; view.zoom(1); sound('power'); return after(1.6, result); }
    const s = st.step = st.steps[st.i]; st.pieces = []; st.gap = 0; st.carry = null; show2(null, '', ''); chip.hidden = true; st.phase = 'gap'; lower(); head(); draw(); rooms(); if (!s.storm) aloud(s.ask); if (s.storm) return storm(); if (s.match) { const c = await ask(s.match.carry); if (dead(me)) return; st.keys = c.rows.map((r) => r[0]); }
    if (st.step !== s) return; if (s.call) sound('hit'); gap();
  }
  function gap() {
    const s = st.step, list = s.gaps || []; if (st.gap < list.length) { st.phase = 'gap'; st.now = list[st.gap]; draw(); return raise(plates(st.now).map((t) => ({ t, ok: t === st.now.right }))); }
    if (s.match && st.keys.length) return match(); if (s.after && !st.kept) { st.phase = 'after'; st.now = s.after; return raise(plates(s.after).map((t) => ({ t, ok: t === s.after.right }))); }
    st.phase = 'bell'; chip.hidden = true; draw(); lower(); view.bellOn = true; bellTag.classList.add('on');
  }
  // the JOIN by hand: the ball has a key from one table, the plates have rows of the other one
  async function match() {
    const me = st, s = st.step, k = st.keys[0]; st.phase = 'match'; lower(); const r = await ask(s.match.rows.replaceAll('?', String(k))); if (dead(me)) return; st.carry = k; chip.replaceChildren(h('small', { text: `${s.match.from}.${s.match.key}` }), h('b', { text: String(k) })); chip.hidden = false; draw(); tell(`You are the JOIN now. The ball carries **${s.match.key} ${k}** from ${s.match.from}. Hit the row in ${s.match.to} with the same key.`, '', 9);
    st.now = { right: String(k), why: `A JOIN only connects rows with the **same** ${s.match.key}. The ball carries ${k}.`, name: 'JOIN … ON' }; raise(r.rows.map(([id, name]) => ({ t: `${id}`, sub: name, ok: id === k })).sort(() => Math.random() - 0.5));
  }
  async function storm() {
    const me = st, s = st.step; st.phase = 'wait'; quest.textContent = 'Now the key has to be written in. Piet is already at the book …'; tell('Piet types an UPDATE …'); sound('tap'); await ask('ROLLBACK', { book: 'sand' }); const r = await ask(s.sql, { book: 'sand' }); if (dead(me)) return;
    after(2.6, () => { quest.textContent = s.ask; aloud(s.ask); show2(r, '', 'bad'); st.phase = 'storm'; st.left = s.hits; box.classList.add('storm'); view.rain(true); view.light(0.45); view.mood('shock'); view.shake(0.5); view.hurt(1); sound('drop'); sound('bad'); tell('Hit **ROLLBACK** three times to take the change back.', 'no', 9); after(0.8, () => { for (let i = 0; i < 3; i++) after(i * 0.45, () => { B.serve(); sound('whoosh'); }); }); stormPlates(); });
  }
  const stormPlates = () => raise(s3(['ROLLBACK', 'COMMIT', 'COMMIT']).map((t) => ({ t, ok: t === 'ROLLBACK' })), 'storm'), s3 = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  async function calmed() { const me = st, s = st.step; st.phase = 'wait'; lower(); box.classList.remove('storm'); view.rain(false); view.sweep(); view.light(1); view.mood('key'); view.flash(0.5); view.shake(0.35); sound('power'); while (B.balls.length > 1) { const b = B.balls.pop(); view.hit('good', 0, b.x, b.y); } await ask('ROLLBACK', { book: 'sand' }); const r = await ask(s.count, { book: 'sand' }); if (dead(me)) return; show2(r, '', 'good'); tell(s.say, 'ok', 8); after(3.2, next); }

  async function plate(i, b) {
    const o = st.opts[i], s = st.step, me = st; if (!o || !st.up[i] || o.gone) return; view.hit('plate', i, b.x, b.y);
    if (st.phase === 'storm') { if (o.ok) { st.left--; view.hit('good', i, b.x, b.y); view.shake(0.3); sound('done'); if (st.left <= 0) return calmed(); tell(st.left === 1 ? 'Once more!' : 'Two more!', 'ok'); lower(); after(0.5, stormPlates); } else { fine(WRONG); note('COMMIT', '**COMMIT** would keep the mistake for good. **ROLLBACK** takes back everything since BEGIN.', 'change'); view.hit('bad', i, b.x, b.y); sound('bad'); tell('**COMMIT** would keep the mistake for good!', 'no'); } return; }
    if (o.ok) {
      view.hit('good', i, b.x, b.y); view.shake(0.12); sound('done'); view.plate(i, 'good'); st.up = st.up.map(() => null); st.opts = []; const f = () => { lower(); gap(); };
      if (st.phase === 'match') { tell(`**${o.t} = ${o.t}**: ${o.sub}. The two rows belong together.`, 'ok'); st.keys.shift(); chip.hidden = true; } else if (st.phase === 'after') st.kept = true; else { st.pieces.push(o.t); st.gap++; draw(); show2(null, '', ''); tell(st.gap < s.gaps.length ? 'Yes. And the next piece?' : s.match || s.after ? 'Yes.' : 'The query is complete. Ring the bell!', 'ok'); } st.phase = 'wait';
      if (s.change && st.gap === s.gaps.length && !st.kept) { const r = await ask(`BEGIN; ${whole(s)}`, { book: 'sand' }); if (dead(me)) return; show2(r, '', 'good'); tell('One row changed. And now?', 'ok'); } after(0.45, f); return;
    }
    // a wrong piece: the query runs with it, and you see what comes out
    o.gone = true; st.up[i] = null; view.hit('bad', i, b.x, b.y); view.plate(i, 'bad'); view.shake(0.2); sound('bad'); labels[i].classList.add('bad'); fine(WRONG); const now = st.now; note(o.sub ? `${o.t}, ${o.sub}` : o.t, now.why, LEVEL[now.name]); tell(now.why, 'no', 8); after(0.5, () => { B.plates[i].on = false; view.plate(i, null); labels[i].classList.remove('on', 'bad'); });
    if (st.phase === 'gap') { const q = whole(s, st.gap, o.t), r = s.change ? await ask(`BEGIN; ${q}`, { book: 'sand' }) : await ask(q); if (s.change) ask('ROLLBACK', { book: 'sand' }); if (dead(me) || st.now !== now) return; show2(r, q, 'bad'); }
  }
  const note = (piece, why, lvl) => { st.wrong.push({ piece, why, level: lvl }); head(); }, fine = (s) => { st.t += s; plus.textContent = s > 0 ? `+${s} s` : `−${-s} s`; plus.className = 'pb-plus'; void plus.offsetWidth; plus.className = `pb-plus go ${s > 0 ? 'no' : 'ok'}`; };
  async function bell(b) {
    view.hit('bell', 0, b.x, b.y); sound('hit'); if (st.phase !== 'bell') return; const me = st, s = st.step; st.phase = 'wait'; view.bellOn = false; bellTag.classList.remove('on'); view.shake(0.15); sound('done'); const r = s.change ? (await ask('COMMIT', { book: 'sand' }), await ask(s.check, { book: 'sand' })) : await ask(whole(s)); if (dead(me)) return; if (r.error) console.error('pinball', s.id, r.error); show2(r, '', 'good'); if (s.say) tell(s.say, 'ok', 8); else tell('That’s the answer. The guest says thank you.', 'ok'); st.kept = false; st.slow = 0.35; after(s.say ? 2.4 : 1.5, next);
  }

  /* ---------- playing ---------- */
  const start = () => { B = table({ post: LEVELS[level].post, saves: true }); view.post(LEVELS[level].post); }, fresh = (b) => { b.born = st.real; return b; };
  async function world() { if (view) return true; try { view = table3d(stage, { phone: phone() && matchMedia('(pointer: coarse)').matches }); view.lost = () => { if (!gone) calmer(); }; rooms(); return true; } catch (e) { console.warn('pinball', e); return false; } }
  async function go(n) {
    if (!(await world())) return calmer(); if (gone) return; stop(); music?.stop(); music = null; box.classList.remove('final', 'storm'); view.violin(false); view.mood('key'); view.rain(false); view.light(1); view.zoom(0); view.bellOn = false; bellTag.classList.remove('on'); start(); ask('ROLLBACK', { book: 'sand' }); await ask('SELECT 1', { book: 'sand' }); if (gone) return;
    if (n === 2) { const { putBack } = await import('../db.js'); await putBack('sand'); if (gone) return; }
    st = { n, steps: round(n, Math.random, store.all().seen), i: -1, t: 0, real: 0, wrong: [], lost: 0, jobs: [], opts: [], up: [null, null, null], pieces: [], phase: 'wait', quiet: 0, slow: 0, serve: 0.7, step: { ask: '', sql: '' }, piet: 14 + Math.random() * 10 }; lower(); pips.replaceChildren(...st.steps.map(() => h('li'))); out.replaceChildren(); say.replaceChildren(); resume(); next();
  }
  const HEAR = { lamp: ['floor', 6], sling: ['place'], post: ['tap'], wall: ['tap'], back: ['place'], click: ['tap'] }; let quietTill = 0;
  function hits(list) {
    for (const x of list) { const b = x.ball; if (x.kind === 'plate') { plate(x.i, b); continue; } if (x.kind === 'bell') { bell(b); continue; } if (x.kind === 'bat') { view.hit('x', 0, b.x, b.y); sound('tap'); continue; } if (x.kind === 'runner') { B.runner.on = false; view.hit('good', 0, b.x, b.y); fine(-PIET); st.t = Math.max(0, st.t); tell('You caught Piet! He knows a shortcut: **5 seconds back**.', 'ok'); sound('done'); continue; }
      if (x.kind === 'lost') { if (!B.balls.length) { const saved = st.real - (b.born || 0) < SAVE || st.phase === 'storm' || st.phase === 'wait' || st.phase === 'over'; if (!saved) { st.lost++; fine(LOST); head(); sound('drop'); tell('The ball is gone. Here’s a new one.', 'no', 3); } st.serve = 0.7; } else if (st.phase === 'storm') after(0.6, () => { if (st.phase === 'storm' && B.balls.length < 4) fresh(B.serve()); }); continue; }
      if (x.kind === 'lamp') view.hit('lamp', x.i, b.x, b.y); else if (x.kind !== 'click') view.hit(x.kind, 0, b.x, b.y, x.n > 9 ? 1.4 : 0.5); if (HEAR[x.kind] && st.real > quietTill) { sound(HEAR[x.kind][0], x.kind === 'lamp' ? 5 + Math.floor(Math.random() * 6) : undefined); quietTill = st.real + 0.06; } }
  }
  // while a ball rolls on a flipper, a line shows where it would fly, and time slows down
  function aim() { let best = null; for (const b of B.balls) { const f = B.ready(b); if (!f) continue; const a = B.aim(b, f), good = a.found && ('plate' in a.found || (a.found.bell && st.phase === 'bell')); if (good) b.memo = { x: b.x, y: b.y, vx: b.vx, vy: b.vy, a: f.a, at: st.real, s: f.s, plate: a.found.plate ?? 'bell' }; if (!best || good) best = { a, good }; } view.aim(best?.a.way, best?.good, best?.good); st.aimed = best?.good ? best.a.found.plate ?? 'bell' : null; return !!best; }
  function press(s, on) {
    const f = B?.flips.find((x) => x.s === s); if (!f || (on && mode !== 'run')) return; if (on && !f.held) { sound('tap');
      // nobody is faster than their own eyes: if the line pointed at a plate a moment ago, that's the shot
      for (const b of B.balls) if (b.memo && b.memo.s === s && B.ready(b) === f && st.aimed === null && st.real - b.memo.at < 0.09) Object.assign(b, { x: b.memo.x, y: b.memo.y, vx: b.memo.vx, vy: b.memo.vy }); } f.held = on;
  }
  const KEYS = { ArrowLeft: -1, a: -1, A: -1, z: -1, ArrowRight: 1, d: 1, D: 1, m: 1 };
  box.addEventListener('keydown', (e) => { if (mode !== 'run' || e.target.closest?.('.pb-tools')) return; const s = KEYS[e.key]; if (s) { e.preventDefault(); if (!e.repeat) press(s, true); } else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { e.preventDefault(); pause(); } }); box.addEventListener('keyup', (e) => { const s = KEYS[e.key]; if (s) press(s, false); });
  { const held = new Map(); for (const el of [stage, pads]) { el.addEventListener('pointerdown', (e) => { if (mode !== 'run') return; e.preventDefault(); const s = e.clientX < innerWidth / 2 && el === pads || el !== pads && e.clientX < (view.project(0, 5)[0]) ? -1 : 1; held.set(e.pointerId, s); press(s, true); }); } for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { const s = held.get(e.pointerId); if (s) { held.delete(e.pointerId); if (![...held.values()].includes(s)) press(s, false); } }); box.addEventListener('contextmenu', (e) => { if (mode === 'run') e.preventDefault(); }); }
  function tick(dt) {
    st.real += dt; if (st.phase !== 'over') st.t += st.phase === 'wait' ? 0 : dt; for (const j of st.jobs.filter((x) => x.at <= st.real)) { st.jobs.splice(st.jobs.indexOf(j), 1); j.f(); if (mode !== 'run') return; }
    if (!B.balls.length && (st.serve -= dt) <= 0 && st.phase !== 'over') { fresh(B.serve()); sound('whoosh'); }
    [0, 1, 2].forEach((i) => { const want = st.up[i], w = B.plates[i]; if (want && !w.on && B.clear(i)) { w.on = true; view.plate(i, want); const o = st.opts[i]; labels[i].className = `pb-label on ${want === 'storm' ? 'storm' : ''}`; labels[i].replaceChildren(h('b', { text: o.t || 'nothing' }), o.sub ? h('small', { text: o.sub }) : ''); sound('place'); } });
    st.piet -= dt; if (st.piet < 0 && !B.runner.on && st.phase !== 'storm' && st.phase !== 'over') { const s = Math.random() < 0.5 ? -1 : 1; Object.assign(B.runner, { on: true, x: -s * 5.4, y: 9.2, v: s * 2.1 }); st.piet = 24 + Math.random() * 14; } if (B.runner.on && Math.abs(B.runner.x) > 5.6) B.runner.on = false;
    const L = LEVELS[level], aiming = st.phase !== 'over' && aim(); st.slow = Math.max(0, st.slow - dt); const to = st.slow > 0 ? 0.3 : aiming && st.phase !== 'storm' ? L.slow : aiming ? Math.max(0.6, L.slow) : 1; st.pace = (st.pace ?? 1) + (to - (st.pace ?? 1)) * Math.min(1, dt * 14); hits([...B.step(dt * L.speed * st.pace)]);
  }
  const place = () => { labels.forEach((l, i) => { const [x, y] = view.project(SPOTS[i][0], SPOTS[i][1], 1.25), half = l.offsetWidth / 2 + 4, W = box.clientWidth; l.style.transform = `translate(${Math.max(half, Math.min(W - half, x)).toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; l.classList.toggle('hot', st.aimed === i); }); { const [x, y] = view.project(0, 16.35, 1.5); bellTag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; } const b = B.balls[0]; if (!chip.hidden) { if (b) { const [x, y] = view.project(b.x, b.y, 0.6); chip.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,calc(-100% - 10px))`; } chip.style.opacity = b ? 1 : 0; } };
  const loop = (now) => { if (gone) return; raf = requestAnimationFrame(loop); const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (!view || !B || document.hidden) return; if (mode === 'run') tick(dt); else if (mode === 'end') B.step(dt); if (gone) return; if (mode !== 'pause') view.draw(B, dt, now); if (mode === 'run') { place(); if (now - texts > 80) { texts = now; time.textContent = clock(st.t); if (st.real > st.quiet) say.replaceChildren(); } } };
  unlock(); menu(); world().then((ok) => { if (!ok || gone) return ok || calmer(); start(); B.plates.forEach((p) => { p.on = false; }); raf = requestAnimationFrame(loop); });
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.pin = { get B() { return B; }, get st() { return st; }, get view() { return view; }, get mode() { return mode; }, set level(l) { level = l; }, go, press, next, box, result };      // only on your own computer: for testing
}
