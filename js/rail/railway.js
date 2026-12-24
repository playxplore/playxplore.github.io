// The railway's program: a small API that really runs in this page. Several levels ask it something. Trains and places are made up.
export const TRAINS = [
  { train: 2115, to: 'Vesterby', leaves: '21:15', platform: 1, late: 0 },
  { train: 2140, to: 'Norrholm', leaves: '21:40', platform: 3, late: 12 },
  { train: 2205, to: 'Vesterby', leaves: '22:05', platform: 1, late: 0 },
  { train: 2230, to: 'Norrholm', leaves: '22:30', platform: 2, late: 4 },
];
// what the program understands: [request, what comes back]
export const MENU = [['GET /trains', 'all trains this evening'], ['GET /trains/{number}', 'one train'], ['GET /stations/{name}', 'the trains to one station']];

// text: the request, word for word. all: what the first part of the address is called, so that a level can rename it
export function ask(text, all = 'trains') {
  const [, path] = text.trim().match(/^GET (\/\S*)$/) || []; if (!path) return { ok: false, status: 400, why: 'I don’t understand this.' };
  const [, first, second, more] = path.split('/'), none = (why) => ({ ok: false, status: 404, why });
  if (first === all && second === undefined) return { ok: true, status: 200, body: TRAINS };
  if (first === all && more === undefined) { const t = TRAINS.find((x) => String(x.train) === second); return t ? { ok: true, status: 200, body: t } : none(`I have no train ${second}.`); }
  if (first === 'stations' && second && more === undefined) { const list = TRAINS.filter((x) => x.to === second); return list.length ? { ok: true, status: 200, body: list } : none(`I have no station ${second}.`); }
  return none('This isn’t on my menu.');
}
export const onTime = (t) => (t.late ? `${t.late} minutes late` : 'on time');
// an answer the way a program writes it (JSON). Of a list only the first one, the rest is counted
export const raw = (b) => { const one = (x) => JSON.stringify(x, null, 1).replace(/\n\s*/g, ' '); return Array.isArray(b) ? `[ ${one(b[0])}, … ${b.length - 1} more ]` : one(b); };
// an answer in words
export const inWords = (b) => (Array.isArray(b) ? (new Set(b.map((t) => t.to)).size === 1 ? `Trains to ${b[0].to}: ${b.map((t) => t.leaves).join(' and ')}.` : `${b.length} trains leave this evening: ${b.map((t) => t.leaves).join(', ')}.`) : `The ${b.leaves} to ${b.to} is ${onTime(b)}. It leaves from platform ${b.platform}.`);

/* ---------- the whole program: reads, sends, sets and removes, checks keys, and remembers order numbers ---------- */
export const CODES = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 415: 'Unsupported Media Type', 429: 'Too Many Requests', 500: 'Internal Server Error', 503: 'Service Unavailable' };
// keys: { 'a key': ['read trains', …] }. Without keys, everyone may do everything
export function railway({ keys = null } = {}) {
  const state = { messages: [], alarms: {}, signals: { 7: 'stop' }, done: {}, next: 1 }, no = (status, error) => ({ status, body: { error } });
  function call({ method = 'GET', path, headers = {}, body = '' }) {
    const [, first, second, more] = path.split('/'), needs = { trains: 'read trains', stations: 'read trains', messages: 'send messages', alarms: 'set alarms', signals: 'switch signals' }[first], takes = { trains: ['GET'], stations: ['GET'], messages: second ? ['DELETE'] : ['POST'], alarms: ['PUT'], signals: ['PUT'] }[first];
    if (!takes || more !== undefined) return no(404, `There is nothing at ${path}`); if (!takes.includes(method)) return no(405, `${path} only takes ${takes.join(' or ')}`);
    if (keys) { const mine = keys[(headers.Authorization || '').replace('Bearer ', '')]; if (!mine) return no(401, 'Who are you? Send a key'); if (!mine.includes(needs)) return no(403, `This key may not ${needs}`); }
    if (method === 'GET') { const r = ask(`GET ${path}`); return r.ok ? { status: 200, body: r.body } : no(404, r.why.replace(/\.$/, '')); }
    if (method === 'DELETE') { const i = state.messages.findIndex((m) => String(m.id) === second); if (i < 0) return no(404, `There is no message ${second}`); state.messages.splice(i, 1); return { status: 204, body: null }; }
    if (headers['Content-Type'] !== 'application/json') return no(415, 'I only read JSON. Say so in Content-Type'); let data; try { data = JSON.parse(body); } catch { return no(400, 'This isn’t JSON'); }
    if (method === 'PUT') { if (first === 'alarms') { if (!data.time) return no(400, 'time is missing'); state.alarms[second] = data.time; return { status: 200, body: { who: second, time: data.time } }; } state.signals[second] = data.show; return { status: 200, body: { signal: +second, show: data.show } }; }
    for (const k of ['to', 'text']) if (!data[k]) return no(400, `${k} is missing`); const order = headers['Idempotency-Key']; if (order && state.done[order]) return state.done[order];
    const m = { id: state.next++, to: data.to, text: data.text }; state.messages.push(m); const r = { status: 201, body: m }; if (order) state.done[order] = r; return r;
  }
  return { state, call };
}
