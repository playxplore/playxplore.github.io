// The levels of the course "How AI agents work". Each one's page is js/agents/<id>.js, like in the other courses.
// Ids must not be used by another course: progress is saved by id. soon: not built yet.
const BUILT = ['agent', 'loop', 'goal', 'stop', 'context', 'logbook', 'plan', 'proof', 'team', 'freedom', 'wrong', 'rate', 'hired'];
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Ghanshyam', teaches, games });
export const STATIONS = [
  s('agent', 'What is an agent?', 'A chatbot answers. An agent decides what to do next, does it, and looks at what happened.', 'Who decides the next step? Sort what you see'),
  s('loop', 'Look, think, act', 'Every agent runs in the same small circle, again and again.', 'Be the agent and bring the rover over the first ice'),
  s('goal', 'A goal it can check', '“Take care of Station 4” is a wish. A goal says how you can tell that it’s done.', 'Mend the orders until the agent does what you meant'),
  s('stop', 'When to stop', 'Done, stuck, or out of battery: an agent needs a reason to end.', 'Set the limits, then send ten rovers out'),
  s('context', 'What it can keep in mind', 'An AI only knows what’s in front of it right now, and there isn’t room for everything.', 'Pack the text for the next step'),
  s('logbook', 'Memory', 'What isn’t written down is gone tomorrow.', 'Write the notes that save the second trip'),
  s('plan', 'Making a plan', 'A plan puts the steps in order. A good one can change on the way.', 'Order the jobs, then news comes in from the ice'),
  s('proof', 'Is it really done?', '“Done!” is only a sentence. An agent has to look for proof.', 'Believe it or check it?'),
  s('team', 'More than one agent', 'Two rovers can be faster than one. They can also get in each other’s way.', 'Share out the work among three rovers'),
  s('freedom', 'How much freedom?', 'What may it do alone, and when does it have to ask a person?', 'Draw the line between “just do it” and “ask first”'),
  s('wrong', 'When agents go wrong', 'Small mistakes add up over many steps. The record shows where it began.', 'Read the record and find the first mistake'),
  s('rate', 'How good is it?', 'One good trip proves nothing. Send it out a hundred times.', 'Two agents, a hundred trips: which one do you take?'),
  s('hired', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
].map((x) => (BUILT.includes(x.id) ? x : { ...x, soon: true }));
