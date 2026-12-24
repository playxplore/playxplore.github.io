// The levels of the course "LangChain & LangGraph". Each one's page is js/news/<id>/page.js. The plan: plans/langgraph.md
// Ids must not be used by another course: progress is saved by id. soon: not built yet.
const BUILT = ['needit', 'writers', 'labels', 'puppet', 'frame', 'proofers', 'folder', 'tubes', 'column', 'bell', 'runners', 'redraft', 'carbon', 'signature', 'backcopy', 'badline', 'archive', 'ticker', 'sportsdesk', 'leader', 'backlight', 'presscard'];
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Raunak', teaches, games, ...(BUILT.includes(id) ? {} : { soon: true }) });
export const STATIONS = [
  s('needit', 'Do you need it at all?', 'What LangChain, LangGraph, Deep Agents and LangSmith are for, and when plain code is enough.', 'Four jobs come in: choose the smallest kit that still does them'),
  s('writers', 'Swap the writer', 'The same code for every model.', 'Put another writer at the desk, and real models answer the same reader'),
  s('labels', 'Read the label', 'A plain function becomes a tool. The model only sees its label.', 'Write the labels on the drawers, and see which one a real model opens'),
  s('puppet', 'An agent in ten lines', 'Model, tools, instructions, and the loop that keeps them going.', 'Pin the puppet together, then turn the crank'),
  s('frame', 'It has to fit the frame', 'Get an answer in a fixed form, and know what happens if it doesn’t fit.', 'Set the type: only what fits the frame can be printed'),
  s('proofers', 'Past every desk', 'Checks before, around and after the model.', 'Put the desks in order, then a flood of letters comes in'),
  s('folder', 'The travelling folder', 'Every room sees everything and hands back only what changed.', 'Pack the folder so that the last room has what it needs'),
  s('tubes', 'Which tube?', 'Rooms, tubes, and switches that choose the way.', 'Lay the tubes, and the capsule shoots through them'),
  s('column', 'Two stories, one column', 'What happens if two rooms write to the same place at the same time.', 'Cause the real error, then repair it'),
  s('bell', 'When the bell rings', 'Who works together, and who has to wait.', 'Get the page done with the fewest strokes of the bell'),
  s('runners', 'One runner for each tip', 'One worker for each job, however many come.', 'Nobody knows how many tips will come: send out the runners'),
  s('redraft', 'Back to the desk', 'Going round again until it’s good, and knowing when to stop.', 'Save an article from going round for ever'),
  s('carbon', 'Carbon copies', 'A copy after every step, so that a crash costs you nothing.', 'Pull the plug whenever you like, then go on'),
  s('signature', 'Wait for the signature', 'Stop, ask a person, and go on hours later.', 'Why did the reader get two letters?'),
  s('backcopy', 'Go back to copy 3', 'Look at every step again, and try another way from there.', 'Find the copy where it went wrong, and change it'),
  s('badline', 'A bad line', 'Try again, give up in time, and never do harm twice.', 'Prepare every room for one stormy night'),
  s('archive', 'Folder or archive?', 'What only this case needs, and what everybody should remember.', 'Put every note in the right place'),
  s('ticker', 'News as it happens', 'Show people what’s going on while the app still works.', 'Choose what the crowd outside sees on the board'),
  s('sportsdesk', 'A room in the room', 'A small graph inside a big one.', 'Build one small desk and use it three times'),
  s('leader', 'Who runs the newsroom?', 'Four ways for several agents to work together, and what each costs.', 'Same story, four newsrooms: count the calls'),
  s('backlight', 'Hold it up to the light', 'See every step of a run, and test a single room.', 'Shine a lamp through the page and find the bad room'),
  s('presscard', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
];
