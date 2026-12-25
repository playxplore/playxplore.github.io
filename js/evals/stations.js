// The levels of the course "Evals & error analysis". Each one's page is js/evals/<id>/page.js.
// Ids must not be used by another course: progress is saved by id. soon: not built yet.
const BUILT = ['onelap', 'replay', 'crashes', 'worst', 'testtrack', 'scales', 'marshal', 'whochecks', 'luck', 'corner', 'greenlight', 'secret', 'slowest', 'fuel', 'tradeoff', 'tower', 'blackbox', 'paddock'];
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Raunak', teaches, games });
export const STATIONS = [
  s('onelap', 'Why you need evals', 'Why trying it three times proves nothing.', 'Bet on a car after three laps, then see a hundred'),
  s('replay', 'Read real answers', 'Go through them one by one, and note the first thing that went wrong.', 'Stop the replay where it goes wrong'),
  s('crashes', 'Group the mistakes', 'Turn many notes into a few kinds of failure, each with a name.', 'Tow the wrecks into the right garage'),
  s('worst', 'What to fix first', 'How often does it happen, and how bad is it?', 'One night, one mechanic: choose the repairs'),
  s('testtrack', 'Build a test set', 'Ordinary, rare and nasty cases, and where to get them.', 'Lay a track that finds every weak spot'),
  s('scales', 'Checks in plain code', 'Small rules that are fast and cheap, and a little blind.', 'Set the gauges at the inspection'),
  s('marshal', 'An AI as a judge', 'LLM as a judge: one clear question, pass or fail.', 'Write the marshal’s orders and watch the flags'),
  s('whochecks', 'Is the judge any good?', 'Compare the judge with people: false alarms and misses.', 'Find out which marshal you can trust'),
  s('luck', 'Is it just luck?', 'How sure is a score, and how many cases do you need?', 'Two cars: when can you be sure?'),
  s('corner', 'Regressions', 'Compare case by case, not only the average.', 'Find what the new engine broke'),
  s('greenlight', 'Tests that run by themselves', 'Continuous integration: every change is tested before it goes live.', 'Wire the start lights'),
  s('secret', 'The holdout set', 'Why you keep some test cases away, and use them only rarely.', 'Catch the car that learned the track by heart'),
  s('slowest', 'Latency', 'How long people wait: the median, p95, and the first word.', 'Race four real models'),
  s('fuel', 'Costs', 'What one answer costs, and what makes it cheaper.', 'A whole season with one tank'),
  s('tradeoff', 'Good, fast or cheap?', 'There’s no best model, only the best one for a job.', 'The right car for five races'),
  s('tower', 'Monitoring', 'Watch the app after it’s live: samples, complaints, slow change.', 'One night in the tower'),
  s('blackbox', 'Learn from incidents', 'A review without blame, and a new test at the end.', 'Follow the chain back to the real cause'),
  s('paddock', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
].map((x) => (BUILT.includes(x.id) ? x : { ...x, soon: true }));
