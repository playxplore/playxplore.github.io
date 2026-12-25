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
};
