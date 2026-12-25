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
};
