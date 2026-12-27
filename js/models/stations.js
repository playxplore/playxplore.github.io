// The levels of "Machine learning, part 2". Each has a page js/models/<id>.js. soon: not built yet. The plan: plans/machine-learning.md
// Ids must not be used by another course: progress is saved by id.
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Ghanshyam', teaches, games });
export const STATIONS = [
  s('baseline', 'Start with a simple model', 'Before you build something big, find out what the simplest guess gets.', 'Beat the average with as few features as possible'),
  s('prepfeat', 'Prepare the features', 'Bring numbers to the same scale, and turn names into columns.', 'Repair a table until the nearest neighbours are right'),
  s('pipeline', 'Pipelines and data leakage', 'A model mustn’t see anything in training that it won’t have later.', 'Find the leak in five projects'),
  s('crossval', 'Cross-validation', 'Test on every part once, and see how much luck is in a score.', 'Which of two models is really better?'),
  s('rocauc', 'Thresholds, ROC and AUC', 'A model gives a score. You decide from where on it’s a yes.', 'Set the threshold for three jobs'),
  s('rarecases', 'Rare cases', 'When only 4 in 100 are bad, accuracy says nearly nothing.', 'Catch the faulty watches'),
  s('ridge', 'Regularization', 'A penalty on big weights keeps a model calm.', 'Turn the penalty until new data fits'),
  s('forest', 'Random forests', 'Many different trees vote, and their mistakes cancel out.', 'Grow a forest that beats every single tree'),
  s('boosting', 'Gradient boosting', 'Every small tree repairs what the ones before got wrong.', 'Stop at the right tree'),
  s('tuneup', 'Tuning the settings', 'Hyperparameters are chosen before the training. Try them out fairly.', 'Find good settings with 12 tries'),
  s('neuron', 'A first neural network', 'Layers of small sums with a bend in between can draw any border.', 'Build the smallest network that solves it'),
  s('backprop', 'Backpropagation', 'The error goes back through the network and tells every weight where to move.', 'Send the error back by hand'),
  s('explainit', 'Explain a prediction', 'Find out which features a model really uses.', 'Uncover a model that learned the wrong thing'),
  s('fairmodel', 'Is it fair?', 'A model can be right on average and wrong for one group.', 'Compare the groups, and repair the model'),
  s('recommend', 'Recommendations', 'People with a similar taste help to guess what you’ll like.', 'Fill the shelf for five customers'),
  s('forecast', 'Forecasts', 'Guess tomorrow from the trend and the week, and never test on the past.', 'Plan the next week'),
  s('anomaly', 'Finding unusual cases', 'Learn what’s normal, and report what’s far away from it.', 'Watch the lathe'),
  s('serve', 'Put a model to work', 'Save the model with its preparation, and let it answer behind an API.', 'Bring the model online'),
  s('driftml', 'Notice when it gets worse', 'The world changes, and the model doesn’t.', 'Watch six months, and train again at the right time'),
  s('mltalk', 'The interview', 'A practice job interview about everything above.', 'New questions every time'),
];
