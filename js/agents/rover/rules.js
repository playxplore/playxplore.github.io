// "The way to Station 4", part 1, without any picture: the route, the pulse, the four notes, the flags, the battery. game.js drives with it, and the calm version plays it step by step.
// rules3.js, the way home, plays the same route backwards with the same functions.
// The idea: you are the agent. What you've seen stays marked on the ice only as long as its note is in your context window.
export const ROOM = 4, LONG = 1160, WIDE = 21, PASSES = [-14, 0, 14], SEES = 200, FLAGS = 5;
export const COST = { metre: 0.028, fast: 1.8, pulse: 2.5, crack: 10, back: 4, goal: 4, depot: 12, reserve: 4, slow: 0.7 };
export const dice = (n) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const side = (x) => (x < -6 ? 'left' : x > 6 ? 'right' : 'middle');
// the name of a pass, seen from the side you come from
export const letter = (it, i) => 'ABC'[it.flip ? 2 - i : i];
const NOISE = [['Northern lights', 'green, very bright'], ['A seal hole', 'far to the right'], ['Wind from the east', '6 metres a second'], ['An old barrel', 'empty'], ['The radio hums', 'nobody is calling'], ['Bird tracks', 'a few days old'], ['It’s 31 below zero', 'as cold as yesterday']];
const WHY = {
  blind: ['You drove on without looking', 'An agent works in a loop: look, decide, act, look again. Without a new observation, it acts on a guess.', 'loop'],
  gone: ['The note about the crack was gone', 'You had seen it, but the note was no longer in your context window. What isn’t in there doesn’t exist for you.', 'context'],
  missed: ['Beside the ice bridge', 'You knew where the bridge was and still missed it. On ice, steer early: the rover slides.', 'loop'],
  goal: ['You lost the goal', 'It was the oldest note, so a new one pushed it out. Drop what you no longer need before the next observation comes.', 'context'],
  slid: ['Into the wrong pass', 'You knew which pass was open and still slid into another one. On ice, steer early.', 'loop'],
  guess: ['You guessed a pass', 'A pulse would have shown which pass is open. First look, then act.', 'loop'],
  loop: ['The same pass again', 'You had been there, and nothing had changed. An agent has to notice when it repeats a step without getting further.', 'stop'],
  mark: ['You drove past the mark', 'From there on, the battery wasn’t enough for the way home. A limit only helps if you keep to it.', 'stop'],
};

// what lies on the way: cracks with one bridge each, one or two walls of ice with three passes, and depots. New in every run
export function route(seed) {
  const R = dice(seed), list = [], walls = R() < 0.5 ? [3, 7] : [4, 8], n = 9; let s = 130, x = 0, id = 0;
  for (let i = 0; i < n; i++) {
    if (walls.includes(i)) { const open = Math.floor(R() * 3); list.push({ id: id++, kind: 'wall', s, open, tried: [] }); x = PASSES[open]; s += 118; continue; }
    let to; do { to = (R() * 2 - 1) * 16; } while (Math.abs(to - x) < 7 || Math.abs(to - x) > 27); x = to;
    list.push({ id: id++, kind: 'crack', s, x, w: 9.5 - 2.4 * (i / n), tilt: (R() * 2 - 1) * 0.12, look: Math.floor(R() * 1000) }); if (i === 2 || i === 6) { const d = (R() < 0.5 ? -1 : 1) * (9 + R() * 7); list.push({ id: id++, kind: 'depot', s: s + 52, x: Math.max(-17, Math.min(17, x + d)) }); } s += 104 + R() * 14;
  }
  return list;
}

export function run({ seed = Math.floor(Math.random() * 1e9), items = route(seed), battery = 100, sees = SEES, most = 2, dullness = 0.55, goal = ['Goal: Station 4', 'the base hears its call'], why = {} } = {}) {
  const R = dice(seed + 5), W = { ...WHY, ...why }, noise = [...NOISE].sort(() => R() - 0.5), state = { seed, battery, pulses: 0, flags: [], log: [], now: 0, notes: [], wrong: [], bridges: 0, items, home: false, below: false, lost: 0, seen: new Set() }; let count = 0, dull = 0;
  // the trace: every step with its time, and if it was wrong
  const log = (text, ok = true) => { state.log.push({ t: state.now, text, ok }); }, wrong = (k) => { state.wrong.push({ key: k, what: W[k][0], text: W[k][1], level: W[k][2] }); log(W[k][0], false); }, use = (n) => { state.battery = Math.max(0, Math.min(100, state.battery - n)); };
  const GOAL = () => ({ kind: 'goal', text: goal }), holds = (id) => state.notes.some((q) => q.id === id), aim = () => state.notes.some((q) => q.kind === 'goal');
  // a new note. If there's no room, the oldest one falls out
  const note = (q) => { q.n = count++; let out = null; if (state.notes.length >= ROOM) { out = state.notes.shift(); if (out.kind === 'goal') { state.lost++; wrong('goal'); } } state.notes.push(q); return out; };
  const words = (it) => it.kind === 'crack' ? ['A crack', `ice bridge: ${side(it.x)}`] : it.kind === 'wall' ? ['A wall of ice', `pass ${letter(it, it.open)} is open`] : ['A depot', `fuel on the ${side(it.x) === 'middle' ? (it.x < 0 ? 'left' : 'right') : side(it.x)}`];
  note(GOAL());
  return {
    state, holds, aim, words, long: LONG, note, wrong, log, use,
    // what the way home costs from here, with a little left over
    mark: (s) => Math.max(0, s) * COST.metre + COST.reserve,
    drive(metres, fast, slow) { use(metres * COST.metre * (fast ? COST.fast : slow ? COST.slow : 1)); },
    // look: up to two things that lie ahead become notes, and now and then something nobody needs
    pulse(s) { use(COST.pulse); state.pulses++; const got = items.filter((i) => i.s > s + 6 && i.s < s + sees && !holds(i.id) && !i.known).slice(0, most), out = [], add = (q) => { const o = note(q); if (o) out.push(o); }; for (const i of got) { state.seen.add(i.id); add({ id: i.id, kind: i.kind, s: i.s, text: words(i) }); } dull += dullness; if (dull >= 1 && got.length) { dull--; const t = noise[state.pulses % noise.length]; add({ kind: 'noise', text: t }); } log(got.length ? `Looked: ${got.map((g) => words(g).join(', ')).join('. ')}` : 'Looked: nothing new'); return { got, out }; },
    drop(i) { const q = state.notes[i]; if (!q || q.kind === 'goal') return null; state.notes.splice(i, 1); log(`Dropped a note: ${q.text[0]}`); return q; },
    // a flag stays outside, whatever happens to the notes. It only helps where there's something to find again
    flag(s, x) { const it = items.find((i) => i.kind !== 'depot' && Math.abs(i.s - s) < 26 && Math.abs(x - (i.kind === 'wall' ? PASSES[i.open] : i.x)) < 5); if (!it) return { say: 'Set a flag at an ice bridge or in an open pass.' }; if (state.flags.includes(it.id)) return { say: 'There’s already a flag here.' }; if (state.flags.length >= FLAGS) return { say: 'You have no flags left.' }; state.flags.push(it.id); log(`Set a flag at ${it.kind === 'wall' ? 'the open pass' : 'the ice bridge'}`); return { ok: true, it, left: FLAGS - state.flags.length, say: `Flag set. ${FLAGS - state.flags.length || 'None'} left.` }; },
    // the base says the goal again. It takes a moment
    remind() { if (aim()) return []; use(COST.goal); log('Asked the base for the goal'); const o = note(GOAL()); return o ? [o] : []; },
    // the rover is at a crack or a wall, at this x
    reach(it, x) {
      if (it.kind === 'depot') { if (Math.abs(x - it.x) > 3.4 || it.empty) return { ok: null }; it.empty = true; use(-COST.depot); log('Took fuel from the depot'); return { ok: true, say: `Fuel from the depot: +${COST.depot}%` }; }
      if (it.kind === 'crack') { const off = Math.abs(x - it.x), ok = off < it.w / 2 - 0.9; if (ok) { state.bridges++; log('Crossed a crack on its ice bridge'); return { ok, clean: off < 1.5, say: off < 1.5 ? 'Right over the middle.' : '' }; } use(COST.crack); const k = holds(it.id) ? 'missed' : state.seen.has(it.id) ? 'gone' : 'blind'; wrong(k); return { ok, stuck: true, why: k, say: { missed: 'You missed the bridge. The winch pulls you out.', gone: 'You had seen this crack, but its note is gone.', blind: 'A crack that you didn’t know about.' }[k] }; }
      const i = PASSES.map((p) => Math.abs(p - x)).reduce((b, d, j, a) => (d < a[b] ? j : b), 0); if (i === it.open) { log(`Drove through pass ${letter(it, i)}`); return { ok: true, i, say: 'The pass is open.' }; }
      use(COST.back); const again = it.tried.includes(i); it.tried.push(i); wrong(again ? 'loop' : holds(it.id) ? 'slid' : 'guess'); state.notes = state.notes.filter((q) => q.id !== `tried${it.id}`); const out = note({ id: `tried${it.id}`, kind: 'loop', s: it.s, tried: [...it.tried], wall: it.id, text: [`Pass ${[...new Set(it.tried)].map((t) => letter(it, t)).join(' and ')}`, 'leads back here'] });
      return { ok: false, i, back: true, again, out: out ? [out] : [], say: again ? 'Your own tracks. You’re driving in a circle.' : `Pass ${letter(it, i)} leads back. You’ve been here before.` };
    },
    // the battery has reached the mark. Turning round in time is a good end, too
    low: (s) => state.battery < Math.max(0, s) * COST.metre + COST.reserve, turn() { state.home = true; log('The battery reached the mark: turned round'); }, past() { if (!state.below) { state.below = true; wrong('mark'); } },
    summary(end) {
      const b = Math.round(state.battery); if (end === 'home') return { ok: true, there: false, title: 'Turned round in time', line: 'You didn’t get to Station 4, but you’re home, and the base knows why. That’s better than an empty battery on the ice.' };
      if (end === 'empty') return { ok: false, there: false, title: 'The battery is empty', line: 'You’re standing on the ice, and nobody knows where. The mark showed when it was time to turn round.' };
      return state.below ? { ok: false, there: true, title: 'There, but no way home', line: `The battery is at **${b}%**, and that isn’t enough for the way back.` } : { ok: true, there: true, title: 'You’re at Station 4', line: `**${b}%** battery left, and **${state.pulses}** ${state.pulses === 1 ? 'pulse' : 'pulses'}. That’s enough for the way home.` };
    },
  };
}
export const takeaway = 'An agent works in a **loop**: observe, think, act. All it knows is what’s in its **context window**, and when that’s full, something falls out. So keep the **goal**, and drop what’s behind you. A **stop condition** says when it’s over: when it’s there, when it’s going in circles, or when the **budget** is used up.';
