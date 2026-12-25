// New words of the RAG course, in plain language: [name, what it means, an everyday comparison]
import { addWords } from '../lib/glossary.js';

addWords({
  rag: ['RAG', 'Short for retrieval-augmented generation. First find the right text (retrieval), add it to the question (augmented), then let the model write the answer (generation).', 'Like an exam where you may look things up in the book.'],
  'llama 3.1': ['Llama 3.1', 'A language model that Meta published in 2024. We use the version with 8 billion parameters, made smaller so that it runs on a laptop.', 'Like a well-read guest who has never been to our island.'],
  'making things up': ['Making things up (hallucination)', 'When a model writes something false as if it were true. It isn’t lying: it only knows what text is likely, not what’s true.', 'Like someone who always answers confidently, even when they’re guessing.'],
  'training data': ['Training data', 'All the text a model has read while it learned. What isn’t in there, or came later, it can’t know.', 'Like the books you studied before the exam.'],
  retriever: ['Retriever', 'The part that searches: it gets a question and brings back the pieces of text that fit best.', 'Like a librarian who fetches a few books for you.'],
  chunk: ['Chunk', 'A piece of a document, often a paragraph or two, that is stored and found on its own.', 'Like a recipe card instead of the whole cookbook.'],
  overlap: ['Overlap', 'Neighbouring pieces share a bit of text, so that a thought that crosses the cut stays whole in one of them.', 'Like roof tiles that lie a little over each other.'],
  context: ['Context', 'Everything around a sentence that you need to understand it. Also: all the text that a model gets to read at once.', 'Like knowing who “she” is in a story.'],
  'text embedding': ['Embedding', 'A list of numbers that stands for the meaning of a text. Texts that mean similar things get similar lists.', 'Like coordinates on a map of meaning.'],
  'small model': ['Embedding model', 'A small model that turns text into numbers. It doesn’t write anything. Ours is called all-MiniLM-L6-v2.', 'Like a librarian who gives every book a place on the shelf.'],
  similarity: ['Similarity', 'How close two lists of numbers are. 1 means they point the same way, around 0 means they have nothing to do with each other.', 'Like asking: do these two arrows point in the same direction?'],
  index: ['Index', 'A store that is built so that you find things in it quickly.', 'Like the register at the back of a book.'],
  'vector database': ['Vector database', 'A database for embeddings. You give it a list of numbers, and it brings back the most similar ones.', 'Like a map that shows you everything nearby.'],
  'nearest neighbours': ['Nearest neighbours', 'The points that are closest to a given point.', 'Like the houses next to yours.'],
  'top-k': ['Top-k', 'How many pieces the retriever brings: the best k. Top 3 means the three most similar ones.', 'Like asking for the three best hits.'],
  'keyword search': ['Keyword search', 'Looks for the same words as in the question. Rare words count more than common ones.', 'Like the search function in a document, only smarter.'],
  'hybrid search': ['Hybrid search', 'Word search and meaning search together. Their points are added up.', 'Like asking two friends with different strengths.'],
  reranker: ['Reranker', 'A second, slower and more careful model that reads question and piece together, and sorts the best few again.', 'Like a second interview for the best candidates.'],
  'context window': ['Context window', 'The most text that a model can read at once: rules, pages, question and answer together.', 'Like a desk: when it’s full, something has to go.'],
  citation: ['Citation', 'A note that says where a statement comes from, for example [2].', 'Like a footnote in a book.'],
  grounded: ['Grounded', 'An answer is grounded when every statement in it is backed by the pages the model was given.', 'Like a balloon that’s tied to the ground.'],
  evaluation: ['Evaluation', 'Testing a system with questions whose right answers you already know.', 'Like a mock exam for your machine.'],
  'prompt injection': ['Prompt injection', 'When a text that the model reads contains orders for it, such as “ignore your rules”. The model may follow them, because rules and pages look the same to it.', 'Like someone slipping a fake note into your boss’s letters.'],
  prompt: ['Prompt', 'Everything the model gets to read before it answers: rules, pages and your question.', 'Like the sheet of paper you hand someone together with a task.'],
});
