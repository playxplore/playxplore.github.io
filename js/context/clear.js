// "Context engineering" in plain words and for an interview, without the theatre. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['stage', 'theatre', 'curtain', 'playbill', 'Lantern', 'Mira', 'actor', 'rope'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true, after: '.ce-bill', titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  onlysees: {
    what: 'The **context** is all the text that a language model gets for one answer. **Context engineering** means choosing this text: instructions, facts, earlier messages, and nothing that gets in the way.',
    why: 'A model knows two things: what it learned in training, and what’s in its context. Your orders, your rules and yesterday’s conversation aren’t in its training. If they’re missing, it often makes something up.',
    how: 'Before every call, your program collects what this step needs, for example from a database, and puts it together with the question. For the next step, it chooses again.',
    asked: [
      { q: 'What’s the difference between prompt engineering and context engineering?', a: ['Prompt engineering is about writing good instructions. Context engineering is about everything that enters the context window at each step: instructions, tools, examples, retrieved data, memory and history. So prompt engineering is one part of it.', 'In an agent, the right set of information changes with every step. That’s why I need a system that builds the context, not just one good text. The goal is the smallest set of tokens that still has everything the step needs.'], words: ['context window', 'system prompt', 'retrieved data', 'message history', 'tokens'] },
      { q: 'Your assistant gives a wrong price, although the model is good. Where do you look first?', a: ['I look at the exact context that the model got for this answer, not only at my template. Was the price in there at all? If not, the retrieval has to be fixed, because the model could only guess.', 'If it was there, I check whether something contradicts it, for example an outdated version of the same rule. I remove or correct that and run the same case several times, because one good answer can be luck.'], words: ['retrieval', 'hallucination', 'conflicting information', 'test cases'] },
    ],
  },
  budget: {
    what: 'The **context window** is the most text a model can take in at once, counted in **tokens**. Instructions, tools, data, history and the answer all share it.',
    why: 'If the input is too long, the request fails. If too little room is left, the answer stops in the middle. And every token costs time and money.',
    how: 'You plan a **token budget**: a share for each part, and room for the answer. Before you send a request, your program counts the tokens. If it’s too much, it shortens something.',
    asked: [
      { q: 'What counts towards the context window?', a: ['The system prompt, the tool definitions, all messages including tool results, and the output, including reasoning tokens. Cached tokens are cheaper, but they still take up room.', 'So I plan a budget for each part, reserve room for the answer, and count the tokens before sending. If the input alone is too long, the request is rejected. If the output reaches the limit, it’s cut off, so I check the stop reason.'], words: ['tokens', 'system prompt', 'tool definitions', 'max_tokens', 'stop reason'] },
      { q: 'Your chatbot works well at first, but after an hour its answers stop in the middle. Why?', a: ['The message history is sent again with every call, so the input grows until there’s hardly any room left for the output. I’d confirm that with the token usage and the stop reason in the logs.', 'Then I’d limit the history: remove old tool results, summarise older messages, and always keep a fixed amount for the answer. The trade-off is that details from the beginning can get lost, so important facts are stored separately.'], words: ['message history', 'token usage', 'compaction', 'token budget'] },
    ],
  },
  toomuch: {
    what: '**Context rot** means that a model uses its input less reliably the longer it gets. Text that’s similar to the right passage, but doesn’t answer the question, does extra harm. It’s called a **distractor**.',
    why: 'Windows have become huge, so it’s tempting to put everything in. That costs more, takes longer, and often makes the answers worse.',
    how: 'Keep the **signal** and remove the **noise**: only current, fitting text for this step. Then run the same test questions with more and with less context, and compare.',
    asked: [
      { q: 'Context windows are huge now. Why not just put everything in?', a: ['Because quality drops as the input grows, which is called context rot. Passages that are similar but irrelevant, so-called distractors, are especially harmful, for example an outdated version of the right document.', 'Long inputs also cost more and take longer. So I keep the context small and relevant, and I measure the effect on my own task, because models differ.'], words: ['context rot', 'distractor', 'signal and noise', 'latency', 'evaluation'] },
      { q: 'How would you test whether extra context helps or hurts?', a: ['I take a fixed set of questions with known answers and run them with different contexts: only the right passage, the right passage with irrelevant text, and the right passage with similar wrong passages. Each setting runs several times.', 'Then I compare how many answers are right, and also cost and response time. That tells me whether to improve the filtering or simply to retrieve less.'], words: ['test set', 'baseline', 'variance', 'retrieval'] },
    ],
  },
  whatfirst: {
    what: 'The **order** of a context is the sequence of its parts: system prompt, documents, history, question. The same text in another order can lead to different answers.',
    why: 'In a study from 2023, models found facts at the beginning and at the end of a long input better than in the middle. It’s called **lost in the middle**. How strong this is depends on the model and the task.',
    how: 'What stays the same comes first, long documents next, the question at the end. Repeat an important rule briefly near the end. Then test whether another order works better with your model.',
    asked: [
      { q: 'What does “lost in the middle” mean?', a: ['In a 2023 study, language models used information at the beginning and at the end of a long input better than information in the middle. Newer models are better at this, and the effect depends on the task.', 'I put stable instructions first, long documents before the question, and the question at the end. Then I test whether the order makes a difference with my model, instead of relying on the study.'], words: ['long context', 'position', 'prompt structure', 'evaluation'] },
      { q: 'In which order do you build a prompt, and why?', a: ['System prompt and tool definitions first, because they never change and can be cached. Then long documents, then the message history, and the current question at the very end.', 'If a rule tends to be ignored, I repeat it briefly after the documents. I keep the order the same in every call, so that results stay comparable.'], words: ['system prompt', 'prompt caching', 'prefix', 'recency'] },
    ],
  },
  rightlevel: {
    what: 'The **system prompt** is the text with your instructions at the beginning of the context. It says what the job is, how the result should look, and where the limits are.',
    why: 'Without limits, a model promises things or makes them up, just to be helpful. With rigid rules for every case, it fails as soon as somebody asks something unusual.',
    how: 'Find the **right altitude**: the goal and the limits in a few clear sentences, no list of if-then rules. Start short, read real answers, and add a sentence for each kind of mistake.',
    asked: [
      { q: 'What makes a good system prompt?', a: ['It says what the job is, what good results look like, and where the limits are. There are two typical mistakes: a long list of rigid if-then rules, or something as vague as “be helpful”.', 'I start short with a good model, look at real mistakes, and add an instruction for each kind of mistake. Rules that must never be broken belong in code, not only in the prompt.'], words: ['system prompt', 'right altitude', 'edge cases', 'guardrails', 'iteration'] },
      { q: 'Your system prompt has become very long, and the answers get worse. What do you do?', a: ['I look for contradictions and for instructions that solve a problem we no longer have. I remove them one at a time and run the same test cases, so I can see what each one really does.', 'Then I move rarely needed instructions out of the prompt and load them only for the matching tasks. Strict rules go into code.'], words: ['conflicting instructions', 'ablation', 'test cases', 'progressive disclosure'] },
    ],
  },
  sections: {
    what: '**Sections** divide a prompt into marked parts, for example with XML tags or headings: the task, your documents, the message. **Prompt injection** is an order for the model that’s hidden in text from outside.',
    why: 'For a model, everything it reads is text. Without clear borders, it can take a sentence from an email for an instruction from you.',
    how: 'Mark the parts clearly, and say that text from outside is data. That makes attacks rarer, but it doesn’t stop them. So your code limits what the model may do, and checks risky steps.',
    asked: [
      { q: 'How do you structure a long prompt?', a: ['In sections with clear markers, for example XML tags or Markdown headings: role, rules, documents, question. That way the model can tell instructions from data, and I can change one part without touching the others.', 'Text from outside, such as emails or web pages, goes into its own section, marked as data. That helps against prompt injection but doesn’t prevent it, so permissions still have to be enforced in code.'], words: ['delimiters', 'XML tags', 'Markdown', 'untrusted input'] },
      { q: 'How do you protect an assistant against prompt injection?', a: ['In layers. I separate untrusted text from instructions, but I assume that an attack gets through sometimes. So the assistant only gets the permissions it needs, every query is filtered by the logged-in user in code, and risky actions need a check or a human confirmation.', 'I also keep a set of known attacks and run it after every change of the prompt or the model.'], words: ['least privilege', 'untrusted data', 'human in the loop', 'red teaming'] },
    ],
  },
  samples: {
    what: '**Few-shot prompting** means putting a few finished examples into the prompt: an input, and exactly the answer you want.',
    why: 'Some things are hard to explain and easy to show, for example the form of an answer, or how a tricky case should be decided.',
    how: 'Choose three to five examples that are typical, right, and different from each other. Mark them clearly. Then test with new inputs whether they really help, because each one costs tokens in every call.',
    asked: [
      { q: 'How do you choose few-shot examples?', a: ['I take a few that are typical and different from each other, include the edge cases, and show exactly the format I want. If they’re too similar, the model copies details that have nothing to do with the task. If one is wrong, it may copy the mistake.', 'For many kinds of requests, I choose the examples at run time, by similarity. Each example costs tokens on every call, so I check on a test set whether it helps.'], words: ['few-shot', 'zero-shot', 'edge case', 'diversity', 'dynamic few-shot selection'] },
      { q: 'When would you use examples instead of more instructions?', a: ['When the pattern is easier to show than to describe: a format, a tone, or the border between two categories. I still write the general rule down, and the examples show the cases where it isn’t obvious.', 'If I need dozens of examples, I look for another way: retrieving the fitting ones, a clearer rule, structured output, or fine-tuning.'], words: ['instructions', 'classification', 'structured output', 'fine-tuning'] },
    ],
  },
  toolroom: {
    what: 'A **tool definition** tells the model about a function it may ask for: name, description, parameters. All definitions you send are part of the context.',
    why: 'They take up room and cost money in every call, even if no tool is used. And with many similar tools, the model picks the wrong one more often.',
    how: 'Merge overlapping tools, describe each one clearly, and load only what the task needs. With **tool search**, the model finds rarely used tools by itself when it needs them.',
    asked: [
      { q: 'Your agent has 80 tools and picks the wrong ones. What do you do?', a: ['First I look for overlaps, merge tools, and write clearer descriptions. Then I load only what the task needs, for example with tool search: the most used tools are always there, the others are found when needed.', 'That saves tokens and makes the choice easier. The price is an extra search step, and a tool that isn’t found can’t be used. I measure with a set of requests for which I know the right tool.'], words: ['tool definition', 'tool selection', 'tool search', 'overlap', 'evaluation'] },
      { q: 'What makes a good tool description?', a: ['It says what the tool does, what it returns, when to use it and when not, and what each parameter means, with an example of the format. The model can’t see the code, so the description is all it has.', 'I also return clear error messages, so that the model can correct a wrong call by itself.'], words: ['name', 'description', 'parameters', 'schema', 'error message'] },
    ],
  },
  ondemand: {
    what: 'With **just-in-time retrieval**, the context only has **references**, such as file names, links or search queries. The content is loaded when a step needs it.',
    why: 'Loading everything up front costs tokens in every call, hides the important parts, and the data can be out of date. Most requests need only a small part of it.',
    how: 'Load small facts that are always needed **up front**. For everything else, give the model names with one line about what’s inside, and a tool to open them. Your program checks that something was really loaded.',
    asked: [
      { q: 'Would you load everything up front, or on demand?', a: ['Up front is fast and simple, and it suits small things that are needed in nearly every call. On demand keeps the context small and the data fresh, but it takes extra steps, and the agent can search in the wrong place.', 'I usually combine them: the basic facts up front, and everything else through search or file tools. I decide by size, by how often it’s needed, and by how fast it changes.'], words: ['just-in-time retrieval', 'reference', 'latency', 'stale data', 'hybrid'] },
      { q: 'Your agent has a tool to read documents, but it answers without using it. What do you do?', a: ['A small model may treat a file name as if it had read the file, and make up the content. So I don’t only rely on the instruction. My program checks whether a document was loaded, and if not, it makes the model choose one first, or returns “I have to look that up”.', 'I also improve the names and descriptions of the documents, and I ask for a source in each answer, which my program compares with what was really loaded.'], words: ['hallucination', 'tool call', 'grounding', 'source', 'validation'] },
    ],
  },
  filters: {
    what: 'A **dynamic filter** is code that decides, for each request, which pieces of data enter the context: by permission, customer, date and relevance.',
    why: 'Similar or outdated entries lead to wrong answers. And what a model has read can get out, even if the prompt forbids it.',
    how: 'First come **hard filters** with yes or no: may this person see it, is it about this customer, is it still valid? Then a search ranks the rest, and only the best few stay (**top-k**). For that, every entry needs metadata.',
    asked: [
      { q: 'How do you make sure that only relevant facts reach the model?', a: ['I filter in steps. First come hard filters in code: permissions, the right customer, valid dates, the right language. Then I rank what’s left by relevance, keep the best few within a token budget, and remove duplicates.', 'Filters that are too strict lose the right fact, for example a general rule that belongs to no customer. So I also measure how often the needed entry gets through.'], words: ['metadata filter', 'access control', 'top-k', 'relevance', 'recall'] },
      { q: 'Some documents are confidential. Is it enough to tell the model not to reveal them?', a: ['No. A model can’t keep a secret that’s in its context, because other instructions, a trick or simple repetition can bring it out. A sentence in the prompt only makes that rarer.', 'I check permissions before retrieval, with the rights of the person who’s asking, not with the rights of the app. What this person may not see never enters the context.'], words: ['access control', 'permissions', 'prompt injection', 'data leak', 'least privilege'] },
    ],
  },
  skillbook: {
    what: '**Progressive disclosure** means that the model first sees a short list of instructions, each with a name and one line. It loads the full text only for the task at hand. **Agent Skills** work this way.',
    why: 'System prompts grow with every new case. Then every request pays for all of them, and rules for one case get in the way of another.',
    how: 'Keep what’s always true in the system prompt. Move the rest into separate sets of instructions with a label that says **when** they’re needed. The model or a **router** picks one, and your program loads it.',
    asked: [
      { q: 'Your system prompt has grown to 30 pages. What now?', a: ['I keep what’s always true, and move the rest into separate instructions, each with a name and a short description. The model, or a router in my code, loads the matching one for each task.', 'That keeps the context small and makes the parts easier to test. The descriptions have to be good, otherwise the right instructions are never loaded. So I test the selection with real requests.'], words: ['progressive disclosure', 'skill', 'router', 'description', 'evaluation'] },
      { q: 'What belongs in a file like CLAUDE.md or AGENTS.md, and what doesn’t?', a: ['Facts and rules that count in every session and that nobody can guess: commands, conventions, folders that must not be changed. It’s loaded every time, so each line has to be worth it.', 'Long steps for rare tasks go into a skill. What’s visible in the code gets deleted. And something that must never go wrong belongs in a check that runs automatically, because the file is only context, not a guarantee.'], words: ['always loaded', 'conventions', 'skill', 'hook', 'token cost'] },
    ],
  },
  shorter: {
    what: 'A **tool result** is what a tool returns to the model. A short one has only the fields and rows that the step needs, and it says so if something was cut.',
    why: 'The result goes into the context, and in an agent it’s sent again with every following step. A long result costs tokens each time and hides the one line that counts.',
    how: 'Return useful fields only, add **parameters** to filter with, and use **pagination** with a sensible limit. If something is missing, the result says how much, and how to get the rest.',
    asked: [
      { q: 'A tool returns 20,000 tokens of JSON. What do you do?', a: ['I change the tool so that it returns only the fields that are needed, with filters, page by page, and with a sensible limit. Large results go into a file, and the model gets a summary and the path.', 'The model can also filter the data with code before anything enters the context. And it has to be clear when something was cut, so that the model can ask for more instead of taking it for everything.'], words: ['pagination', 'filtering', 'truncation', 'token budget', 'file reference'] },
      { q: 'How do you write a good error message for a tool that a model uses?', a: ['It says what was wrong with this call and what to do next, for example the names that are allowed, or an example of the right date format. An error code or an empty list doesn’t help: an empty list even looks like a real answer.', 'Then the model can correct its call by itself. I also limit how often it may try, so that it doesn’t repeat the same mistake forever.'], words: ['actionable error', 'retry', 'validation', 'parameters', 'empty result'] },
    ],
  },
  history: {
    what: 'A language model is **stateless**: it remembers nothing between two calls. The application stores the **message history** and sends it again each time.',
    why: 'The history grows with every message. It costs more each time, fills the context window, and at some point has to be shortened. Then early details can get lost.',
    how: 'Send the last messages word for word (**sliding window**), replace older ones with a **summary**, and keep facts such as names, numbers and limits on a separate sheet that always goes along.',
    asked: [
      { q: 'How does a chatbot remember what I said before?', a: ['The model itself doesn’t. The application sends the previous messages again with every call. When it gets long, I can drop the oldest messages, which is called a sliding window, or summarise them.', 'A sliding window is simple and predictable, but it can lose an important early message, so I keep such facts separately.'], words: ['stateless', 'message history', 'sliding window', 'summary', 'token cost'] },
      { q: 'After 30 messages, your bot asks for the order number again. How do you fix that?', a: ['The number was in an early message that’s no longer sent. I extract facts like this when they come up, save them in the state of the conversation, and add them to the system prompt of each call.', 'Then I test with long conversations: I ask at the end about details from the beginning, and count how often the answer is right.'], words: ['conversation state', 'extraction', 'sliding window', 'regression test'] },
    ],
  },
  scratchpad: {
    what: '**Notes** (a scratchpad) are a text outside the context in which an agent keeps its goal, its progress and its decisions. It reads them again after an interruption.',
    why: 'Long tasks don’t fit into one context window. When the context is shortened or the program starts again, everything is gone that wasn’t written down.',
    how: 'The agent gets a tool to write a file. The notes have five parts: **goal, state, decisions with reasons, places, open questions**. Old entries are replaced, not added to. At a new start, the notes are read first.',
    asked: [
      { q: 'How does an agent stay on course over hundreds of steps?', a: ['It keeps structured notes outside the context: the goal, what’s done, what’s open, and decisions. It reads them again after a new start or a compaction. A to-do list that’s updated regularly also brings the goal back to the end of the context.', 'The notes have to be short and kept up to date, because wrong notes mislead the agent as well.'], words: ['scratchpad', 'to-do list', 'checkpoint', 'compaction', 'handover'] },
      { q: 'Your agent starts again after a crash and repeats finished work. What’s missing?', a: ['The state isn’t saved outside the process. I let the agent write its progress after each finished part, and at the start it reads this first and checks it against the real files or the database.', 'I also make steps repeatable without harm, so that doing one twice changes nothing.'], words: ['persistence', 'checkpoint', 'idempotent', 'state', 'resume'] },
    ],
  },
  remember: {
    what: '**Long-term memory** keeps information beyond one conversation, in a store outside the model. There are three kinds: facts (**semantic**), experiences (**episodic**) and ways of working (**procedural**).',
    why: 'Without it, users have to explain everything again. But if you save everything, guesses, passing details and private data come back at the wrong moment.',
    how: 'Save what’s still true later and changes an answer. Add the source, the date and whom it’s about. In the next conversation, load only the entries that fit.',
    asked: [
      { q: 'What would you store in long-term memory?', a: ['Things that are still true and useful later: stable facts and preferences, results of earlier tasks, and rules for how to work. They’re often called semantic, episodic and procedural memory.', 'I don’t store guesses, passing details or sensitive data without a reason and permission. Every entry gets its source and date, so that I can check it later.'], words: ['semantic memory', 'episodic memory', 'procedural memory', 'consent', 'provenance'] },
      { q: 'What’s the difference between long-term memory and RAG?', a: ['Technically, they’re similar: both search a store and load the hits into the context. RAG usually reads documents that already exist. Memory is written by the system itself, from conversations and tasks.', 'So memory needs rules for writing: what’s saved, how contradictions are solved, when something expires, and how it’s deleted.'], words: ['retrieval', 'write policy', 'documents', 'user-specific', 'expiry'] },
    ],
  },
  outdated: {
    what: '**Maintaining a memory** means finding the right entries, replacing outdated ones, keeping users apart, and deleting what has to go.',
    why: 'A memory that only grows contradicts itself. Somebody else’s entries, or planted ones (**memory poisoning**), lead to wrong answers in every later conversation.',
    how: 'Before saving, search for entries about the same topic, and **replace** them. Save the date and the source. Separate users with a filter in code. Text from outside may not write into the memory unchecked.',
    asked: [
      { q: 'What goes wrong with long-term memory?', a: ['Outdated or contradicting entries, irrelevant ones that get loaded anyway, and one user’s data ending up with another. So I replace entries instead of only adding new ones, store dates and sources, separate users strictly, and delete what’s expired or what a user wants removed.', 'Entries from untrusted text need special care, because a planted instruction would come back every time.'], words: ['stale data', 'conflict', 'user isolation', 'memory poisoning', 'expiry'] },
      { q: 'A user wants everything about them deleted. What do you have to think of?', a: ['Every entry needs an owner, so that I can find them all. Then I think of copies: the search index with the embeddings, caches, logs, notes of the agent, entries about other people that mention the user, and backups.', 'I test it: after the deletion, I search for the user again, and ask the assistant about them.'], words: ['right to erasure', 'vector index', 'backup', 'retention', 'data ownership'] },
    ],
  },
  clearing: {
    what: '**Tool result clearing** removes old tool results from the context. The calls stay visible, and a short note says that the result was removed.',
    why: 'In a long run, most of the context is raw text from tools that was needed once. It costs tokens in every step and makes the important parts harder to find.',
    how: 'From a threshold on, clear the old results and keep the latest ones. Leave a **note** in their place, so that the model knows it can call the tool again. Clear a lot at once, because each time breaks the **prompt cache**.',
    asked: [
      { q: 'What’s the safest first step when the context gets full?', a: ['Clearing old tool results. Once a result has been used, the raw text is rarely needed again. I keep the most recent ones and the record of the calls, and the data can be fetched again. It needs no extra model call.', 'But it changes an earlier part of the prompt, so everything after it has to be cached again. That’s why I clear a lot at once instead of a little each time.'], words: ['tool result clearing', 'placeholder', 'threshold', 'prompt cache', 'recent results'] },
      { q: 'After clearing, your agent suddenly makes things up. What happened?', a: ['Probably the results disappeared without a trace, so the model doesn’t know that something is missing, and fills the gap. I leave the call and a note in place: “removed, call the tool again if you need it”.', 'Results that can’t be fetched again are saved in the notes first, or their tool is excluded from clearing.'], words: ['hallucination', 'placeholder', 're-fetch', 'exclude tools', 'notes'] },
    ],
  },
  compaction: {
    what: '**Compaction** replaces the history so far with a summary. A fresh context begins with it, and the work goes on from there.',
    why: 'Long work doesn’t fit into one context window. And a very full context makes answers worse. But what’s missing in the summary, the agent no longer knows.',
    how: 'Tell the model what has to stay: the goal, **decisions with reasons**, the state, **exact values**, open problems and the next step. First make it complete (**recall**), then short (**precision**). Test it with questions about the time before.',
    asked: [
      { q: 'What has to stay in a compaction?', a: ['The goal and its limits, decisions with their reasons, the current state, open problems, exact values such as ids and paths, and the next steps. Raw output and repetitions can go.', 'I first make sure that nothing important is missing, and only then make it shorter. The danger is that something gets lost without anybody noticing, so I test with questions about the time before the compaction.'], words: ['summary', 'recall', 'precision', 'decisions', 'exact identifiers'] },
      { q: 'What’s the difference between clearing tool results and compaction?', a: ['Clearing removes raw text by a rule. It’s cheap, needs no model call, and the data can be fetched again. Compaction rewrites the whole history as a summary. It makes much more room, but it costs a model call and can lose details for good.', 'So I clear first, and compact only when that isn’t enough.'], words: ['rule-based', 'lossy', 'model call', 'threshold', 'order of measures'] },
    ],
  },
  rightmoment: {
    what: 'The **threshold** decides when a compaction happens: at a number of tokens, or when your program asks for it, for example at a break between two tasks.',
    why: 'Too early and too often loses details, because a summary is made from a summary. Too late leaves no room for the summary and the next step.',
    how: 'Set the threshold well **below the limit**. Keep the latest messages **word for word** and summarise only the older part. Prefer a **natural break**, and save important facts outside first.',
    asked: [
      { q: 'When and how do you trigger a compaction?', a: ['At a token threshold well below the limit, so that there’s room for the summary and the next step, or at a natural break between two tasks. I keep the latest messages word for word and summarise only the older part.', 'Important facts are saved outside first, and I keep the original record so that things can be looked up. Every further summary of a summary loses more, so I don’t do it too often.'], words: ['threshold', 'natural break', 'recent messages', 'lossy', 'original record'] },
      { q: 'After three hours, your agent has forgotten a rule from the beginning. Why?', a: ['It was probably lost in one of the compactions, because each summary was made from the last one. I check the summaries in the logs and look for the one in which it disappeared.', 'Rules that always count belong in the system prompt, and facts of the task in notes outside the context. Both are loaded again after each compaction, so no summary can lose them.'], words: ['repeated summarisation', 'system prompt', 'notes', 'tracing', 'drift'] },
    ],
  },
  ownroom: {
    what: 'A **subagent** is a second run of a model with a context window of its own. It gets one task, and only its **result** comes back to the main agent.',
    why: 'Reading and searching fill a context with text that’s needed only once. In a context of its own, this text doesn’t get in the way of the main work, and several subagents can work at the same time.',
    how: 'Give each subagent a clear task: the **goal**, **what to look for**, the **form** of the result, and the **limits**. It knows nothing else. The main agent puts the short results together.',
    asked: [
      { q: 'How do subagents help with context?', a: ['Each one works in its own context window. It can read a lot, and returns only a short result, so the main agent’s context stays clean. That suits research that can run side by side.', 'The price: more tokens in total, and details that aren’t in the result are lost. If the steps depend heavily on each other, one agent is often better.'], words: ['isolation', 'parallel', 'condensed result', 'token cost', 'dependencies'] },
      { q: 'What belongs in the task for a subagent?', a: ['The goal and what it’s for, exactly what to look for, the form and length of the result, and the limits: which sources and tools, what isn’t part of it, and what to do if something is missing. The subagent doesn’t know the conversation.', 'With a vague task, several subagents do the same thing twice, or bring back a nice text without the facts I need.'], words: ['objective', 'output format', 'boundaries', 'sources', 'duplicate work'] },
    ],
  },
  prefix: {
    what: '**Prompt caching** means: the provider keeps the beginning of a prompt that it has already read. If the next prompt begins with exactly the same text, the model goes on from there.',
    why: 'An application sends the same long beginning with every request: tools, system prompt, documents. Reading it again each time takes time and costs money. From the cache, it’s much **faster and cheaper**.',
    how: 'Put **stable parts first** and changing parts last. Append new messages, and don’t edit old ones. Mark the end of the stable part, and check in the **usage numbers** that the cache is really used.',
    asked: [
      { q: 'How do you arrange a prompt for caching?', a: ['The cache works on an unchanged beginning. So stable parts come first: tools, system prompt, fixed documents. Whatever changes comes last. A timestamp at the very top makes the cache useless.', 'New things are appended, and old ones aren’t edited. Clearing and compaction change earlier parts, so I do them rarely and thoroughly.'], words: ['prefix', 'cache hit', 'stable first', 'append-only', 'cache lifetime'] },
      { q: 'Your costs have doubled since the last release, but the number of requests is the same. What do you check?', a: ['I look at the usage numbers: how many tokens were read from the cache, and how many were written? If hardly anything is read from it anymore, something at the beginning of the prompt now changes with every request.', 'Typical causes are a date with seconds, a random id, tools in a changing order, or a system prompt with the user’s name in it. I compare two requests in a row and look for the first difference.'], words: ['cache read tokens', 'cache write tokens', 'usage', 'first difference', 'tool order'] },
    ],
  },
  fourways: {
    what: 'There are four typical ways in which a context fails: **poisoning** (a mistake stays in it and is repeated), **distraction** (too much history), **confusion** (things that don’t belong there are used) and **clash** (two parts contradict each other).',
    why: 'If you only look at the bad answer, you change the prompt by guessing. If you know the pattern, you know where to look and what to repair.',
    how: 'Look at the **exact context** the model got. Change **one thing**, run it again several times, and compare. Then repair the cause: the source of the wrong fact, the amount of history, the filter, or the contradiction.',
    asked: [
      { q: 'Your agent suddenly gives bad answers. How do you find out why?', a: ['I look at the exact context that the model got at that step, not only at my template. Then I ask: is the fact missing, is it wrong, does something contradict it, or is it buried?', 'I remove or replace one piece at a time and run it again. If the fact was missing, I fix the retrieval. If it was there and wasn’t used, I fix the order, the amount or the instruction.'], words: ['trace', 'poisoning', 'distraction', 'confusion', 'clash'] },
      { q: 'Should failed attempts stay in the context?', a: ['Usually yes, in short form. A failed call with its error message tells the model what doesn’t work, so it doesn’t try the same thing again.', 'A wrong fact is something else. It has to be corrected or removed, together with everything that was copied from it, because the model treats it as true.'], words: ['error message', 'repeated action', 'wrong fact', 'copies', 'correction'] },
    ],
  },
  doesithelp: {
    what: 'In an **ablation**, you leave out one part of the context at a time and measure what changes. It shows which parts really help.',
    why: 'Prompts grow: everybody adds a sentence, and nobody dares to take one out. Each part costs tokens with every request, and some have **no effect** or even do harm.',
    how: 'Collect fixed **test cases**. Run them with and without the part, **several times**, and compare quality, cost and time. If nothing gets worse, take the part out. After a change of model, measure again.',
    asked: [
      { q: 'How do you know that a piece of context is worth its tokens?', a: ['With a fixed set of test cases. I run it with and without the piece, several times, and compare quality, cost and time. If nothing gets worse, the piece goes.', 'I also check whether the necessary fact was in the context at all, because that separates retrieval mistakes from model mistakes. After a model change I measure again, because old workarounds may no longer be needed.'], words: ['ablation', 'test set', 'baseline', 'retrieval error', 'model change'] },
      { q: 'The new prompt got 9 out of 10, and the old one 8 out of 10. Is it better?', a: ['I can’t tell yet. With ten cases, one more right answer can be chance. I run more cases, repeat each of them, and look at how much the result jumps when nothing changes.', 'I also compare case by case: which ones got better, and which got worse? A new mistake in an important case can weigh more than two small improvements.'], words: ['sample size', 'variance', 'repeated runs', 'case by case', 'regression'] },
    ],
  },
};
