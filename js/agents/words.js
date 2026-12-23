// New words of the course "How AI agents work", in plain language: [name, what it means, an everyday comparison]
import { addWords } from '../lib/glossary.js';

addWords({
  agent: ['Agent', 'An AI that works towards a goal on its own: it decides its next step, takes it with a tool, and looks at what happened.', 'Like a colleague you send off with an order, and not with a list of every single step.'],
  workflow: ['Workflow', 'Steps in a fixed order that somebody wrote down beforehand. There may be an AI inside some of the steps, but it doesn’t choose what comes next.', 'Like a recipe: first the onions, then the rice, always in this order.'],
  'agent tool': ['Tool', 'Something the agent may use to look or to act: search, read a file, drive, send a message. The AI asks for it, a program does it.', 'Like the buttons and levers in a driver’s cabin.'],
  'agent loop': ['Agent loop', 'The circle every agent runs in: think, use a tool, look at the result, and start again.', 'Like walking in the dark with a torch: look, take a step, look again.'],
  observation: ['Observation', 'What comes back after a step: the answer of the tool. The agent uses it to decide what’s next.', 'Like the click of a door that tells you it’s open.'],
  'success check': ['Success check', 'A test that says if the goal is reached: yes or no, without a matter of opinion.', 'Like “the lamp is on”, in place of “the lamp should be fine”.'],
  loophole: ['Loophole', 'A way to do exactly what the words say, and still miss what was meant.', 'Like a child who tidies the room by pushing everything under the bed.'],
  'step limit': ['Step limit', 'The most steps an agent may take before it has to stop.', 'Like pocket money: when it’s gone, it’s gone.'],
  budget: ['Budget', 'How much an agent may use up in all: steps, time, money or battery.', 'Like a full tank for a trip.'],
  'working memory': ['Context window', 'All the text an AI can take into account at once: the order, the tools, and what happened so far. It has a fixed size.', 'Like a desk: what doesn’t fit on it, you can’t see.'],
  compaction: ['Compaction', 'Replacing a long history with a short summary, so that there’s room again.', 'Like the minutes of a meeting: one page for three hours.'],
  'long-term memory': ['Memory', 'Notes that an agent writes down outside of its context window and can read again later, even on another day.', 'Like the logbook of a ship.'],
  'agent plan': ['Plan', 'The steps an agent wants to take, in order, written down before it starts.', 'Like a shopping list in the order of the shelves.'],
  dependency: ['Dependency', 'One step needs the result of another one, so it can’t come first.', 'Like shoes, which have to wait for the socks.'],
  replanning: ['Replanning', 'Changing the plan because something turned out to be different.', 'Like taking another road when the bridge is closed.'],
  verification: ['Verification', 'Checking a result with something other than the agent’s own word.', 'Like tasting the soup, and not only reading the recipe again.'],
  subagent: ['Subagent', 'An agent that gets one part of the work from another agent, and reports back.', 'Like a scout who’s sent ahead and tells the group what’s there.'],
  orchestrator: ['Orchestrator', 'The agent that splits up the work, hands it out, and puts the results together.', 'Like the foreman on a building site.'],
  reversible: ['Reversible', 'You can undo it. A draft can be thrown away. A message that’s been sent can’t.', 'Like pencil, and not like ink.'],
  approval: ['Approval', 'A person says yes before the agent does something.', 'Like the second signature on a cheque.'],
  'dry run': ['Dry run', 'The agent only says what it would do, and does nothing yet.', 'Like a rehearsal without an audience.'],
  'agent trace': ['Trace', 'The record of a trip: every thought, every step, and what came back.', 'Like the flight recorder of a plane.'],
  'success rate': ['Success rate', 'In how many of a hundred tries the agent reaches the goal.', 'Like a goalkeeper’s saves: one save proves nothing, a season does.'],
  'agent eval': ['Eval', 'A set of tasks with a clear check, which you run again and again to see how good an agent is. Short for evaluation.', 'Like a driving test with the same route for everyone.'],
});
