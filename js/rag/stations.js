// The stations of the course "How RAG works". Each one's page is js/rag/<id>.js, like in the first course.
// soon: not built yet. Take it out when the station is ready. Ids must not be used by another course: progress is saved by id.
// Shared file: tell the other person in Slack before you change it.
export const STATIONS = [
  { id: 'memory', name: 'The problem', owner: 'Raunak', teaches: 'A language model only knows what it read in training. Ask about anything else, and it may make something up.', games: ['Hand the model the right page'] },
  { id: 'recipe', soon: true, name: 'The recipe', owner: 'Both', teaches: 'Search first, then answer. Three steps: find the right page, add it to the question, write the answer.', games: ['Build the pipeline out of three machines, and switch it on'] },
  { id: 'chunks', soon: true, name: 'Chunks', owner: 'Both', teaches: 'Long documents are cut into pieces. Too big and the answer drowns, too small and it falls apart.', games: ['Cut the handbook, and see which answers survive'] },
  { id: 'vectors', soon: true, name: 'Meaning as numbers', owner: 'Both', teaches: 'Every piece becomes a list of 384 numbers, so that a computer can compare what texts mean.', games: ['Hang questions next to the pages they belong to'] },
  { id: 'index', soon: true, name: 'The index', owner: 'Both', teaches: 'All those lists go into a store that finds neighbours fast, even among millions.', games: ['Find the nearest page without looking at all of them'] },
  { id: 'search', soon: true, name: 'Search', owner: 'Both', teaches: 'The question becomes numbers too, and the closest pieces come back. How many should you take?', games: ['Throw a net: catch the right pages, and as little else as you can'] },
  { id: 'keywords', soon: true, name: 'Words and meaning', owner: 'Both', teaches: 'Sometimes the exact word counts, sometimes the meaning. Good systems search for both.', games: ['Mix two searches until every question finds its page'] },
  { id: 'rerank', soon: true, name: 'A second look', owner: 'Both', teaches: 'The first search is fast but rough. A second model reads the best few again and puts them in order.', games: ['Beat the search: sort its results better than it did'] },
  { id: 'augment', soon: true, name: 'The prompt', owner: 'Both', teaches: 'The pages and the question go to the model together, with clear rules, and there’s only so much room.', games: ['Pack the prompt: what goes in, and in which order?'] },
  { id: 'answer', soon: true, name: 'The answer', owner: 'Both', teaches: 'The model writes from the pages and says where each fact comes from. If it isn’t there, it should say so.', games: ['Tie every sentence of an answer to its source'] },
  { id: 'checks', soon: true, name: 'When it goes wrong', owner: 'Both', teaches: 'Wrong page, old page, or a right page and a wrong answer: how to find the broken step.', games: ['Repair five broken RAG systems'] },
  { id: 'exam', soon: true, name: 'The interview', owner: 'Both', teaches: 'A practice job interview about everything above, and a final boss behind it.', games: ['New questions every time', 'Final boss: build a RAG system that answers for a whole island'] },
];
