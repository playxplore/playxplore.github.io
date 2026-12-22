// New words of the RAG course, in plain language: [name, what it means, an everyday comparison]
import { addWords } from '../lib/glossary.js';

addWords({
  rag: ['RAG', 'Short for retrieval-augmented generation. First find the right text (retrieval), add it to the question (augmented), then let the model write the answer (generation).', 'Like an exam where you may look things up in the book.'],
  'llama 3.1': ['Llama 3.1', 'A language model that Meta published in 2024. We use the version with 8 billion parameters, made smaller so that it runs on a laptop.', 'Like a well-read guest who has never been to our island.'],
  'making things up': ['Making things up (hallucination)', 'When a model writes something false as if it were true. It isn’t lying: it only knows what text is likely, not what’s true.', 'Like someone who always answers confidently, even when they’re guessing.'],
  'training data': ['Training data', 'All the text a model has read while it learned. What isn’t in there, or came later, it can’t know.', 'Like the books you studied before the exam.'],
  prompt: ['Prompt', 'Everything the model gets to read before it answers: rules, pages and your question.', 'Like the sheet of paper you hand someone together with a task.'],
});
