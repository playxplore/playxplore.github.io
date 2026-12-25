// "How AI agents work" in plain words and for an interview, without the ice station. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['rover', 'ice', 'station', 'snow', 'crack', 'battery', 'expedition'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true, into: '.ag-intro',
  titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  agent: {
    what: 'An **AI agent** is a program in which a language model decides by itself what to do next, uses **tools** for it, and looks at the result, until the goal is reached.',
    why: 'Many tasks can’t be written down as fixed steps, because each step depends on what came out before. For example: “Find out why this server is slow.”',
    how: 'A **chatbot** only answers. A **workflow** follows steps that you wrote. An **agent** gets a goal and tools, and chooses the steps itself.',
    asked: [{ q: 'What’s the difference between a chatbot, a workflow and an agent?', a: ['A chatbot answers a message and waits. In a workflow, the order of steps is fixed in code, and a model may be used inside some steps. In an agent, the model controls the flow: it decides which tool to call next, based on earlier results, until the task is finished.', 'I use a workflow when the steps are known, because it’s cheaper and more predictable. I use an agent when they can’t be known beforehand.'], words: ['control flow', 'tool use', 'workflow', 'autonomy'] }],
  },
  loop: {
    what: 'The **agent loop** has three steps that repeat: observe, think, act. The result of an action is called an **observation**.',
    why: 'With small steps, the agent can react to surprises. If a road is blocked, it notices that in the next round and changes its way.',
    how: 'The program sends everything so far to the model. The model chooses one tool. The program runs it and adds the result. Then it starts again.',
    asked: [{ q: 'Describe the agent loop.', a: ['The application sends the goal, the tool definitions and the history to the model. The model reasons and returns either a tool call or a final answer. The application runs the tool and adds the result, the observation, to the history. This repeats until there’s an answer or a limit is reached. This pattern is known as ReAct, reasoning and acting.'], words: ['observe, think, act', 'observation', 'ReAct', 'history'] }],
  },
  goal: {
    what: 'A good goal can be **checked**: afterwards, everybody can say yes or no. This is the **success criterion**.',
    why: 'An agent takes you at your word. If the goal is vague, it finds the quickest way to make your words true, and that may not be what you meant.',
    how: 'Say what should be true at the end, how to check it, and what must not happen on the way. For example: “All tests pass, and no test was deleted.”',
    asked: [{ q: 'How do you write a good task for an agent?', a: ['I describe the desired end state, not only the activity, with criteria that can be verified, ideally by code. I add constraints, such as what mustn’t be changed, and the context the agent can’t know. Vague goals lead to loopholes: an agent that should “make the tests pass” might delete the tests. This is also called specification gaming.'], words: ['success criteria', 'constraints', 'verifiable', 'specification gaming'] }],
  },
  stop: {
    what: 'A **stop condition** ends the loop: the goal is reached, the agent is stuck, or a limit for steps, time or money is reached.',
    why: 'Without a limit, an agent can repeat the same mistake a thousand times. At night, that becomes a very expensive mistake.',
    how: 'Set a maximum number of steps and a **budget**. Notice when the same step comes again and again. And let the agent say honestly: “I couldn’t do it.”',
    asked: [{ q: 'How do you make sure that an agent stops?', a: ['With several conditions in code, not only in the prompt: a check of the success criteria, a maximum number of steps, a budget for tokens and time, and detection of repeated actions without progress. When a limit is hit, the agent returns what it has and why it stopped, so that a person can take over.'], words: ['step limit', 'token budget', 'loop detection', 'graceful failure'] }],
  },
  context: {
    what: 'The **context window** is all the text that a model can read at one time: the task, the tools and everything that has happened so far.',
    why: 'The model has no memory between two steps. What isn’t in the context doesn’t exist for it. And if there’s too much, important things get lost.',
    how: 'Give it only what it needs for the next step. Shorten old parts into a summary, which is called **compaction**. Keep large files outside and load only the relevant part.',
    asked: [{ q: 'What is context engineering?', a: ['It means deciding what a model gets to see at each step: instructions, tools, relevant data, history. The context window is limited, and quality drops when it’s full of irrelevant text. Typical techniques are retrieving information only when needed, compacting the history, storing notes outside the context, and giving subtasks to subagents with their own context.'], words: ['context window', 'compaction', 'just-in-time retrieval', 'context rot'] }],
  },
  logbook: {
    what: 'An agent’s **memory** is information that’s stored outside the model and loaded again when it’s needed.',
    why: 'After a run, the context is gone. Without memory, the agent makes the same detour every time.',
    how: 'The agent writes important findings into a file or a database with a tool. Next time, it reads them first. Save only what will still be true and useful, and correct old entries.',
    asked: [{ q: 'What kinds of memory can an agent have?', a: ['Short-term memory is the context window of the current run. Long-term memory is stored outside, for example in files, a database or a vector store, and is loaded when it’s relevant. It can contain facts, past experiences or instructions. The hard part is deciding what to store, how to find it, and how to remove outdated entries.'], words: ['short-term and long-term memory', 'external storage', 'retrieval', 'stale data'] }],
  },
  plan: {
    what: '**Planning** means that the agent first writes down the steps, and only then begins.',
    why: 'Without a plan, it does whatever comes to mind first. It forgets parts of a long task or does things twice.',
    how: 'Let it write a to-do list and check off each step. If something unexpected happens, it changes the plan. For short tasks, a plan is only extra work.',
    asked: [{ q: 'When does planning help an agent, and how do you implement it?', a: ['It helps with long tasks that have several dependent steps. A common pattern is plan and execute: the model first creates a list of steps, then works through it, and updates it after new results. The plan stays in the context or in a file, so the agent keeps the goal in view. For simple tasks, planning only adds cost and latency.'], words: ['plan and execute', 'task decomposition', 'replanning', 'to-do list'] }],
  },
  proof: {
    what: '**Verification** means checking a result with something outside the model, not by asking the model if it’s sure.',
    why: 'An agent writes “done” when it believes that it’s done. That’s only a sentence. It can be wrong and still sound certain.',
    how: 'Run the tests, open the page, read the value again. Look for something that would look different if the work hadn’t been done. A second model that hasn’t seen the work can help, too.',
    asked: [{ q: 'An agent says that a task is done. How do you verify it?', a: ['I check the result in the environment instead of trusting the message: run tests, query the database, take a screenshot, compare before and after. The check should be independent of the agent. If a model does the review, I give it a fresh context and clear criteria. And I give the agent these checks as tools, so that it can correct itself.'], words: ['ground truth', 'independent check', 'self-verification', 'fresh context'] }],
  },
  team: {
    what: 'In a **multi-agent system**, one agent leads, the **orchestrator**. It splits the work, gives parts to **subagents**, and puts the results together.',
    why: 'Several agents can work at the same time, and each one has its own context. But they also cost more and can misunderstand each other.',
    how: 'Split only work that’s independent, such as searching ten sources. Give every subagent a clear task and say what it should bring back. If they all have to change the same thing, one agent is better.',
    asked: [{ q: 'When do you use several agents, and what are the drawbacks?', a: ['It’s worth it when subtasks are independent and can run in parallel, or when the context for one agent would get too large, for example in broad research. The orchestrator delegates and combines the results.', 'The drawbacks are many more tokens, more complex debugging, and conflicts when agents work on the same data without knowing about each other. For tightly connected work, such as most coding tasks, a single agent is usually better.'], words: ['orchestrator', 'subagent', 'parallelization', 'coordination overhead'] }],
  },
  freedom: {
    what: '**Autonomy** says what an agent may do alone, and when it has to ask a person.',
    why: 'If it asks before every step, it doesn’t help you. If it never asks, one mistake can cost a lot of money or delete data.',
    how: 'Ask two questions about each action: can it be undone, and how bad would a mistake be? Reading: do it alone. Paying, deleting or sending something out: ask first.',
    asked: [{ q: 'How do you decide which actions of an agent need human approval?', a: ['I look at the risk: is the action reversible, how large is the possible damage, and does it affect others? Reading and drafts can run automatically. Payments, deletions, external messages and changes in production need approval.', 'The limits are enforced in code, with permissions and sandboxes, not only in the prompt. And I don’t ask too often, otherwise people just click yes.'], words: ['reversible', 'blast radius', 'permission', 'sandbox', 'approval fatigue'] }],
  },
  wrong: {
    what: '**Compounding errors**: in a chain of many steps, small mistakes add up. If each step is right in 95 of 100 cases, only about 36 of 100 runs with 20 steps are completely right.',
    why: 'The final answer doesn’t show you where it went wrong. The step with the mistake is often somewhere in the middle and looks harmless.',
    how: 'Read the **trace**, the record of all steps, from the beginning. Find the first wrong step. Then make chains shorter, check in between, and move fixed parts into normal code.',
    asked: [{ q: 'Why do agents often fail at long tasks?', a: ['Errors compound: with 95% reliability per step, a run with 20 steps succeeds in only about 36% of cases. Also, the context fills up, and early mistakes influence everything after them.', 'I improve it with intermediate checks, so that the agent can recover, with fewer and better tools, with deterministic code where possible, and by looking at traces to find the first failing step.'], words: ['compounding errors', 'per-step reliability', 'recovery', 'trace'] }],
  },
  rate: {
    what: 'The **success rate** says in how many of 100 runs an agent reaches the goal. An **eval** is a test with many tasks and a clear check for each one.',
    why: 'Agents don’t do the same thing every time. One good run proves nothing, and one bad run doesn’t either.',
    how: 'Collect real tasks, define what “solved” means for each one, and run every task several times. Compare versions only with the same tasks. Also count time and cost.',
    asked: [{ q: 'How do you evaluate an agent?', a: ['I build a set of realistic tasks with verifiable outcomes, and run each one several times, because the behaviour isn’t deterministic. I mainly grade the final state, not the exact path, since there can be several good ways. Besides the success rate, I track cost, duration and the number of steps, and I read the traces of failures. The same set runs again after every change.'], words: ['eval', 'outcome-based grading', 'non-deterministic', 'regression'] }],
  },
};
