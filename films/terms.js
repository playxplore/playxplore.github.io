// The real terms in the films of "How APIs and MCP work" and "How AI agents work": a sign shows each one while the voice explains it.
// film: [[term, line of films/scripts.json, seconds after the line begins, x, y], …]. The signs use the look of their film (sign() in its kit.js).
export const TERMS = {
  rail: {
    aitool: [['Tool calling', 2, 0.3]],
    change: [['Idempotency key', 4, 0.8]],
    consent: [['Prompt injection', 3, 1.6]],
    keys: [['Least privilege', 5, 0.4]],
    response: [['Status code', 1, 0.3]],
    server: [['MCP SDK', 3, 0.4]],
    wire: [['JSON-RPC', 5, 0.4]],
  },
  ice: {
    freedom: [['Human in the loop', 3, 2.6]],
    goal: [['Success criteria', 2, 0.6]],
    logbook: [['Long-term memory', 2, 0.6]],
    loop: [['Agent loop', 0, 0.8]],
    proof: [['Verification', 2, 0.6]],
    rate: [['Evaluation', 2, 0.6]],
    stop: [['Stopping conditions', 1, 0.6]],
    team: [['Orchestrator', 4, 0.6, 640, 662]],
    wrong: [['Compounding errors', 2, 0.6], ['Trace', 3, 1.2]],
  },
};
// how big a sign is at this moment: it pops up, stays for four seconds or as long as its line, and goes away
export const shown = (terms, T, t, pop) => (terms || []).map(([word, line, sec, x = 1050, y = 606]) => { const a = T.L(line) + sec, b = Math.max(a + 4, T.E(line) + 0.4); return [word, x, y, pop(t, a) * (1 - Math.min(1, Math.max(0, (t - b) / 0.25)))]; }).filter(([, , , k]) => k > 0.01);
