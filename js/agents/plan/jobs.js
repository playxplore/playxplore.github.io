// The jobs of one long day, and a program that really goes through a list of them: where is each job, what does it need, how long does it all take?
export const JOBS = {
  cable: { t: 'Pack the new cable', at: 'base', h: 1, need: [] }, charge: { t: 'Charge the battery', at: 'base', h: 2, need: [] }, look: { t: 'Look for what’s broken', at: 'station', h: 1, need: [] },
  fix: { t: 'Swap the cable', at: 'station', h: 2, need: ['cable', 'look'] }, test: { t: 'Call the base by radio', at: 'station', h: 1, need: ['fix'] }, report: { t: 'Write the report', at: 'base', h: 1, need: ['test'] },
};
export const DRIVE = 3, LIGHT = 14, WHERE = { base: 'the base', station: 'Station 4' };
const WHY = { cable: 'The new cable is still at the base.', look: 'Nobody has looked yet what’s broken.', fix: 'The cable isn’t mended yet.', test: 'Nobody knows yet if it works.' };
// returns the whole day as rows: [hour, what, how long, is it a drive]. Stops at the first thing that can't be done
export function day(order) {
  let time = 0, where = 'base'; const rows = [], did = new Set(); let drives = 0;
  for (const id of order) { const j = JOBS[id]; if (j.at !== where) { if (!did.has('charge')) return { rows, time, drives, stop: id, why: 'The battery isn’t charged. The rover can’t leave.' }; rows.push([time, `Drive to ${WHERE[j.at]}`, DRIVE, true]); time += DRIVE; where = j.at; drives++; } const miss = j.need.find((n) => !did.has(n)); if (miss) return { rows, time, drives, stop: id, why: `“${j.t}” can’t be done now. ${WHY[miss]}` }; rows.push([time, j.t, j.h, false]); time += j.h; did.add(id); }
  return { rows, time, drives, stop: null };
}
