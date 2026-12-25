// The list of stations. Each one's page is built in its own file: js/stations/<id>.js
// Shared file: tell the other person in Slack before you change it.
export const STATIONS = [
  { id: 'problem', name: 'The problem', owner: 'Raunak', teaches: 'A language model guesses the next word. Older ones read word by word and lost track of the beginning.', games: ['Share out marbles over the next word, like GPT-2', 'Whisper line: watch a message fade'] },
  { id: 'basics', name: 'The basics', owner: 'Ghanshyam', teaches: 'Lists of numbers, how to compare two of them, and how to turn scores into percentages.', games: ['Turn a 3D arrow to match another', 'Share out 100% with sliders'] },
  { id: 'tokens', name: 'Tokens', owner: 'Ghanshyam', teaches: 'Text is cut into pieces, and every piece gets a number.', games: ['Chop the sentence like GPT-2 does', 'Find the word that breaks into the most pieces'] },
  { id: 'embeddings', name: 'Embeddings', owner: 'Ghanshyam', teaches: 'Every piece becomes a list of numbers. Similar meanings sit close together.', games: ['Fly through a 3D word map', 'Odd one out'] },
  { id: 'position', name: 'Position', owner: 'Raunak', teaches: 'The model has to be told the order of the words, or it gets lost.', games: ['Shuffle the sentence and see what is lost', 'Put the beads back in order'] },
  { id: 'attention', name: 'Attention', owner: 'Raunak', teaches: 'Each word decides which earlier words to listen to.', games: ['Pull threads from “it” and compare with GPT-2', 'Turn the dials and build a score from blocks', 'Catch the model cheating'] },
  { id: 'heads', name: 'Multi-head attention', owner: 'Raunak', teaches: 'Several attentions work side by side, and can pick up different patterns.', games: ['Plug in real heads and light the lamps', 'Switch heads off and see what changes'] },
  { id: 'block', name: 'The Transformer block', owner: 'Raunak', teaches: 'Attention and a small network form a block, repeated layer after layer.', games: ['Build a block in 3D', 'Cut the shortcut and watch the signal'] },
  { id: 'predict', name: 'Predicting the next word', owner: 'Ghanshyam', teaches: 'The model scores every possible next piece, picks one, and starts again.', games: ['Turn the temperature dial on real predictions', 'Write a sentence piece by piece'] },
  { id: 'training', name: 'Training', owner: 'Ghanshyam', teaches: 'Guess, measure the mistake, adjust a little, repeat.', games: ['Roll a ball down a 3D landscape of mistakes', 'Race our own tiny model at different learning speeds'] },
  { id: 'machine', name: 'The whole machine', owner: 'Both', teaches: 'How all the parts fit together, and why models sometimes make things up.', games: ['Build the full Transformer', 'Find the broken part'] },
  { id: 'interview', name: 'The interview', owner: 'Both', teaches: 'A practice job interview about everything above.', games: ['New questions every time, each linked to its lesson'] },
];
