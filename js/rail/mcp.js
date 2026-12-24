// An MCP server for the railway that really runs in this page. It answers messages the way version 2026-07-28 of MCP describes it,
// and behind its tools is the small API of railway.js. Checked by hand against modelcontextprotocol.io.
import { railway, TRAINS } from './railway.js';

export const VERSION = '2026-07-28';
const KEEP = { ttlMs: 300000, cacheScope: 'public' };      // how long, and for whom, a list may be kept
const text = (...lines) => [{ type: 'text', text: lines.join('\n') }], J = { 'Content-Type': 'application/json' };
export const TOOLS = [
  { name: 'get_train', description: 'How late one train is, and which platform it leaves from.', inputSchema: { type: 'object', properties: { number: { type: 'integer' } }, required: ['number'] } },
  { name: 'list_trains', description: 'Which trains go to a place tonight, and when they leave.', inputSchema: { type: 'object', properties: { to: { type: 'string' } }, required: ['to'] } },
  { name: 'send_message', description: 'Sends a short text to a person.', inputSchema: { type: 'object', properties: { to: { type: 'string' }, text: { type: 'string' } }, required: ['to', 'text'] } },
];
export const RESOURCES = [{ uri: 'rail://timetable/tonight', name: 'Timetable for tonight', mimeType: 'text/plain' }];
export const PROMPTS = [{ name: 'plan_trip', description: 'Plan a trip step by step', arguments: [{ name: 'to', required: true }] }];

// only: the names of the tools this server has. rail: a railway of its own, so that a level can look at what has changed
export function mcpServer({ name = 'railway', rail = railway(), only = null, tools = TOOLS } = {}) {
  const mine = tools.filter((t) => !only || only.includes(t.name)), info = { 'io.modelcontextprotocol/serverInfo': { name, version: '1.0.0' } };
  const run = {
    get_train: ({ number }) => { const r = rail.call({ path: `/trains/${number}` }); if (r.status !== 200) return { bad: `There is no train ${number}. Try list_trains.` }; const t = r.body; return { ok: `The ${t.leaves} to ${t.to} is ${t.late ? `${t.late} minutes late` : 'on time'}. Platform ${t.platform}.` }; },
    list_trains: ({ to }) => { const r = rail.call({ path: `/stations/${to}` }); return r.status !== 200 ? { bad: `There is no station ${to}.` } : { ok: r.body.map((t) => `${t.train}: ${t.leaves}`).join(', ') }; },
    send_message: ({ to, text: t }) => { const r = rail.call({ method: 'POST', path: '/messages', headers: J, body: JSON.stringify({ to, text: t }) }); return r.status === 201 ? { ok: `Sent to ${to}.` } : { bad: r.body.error }; },
  };
  const fits = (v, type) => (type === 'integer' ? Number.isInteger(v) : typeof v === type);
  function send(m) {
    const done = (result) => ({ jsonrpc: '2.0', id: m.id, result: { resultType: 'complete', ...result, _meta: info } }), fail = (code, message) => ({ jsonrpc: '2.0', id: m.id ?? null, error: { code, message } }), p = m.params || {}, meta = p._meta || {};
    if (m.jsonrpc !== '2.0' || m.id === undefined || !m.method) return fail(-32600, 'Invalid request'); if (!meta['io.modelcontextprotocol/protocolVersion']) return fail(-32602, 'Missing protocol version in _meta');
    if (m.method === 'server/discover') return done({ supportedVersions: [VERSION], capabilities: { tools: {}, resources: {}, prompts: {} }, ...KEEP });
    if (m.method === 'tools/list') return done({ tools: mine.map(({ run: _, ...t }) => t), ...KEEP }); if (m.method === 'resources/list') return done({ resources: RESOURCES, ...KEEP }); if (m.method === 'prompts/list') return done({ prompts: PROMPTS, ...KEEP });
    if (m.method === 'tools/call') {
      const t = mine.find((x) => x.name === p.name), a = p.arguments || {}; if (!t) return fail(-32602, `Unknown tool: ${p.name}`);
      for (const k of t.inputSchema.required) if (a[k] === undefined) return done({ content: text(`“${k}” is missing.`), isError: true }); else if (!fits(a[k], t.inputSchema.properties[k].type)) return done({ content: text(`“${k}” must be ${t.inputSchema.properties[k].type === 'integer' ? 'a whole number' : 'text'}.`), isError: true });
      const r = (run[t.name] || t.run)(a); return done({ content: text(r.ok || r.bad), isError: !r.ok });
    }
    if (m.method === 'resources/read') { if (p.uri !== RESOURCES[0].uri) return fail(-32602, 'Resource not found'); return done({ contents: [{ uri: p.uri, mimeType: 'text/plain', text: TRAINS.map((t) => `${t.leaves} ${t.to}, platform ${t.platform}`).join('\n') }], ...KEEP }); }
    if (m.method === 'prompts/get') { if (p.name !== 'plan_trip') return fail(-32602, `Unknown prompt: ${p.name}`); return done({ messages: [{ role: 'user', content: { type: 'text', text: `Plan my trip to ${p.arguments?.to}. Look up the trains, tell me the best one, and ask me before you write to anybody.` } }] }); }
    return fail(-32601, `Method not found: ${m.method}`);
  }
  return { send, rail, tools: mine, name };
}
// a client: it gives every message a number and the notes that MCP wants
export function mcpClient(server, name = 'your-app') {
  let id = 1; const message = (method, params = {}) => ({ jsonrpc: '2.0', id: id++, method, params: { ...params, _meta: { 'io.modelcontextprotocol/protocolVersion': VERSION, 'io.modelcontextprotocol/clientInfo': { name, version: '1.0.0' }, 'io.modelcontextprotocol/clientCapabilities': {} } } });
  return { message, ask: (method, params) => { const m = message(method, params); return { m, r: server.send(m) }; } };
}
// a message as lines of text, the way a program writes it. short: without _meta
export const show = (m, short = false) => { const cut = (o) => (Array.isArray(o) ? o.map(cut) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([k]) => k !== '_meta').map(([k, v]) => [k, cut(v)])) : o); return pretty(short ? cut(m) : m).split('\n'); };
// like JSON.stringify, but short objects stay on one line
function pretty(v, pad = '') { const one = JSON.stringify(v)?.replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{(.+)\}$/, '{ $1 }'); if (!v || typeof v !== 'object' || (one.length < 58 && pad)) return one; const list = Array.isArray(v), inner = Object.entries(v).map(([k, x]) => `${pad}  ${list ? '' : `"${k}": `}${pretty(x, `${pad}  `)}`).join(',\n'); return inner ? `${list ? '[' : '{'}\n${inner}\n${pad}${list ? ']' : '}'}` : list ? '[]' : '{}'; }
