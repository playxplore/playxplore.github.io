// The stations of the course "How supervised and unsupervised learning work". Each one's page is js/learn/<id>.js, like in the other courses.
// Ids must not be used by another course: progress is saved by id.
// Shared file: tell the other person in Slack before you change it.
export const STATIONS = [
  { id: 'rules', name: 'What is machine learning?', owner: 'Ghanshyam', teaches: 'Some things you know but can’t write down as a rule. A machine can find the rule itself, from examples.', games: ['Draw the line between two kinds of iris, then race a machine that learns'] },
  { id: 'measure', name: 'Features', owner: 'Ghanshyam', teaches: 'A machine only sees measurements. Which ones you take decides what it can learn.', games: ['Measure flowers, and choose the measurement that tells most'] },
  { id: 'classify', name: 'Classification', owner: 'Ghanshyam', teaches: 'Supervised learning: examples with the right answers. Here the answer is one of three kinds.', games: ['Name new flowers by asking their nearest neighbours'] },
  { id: 'regress', name: 'Regression', owner: 'Ghanshyam', teaches: 'Supervised learning again, but now the answer is a number.', games: ['Fit a line by hand, and make its mistakes as small as you can'] },
  { id: 'tree', name: 'Decision trees', owner: 'Ghanshyam', teaches: 'One yes-or-no question after another. The machine learns which one to ask first.', games: ['Build a tree that sorts every flower with as few questions as possible'] },
  { id: 'overfit', name: 'Overfitting', owner: 'Ghanshyam', teaches: 'Perfect on old examples, poor on new ones: how a machine can learn too much.', games: ['Turn the dial between “by heart” and “too simple”'] },
  { id: 'fairtest', name: 'Training and test data', owner: 'Ghanshyam', teaches: 'Test a machine with examples it has never seen. And don’t trust one single number.', games: ['Catch the cheater: which of these machines is really good?'] },
  { id: 'cluster', name: 'Clustering', owner: 'Ghanshyam', teaches: 'Unsupervised learning: nobody gives the answers, and the machine finds groups by itself.', games: ['Place three flags, and compare your groups with the machine’s'] },
  { id: 'squeeze', name: 'Fewer dimensions: PCA', owner: 'Ghanshyam', teaches: 'Unsupervised learning again: make data simpler, and keep what matters.', games: ['Turn a cloud of flowers until its shadow tells the most'] },
  { id: 'reward', name: 'Reinforcement learning', owner: 'Ghanshyam', teaches: 'Try something, get a reward, and do better next time.', games: ['Place the rewards, and watch the bee learn its way, or learn to cheat'] },
  { id: 'hidden', name: 'Self-supervised learning', owner: 'Ghanshyam', teaches: 'Cover a part of the data, and guess it. GPT-2 learned like this, with words.', games: ['Cover a measurement, then a word, and choose the right way of learning for six problems'] },
  { id: 'viva', name: 'The interview', owner: 'Ghanshyam', teaches: 'A practice job interview about everything above.', games: ['New questions every time'] },
];
