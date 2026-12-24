// The levels of the course "Evals & error analysis". Each one's page is js/evals/<id>/page.js.
// Ids must not be used by another course: progress is saved by id. soon: not built yet.
const BUILT = ['onelap', 'replay', 'crashes', 'worst', 'testtrack', 'scales', 'marshal', 'whochecks', 'luck', 'corner', 'greenlight', 'secret', 'slowest', 'fuel', 'tradeoff', 'tower', 'blackbox', 'paddock'];
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Raunak', teaches, games });
export const STATIONS = [
  s('onelap', 'One good lap', 'Why trying it three times proves nothing.', 'Bet on a car after three laps, then see a hundred'),
  s('replay', 'Watch the replay', 'Read real answers one by one, and note the first thing that went wrong.', 'Stop the replay where it goes wrong'),
  s('crashes', 'What kind of crash?', 'Turn many notes into a few kinds of failure, each with a name.', 'Tow the wrecks into the right garage'),
  s('worst', 'What do we fix first?', 'How often does it happen, and how bad is it?', 'One night, one mechanic: choose the repairs'),
  s('testtrack', 'The test track', 'Ordinary, rare and nasty cases, and where to get them.', 'Lay a track that finds every weak spot'),
  s('scales', 'On the scales', 'Checks in plain code: fast, cheap, and a little blind.', 'Set the gauges at the inspection'),
  s('marshal', 'The AI marshal', 'An AI as a judge: one clear question, pass or fail.', 'Write the marshal’s orders and watch the flags'),
  s('whochecks', 'Who checks the marshal?', 'Compare the judge with people: false alarms and misses.', 'Find out which marshal you can trust'),
  s('luck', 'Or just luck?', 'How sure is a score, and how many cases do you need?', 'Two cars: when can you be sure?'),
  s('corner', 'Which corner got slower?', 'Compare case by case, not only the average.', 'Find what the new engine broke'),
  s('greenlight', 'Five red lights', 'Tests that run by themselves with every change.', 'Wire the start lights'),
  s('secret', 'The secret track', 'Why some cases stay in a locked drawer.', 'Catch the car that learned the track by heart'),
  s('slowest', 'The slowest lap', 'The middle, the slow end, and the wait for the first word.', 'Race four real models'),
  s('fuel', 'Fuel', 'What one answer costs, and what makes it cheaper.', 'A whole season with one tank'),
  s('tradeoff', 'You can’t win everything', 'Good, fast, cheap: choose for each job.', 'The right car for five races'),
  s('tower', 'The control tower', 'Watch the real world after the start: samples, complaints, slow change.', 'One night in the tower'),
  s('blackbox', 'After the crash', 'A review without blame, and a new test at the end.', 'Follow the chain back to the real cause'),
  s('paddock', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
].map((x) => (BUILT.includes(x.id) ? x : { ...x, soon: true }));
