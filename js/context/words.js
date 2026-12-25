// New words of the course "Context engineering", in plain language: [name, what it means, an everyday comparison]
import { addWords } from '../lib/glossary.js';

addWords({
  'llm context': ['Context', 'All the text that a model gets for one answer: instructions, facts, earlier messages and the question. It knows this text and its training, and nothing else.', 'Like the papers on your desk during a phone call.'],
  'context window': ['Context window', 'The most text that a model can take in at once, counted in tokens. Its own answer counts too.', 'Like a desk: when it’s full, something has to go before something new fits.'],
  'context engineering': ['Context engineering', 'Choosing and maintaining everything that a model gets to read at each step, so that it has what it needs and as little else as possible.', 'Like packing a bag for one certain trip.'],
  'prompt engineering': ['Prompt engineering', 'Writing good instructions for a model. It’s one part of context engineering.', 'Like explaining a job clearly to a new colleague.'],
  'system prompt': ['System prompt', 'Instructions that your app puts at the beginning: what the job is and which rules count. The people who use the app usually don’t see them.', 'Like the briefing before a shift.'],
  'context token': ['Token', 'A piece of text, often a word or a part of one. Models read, count and charge in tokens.', 'Like syllables, only cut a little differently.'],
});
