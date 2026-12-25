// The levels of the course "LangChain & LangGraph". Each one's page is js/news/<id>/page.js. The plan: plans/langgraph.md
// Ids must not be used by another course: progress is saved by id. soon: not built yet.
const BUILT = ['needit', 'writers', 'labels', 'puppet', 'frame', 'proofers', 'folder', 'tubes', 'column', 'bell', 'runners', 'redraft', 'carbon', 'signature', 'backcopy', 'badline', 'archive', 'ticker', 'sportsdesk', 'leader', 'backlight', 'presscard'];
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Raunak', teaches, games, ...(BUILT.includes(id) ? {} : { soon: true }) });
export const STATIONS = [
  s('needit', 'LangChain or LangGraph?', 'What the two libraries do, how they differ, and when you need neither.', 'Four jobs come in: choose the smallest tool that does each one'),
  s('writers', 'Models and messages', 'How you call any language model, and why it forgets everything.', 'Choose the messages a model gets, and read its real answers'),
  s('labels', 'Give a model tools', 'How a model can use your functions, and why the description matters.', 'Write tool descriptions, and see which tool a real model calls'),
  s('puppet', 'Build an agent', 'A model, some tools and a loop: that’s an agent.', 'Put an agent together and run it ten times'),
  s('frame', 'Structured output', 'Get fields a program can read, instead of free text.', 'Set the rules for each field, then see what the model fills in'),
  s('proofers', 'Middleware', 'Your own code before and after every call to the model.', 'Choose the middleware and its order, then messages come in'),
  s('folder', 'State', 'The data that all steps of your app share.', 'Decide what each step returns, so that the last one has what it needs'),
  s('tubes', 'Nodes and edges', 'Steps, connections, and an if that chooses the way.', 'Connect the nodes, and the real LangGraph runs your graph'),
  s('column', 'Reducers', 'What happens when two steps write to the same field.', 'Cause the real error, then repair it with a reducer'),
  s('bell', 'Steps in parallel', 'Which steps run at the same time, and who has to wait.', 'Finish the work in as few rounds as possible'),
  s('runners', 'One worker per item', 'Send starts as many workers as your list has entries.', 'Nobody knows how many items will come: start one worker for each'),
  s('redraft', 'Loops that stop', 'Repeat a step until the result is good, but not forever.', 'Build a loop with a way out'),
  s('carbon', 'Checkpoints', 'LangGraph saves after every step, so a crash costs almost nothing.', 'Crash the app whenever you like, then let it go on'),
  s('signature', 'Ask a person first', 'Stop in the middle, wait for a yes, and go on.', 'Why did the reader get two letters?'),
  s('backcopy', 'Go back in time', 'Look at every saved step, and go on from an older one.', 'Find the step that went wrong, and change it'),
  s('badline', 'Errors and retries', 'Try again, give up in time, and have a plan B.', 'Set up every step for one stormy night'),
  s('archive', 'Memory that lasts', 'What an app should still know in the next conversation.', 'Decide what belongs in the state and what in the store'),
  s('ticker', 'Streaming', 'Show results while the app is still working.', 'Choose what people see on the screen'),
  s('sportsdesk', 'A graph in a graph', 'Build a small graph once, and use it as one step in others.', 'Build one small graph and use it three times'),
  s('leader', 'Several agents', 'Four ways for agents to work together, and what each costs.', 'Same question, four ways: count the calls to the model'),
  s('backlight', 'Tracing and testing', 'See every step of a run, and test one step alone.', 'Find the step that went wrong'),
  s('presscard', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
];
