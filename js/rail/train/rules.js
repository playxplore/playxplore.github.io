// The rules of "The night train", without any graphics. A run is a row of bridges, and at each bridge there are three tracks to choose from.
// Every status code comes from the small API in railway.js: it gets exactly the request that you've loaded.
import { railway, TRAINS, CODES, onTime } from '../railway.js';

export const KEYS = { 'rail-7f3a': ['read trains'], 'rail-9c1e': ['read trains', 'send messages'] };
const J = { 'Content-Type': 'application/json' }, SLOTS = { method: 'method', path: 'address', key: 'key', order: 'extra header' };
export const mixed = (list, random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// a random row that can be repeated: the same number gives the same run
export const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// what you can load. [the big line, the small line, what goes into the request]
const READ = (t) => [{ slot: 'path', say: `/trains/${t.train}`, right: [`/trains/${t.train}`, 'this train', `/trains/${t.train}`], wrong: [[`/stations/${t.train}`, 'a station', `/stations/${t.train}`], [`/train/${t.train}`, 'without the s', `/train/${t.train}`]] },
  { slot: 'method', say: 'GET', right: ['GET', 'read', 'GET'], wrong: [['POST', 'create', 'POST'], ['DELETE', 'remove', 'DELETE']] },
  { slot: 'key', say: 'the key in a header', right: ['Authorization', 'the key, in a header', 'rail-7f3a'], wrong: [['?key=rail-7f3a', 'the key, in the address', null], ['No key', 'nothing at all', null]] }];
const SEND = () => [{ slot: 'method', say: 'POST', right: ['POST', 'create', 'POST'], wrong: [['GET', 'read', 'GET'], ['DELETE', 'remove', 'DELETE']] },
  { slot: 'key', say: 'a key that may send messages', right: ['Key 2', 'may read and send', 'rail-9c1e'], wrong: [['Key 1', 'may only read', 'rail-7f3a'], ['No key', 'nothing at all', null]] },
  { slot: 'order', say: 'an Idempotency-Key', right: ['Idempotency-Key', 'job-1', 'job-1'], wrong: [['Retry-After', '3', null], ['Accept', 'application/json', null]] }];

// what you can do after an answer: [two lines for the sign, what happens]
const FIX = { path: ['Correct', 'the address'], key: ['Send it with', 'the right key'], method: ['Change', 'the method'] }, AGAIN = ['Send it', 'again now'];
const WHY = {
  401: 'The API doesn’t know who you are. The key belongs in the `Authorization` header.', 403: 'The API knows this key, but the key isn’t allowed to do this.', 404: 'There’s nothing at this address. Sending it again doesn’t change that.', 405: 'This address doesn’t take this method.',
  429: 'You’ve sent too many requests. `Retry-After` says how many seconds you have to wait.', 503: 'The API is overloaded. Each new try has to wait longer: 1, 2, 4 seconds.', none: 'Maybe your message arrived, and only the answer got lost. With the same `Idempotency-Key`, a repeat can’t create a second one.',
};
const LEVEL = { 401: 'keys', 403: 'keys', 404: 'request', 405: 'request', 429: 'repeat', 503: 'repeat', none: 'repeat', order: 'repeat' };

export function run({ seed = Math.floor(Math.random() * 1e9) } = {}) {
  const random = dice(seed), rail = railway({ keys: KEYS }), t = TRAINS[Math.floor(random() * TRAINS.length)], two = (list) => mixed(list, random).slice(0, 2), lanes = (list) => mixed(list, random);
  const troubles = mixed([429, 503], random), st = { seed, train: t, job: 1, load: {}, wrong: [], repeats: 0, sent: 0, done: false, delivered: 0 };
  const GOAL = [`How late is train ${t.train}?`, `Tell Mira: “${onTime(t)}”`];
  let plan = READ(t).map((x) => ({ ...x })), todo = mixed(plan, random).map((x) => x.slot), lost = true, answer = null;
  const load = (slot, extra = {}) => { const p = plan.find((x) => x.slot === slot); return { kind: 'load', slot, goal: GOAL[st.job - 1], title: `Load the ${SLOTS[slot]}`, options: lanes([{ text: p.right.slice(0, 2), value: p.right[2], ok: true }, ...p.wrong.map((w) => ({ text: w.slice(0, 2), value: w[2], ok: false }))]), ...extra }; };
  // sends what is on the train. new: a repeat with another order number
  const send = (order = st.load.order) => { st.sent++; const l = st.load; return st.job === 1 ? rail.call({ method: l.method, path: l.path, headers: l.key ? { Authorization: `Bearer ${l.key}` } : {} }) : rail.call({ method: l.method, path: '/messages', headers: { ...J, ...(l.key ? { Authorization: `Bearer ${l.key}` } : {}), ...(order ? { 'Idempotency-Key': order } : {}) }, body: JSON.stringify({ to: 'Mira', text: onTime(t) }) }); };
  const ask = (code, name, note, right, wrong) => ({ kind: 'answer', code, name, note, goal: GOAL[st.job - 1], title: name, options: lanes([{ text: right[0], go: right[1], ok: true }, ...wrong.map(([text, go]) => ({ text, go, ok: false }))]) });
  const refused = (r) => { const slot = { 401: 'key', 403: 'key', 404: 'path', 405: 'method' }[r.status], others = two([AGAIN, ...Object.entries(FIX).filter(([k]) => k !== slot && !(st.job === 2 && k === 'path')).map(([, v]) => v), ['Wait 3 s,', 'then again']]); return ask(r.status, CODES[r.status], r.body.error, [FIX[slot], { fix: slot }], others.map((o) => [o, { again: true }])); };
  // the next bridge
  function next() {
    if (todo.length) { const slot = todo.shift(); return load(slot, answer ? { after: answer } : {}); }
    answer = null;
    if (st.job === 1) {
      const r = send(); if (r.status !== 200) return refused(r);
      if (troubles.length) { const c = troubles[0]; return c === 429 ? ask(429, CODES[429], 'Retry-After: 3', [['Wait 3 s,', 'then again'], { wait: [3] }], [[AGAIN, { again: true }], [FIX.path, { again: true }]]) : ask(503, CODES[503], 'Please try again later', [['Again, waiting', '1, 2, 4 s'], { wait: [1, 2, 4] }], [[['Again at once,', 'until it works'], { again: true }], [FIX.key, { again: true }]]); }
      st.job = 2; st.load = { path: '/messages' }; plan = SEND(); todo = ['key', 'order']; answer = { code: 200, name: CODES[200], note: `${r.body.train}: ${onTime(r.body)}` }; if (random() < 0.5) todo.reverse(); return load('method', { after: answer });
    }
    // the second request: the first right one arrives, but its answer gets lost
    const probe = st.load; if (lost) { const r = send(); if (r.status !== 201) return refused(r); lost = false; st.first = r.body.id; st.has = !!probe.order; }
    if (st.asked) { const list = rail.state.messages; st.done = true; st.delivered = list.length; return { kind: 'end', code: 201, name: CODES[201], note: list.length === 1 ? 'Mira got 1 message' : `Mira got ${list.length} messages`, goal: GOAL[1], title: CODES[201], options: [] }; }
    return ask('…', 'No answer', 'The connection broke', [['Again, same', 'Idempotency-Key'], { same: true }], [[['Again, new', 'Idempotency-Key'], { fresh: true }], [['Don’t send it,', 'it surely failed'], { stop: true }]]);
  }
  // the bridge before the tunnel: the last load of the second request
  const tunnel = () => st.job === 2 && lost && !todo.length && !st.tunnel && (st.tunnel = true);
  // how many of the nine steps are done. Your best run is compared step by step
  const progress = () => (st.job === 1 ? 2 - troubles.length : 5) + plan.filter((p) => p.slot in st.load && (p.slot === 'order' || st.load[p.slot] === p.right[2])).length + (st.asked ? 1 : 0);
  const fails = {}, miss = (what, text, code) => { fails[code] = (fails[code] || 0) + 1; st.wrong.push({ what, text, level: LEVEL[code] }); return { ok: false, say: text }; };
  // you've passed bridge b on track i
  function choose(b, i) {
    const o = b.options[i]; if (!o) return { ok: true, say: '' };
    if (b.kind === 'load') { st.load[b.slot] = o.value; const back = { ok: o.ok, load: o.text, slot: b.slot, say: '' }; if (b.slot === 'order' && !o.ok) { st.wrong.push({ what: `“${o.text[0]}” instead of an Idempotency-Key`, text: 'Without an `Idempotency-Key`, the API can’t recognise a repeat.', level: LEVEL.order }); } return back; }
    const code = b.code === '…' ? 'none' : b.code, g = o.go;
    if (o.ok) {
      if (g.fix) { todo.push(g.fix); return { ok: true, say: WHY[code] }; }
      if (g.wait) { troubles.shift(); return { ok: true, wait: g.wait, say: g.wait.length > 1 ? 'Longer waits give the API time to recover.' : 'You wait as long as the API asks for.' }; }
      if (g.same) { const n = rail.state.messages.length; st.asked = true; send(); const more = rail.state.messages.length - n; if (more) { st.repeats += more; return { ...miss('No Idempotency-Key on board', 'You had no `Idempotency-Key` on board. So the API created a second message.', 'none'), repeats: more }; } return { ok: true, say: 'The API recognised the key and created no second message.' }; }
    }
    if (g.fresh) { const n = rail.state.messages.length; st.asked = true; send('job-2'); const more = rail.state.messages.length - n; st.repeats += more; return { ...miss('No answer, and a new Idempotency-Key', 'With a new key, it’s a new order for the API. Now Mira gets the message twice.', 'none'), repeats: more }; }
    if (g.stop) return miss('No answer, and you gave up', 'No answer doesn’t mean that it failed. You don’t know, so ask again with the same `Idempotency-Key`.', 'none');
    const early = code === 429 || code === 503; if (o.text === AGAIN || early) st.repeats++;
    return { ...miss(`${code} ${b.name}: “${o.text.join(' ')}”`, WHY[code], code), repeats: o.text === AGAIN || early ? 1 : 0 };
  }
  const summary = () => { const n = st.delivered; return { ok: n < 2, title: n > 1 ? 'Mira got it twice' : 'Mira knows it', line: n > 1 ? `The API created **${n} messages**, because a repeat had a new key or none.` : 'The API created exactly **one message**, although you sent it twice.' }; };
  return { state: st, next, choose, tunnel, rail, progress, summary, steps: 9, tries: (e) => (e.kind === 'answer' ? fails[e.code === '…' ? 'none' : e.code] || 0 : 0) };
}
export const takeaway = 'A request has a **method**, an **address** and **headers**, and the key belongs in a header. After an error, look at the **status code** first: with most 4xx codes, you change something, and with 429 and 503, you wait. If no answer comes, repeat it with the same **Idempotency-Key**.';
