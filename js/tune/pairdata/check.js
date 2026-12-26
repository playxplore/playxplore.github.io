// Checks a line of a JSONL file the way a trainer would, and says in plain words what's wrong
const ROLES = ['system', 'user', 'assistant'];
export function check(line) {
  let x; if (!line.trim()) return { ok: false, why: 'This line is empty. An empty line isn’t a JSON object.' };
  try { x = JSON.parse(line); } catch { const n = (line.match(/"/g) || []).length; return { ok: false, why: /,\s*[\]}]/.test(line) ? 'This isn’t valid JSON: there’s a comma before a closing bracket.' : /'/.test(line) && n < 6 ? 'This isn’t valid JSON: it needs double quotes, not single ones.' : (line.match(/[[{]/g) || []).length !== (line.match(/[\]}]/g) || []).length ? 'This isn’t valid JSON: a bracket is missing.' : 'This isn’t valid JSON. Look at the quotes, commas and brackets.' }; }
  if (!Array.isArray(x?.messages)) return { ok: false, why: 'There’s no list called `messages`.' }; const m = x.messages; if (!m.length) return { ok: false, why: 'The list `messages` is empty.' };
  for (const [i, y] of m.entries()) { if (!ROLES.includes(y?.role)) return { ok: false, why: `Message ${i + 1} has the role \`${y?.role}\`. Only system, user and assistant are allowed.` }; if (typeof y.content !== 'string' || !y.content.trim()) return { ok: false, why: `Message ${i + 1} has no content.` }; if (y.role === 'system' && i) return { ok: false, why: 'The system message has to come first.' }; }
  if (!m.some((y) => y.role === 'user')) return { ok: false, why: 'There’s no message from the user, so the model doesn’t learn what it should answer to.' }; if (m.at(-1).role !== 'assistant') return { ok: false, why: 'The last message isn’t from the assistant. So there’s no answer to learn from.' };
  return { ok: true, why: `Good: ${m.length} messages, and the last one is the answer to learn.`, messages: m };
}
