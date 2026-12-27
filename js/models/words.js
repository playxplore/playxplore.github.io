// New words of the course "Machine learning, part 2": [name, what it means, an everyday comparison]. Every key starts with "ml ", so that no other course is in the way
import { addWords } from '../lib/glossary.js';

addWords({
  //baseline
  'ml baseline': ['Baseline', 'The simplest thing that gives an answer, such as always guessing the average. Every model has to beat it.', 'Like the time of a walker: a bicycle that’s slower isn’t worth buying.'],
  'ml mae': ['Mean absolute error', 'How far the guesses are off on average, in the unit of the thing itself. People write MAE.', 'Like saying: my guesses of the arrival time are off by four minutes.'],
  'ml target': ['Target', 'The value that a model should predict. Also called the label.', 'Like the last column of a form, the one that you leave for the office to fill in.'],
  //prepfeat
  'ml scaling': ['Scaling', 'Bringing columns to a similar range, usually to a mean of 0 and a spread of 1.', 'Like changing kilometres and metres to the same unit before you add them.'],
  'ml onehot': ['One-hot encoding', 'One column for each category, with a 1 in the right one and 0 in the others.', 'Like a form with boxes, where you tick exactly one.'],
  'ml std': ['Standard deviation', 'How far the values are away from their mean, typically.', 'Like saying: the bus is usually two minutes early or late.'],
  //pipeline
  'ml leakage': ['Data leakage', 'The model sees something in training that it won’t have when it’s used.', 'Like practising with the real exam paper.'],
  'ml pipe': ['Pipeline', 'Preparation and model tied together as one thing. It’s trained, tested and saved as one.', 'Like a recipe that you always follow from the first to the last step.'],
  //crossval
  'ml crossval': ['Cross-validation', 'Cutting the data into parts and testing on each part once.', 'Like letting five people taste, each of them a different plate.'],
  'ml fold': ['Fold', 'One of the parts in cross-validation.', 'Like one slice of a cake.'],
  //rocauc
  'ml threshold': ['Threshold', 'From this score on, the answer is yes.', 'Like the height that you need for a ride at the fair.'],
  'ml roc': ['ROC curve', 'A curve with the true positive rate and the false positive rate at every threshold.', 'Like a list of all deals: this many found, for this many false alarms.'],
  'ml auc': ['AUC', 'The area under the ROC curve. 0.5 is guessing, 1 is a perfect order.', 'Like asking how often the better runner is really ahead.'],
  //rarecases
  'ml imbalance': ['Imbalanced data', 'One class is much rarer than the other.', 'Like looking for a few red beads in a bag of blue ones.'],
  'ml weight': ['Class weight', 'A mistake with a rare case counts more in the training.', 'Like an exam where a few questions give ten times the points.'],
  //ridge
  'ml regular': ['Regularization', 'A penalty in the training that keeps weights small.', 'Like a budget: you may spend, but it has to be worth it.'],
  'ml alpha': ['Alpha', 'The strength of the penalty. 0 means no penalty at all.', 'Like how strict the person with the budget is.'],
  'ml lasso': ['Lasso', 'Regularization that can set weights to exactly zero, so that features drop out.', 'Like packing a small bag: some things have to stay at home.'],
  //forest
  'ml forest': ['Random forest', 'Many different decision trees that vote or are averaged.', 'Like asking fifty people instead of one.'],
  'ml bootstrap': ['Bootstrap', 'A random sample of the rows in which some come twice and others not at all.', 'Like drawing names from a hat, and putting each one back.'],
  'ml bagging': ['Bagging', 'Training models on different bootstrap samples and combining their answers.', 'Like several doctors who each saw other patients.'],
  //boosting
  'ml boosting': ['Gradient boosting', 'Small trees in a row, and each one repairs the errors that are left.', 'Like sanding wood: each round removes a little of what’s still rough.'],
  'ml residual': ['Residual', 'The difference between the real value and the guess so far.', 'Like the change that’s still missing when you pay.'],
  'ml early': ['Early stopping', 'Stopping the training when new data doesn’t get better any more.', 'Like taking a cake out before it gets too dark.'],
  //tuneup
  'ml hyper': ['Hyperparameter', 'A setting that you choose before the training, and that the model doesn’t learn itself.', 'Like the temperature of the oven.'],
  'ml grid': ['Grid search', 'Trying every combination of the listed settings.', 'Like trying every key on every door.'],
  'ml random': ['Random search', 'Trying random combinations of settings.', 'Like tasting here and there, instead of eating the whole menu.'],
  //neuron
  'ml neuron': ['Neuron', 'A small sum: inputs times weights, plus a bias, sent through an activation function.', 'Like a scale with several weights that tips at some point.'],
  'ml hidden': ['Hidden layer', 'The neurons between the input and the output.', 'Like the people in an office that customers never see.'],
  'ml activation': ['Activation function', 'A bend after each sum, such as ReLU, tanh or sigmoid.', 'Like a hinge: without it, a folding ruler stays straight.'],
  //backprop
  'ml backprop': ['Backpropagation', 'Calculating for every weight how it changes the error, from the back to the front.', 'Like asking at each station of a production line: how much of the fault comes from you?'],
  'ml chain': ['Chain rule', 'Slopes that follow one after another are multiplied.', 'Like gears: one turns twice as fast, the next three times, together six times.'],
  'ml forwardpass': ['Forward pass', 'The way from the inputs through the network to the prediction.', 'Like a letter on its way to the reader.'],
  //explainit
  'ml perm': ['Permutation importance', 'Mix up one column, and measure how much worse the model gets.', 'Like taking one player off the field to see how much the team needs them.'],
  'ml shap': ['SHAP', 'A method that splits one prediction into the contributions of its features.', 'Like a bill that lists what each thing cost.'],
  //fairmodel
  'ml proxy': ['Proxy', 'A feature that gives away another one, for example the postcode for the income.', 'Like an accent that tells you where somebody grew up.'],
  'ml bias': ['Label bias', 'The labels are old decisions, and they were unfair already.', 'Like learning to spell from a book full of mistakes.'],
  //recommend
  'ml collab': ['Collaborative filtering', 'Recommending what people with a similar taste liked.', 'Like asking the friend who always likes the same films as you.'],
  'ml cold': ['Cold start', 'There’s no data yet about a new user or a new product.', 'Like a waiter who has never seen you before.'],
  //forecast
  'ml series': ['Time series', 'Values in the order of time, such as sales for each day.', 'Like a diary with one number a day.'],
  'ml season': ['Seasonality', 'A pattern that comes back regularly, for example every week.', 'Like full trains every Friday evening.'],
  'ml naive': ['Naive forecast', 'The simplest forecast, for example the same day last week.', 'Like saying: tomorrow will be like last Tuesday.'],
  //anomaly
  'ml anomaly': ['Anomaly', 'A case that’s far away from what’s normal.', 'Like a noise in your car that wasn’t there yesterday.'],
  'ml zscore': ['Z-score', 'How many standard deviations a value is away from the mean.', 'Like saying: that’s three steps outside the usual range.'],
  //serve
  'ml endpoint': ['Endpoint', 'The address where a service takes requests and answers them.', 'Like the counter where you hand in your form.'],
  'ml batch': ['Batch prediction', 'Many predictions at once, for example every night.', 'Like doing the laundry once, instead of each sock separately.'],
  'ml rollback': ['Rollback', 'Going back to the version before.', 'Like putting the old tyre back on when the new one leaks.'],
  //driftml
  'ml drift': ['Data drift', 'The inputs are different from the ones in training.', 'Like glasses that fitted your eyes ten years ago.'],
  'ml concept': ['Concept drift', 'The relation between the inputs and the answer has changed.', 'Like a word that means something else today.'],
  'ml retrain': ['Retraining', 'Training the model again with newer data.', 'Like updating a map after new roads were built.'],
});
