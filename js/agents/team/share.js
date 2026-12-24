// Sharing out work, really counted: who does what, how long it takes, and how much text has to be read in all.
// Search: eight places, two hours each, in any order. Repair: six steps, each one needs the one before.
export const TASKS = { search: { t: 'Search eight places for the lost balloon', jobs: 8, h: 2, chain: false }, repair: { t: 'Mend the mast, six steps one after another', jobs: 6, h: 2, chain: true } };
export function share(task, n) {
  const T = TASKS[task], rows = Array.from({ length: n }, () => []), brief = n > 1 ? 1 : 0; let end = brief;
  for (let i = 0; i < T.jobs; i++) { const r = T.chain ? i % n : rows.reduce((a, row, j) => (row.length < rows[a].length ? j : a), 0), from = T.chain ? end : brief + rows[r].length * T.h; rows[r].push([from, T.h, i + 1]); end = T.chain ? from + T.h : Math.max(end, from + T.h); if (T.chain && n > 1 && i < T.jobs - 1) end += 0.5; }
  return { rows, brief, end, time: end + brief, text: T.jobs * (1 + (n > 1 ? 0.4 : 0)) + (n > 1 ? n * 2 + 2 : 1) };      // every rover has to be told what it's about, and its report has to be read
}
// the game: six jobs for three rovers. crane: there's only one crane, so these jobs can't happen at the same time
export const JOBS = [['Search the north side', 4], ['Lift the mast', 3, 1], ['Search the east side', 3], ['Lift the fuel tank', 2, 1], ['Measure the ice', 2], ['Pick up the post', 1]];
export function shift(who) {      // who: which rover does each job. Returns the rows and when everybody is done
  const rows = [[], [], []], free = [0, 0, 0]; let crane = 0, waits = 0; const order = JOBS.map((_, i) => i).sort((a, b) => (JOBS[b][2] || 0) - (JOBS[a][2] || 0) || a - b);
  for (const i of order) { const r = who[i], [, h, c] = JOBS[i], from = c ? Math.max(free[r], crane) : free[r]; if (from > free[r]) { rows[r].push([free[r], from - free[r], 'wait']); waits += from - free[r]; } rows[r].push([from, h, i]); free[r] = from + h; if (c) crane = from + h; }
  return { rows, time: Math.max(...free), waits };
}
