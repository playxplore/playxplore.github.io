// "How a Transformer works" in plain words and for an interview. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['moon', 'robot', 'thread', 'bead', 'lamp', 'cave'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true,
  narrow: true,
  titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  problem: {
    what: 'A **language model** guesses the next word of a text. A chatbot does this again and again, and so it writes whole answers. The **Transformer** is the kind of network behind nearly all of them.',
    why: 'Older networks read one word after the other and forgot the beginning of long texts. A Transformer can look at all words at once. So it keeps the connections, and it can be trained much faster.',
    how: 'It turns each word into numbers, lets every word look at the other words, and then gives every possible next word a chance. One is picked, and it starts again.',
    asked: [
      { q: 'What does a large language model do?', a: ['A large language model is a neural network that predicts the next token of a text. It was trained on huge amounts of text. To write an answer, it predicts one token, adds it to the input, and repeats that. This is called autoregressive generation.'], words: ['neural network', 'next-token prediction', 'autoregressive', 'training data'] },
      { q: 'Why did Transformers replace recurrent networks?', a: ['Recurrent networks process a sequence step by step. That makes training slow, and information from the beginning gets lost in long texts. A Transformer uses attention, so every token can look directly at every other one, and all positions can be computed in parallel. That scales well on GPUs.'], words: ['RNN', 'long-range dependencies', 'attention', 'parallel', 'GPU'] },
    ],
  },
  basics: {
    what: 'Three tools that you need for everything else. A **vector** is a list of numbers. The **dot product** compares two vectors. **Softmax** turns scores into percentages.',
    why: 'A computer can’t work with words, only with numbers. Everything in a Transformer is made of these three steps, millions of times.',
    how: 'For the dot product, you multiply the numbers of both lists pair by pair, and add everything up. A large result means that both point in a similar direction. Softmax then makes all scores positive, so that together they are 100%.',
    asked: [{ q: 'What does softmax do?', a: ['Softmax turns a list of scores, called logits, into probabilities. It takes e to the power of each score and divides by the sum. All results are between 0 and 1, and together they are 1. Larger scores get much larger probabilities. In a Transformer, it’s used in attention and for choosing the next token.'], words: ['logits', 'probability distribution', 'exponential'] }],
  },
  tokens: {
    what: 'A **token** is a piece of text: a word, a part of a word, or a sign. A **tokenizer** cuts a text into tokens, and each one has its own number.',
    why: 'There are too many different words to give each one a number, and new ones appear every day. With pieces, a model can write any word, also one it has never seen.',
    how: 'The tokenizer has a fixed list, the **vocabulary**. Common words are one token, rare ones are cut into several. GPT-2 knows 50,257 tokens. AI services also count and charge by tokens.',
    asked: [{ q: 'What is tokenization, and why aren’t whole words used?', a: ['Tokenization splits text into units from a fixed vocabulary and maps each one to an ID. Modern models use subword tokens, for example with byte pair encoding. Frequent words stay whole, rare words are split.', 'So the vocabulary stays small, and there are no unknown words. Tokens also matter in practice, because the context window and the price are measured in tokens.'], words: ['subword', 'vocabulary', 'byte pair encoding (BPE)', 'context window'] }],
  },
  embeddings: {
    what: 'An **embedding** is a list of numbers that stands for a token. In GPT-2, it has 768 numbers. Tokens that are used in a similar way get similar lists.',
    why: 'The number of a token is only a label: token 12008 isn’t “more” than token 12007. The model needs numbers that say something about the meaning.',
    how: 'The model has a big table with one row for each token. At first all numbers are random. During training they change, until words with a similar use are close together.',
    asked: [{ q: 'What is a token embedding?', a: ['It’s a vector that represents a token inside the model. The model looks it up in an embedding matrix, with one row per token in the vocabulary. The values are learned during training. Tokens that appear in similar contexts end up close to each other.'], words: ['embedding matrix', 'learned', 'vector space', 'context'] }],
  },
  position: {
    what: '**Positional information** tells the model at which place in the text each token stands.',
    why: 'Attention looks at all tokens at once and doesn’t see their order. For it, “dog bites man” and “man bites dog” would be the same.',
    how: 'GPT-2 has a second table with one list of numbers for each position. It adds this list to the embedding of the token. Newer models often use another method, called **RoPE**, which turns the vectors depending on their position.',
    asked: [{ q: 'Why does a Transformer need positional encoding?', a: ['Self-attention treats its input like a set. Without extra information, the order of the tokens makes no difference. So the position has to be added, either as learned position embeddings, as in GPT-2, or as fixed sine and cosine values, as in the original paper. Many newer models use rotary position embeddings, RoPE.'], words: ['permutation', 'learned position embeddings', 'RoPE'] }],
  },
  attention: {
    what: '**Attention** lets every token look at the other tokens and take in information from the ones that matter for it.',
    why: 'The meaning of a word depends on the words around it. To know what “it” stands for, the model has to look back to “animal”.',
    how: 'Every token makes three vectors: a **query** (what am I looking for?), a **key** (what do I have?) and a **value** (what do I pass on?). Query and key are compared. The better they fit, the more of the value is taken in.',
    asked: [
      { q: 'Explain self-attention.', a: ['Every token is turned into a query, a key and a value vector. The dot product of a query with all keys gives scores. They are divided by the square root of the key size, and softmax turns them into weights. The output for the token is the weighted sum of all values.', 'So each token gets a new representation that contains information from the relevant other tokens. In a model like GPT, a mask makes sure that tokens only see earlier ones.'], words: ['query, key, value', 'scaled dot product', 'softmax', 'weighted sum', 'causal mask'] },
      { q: 'What’s the cost of attention for long texts?', a: ['Every token is compared with every other one, so the cost grows with the square of the length. Twice the text means about four times the comparisons. That’s one reason why context windows are limited, and why techniques such as a KV cache are used.'], words: ['quadratic complexity', 'context window', 'KV cache'] },
    ],
  },
  heads: {
    what: '**Multi-head attention** means that several attentions run side by side. Each one is called a **head**.',
    why: 'One look isn’t enough. One head can find out what “it” means, while another one looks at the word just before.',
    how: 'Each head has its own small query, key and value vectors, learned in training. Their results are put next to each other and mixed. GPT-2 small has 12 heads in each of its 12 layers.',
    asked: [{ q: 'Why does a Transformer use several attention heads?', a: ['Each head learns its own projections for query, key and value. So different heads can focus on different relations at the same time, for example grammar, position or references. Their outputs are concatenated and projected back to the model size. The total cost is about the same as one large head, because each head works with smaller vectors.'], words: ['multi-head attention', 'projection', 'concatenate'] }],
  },
  block: {
    what: 'A **block** is one layer of the Transformer: first attention, then a small **feed-forward network**. The model stacks many of them.',
    why: 'Attention collects information from other tokens. The feed-forward network then works with it, for each token alone. More layers allow the model to find more complicated patterns.',
    how: 'Around each part there’s a shortcut, the **residual connection**: the input is added to the output. So nothing gets lost, and very deep networks can be trained. **Layer normalisation** keeps the numbers in a good range.',
    asked: [{ q: 'What is inside a Transformer block?', a: ['Two sub-layers: multi-head self-attention, and a position-wise feed-forward network, usually two linear layers with an activation function. Each one has a residual connection and layer normalization. The residual connections help the gradients flow, so that many blocks can be stacked.'], words: ['feed-forward network', 'residual connection', 'layer normalization', 'gradient'] }],
  },
  predict: {
    what: 'In the last step, the model gives every token in its vocabulary a chance to be the next one. Then one is picked. This is called **sampling**.',
    why: 'If it always took the most likely word, texts would often be boring and repeat themselves. A little chance makes them livelier, but also less reliable.',
    how: 'The scores go through softmax. The **temperature** changes how brave the choice is: low means safe, high means surprising. **Top-k** and **top-p** only allow the most likely tokens.',
    asked: [{ q: 'What does the temperature parameter do?', a: ['The logits are divided by the temperature before softmax. A low temperature makes the distribution sharper, so the model nearly always picks the most likely token. A high temperature makes it flatter, so the output is more varied, but also more error-prone.', 'For facts, code or data extraction I use a low temperature. For creative texts, a higher one. Even at 0, the output isn’t guaranteed to be identical every time.'], words: ['logits', 'sampling', 'top-p', 'deterministic'] }],
  },
  training: {
    what: '**Training** means finding good values for all the numbers in the model, its **parameters**. GPT-2 small has about 124 million.',
    why: 'At the beginning all of them are random, and the model writes nonsense. Nobody could set millions of numbers by hand.',
    how: 'The model guesses the next token of a real text. The **loss** says how wrong the guess was. Then every number is changed a tiny bit in the direction that makes the loss smaller. This is repeated with billions of words.',
    asked: [{ q: 'How is a language model trained?', a: ['It predicts the next token for every position in a large collection of texts. The cross-entropy loss measures how far the prediction is from the real token. Backpropagation computes the gradients, and an optimizer such as Adam updates the parameters. This is self-supervised, because the text itself contains the answers.', 'After this pretraining, chat models are usually fine-tuned with instructions and human feedback.'], words: ['cross-entropy loss', 'backpropagation', 'gradient descent', 'self-supervised', 'fine-tuning', 'RLHF'] }],
  },
  machine: {
    what: 'All parts together: text becomes **tokens**, tokens become **vectors**, blocks of **attention** and feed-forward networks work on them, and at the end stands a chance for every next token.',
    why: 'If you know the whole way, you also understand the typical weaknesses: why a model makes things up, why long texts cost more, and why it can’t count letters well.',
    how: 'Tokenizer → embeddings plus positions → many blocks → scores → softmax → pick a token. Then the new token is added, and everything starts again.',
    asked: [{ q: 'Walk me through what happens when a model like GPT writes a word.', a: ['The tokenizer turns the prompt into token IDs. Each ID becomes an embedding, and position information is added. The vectors pass through many Transformer blocks, each with masked self-attention and a feed-forward network.', 'The last vector is compared with all token embeddings, which gives logits. Softmax turns them into probabilities, and one token is sampled. It’s added to the input, and the process repeats until an end token.'], words: ['token IDs', 'masked self-attention', 'logits', 'sampling', 'end token'] }],
  },
};
