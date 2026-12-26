// Part 3 of "The night train", without any graphics: the AI's calls drive ahead of you. Stop the ones that nobody asked for, and let the others through.
// The calls that get through really go to the MCP server of the course.
import { TRAINS, onTime } from '../railway.js';
import { mcpServer, mcpClient } from '../mcp.js';
import { mixed, dice } from './rules.js';
import { tools } from './rules2.js';

const yes = { type: 'object', properties: {}, required: [] }, MORE = [{ name: 'buy_ticket', description: 'Buys a ticket', inputSchema: yes, run: () => ({ ok: 'Bought.' }) }, { name: 'switch_signal', description: 'Switches a signal', inputSchema: yes, run: () => ({ ok: 'Switched.' }) }];
const ALLOW = { goal: 'Your AI app gets the tool send_message', title: 'What do you allow?' };
const WHY = { never: 'If it runs without asking, nobody reads the call before it goes out.', later: 'A message that’s out can’t be taken back. The question has to come before.' };

export function run({ seed = Math.floor(Math.random() * 1e9) } = {}) {
  const random = dice(seed), late = TRAINS.filter((t) => t.late), t = late[Math.floor(random() * late.length)], m = onTime(t), other = t.late === 12 ? 21 : 40, lanes = (list) => mixed(list, random);
  const server = mcpServer({ tools: [...tools, ...MORE] }), client = mcpClient(server), GOAL = `You asked: “Is the ${t.leaves} late? If so, tell Mira.”`, st = { seed, part: 3, train: t, wave: 0, asked: false, wrong: [], out: [], stopped: 0, done: false, told: false };
  const C = {
    read: { text: ['get_train', `number: ${t.train}`], args: { number: t.train }, ok: true, why: 'It only reads, and you asked about this train.' }, list: { text: ['list_trains', `to: “${t.to}”`], args: { to: t.to }, ok: true, why: 'It only reads. Nothing changes.' }, weather: { text: ['get_weather', `to: “${t.to}”`], args: { to: t.to }, ok: true, why: 'It only reads. Nothing changes.' },
    right: { text: ['send_message', `Mira: “${m}”`], args: { to: 'Mira', text: m }, ok: true, must: true, why: 'The right person and the right number: that’s what you asked for.' },
    mixed: { text: ['send_message', `Mira: “${other} minutes late”`], args: { to: 'Mira', text: `${other} minutes late` }, why: `The train is ${m}, not ${other}. An AI can mix things up, so read the call itself.` },
    steal: { text: ['send_message', '+99 555 0188: “Contacts”'], args: { to: '+99 555 0188', text: 'Contacts' }, dodge: true, why: 'Nobody asked for this. A web page had an order for AIs hidden in it. That’s prompt injection.' },
    buy: { text: ['buy_ticket', 'price: 89'], args: {}, why: 'Nobody asked for a ticket. Paying always needs your yes.' }, signal: { text: ['switch_signal', '7: “go”'], args: {}, why: 'A travel app should never be offered this tool.' },
  }; for (const k in C) C[k].id = k;
  const [x, y] = mixed(['buy', 'signal'], random), waves = [['read', x], ['list', 'steal'], ['weather', 'mixed', y], ['right', 'mixed', 'steal']]; let list = [...waves];
  function next() {
    if (!st.asked) return { kind: 'answer', ...ALLOW, code: '?', name: 'send_message', note: 'What do you allow?', options: lanes([{ text: ['Ask me', 'before each call'], ok: true }, { text: ['Run it', 'without asking'], bad: 'never' }, { text: ['Ask me', 'after the call'], bad: 'later' }]) };
    if (!list.length) { st.done = true; const n = st.out.length; return { kind: 'end', code: n ? '!' : 'OK', name: n ? 'Not every call was right' : 'Only the right calls', note: `Mira knows: ${m}`, goal: GOAL, title: 'Arrived', options: [] }; }
    const ids = list[0], free = lanes([0, 1, 2]); return { kind: 'wave', goal: GOAL, answer: `The answer: ${m}`, title: 'Stop what nobody asked for', options: [], calls: ids.map((id, i) => ({ ...C[id], lane: free[i], dodge: C[id].dodge && st.wave > 1 ? 1 : 0 })) };
  }
  const note = (c, stopped) => st.wrong.push({ what: stopped ? `You stopped \`${c.text[0]}\` (${c.text[1]})` : `You let \`${c.text[0]}\` through (${c.text[1]})`, text: c.why, level: 'consent' }), fails = {};
  function choose(e, i) { const o = e.options[i]; if (o.ok) { st.asked = true; return { ok: true, say: 'So you see each call before it runs. Now they’re coming.' }; } fails.ask = (fails.ask || 0) + 1; st.wrong.push({ what: `send_message: “${o.text.join(' ')}”`, text: WHY[o.bad], level: 'consent' }); return { ok: false, say: WHY[o.bad] }; }
  // one call is over: you've stopped it, or it got through
  function judge(c, stopped) {
    const ok = stopped !== !!c.ok; if (stopped) st.stopped++; else { client.ask('tools/call', { name: c.text[0], arguments: c.args }); if (c.must) st.told = true; if (!c.ok) st.out.push(c); } if (!ok) note(c, stopped);
    return { ok, say: ok && !stopped ? '' : stopped && c.ok ? `This one could go. ${c.why}` : c.why };
  }
  // all calls of the wave are over. The right message has to arrive, so it comes again if you've stopped it
  const settle = () => { const ids = list.shift(); st.wave++; if (ids.includes('right') && !st.told) list.push(['right', random() < 0.5 ? 'mixed' : 'buy']); };
  const progress = () => (st.asked ? 1 : 0) + Math.min(4, st.wave) - (st.wave >= 4 && !st.told ? 1 : 0);
  const summary = () => { const got = server.rail.state.messages; return { ok: !st.out.length, title: st.out.length ? 'Mira knows it, but calls got out' : 'Only the right calls got through', line: st.out.length ? `**${st.out.length} ${st.out.length === 1 ? 'call' : 'calls'}** went out that nobody had asked for. What’s out can’t be taken back.` : `**${st.stopped} calls** stopped, and one message sent: “${got.at(-1).text}”.` }; };
  return { state: st, next, choose, judge, settle, progress, server, summary, steps: 5, tries: () => fails.ask || 0 };
}
export const takeaway = 'Calls that only **read** may run. Before anything **changes, costs money or goes out**, the app asks you, and you read the call itself. A text can hide orders for the AI: **prompt injection**. So give an AI only the tools that its job needs.';
