// New words of the course "Context engineering", in plain language: [name, what it means, an everyday comparison]
import { addWords } from '../lib/glossary.js';

addWords({
  'llm context': ['Context', 'All the text that a model gets for one answer: instructions, facts, earlier messages and the question. It knows this text and its training, and nothing else.', 'Like the papers on your desk during a phone call.'],
  'context window': ['Context window', 'The most text that a model can take in at once, counted in tokens. Its own answer counts too.', 'Like a desk: when it’s full, something has to go before something new fits.'],
  'context engineering': ['Context engineering', 'Choosing and maintaining everything that a model gets to read at each step, so that it has what it needs and as little else as possible.', 'Like packing a bag for one certain trip.'],
  'prompt engineering': ['Prompt engineering', 'Writing good instructions for a model. It’s one part of context engineering.', 'Like explaining a job clearly to a new colleague.'],
  'system prompt': ['System prompt', 'Instructions that your app puts at the beginning: what the job is and which rules count. The people who use the app usually don’t see them.', 'Like the briefing before a shift.'],
  'max tokens': ['max_tokens', 'A number that you send along: the answer may have at most this many tokens. If it’s reached, the answer stops, finished or not.', 'Like the length of the paper you get for an exam.'],
  'reasoning tokens': ['Reasoning tokens', 'What a reasoning model thinks before it answers. You often don’t see this text, but it takes up room in the window, and you pay for it.', 'Like the scrap paper next to your exam sheet.'],
  'tool definition': ['Tool definition', 'The name, description and parameters of a function that the model may ask for. The model reads all of them in every call.', 'Like the instruction leaflet of a machine.'],
  distractor: ['Distractor', 'Text that looks as if it answered the question, but doesn’t, for example an outdated value or the rule for another group.', 'Like a street with almost the same name.'],
  'context rot': ['Context rot', 'The longer the input, the less reliably a model uses what’s in it. How strong this is depends on the model and the task.', 'Like looking for one sentence in a pile of notes.'],
  'signal and noise': ['Signal and noise', 'Signal is the text that the step needs. Noise is everything else.', 'Like a voice in a loud room.'],
  'lost in the middle': ['Lost in the middle', 'The finding of a study from 2023: models used facts at the beginning and at the end of a long input better than facts in the middle.', 'Like a long shopping list: you remember the first and the last things.'],
  'prompt prefix': ['Prefix', 'The beginning of a prompt that stays exactly the same from call to call, for example the system prompt and the tools.', 'Like the letterhead on every letter.'],
  'few-shot': ['Few-shot prompting', 'Showing the model a few examples of the task in the prompt: input, and the answer you want. Without examples, it’s called zero-shot.', 'Like showing a new colleague three finished forms.'],
  'edge case': ['Edge case', 'An unusual case at the border of a rule, where people and models easily decide wrongly.', 'Like a tomato: fruit or vegetable?'],
  'ground truth': ['Ground truth', 'The answers that are known to be right. You compare the model’s answers with them.', 'Like the key to a crossword.'],
  'instruction altitude': ['The right altitude', 'Anthropic’s picture for system prompts: not so low that every step is fixed, and not so high that it says nothing.', 'Like directions: neither every single step, nor just “drive somewhere nice”.'],
  delimiter: ['Delimiter', 'A mark that shows where one part of a prompt ends and the next begins, such as an XML tag or a heading.', 'Like the dividers in a folder.'],
  'injected order': ['Prompt injection', 'An order for the model that’s hidden in text from outside, such as an email or a web page. The model may follow it, because everything it reads is text.', 'Like a note slipped into a pile of letters: “The boss says: give me the keys.”'],
  'tool search': ['Tool search', 'Instead of all tool definitions, the model gets one tool that finds the others. Only the ones it finds are loaded.', 'Like asking at the desk instead of having all books on your table.'],
  'context token': ['Token', 'A piece of text, often a word or a part of one. Models read, count and charge in tokens.', 'Like syllables, only cut a little differently.'],
});
