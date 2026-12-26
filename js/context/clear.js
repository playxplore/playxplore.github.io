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
};
