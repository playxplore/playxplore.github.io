// The levels of the course "Context engineering". Each one's page is js/context/<id>/page.js. The plan: plans/context.md
// Ids must not be used by another course: progress is saved by id. soon: not built yet.
const BUILT = ['onlysees', 'budget', 'toomuch', 'whatfirst', 'rightlevel', 'sections', 'samples', 'toolroom', 'ondemand', 'filters', 'skillbook', 'shorter', 'history', 'scratchpad', 'remember', 'outdated', 'clearing', 'compaction', 'rightmoment', 'ownroom', 'prefix', 'fourways', 'doesithelp'];
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Raunak', teaches, games, ...(BUILT.includes(id) ? {} : { soon: true }) });
export const STATIONS = [
  s('onlysees', 'What is context engineering?', 'Choose everything a model gets to read, not only the question.', 'Choose the context, and see what a real model answers'),
  s('budget', 'The context window and its budget', 'The window has a limit, and everything shares it, the answer too.', 'Share out the budget while a conversation grows'),
  s('toomuch', 'Context rot', 'More text can make answers worse, above all text that’s similar but wrong.', 'Remove pieces until the answer is right'),
  s('whatfirst', 'Order: what stands where', 'Why the place of a fact in a long text can matter.', 'Move one important fact through a long text'),
  s('rightlevel', 'The system prompt', 'Clear enough to guide the model, open enough for surprises.', 'Set a system prompt between rigid and vague'),
  s('sections', 'Sections, and text you can’t trust', 'Keep instructions, data and the question apart.', 'Turn one lump of text into a clear prompt'),
  s('samples', 'Examples', 'A few good examples often show more than many rules.', 'Choose three examples out of nine'),
  s('toolroom', 'Tools need room too', 'Every tool takes up context, and too many make the choice harder.', 'Tidy up 24 tools until the model picks the right one'),
  s('ondemand', 'Load it when it’s needed', 'Keep a reference, and load the content when a step needs it.', 'You have a few steps. Which file do you open?'),
  s('filters', 'Dynamic filters', 'Code decides what enters the context, before the model sees it.', 'Set filters that work for three different customers'),
  s('skillbook', 'Instructions only when needed', 'A short list first, and the full text for the task at hand.', 'Take a prompt of 30 pages apart'),
  s('shorter', 'Short tool results', 'A tool returns what the step needs, not everything it has.', 'Build the filter for a tool’s answer'),
  s('history', 'The history of a conversation', 'A model remembers nothing between two calls.', 'Decide what goes out when a conversation gets long'),
  s('scratchpad', 'Notes outside the window', 'An agent writes down its plan, and reads it again.', 'Three interruptions, and only your notes are left'),
  s('remember', 'What’s worth remembering', 'What belongs in long-term memory, and what doesn’t.', 'Choose what to save on a day with 20 messages'),
  s('outdated', 'Finding, correcting, forgetting', 'Find the right entry, and get rid of the outdated one.', 'Tidy up a memory that contradicts itself'),
  s('clearing', 'Clearing old tool results', 'Raw results go, and a trace of the call stays.', 'Clear the right results at the right moment'),
  s('compaction', 'Compaction', 'A long history becomes a short summary.', 'Write the summary, and a real model works on with it'),
  s('rightmoment', 'When to compact', 'Too early loses details, too late leaves no room.', 'Set the threshold, and watch the work run'),
  s('ownroom', 'Subagents: a context of their own', 'A side task gets its own context, and only its result comes back.', 'Give out side tasks'),
  s('prefix', 'Prompt caching', 'If the beginning stays the same, it’s cheaper and faster.', 'Put the parts of a prompt in order'),
  s('fourways', 'When context fails', 'Four ways in which a context goes wrong, and how to find them.', 'Repair four real runs'),
  s('doesithelp', 'Does it help?', 'Leave out one piece at a time, and measure.', 'Find the three parts that don’t help'),
  s('finalrole', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
];
