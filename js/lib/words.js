// The words of stations 5 to 8. Every one of these stations loads all of them, so any page works when it's opened first.
import { addWords } from './glossary.js';

addWords({
  // position
  position: ['Position', 'Where a word stands in the text: first, second, third, and so on.', 'Like the seat number on a train ticket.'],
  'position numbers': ['Position numbers', 'A list of numbers for each place in the text. The model adds it to the word’s own numbers. In GPT-2 each list has 768 numbers, and they were learned in training.', 'Like a stamp on each page, so a dropped pile can be sorted again.'],
  // attention
  attention: ['Attention', 'The step where each word looks at the words before it, decides how much each one matters, and takes in information from them.', 'Like listening at a party: many people talk, and you tune in to the one who matters to you.'],
  query: ['Query', 'A list of numbers that says what a word is looking for.', 'Like the question you ask in a library.'],
  key: ['Key', 'A list of numbers that says what a word has to offer. It’s compared with the query.', 'Like the label on the back of a book.'],
  value: ['Value', 'A list of numbers with the information a word passes on, if another word looks at it.', 'Like what’s written inside the book.'],
  mask: ['Mask', 'The rule that a word can’t look at the words after it. Those scores are blocked.', 'Like covering the answers while you practise.'],
  // heads
  head: ['Head', 'One attention, with its own queries, keys and values. GPT-2 small has 12 on each of its 12 floors, so 144 in total.', 'Like one weaver at a loom where twelve work side by side.'],
  floor: ['Floor (layer)', 'One round of work inside the model. The text goes through GPT-2 small’s 12 floors, one after another. The usual word is “layer”.', 'Like the floors of a building: you pass each one on the way up.'],
  // block
  block: ['Block', 'Attention, then a small network, with shortcuts and normalising around them. GPT-2 small stacks 12 of them.', 'Like one floor of a building, with the same rooms on every floor.'],
  'feed-forward': ['Feed-forward network', 'A small network that works on each word by itself, after attention has collected information. It holds most of the numbers in a block.', 'Like going back to your desk after a meeting, to think about what you heard.'],
  shortcut: ['Shortcut (residual connection)', 'A path past a part of the block. The part’s result is added to what was already there, instead of replacing it.', 'Like writing notes in the margin, instead of writing a new page.'],
  normalising: ['Normalising (layer norm)', 'Bringing the numbers back to a similar size before each part works with them.', 'Like turning a microphone to the right volume before each speaker.'],
});
