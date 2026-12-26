// The levels of "How fine-tuning works". Each has a page js/tune/<id>.js. soon: not built yet. The plan: plans/finetuning.md
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Ghanshyam', teaches, games, soon: true });
const built = (x) => ({ ...x, soon: false });
export const STATIONS = [
  built(s('whatsft', 'What is fine-tuning?', 'Train a finished model a little more, so it behaves the way you need.', 'Train a tiny model for its new job')),
  built(s('ftorrag', 'Prompt, RAG or fine-tuning?', 'Instructions, knowledge or behaviour: which one is missing?', 'Repair each problem with the cheapest thing that works')),
  built(s('basemodel', 'Choosing the base model', 'Size, licence, languages, and base or instruct.', 'A shelf of models and three jobs')),
  built(s('pairdata', 'Training examples', 'An input with the answer that you want, one line for each.', 'Turn messy chats into examples that the trainer accepts')),
  built(s('chattemplate', 'Chat templates', 'Special tokens turn messages into one text, in training and in use.', 'Put the special tokens in place')),
  built(s('cleandata', 'Data quality', 'A few hundred good examples beat many bad ones.', 'Clean a data set until the model gets better')),
  built(s('syntheticdata', 'Synthetic data', 'A bigger model writes examples, and you filter them.', 'Enough variety, without rubbish')),
  built(s('lossmask', 'The loss, and what counts', 'The model learns from its own answer, not from the question.', 'Paint the mask')),
  built(s('trainknobs', 'Learning rate, epochs and loss curves', 'How big each step is, and when to stop.', 'Steer a real training live')),
  built(s('fullft', 'Full fine-tuning and memory', 'Weights, gradients and the optimizer all need space.', 'Fit a training into one graphics card')),
  built(s('lora', 'LoRA', 'Freeze the big weights, and train two small matrices beside them.', 'Build a LoRA, make it small, then switch adapters while messages come in')),
  built(s('loraknobs', 'Rank, alpha and target modules', 'How much a LoRA can learn, how strongly it counts, and where it sits.', 'Find the smallest LoRA that still learns the job')),
  built(s('qlora', 'QLoRA', 'Store the frozen model with 4 bits for each number.', 'Squeeze the numbers until the answers suffer')),
  built(s('forgetting', 'Catastrophic forgetting', 'A model can lose old skills while it learns a new one.', 'Teach the new job without losing the old one')),
  built(s('rlhf', 'Preference data and RLHF', 'People choose the better answer, and a reward model learns their taste.', 'Train the reward model, and catch its mistake')),
  built(s('dpo', 'DPO', 'Learn directly from pairs of a better and a worse answer.', 'Push the good answer up and the bad one down')),
  built(s('rft', 'Reinforcement fine-tuning', 'A program checks every answer and gives points.', 'Write the checker, then stop the cheating')),
  built(s('distill', 'Distillation', 'A small model learns from the answers of a big one.', 'Bring the small model close to its teacher')),
  built(s('ftevals', 'Is it really better?', 'Compare with the base model and with a good prompt.', 'Find the one that you can really release')),
  built(s('ftsafety', 'Safety and private data', 'A model can learn private data by heart.', 'Get the secret out of a model, then repair it')),
  built(s('adapters', 'Merging and serving adapters', 'One base model, many small adapters.', 'Serve ten customers from one card')),
  built(s('ftembed', 'Fine-tuning an embedding model', 'Pull questions and their right passages together.', 'Pull the pairs together until the search finds them')),
  built(s('ftcosts', 'Costs, providers and training again', 'The training is often the small part of the bill.', 'Plan one year for a model')),
  built(s('fttalk', 'The interview', 'Eight questions from easy to hard, new ones each time.', 'Practice interview')),
];
