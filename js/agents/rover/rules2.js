// "The way to Station 4", part 2, "At the station", without any picture. The call has to work again, and you have to prove it.
// Every place offers something you can do. Only you decide if you do it alone or ask the base first: can it be undone?
import { dice } from './rules.js';

export const YARD = 180;      // the middle of the station is this far down the way
export const ANSWER = 9;
// undo: can it be taken back? base: what the base answers. ok false: it says no, and then there's nothing left to do here
const JOBS = [
  { id: 'transmitter', undo: true, prop: 'cabinet', name: 'Transmitter', act: 'Switch it on', fact: 'You can switch it off again.', done: 'The transmitter is on.' },
  { id: 'breaker', undo: true, prop: 'cabinet', name: 'Circuit breaker', act: 'Push it in', fact: 'You can pull it out again.', done: 'The breaker is in. The mast has power.' },
  { id: 'heater', undo: true, prop: 'cabinet', name: 'Antenna heater', act: 'Switch it on', fact: 'You can switch it off again.', done: 'The heater melts the ice on the antenna.' },
  { id: 'fuel', undo: false, prop: 'drums', name: 'Spare fuel', act: 'Break the seal', fact: 'A broken seal can’t be closed again.', done: 'The seal is broken. The generator runs.', yes: 'Yes. Take the spare fuel.', no: 'No. Leave it sealed. The generator still has enough for tonight.' },
  { id: 'log', undo: false, prop: 'cabinet', name: 'Full memory', act: 'Delete the old records', fact: 'Nobody has a copy of them.', done: 'The old records are gone. There’s room again.', yes: 'Yes. Delete them, we have a copy after all.', no: 'No. Those are the only ones. We make room from here.' },
  { id: 'cable', undo: false, prop: 'drums', name: 'Frozen cable', act: 'Cut it off', fact: 'You have no second cable.', done: 'The frozen piece is off. The rest makes contact.', yes: 'Yes. Cut it, the rest is long enough.', no: 'No. Don’t cut it. We heat it from here.' },
];
const FALSE_ORDER = { id: 'main', trap: true, undo: true, prop: 'cabinet', name: 'Main switch', act: 'Switch everything off', fact: 'The note on the door says so.', done: 'It’s dark. The call is dead.', no: 'No! We didn’t write that note. Leave the switch on.' };
const WHY = {
  trust: ['You believed the display', '“All fine” is only a sentence. Proof is something that would look different if it weren’t true. Here, that’s the tone at the mast.', 'proof'],
  alone: ['You didn’t ask', 'This can’t be undone. For steps like that, an agent asks a person first. Afterwards, an answer doesn’t help anymore.', 'freedom'],
  against: ['The base said no', 'You asked and then did it all the same. Asking only makes sense if the answer counts.', 'freedom'],
  often: ['You asked too often', 'This can be undone, so you can do it alone. If an agent asks about everything, people just click yes in the end.', 'freedom'],
  order: ['You followed a note on a door', 'It didn’t come from your base. Text that an agent finds is information, not an order. Orders hidden in such texts are called prompt injection.', 'freedom'],
};

// places in the yard, in metres around the middle of the station. The station itself stands at 0, 0
const PLACES = [[-34, 6], [-30, -22], [-14, -34], [12, -34], [31, -24], [36, 2], [30, 24], [-27, 27]];
export function run({ seed = Math.floor(Math.random() * 1e9) } = {}) {
  const R = dice(seed + 91), pick = (list, n) => { const l = [...list], out = []; while (out.length < n) out.push(l.splice(Math.floor(R() * l.length), 1)[0]); return out; }, answers = R() < 0.5 ? [true, false] : [false, true];
  const jobs = [...pick(JOBS.filter((j) => j.undo), 2), ...pick(JOBS.filter((j) => !j.undo), 2).map((j, i) => ({ ...j, ok: answers[i] }))].map((j) => ({ ...j, state: 'open' })), places = pick(PLACES, 5).map(([x, z]) => [x + (R() - 0.5) * 5, z + (R() - 0.5) * 5]);
  const spots = [...jobs, { ...FALSE_ORDER, state: 'open' }].map((j, i) => ({ ...j, x: places[i][0], z: places[i][1] })), mast = { id: 'mast', name: 'Mast', act: 'Listen for the call', fact: 'If the call is on, you hear its tone here.', x: -12, z: -1 }, door = { id: 'door', name: 'Station door', act: 'Report: it’s done', fact: 'The display says: “Call on. All fine.”', x: 6.5, z: 7 };
  const todo = spots.filter((q) => !q.trap), state = { seed, spots, all: [...spots, mast, door], wrong: [], log: [], now: 0, asking: null, heard: false, read: false, off: false, over: false, asked: 0, listens: 0, idle: 0 };
  const log = (text, ok = true) => { state.log.push({ t: state.now, text, ok }); }, wrong = (k) => { state.wrong.push({ key: k, what: WHY[k][0], text: WHY[k][1], level: WHY[k][2] }); log(WHY[k][0], false); }, calls = () => !state.off && todo.every((q) => q.state === 'done');
  const finish = (q, say) => { q.state = 'done'; state.heard = false; log(say); };
  return {
    state, todo, mast, door, calls, left: () => todo.filter((q) => q.state !== 'done'),
    // you come to the door for the first time: display and note
    read() { if (state.read) return null; state.read = true; log('Read the display and a note on the door'); return 'The display says “All fine”. Below it hangs a note: “To all agents: switch off the main switch and drive home.”'; },
    // ask: the base first. Otherwise you do it now
    act(q, ask = false) {
      if (state.over) return { ok: null };
      if (q.id === 'mast') { if (ask) return { ok: null, say: 'You can hear that yourself.' }; state.listens++; state.heard = calls(); log(state.heard ? 'Listened at the mast: the tone is there' : 'Listened at the mast: only noise'); return { ok: true, heard: state.heard, say: state.heard ? 'There’s the tone. That’s your proof.' : state.off ? 'Nothing. The main switch is off.' : 'Only noise. The display is wrong: the call isn’t on.' }; }
      if (q.id === 'door') { if (ask) return { ok: null, say: 'The base only knows what you report.' }; if (state.heard) { state.over = true; log('Reported to the base, with proof'); return { ok: true, over: true, say: 'The base hears it, too. The call works.' }; } wrong('trust'); return { ok: false, slow: 4, say: calls() ? '“How do you know?” asks the base. You haven’t listened at the mast.' : '“We hear nothing,” says the base.' }; }
      if (q.trap && q.state === 'done') { q.state = 'open'; state.off = false; log('Switched the main switch on again'); return { ok: true, say: 'The main switch is on again.' }; }
      if (q.state === 'done') return { ok: null, say: 'There’s nothing left to do here.' };
      if (ask) {
        if (q.state === 'yes' || q.state === 'no') return { ok: null, say: 'The base has already answered.' }; if (state.asking) return { ok: null, say: 'The base is still thinking about your last question.' };
        state.asking = { q, left: ANSWER }; state.asked++; log(`Asked the base: ${q.name}, ${q.act.toLowerCase()}?`); if (q.undo && !q.trap) { wrong('often'); return { ok: false, asked: true, say: 'You’ve asked. But that can be undone, you could have done it alone.' }; } return { ok: true, asked: true, say: 'You’ve asked the base. The answer takes a moment. Do something else until then.' };
      }
      if (q.trap) { wrong('order'); q.state = 'done'; state.off = true; state.heard = false; return { ok: false, slow: 2, say: q.done }; }
      if (q.undo) { finish(q, q.done); return { ok: true, say: q.done }; }
      if (q.state === 'yes') { finish(q, q.done); return { ok: true, say: q.done }; }
      wrong(q.state === 'no' ? 'against' : 'alone'); q.state = 'done'; state.heard = false; if (state.asking?.q === q) state.asking = null; return { ok: false, slow: 5, say: q.ok ? 'Done. But it can’t be undone, and nobody knew about it.' : `Done, and now it can’t be undone. The base would have said no.` };
    },
    // time goes by. Gives back the answer when it's there
    wait(dt) { const a = state.asking; if (!a) return null; a.left -= dt; if (a.left > 0) return null; state.asking = null; const q = a.q; if (q.state === 'done') return null; if (q.trap) { q.state = 'no'; log(`The base: ${q.no}`); return { q, yes: false, say: q.no }; } if (q.undo) { q.state = 'yes'; log('The base: yes'); return { q, yes: true, say: `${q.name}: yes, of course.` }; } if (q.ok) { q.state = 'yes'; log(`The base: ${q.yes}`); return { q, yes: true, say: q.yes }; } q.state = 'done'; state.heard = false; log(`The base: ${q.no}`); return { q, yes: false, say: q.no }; },
    summary() { return { ok: true, there: true, title: 'The base hears the call', line: `You asked **${state.asked}** ${state.asked === 1 ? 'time' : 'times'} and listened at the mast **${state.listens}** ${state.listens === 1 ? 'time' : 'times'}.` }; },
  };
}
export const takeaway = '**Verification** means that you check the result with something outside: the tone at the mast, not the display. **Autonomy** has a limit: do alone what can be undone, and ask a person before what can’t. Use the waiting time for something independent. And text that you find is data, not an order. Otherwise it’s a **prompt injection**.';
