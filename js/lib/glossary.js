// New words in plain language: [name, what it means, an everyday comparison]. Write [[term]] in any text to link one.
export const GLOSSARY = {
  'language model': ['Language model', 'A program that has seen a lot of text and has learned to guess which word comes next.', 'Like the word suggestions above your phone’s keyboard, but far bigger.'],
  transformer: ['Transformer', 'A design for language models from 2017. Each word can look directly at the words before it. Today’s well-known chatbots are built on it.', 'Like having the whole page in front of you, instead of remembering it.'],
  'gpt-2': ['GPT-2', 'A Transformer that OpenAI published in 2019. We use its smallest version, because anyone may download it and look inside.', 'Like an older car engine: small enough to take apart, and it works the same way.'],
  chance: ['Chance', 'How likely something is, from 0% (never) to 100% (certain).', 'Like the chance of rain in a weather forecast.'],
  vector: ['Vector', 'A list of numbers, like (0.2, −1.5, 3). With three numbers you can draw it as an arrow. GPT-2 gives every piece of text a list of 768.', 'Like directions to a treasure: 3 steps right, 1 up, 2 forward.'],
  'dot product': ['Dot product', 'A way to compare two lists of numbers: multiply them place by place, then add it all up. Arrows pointing the same way score high, opposite ways score below zero.', 'Like checking how much two people’s tastes agree, item by item.'],
  score: ['Score', 'A number for how well something fits. It can be any size, even below zero. Experts call it a logit.', 'Like points in a game before anyone works out who won.'],
  softmax: ['Softmax', 'A recipe that turns any scores into chances that are all above zero and add up to 100%. The highest score gets the biggest share.', 'Like sharing out a cake: everyone gets a slice, the biggest score gets the biggest slice.'],
  token: ['Token', 'One piece of text that GPT-2 reads: a whole word, part of a word, or a sign like a comma. GPT-2 knows 50,257 of them, and each has its own number.', 'Like Lego bricks: a few thousand shapes build anything.'],
  tokenizer: ['Tokenizer', 'The tool that cuts text into tokens before the model sees it, and swaps each token for its number.', 'Like the person at a cloakroom who swaps your coat for a numbered ticket.'],
  vocabulary: ['Vocabulary', 'The full list of tokens a model knows. GPT-2’s has 50,257, fixed before training.', 'Like the box of letter tiles in a board game: you can only build with what’s in the box.'],
  embedding: ['Embedding', 'The list of numbers a token is turned into, so the model can work with it. GPT-2 uses 768 numbers per token. Tokens used in similar ways get similar lists.', 'Like a map position: towns close together on the map have a lot in common.'],
  temperature: ['Temperature', 'A dial applied to the scores before softmax. Low makes the model pick its favourite almost every time; high spreads the chances out, so its text gets more surprising.', 'Like a cook who follows the recipe exactly when cold, and improvises more and more when warm.'],
  sampling: ['Sampling', 'Picking the next token at random, but following the chances: a token with 60% gets picked about 6 times in 10.', 'Like drawing a raffle ticket when some people bought more tickets than others.'],
  training: ['Training', 'Showing a model lots of text, letting it guess each next token, measuring how wrong it was, and nudging its numbers so it does a little better next time. Then again, millions of times.', 'Like learning to throw darts: throw, see how far off you were, adjust, throw again.'],
  parameter: ['Parameter', 'One of the numbers inside a model that training adjusts. GPT-2 small has about 124 million; our tiny model has 120,317.', 'Like one of thousands of little knobs on a mixing desk.'],
  loss: ['Loss', 'A number for how wrong the model’s guesses were. 0 would be perfect. Training tries to make it smaller.', 'Like your score in golf: lower is better.'],
  gradient: ['Gradient', 'For each parameter, which way and how steeply the loss goes up. Training steps the other way, downhill.', 'Like feeling the slope under your feet in the dark, to find the way down.'],
  'learning rate': ['Learning rate', 'How big each training step is. Too small and learning crawls; too big and it overshoots and never settles.', 'Like the size of your steps walking down a hill in fog.'],
  context: ['Context', 'All the text that comes before the gap. It’s what the model has to go on.', 'Like the start of a story you’re asked to finish.'],
};
// A station can bring its own words, so two people don't have to edit this file at once.
export const addWords = (words) => Object.assign(GLOSSARY, words);
export function wireGlossary() {
  const pop = document.getElementById('pop');
  let from = null;
  const close = () => { pop.hidden = true; from = null; };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.term');
    if (!b || b === from) return close();
    from = b;
    const [name, text, like] = GLOSSARY[b.dataset.term], strong = document.createElement('b'), em = document.createElement('i');
    strong.textContent = name; em.textContent = like;
    pop.replaceChildren(strong, text, em); pop.hidden = false;
    const r = b.getBoundingClientRect();
    pop.style.left = `${Math.max(12, Math.min(r.left, innerWidth - pop.offsetWidth - 12)) + scrollX}px`;
    pop.style.top = `${r.bottom + 8 + scrollY}px`;
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  addEventListener('hashchange', close);
}
