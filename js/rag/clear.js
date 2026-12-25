// "How RAG works" in plain words and for an interview, without the island. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['island', 'Tindle', 'boat', 'lighthouse', 'handbook', 'pier', 'shell', 'finder', 'packer'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true,
  narrow: true,
  titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  memory: {
    what: 'A language model only knows what was in its **training data**. RAG gives it the facts that it’s missing. The letters stand for **retrieval-augmented generation**: look something up first, then answer.',
    why: 'The model has never read your company’s documents, your emails or today’s news. If you ask anyway, it often makes something up that sounds right. This is called a **hallucination**.',
    how: 'Your app searches your documents for the passages that fit the question. It puts them next to the question, and the model answers from this text.',
    asked: [
      { q: 'What is RAG?', a: ['RAG stands for retrieval-augmented generation. Before a language model answers, the system retrieves relevant passages from an external source, for example company documents, and adds them to the prompt. The model then generates its answer from this context.', 'That way it can use private or recent information without being trained again, and it can name its sources.'], words: ['retrieval', 'context', 'prompt', 'external knowledge', 'sources'] },
      { q: 'What is a hallucination, and why does it happen?', a: ['A hallucination is an answer that sounds convincing but is wrong or made up. A language model predicts likely text. It doesn’t look up facts, and it doesn’t always notice when it doesn’t know something. RAG reduces the problem, because the model gets the facts as text, but it doesn’t remove it completely.'], words: ['plausible', 'predict', 'grounding'] },
    ],
  },
  recipe: {
    what: 'The three steps of RAG: **retrieve** (find the right passages), **augment** (add them to the question) and **generate** (write the answer).',
    why: 'You could also train the model on your documents. But that’s expensive, it has to be repeated with every change, and you can’t see where an answer comes from. RAG works with documents that change every day.',
    how: 'There are two phases. Beforehand, the documents are cut into pieces and stored so that they can be searched. Later, for every question, the app searches, builds the prompt and asks the model.',
    asked: [
      { q: 'Describe the steps of a RAG system.', a: ['There are two pipelines. Indexing happens beforehand: load the documents, split them into chunks, turn each chunk into an embedding, and store it in a vector database.', 'Then, for every question: embed the question, search for the most similar chunks, optionally rerank them, put them into the prompt with the question, and let the model generate an answer with sources.'], words: ['indexing', 'chunk', 'embedding', 'vector database', 'reranking'] },
      { q: 'When would you use RAG, and when fine-tuning?', a: ['RAG is for knowledge: facts that are private, that change, or that need a source. Fine-tuning is for behaviour: a certain style, a format or a special task. They can be combined. For most questions about documents, I’d start with RAG, because it’s cheaper and easier to update.'], words: ['fine-tuning', 'knowledge', 'behaviour'] },
    ],
  },
  chunks: {
    what: 'A **chunk** is a small piece of a document, often a few sentences or a paragraph. RAG searches and uses chunks, not whole documents.',
    why: 'A whole document is too long for the model and hides the one important sentence. A piece that’s too small loses its meaning: who is “she”? So the size of the chunks decides how good the answers are.',
    how: 'Cut the text where a thought ends, for example at headings or paragraphs. Often neighbouring chunks share a sentence or two. This is called **overlap**, and it helps when something important lies on the border.',
    asked: [{ q: 'What is chunking, and how do you choose the chunk size?', a: ['Chunking means splitting documents into smaller pieces before they’re embedded. If chunks are too large, the embedding gets vague and a lot of irrelevant text ends up in the prompt. If they’re too small, they lose their context.', 'I start with the structure of the document, such as headings and paragraphs, add a little overlap, and then test different sizes with real questions. The best size depends on the documents.'], words: ['chunk size', 'overlap', 'structure', 'context'] }],
  },
  vectors: {
    what: 'An **embedding** is a list of numbers that stands for the meaning of a text. Texts with a similar meaning get similar numbers.',
    why: 'People don’t use the same words as your documents. They ask about a “puppy”, and the text says “dog”. With embeddings, the search finds it anyway, because the meaning is close.',
    how: 'A small **embedding model** turns every chunk into a list of numbers, a **vector**. The question goes through the same model. Then the app compares how close the vectors are, usually with **cosine similarity**.',
    asked: [{ q: 'What is an embedding?', a: ['An embedding is a vector, a list of numbers, that represents the meaning of a text. An embedding model is trained so that texts with similar meaning are close to each other in this space.', 'To search, I embed the question with the same model and look for the closest vectors, usually with cosine similarity. That’s called semantic search.'], words: ['vector', 'embedding model', 'cosine similarity', 'semantic search'] }],
  },
  index: {
    what: 'An **index** is a data structure that finds the closest vectors quickly. It’s the heart of a **vector database**.',
    why: 'Comparing a question with ten chunks takes no time. Comparing it with ten million, for every single question, is far too slow.',
    how: 'The index connects each vector with its neighbours. A search jumps from neighbour to neighbour towards the best matches and only looks at a small part. It’s much faster, but now and then it misses one. That’s why it’s called **approximate** nearest neighbour search.',
    asked: [{ q: 'What is a vector database, and why do you need one?', a: ['A vector database stores embeddings together with their text and metadata, and finds the nearest neighbours of a query vector. For a few thousand vectors I can simply compare all of them. For millions I need an index such as HNSW.', 'It does an approximate search: it’s much faster, but may miss a few of the true nearest neighbours. So there’s a trade-off between speed and recall.'], words: ['nearest neighbours', 'HNSW', 'approximate search', 'recall', 'metadata'] }],
  },
  search: {
    what: 'Retrieval is the search step. It brings back the chunks that are most similar to the question. **Top-k** is the number of chunks you take.',
    why: 'The model can only use what the search has found. With too few chunks, the right one may be missing. With too many, the model gets distracted, and every answer costs more.',
    how: 'Embed the question, compare it with the stored vectors, sort by similarity, and take the best k. Values from 3 to 10 are a common start. Then test with questions whose answers you know.',
    asked: [{ q: 'How do you choose top-k?', a: ['Top-k is the number of chunks that are passed on to the next step. A small k is cheap and precise, but may miss the relevant chunk. A large k finds more, but adds noise, cost and latency.', 'I measure it: with a set of test questions, I check how often the right chunk is among the top k. A common pattern is to retrieve many, for example 50, and let a reranker keep the best 5.'], words: ['recall', 'precision', 'noise', 'latency', 'reranker'] }],
  },
  keywords: {
    what: '**Keyword search** looks for the same words. **Semantic search** looks for the same meaning. **Hybrid search** does both and combines the results.',
    why: 'Embeddings are good with meaning, but bad with names, product numbers and rare words. Keyword search is exactly the other way round. Together they miss less.',
    how: 'Run both searches for the same question. A classic formula for keywords is **BM25**: rare words count more. Then merge the two lists, for example by adding points for the rank in each list.',
    asked: [{ q: 'What is hybrid search, and when does it help?', a: ['Hybrid search combines keyword search, usually BM25, with semantic search based on embeddings. Keyword search is strong with exact terms, such as names, IDs or error codes. Semantic search is strong when people use other words than the document.', 'I run both and merge the results, for example with reciprocal rank fusion. It helps in almost every real system, because users ask both kinds of questions.'], words: ['BM25', 'exact match', 'semantic search', 'reciprocal rank fusion'] }],
  },
  rerank: {
    what: 'A **reranker** is a second model that reads the question and each found chunk together, and sorts the chunks again.',
    why: 'The first search is fast but rough: it only compares numbers that were made beforehand. The best chunk is often somewhere in the list, but not at the top. And the top is what the model will read.',
    how: 'First retrieve more than you need, for example 50 chunks. The reranker gives each one a score for this question. You keep the best few. It’s slower, so you only use it on this short list.',
    asked: [{ q: 'What does a reranker do, and why not use it for everything?', a: ['The first stage uses embeddings that were computed separately for question and documents. That’s fast, but less accurate. A reranker, usually a cross-encoder, reads the question and a chunk together and gives a relevance score. That’s more accurate, but it has to run for every pair.', 'For millions of documents this would be far too slow. So I retrieve about 50 candidates quickly, and then rerank only those.'], words: ['cross-encoder', 'two-stage retrieval', 'relevance score', 'candidates'] }],
  },
  augment: {
    what: 'The **prompt** is everything the model gets to read: your rules, the found chunks, and the question.',
    why: 'The model sees nothing else. If a fact isn’t in the prompt, the model has to guess. And if the rules don’t say what to do then, it will guess and sound sure.',
    how: 'Put the parts in a clear order and separate them. Tell the model to use only these passages, to name its source, and to say “I don’t know” if the answer isn’t there. Everything has to fit into the **context window**.',
    asked: [{ q: 'What belongs in the prompt of a RAG system?', a: ['Instructions, the retrieved chunks with their source, and the user’s question, clearly separated. The instructions say that the model should answer only from the given context, cite the source, and say so if the context doesn’t contain the answer.', 'I also watch the size: the context window is limited, more text costs more, and relevant details can get lost in the middle of a very long prompt.'], words: ['instructions', 'context window', 'grounded answer', 'citation'] }],
  },
  answer: {
    what: 'In the last step, the model writes the answer from the passages it was given, with a **citation** for every fact. An answer that’s supported by the passages is called **grounded**.',
    why: 'Without sources, nobody can check whether an answer is right. With them, a wrong answer is found quickly, and people trust the right ones.',
    how: 'Number the passages in the prompt and ask the model to add the number after every sentence. Your app can then show a link. And check: does the passage really say that?',
    asked: [{ q: 'How do you make sure that an answer is based on the documents?', a: ['I instruct the model to answer only from the context, to cite the passage for every statement, and to say when the information is missing. The app shows the sources, so users can check them.', 'I also measure it. “Faithfulness” or groundedness checks if every statement is supported by the retrieved text. This can be done by people or with an LLM as a judge.'], words: ['grounded', 'citation', 'faithfulness', 'LLM as a judge'] }],
  },
  checks: {
    what: 'Evaluating a RAG system means checking **each step** on its own: the documents, the search, and the answer.',
    why: 'A wrong answer can have many causes. The document was old, the search missed the right chunk, or the model ignored it. If you only look at the answer, you repair the wrong thing.',
    how: 'Collect questions with known answers. First check if the right chunk was found (**retrieval**). Then check if the answer says what the chunk says (**generation**). Run these tests again after every change.',
    asked: [{ q: 'A RAG system gives a wrong answer. How do you find the cause?', a: ['I go through the pipeline step by step. Is the information in the documents, and is it up to date? Was the right chunk retrieved? Was it in the prompt? If it was, and the answer is still wrong, it’s a generation problem.', 'If the chunk wasn’t retrieved, I look at chunking, the embedding model, hybrid search or top-k. I measure retrieval and generation separately, with a fixed set of test questions, so that I can see if a change really helps.'], words: ['retrieval error', 'generation error', 'recall@k', 'faithfulness', 'test set'] }],
  },
};
