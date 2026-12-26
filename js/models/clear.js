// "Machine learning, part 2" in plain words and for an interview, without the watch company. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['watch', 'gear', 'oil', 'ruby', 'spring', 'strap', 'lathe', 'workshop'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true, into: '.wm-intro',
  titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  baseline: {
    what: 'A **baseline** is the simplest answer that you can give without a clever model: the average, the most frequent class, or the rule that people use today.',
    why: 'An error of 2 means nothing on its own. Only next to a baseline do you see whether the model has learned anything, and whether it’s worth the effort.',
    how: 'Measure the baseline first, on data that wasn’t used for training. Then train a simple model, such as **linear regression**. Try something bigger only if it’s clearly better.',
    asked: [
      { q: 'You get a new machine learning project. What’s the first model that you build?', a: ['I start with a baseline: the mean for regression, the most frequent class for classification, or the existing business rule. Then I train a simple model, for example linear or logistic regression, with a few good features.', 'It shows me whether the data contains a signal at all, and it tests the whole path from the data to the metric. A complex model has to beat it clearly, because it costs more to train, explain and run.'], words: ['baseline', 'signal', 'metric', 'complexity'] },
      { q: 'Your model has a mean absolute error of 1.7. Is that good?', a: ['I can’t say without a comparison. I look at the error of a baseline on the same test data, at the spread of the target, and at what the business needs. If always guessing the mean gives 2.8, then 1.7 is a clear step forward. If the users need 0.5, it still isn’t enough.'], words: ['mean absolute error', 'test data', 'business goal'] },
    ],
  },
  prepfeat: {
    what: '**Feature preparation** turns raw columns into numbers that a model can use fairly. **Scaling** brings numbers to a similar range. **One-hot encoding** turns a name into columns of 0 and 1.',
    why: 'Some models compare distances or weights. Without scaling, a column with big numbers drowns the others. And a model can’t calculate with a word.',
    how: 'Subtract the mean and divide by the **standard deviation**, both taken from the training data. For a category, make one column for each value. Trees don’t need scaling.',
    asked: [
      { q: 'Which models need feature scaling, and why?', a: ['Scaling matters for models that use distances or that penalize weights: k-nearest neighbours, support vector machines, k-means, PCA, and linear models with regularization. Neural networks also train better with it. Without scaling, the feature with the biggest numbers dominates.', 'Tree-based models don’t need it, because a split only asks whether one feature is above a value.'], words: ['standardization', 'distance', 'regularization', 'trees'] },
      { q: 'How do you handle categorical features?', a: ['With few categories, I use one-hot encoding: one column of 0 and 1 for each value. I don’t just number them 0, 1, 2, because the model would believe that there’s an order. For many categories, I look at target encoding, learned on the training data only, or at a model that handles categories itself. I also decide what happens with a category that was never seen in training.'], words: ['one-hot encoding', 'ordinal', 'target encoding', 'unseen categories'] },
    ],
  },
  pipeline: {
    what: '**Data leakage** means that a model gets information in training that it won’t have when it’s used. A **pipeline** ties the preparation and the model together, so that both learn only from the training data.',
    why: 'A leak makes the test score look great. In real use, the model then fails, and nobody knows why.',
    how: 'Split first. Put scaling, encoding and feature selection into the pipeline, and call `fit` on the training part only. For every feature, ask: would I know this at the moment of the prediction?',
    asked: [
      { q: 'What is data leakage? Give an example.', a: ['Leakage is when information from outside the training data, or from the future, gets into the training. An example is a feature that’s only filled in after the event, like a refund date when I predict refunds. Another one is fitting a scaler or selecting features on the whole data set before the split.', 'The test score is too good then. I prevent it by splitting first, using a pipeline, and checking every feature for when it’s known.'], words: ['test data', 'future information', 'pipeline', 'feature selection'] },
      { q: 'Your model reaches 99% on the test set. What do you do?', a: ['I’m suspicious first. I check for duplicates between training and test data, look at the most important features, and ask whether each one is known at prediction time. I check the class balance too, because 99% may just be the baseline. Only then do I believe it.'], words: ['duplicates', 'feature importance', 'class balance'] },
    ],
  },
  crossval: {
    what: '**Cross-validation** tests a model several times. The data is cut into parts, for example five. Each part is the test once, while the model learns from the others.',
    why: 'One split can be lucky or unlucky. Several scores give a better average, and they show how much the score jumps.',
    how: 'Cut the data into k **folds**, train k times, and look at the mean and the spread. Keep a last test set that you use only once, at the end.',
    asked: [
      { q: 'Why do you use cross-validation instead of one split?', a: ['One split gives one score, and with little data, this score depends a lot on luck. With k-fold cross-validation, every row is used for testing once, and I get a mean and a spread. So I see whether model A is really better than model B. The price is that I train k times. For big data sets or large neural networks, a single validation set is often enough.'], words: ['k-fold', 'variance', 'validation set', 'cost'] },
      { q: 'When is ordinary k-fold cross-validation wrong?', a: ['When the rows aren’t independent. With time series, I must train on the past and test on the future. If several rows belong to one customer or patient, all of them have to be in the same fold, so I use group k-fold. And for rare classes, I use stratified folds, so that each one contains enough of them.'], words: ['time series split', 'group k-fold', 'stratified'] },
    ],
  },
  rocauc: {
    what: 'A classifier gives a score between 0 and 1. The **threshold** decides from which score on it’s a yes. The **ROC curve** shows all thresholds at once, and **AUC** sums the curve up in one number.',
    why: 'The best threshold depends on what the mistakes cost. AUC helps to compare models before you choose one.',
    how: 'For each threshold, draw the **true positive rate** against the **false positive rate**. AUC 0.5 is guessing, 1.0 is perfect. Then choose the threshold that costs the least on validation data.',
    asked: [
      { q: 'Explain AUC in simple words.', a: ['AUC is the probability that the model gives a random positive case a higher score than a random negative one. 0.5 means guessing, and 1.0 means a perfect order. It measures the ranking over all thresholds, so it doesn’t tell me which threshold to use. For very rare positives, I also look at the precision-recall curve, because AUC can look too good.'], words: ['ranking', 'threshold', 'precision-recall curve'] },
      { q: 'How do you choose the threshold of a classifier?', a: ['I ask what a false positive and a false negative cost. Then I calculate the total cost for each threshold on validation data and take the cheapest one. Sometimes there’s a limit instead, such as 20 checks a day or a recall of at least 90%. 0.5 is only a default. I review the threshold when the costs or the data change.'], words: ['false positive', 'false negative', 'cost', 'validation data'] },
    ],
  },
  rarecases: {
    what: 'With **imbalanced data**, one class is rare, such as fraud, faults or an illness. A model that always says no looks very accurate, and finds nothing.',
    why: 'The rare cases are usually the ones that matter. **Accuracy** hides that the model misses them.',
    how: 'Look at **precision**, **recall** and the confusion matrix. Give rare cases a higher **class weight** or move the threshold, and count what the mistakes cost.',
    asked: [
      { q: 'Only 1% of your cases are positive. How do you train and measure?', a: ['I don’t use accuracy, because always saying no gets 99%. I look at precision, recall and the precision-recall curve, and I use stratified splits. For the training, I try class weights first. Resampling is another way, but only on the training data. In the end, I choose the threshold with the real costs in mind.'], words: ['precision', 'recall', 'class weights', 'resampling', 'stratified'] },
      { q: 'What’s wrong with oversampling before the split?', a: ['Copies of the same rare row can then be in the training and in the test data. The model has already seen the answer, and recall looks much too good. That’s leakage. I split first, and resample only inside the training folds.'], words: ['leakage', 'oversampling', 'training folds'] },
    ],
  },
  ridge: {
    what: '**Regularization** adds a penalty for big weights to the loss. The model may still use them, but it has to be worth it.',
    why: 'A model with many features can follow every small accident in the training data. Big weights are a sign of it. The penalty makes the model calmer, and new data fits better.',
    how: '**Ridge** (L2) makes all weights smaller. **Lasso** (L1) can set weights to exactly zero. **Alpha** says how strong the penalty is, and you choose it with cross-validation.',
    asked: [
      { q: 'What’s the difference between L1 and L2 regularization?', a: ['Both add a penalty to the loss. L2, or ridge, adds the squared weights: all weights shrink, but few become exactly zero. L1, or lasso, adds the absolute values, and it can set weights to zero, so it also selects features. If many features help a little, I take L2. If I expect only a few to matter, I try L1. Elastic net mixes both.'], words: ['ridge', 'lasso', 'feature selection', 'elastic net'] },
      { q: 'How do you see that you have too much regularization?', a: ['The error is high on the training data and on the validation data, and the two are close together. That’s underfitting. I make alpha smaller and look at the validation error again. With too little regularization, it’s the other way round: a very low training error and a much higher validation error.'], words: ['underfitting', 'overfitting', 'validation error', 'alpha'] },
    ],
  },
  forest: {
    what: 'A **random forest** trains many decision trees that differ from each other, and takes their average or their majority.',
    why: 'One deep tree learns its training data by heart. Trees that make different mistakes cancel them out, so the forest is much more reliable.',
    how: 'Each tree gets its own random sample of the rows (**bootstrap**), and sees only some of the features at each split. Then all of them vote. That’s called **bagging**.',
    asked: [
      { q: 'How does a random forest work, and why is it better than one tree?', a: ['It trains many deep trees, each on a bootstrap sample, and each split may look at a random subset of the features. For regression, it averages the trees, and for classification, they vote. A single deep tree has a high variance. Averaging trees that aren’t strongly correlated lowers the variance, without making the bias much bigger.'], words: ['bootstrap', 'bagging', 'variance', 'correlation'] },
      { q: 'Can a random forest overfit if you add more trees?', a: ['More trees don’t cause overfitting in general: the average gets more stable, and at some point, nothing changes any more. They only cost time and memory. It can still overfit through trees that are too deep on noisy data, so I tune the depth, the leaf size and the number of features for each split.'], words: ['number of trees', 'depth', 'leaf size'] },
    ],
  },
  boosting: {
    what: '**Gradient boosting** builds small trees one after the other. Each new tree learns what the ones before still got wrong.',
    why: 'For tables with rows and columns, it’s often among the most accurate methods. XGBoost, LightGBM and CatBoost work this way.',
    how: 'Start with the average. Train a small tree on the **residuals**, add a small part of it, and repeat. The **learning rate** says how much is added. Stop when the validation error doesn’t fall any more (**early stopping**).',
    asked: [
      { q: 'What’s the difference between bagging and boosting?', a: ['Bagging, as in a random forest, trains deep trees independently and averages them. This lowers the variance. Boosting trains small trees in a row, and each one corrects the errors so far. This mainly lowers the bias. Boosting is often more accurate, but it can overfit with too many trees, so I use a small learning rate and early stopping.'], words: ['bagging', 'boosting', 'variance', 'bias', 'early stopping'] },
      { q: 'Which settings of gradient boosting do you tune first?', a: ['The learning rate together with the number of trees: a smaller rate needs more trees, and early stopping finds the number. Then the depth of the trees or the number of leaves, and the minimum number of rows in a leaf. After that, sampling of rows and columns, and regularization.'], words: ['learning rate', 'number of trees', 'depth', 'subsampling'] },
    ],
  },
  tuneup: {
    what: '**Hyperparameters** are settings that you choose before the training, such as the depth of a tree or the learning rate. **Tuning** means searching for good ones.',
    why: 'The default settings are rarely the best ones. But trying many of them on the test data would be cheating without noticing.',
    how: 'Compare every try with cross-validation, by **grid search** or **random search**. When you’re finished, use the test set once.',
    asked: [
      { q: 'Grid search or random search?', a: ['Grid search tries every combination, so it explodes with many settings. Random search tries random combinations. It’s often better with the same number of tries, because usually only a few settings matter, and random search tries more different values of those. If one training is expensive, I use Bayesian optimization, for example with Optuna.'], words: ['grid search', 'random search', 'Bayesian optimization'] },
      { q: 'Why shouldn’t you tune on the test set?', a: ['Because I would choose the settings that happen to fit this test set best. The score would be too good, and I’d have no honest estimate left. I tune on validation data or with cross-validation, and use the test set only once at the end.'], words: ['test set', 'validation set', 'honest estimate'] },
    ],
  },
  neuron: {
    what: 'A **neural network** is made of layers of **neurons**. Each neuron multiplies its inputs by weights, adds a **bias**, and sends the sum through an **activation function**.',
    why: 'A single line can’t separate everything. With hidden layers and activation functions, a network can learn curved borders.',
    how: 'The numbers go through the layers from the front to the back. Without an activation function, several layers would still be only one straight line. More neurons can draw more complex borders, but they need more data.',
    asked: [
      { q: 'Why does a neural network need activation functions?', a: ['Without them, each layer is a linear function, and a chain of linear functions is again linear. So ten layers couldn’t do more than one. A non-linear activation such as ReLU puts a bend between the layers, and the network can learn complex relations. In the output layer, I use sigmoid for two classes, softmax for several, and usually nothing for a regression.'], words: ['linear', 'ReLU', 'sigmoid', 'softmax'] },
      { q: 'Would you use a neural network for tabular data?', a: ['Usually not first. For normal tables with some thousand rows, gradient boosting is often as good or better, trains faster, and needs less preparation. I take neural networks for images, sound and text, for very large data sets, or if I need to combine such inputs.'], words: ['tabular data', 'gradient boosting', 'images', 'text'] },
    ],
  },
  backprop: {
    what: '**Backpropagation** calculates for each weight in a network how much it contributed to the error. The result is the **gradient**.',
    why: 'A network can have millions of weights. Trying each one separately would take forever. Backpropagation needs only one way forward and one way back.',
    how: 'Go forward and calculate the **loss**. Go back layer by layer, and multiply the slopes on the way (the **chain rule**). Then **gradient descent** moves each weight a little against its gradient.',
    asked: [
      { q: 'Explain backpropagation.', a: ['First, the forward pass calculates the prediction and the loss. Then I go backwards. With the chain rule, I multiply the derivatives layer by layer, and get the gradient of the loss for every weight. Intermediate results are reused, so it costs only a small multiple of the forward pass. The optimizer then uses the gradients to update the weights.'], words: ['forward pass', 'chain rule', 'gradient', 'optimizer'] },
      { q: 'What are vanishing gradients, and what helps?', a: ['On the way back, many small numbers are multiplied. With sigmoid or tanh in deep networks, the gradient can become nearly zero, and the first layers don’t learn. ReLU, good starting weights, batch or layer normalization, and residual connections help. If gradients explode instead, I clip them.'], words: ['sigmoid', 'ReLU', 'normalization', 'residual connections', 'gradient clipping'] },
    ],
  },
  explainit: {
    what: '**Explainability** means finding out which features a model uses, in general and for one single prediction.',
    why: 'A model can have a good score for the wrong reason. And people who are affected want to know why.',
    how: '**Permutation importance**: mix up one column and see how much worse the model gets. For one prediction, methods such as **SHAP** split the result into the contributions of the features.',
    asked: [
      { q: 'How do you explain a model’s predictions?', a: ['I separate two questions. For the whole model, I use permutation importance: I shuffle a feature in the validation data and measure how much worse the score gets. For a single prediction, I use SHAP values, or simply the weights in a linear model. If a decision must be easy to justify, I prefer a simple model from the start. And I remember that importance isn’t a cause.'], words: ['permutation importance', 'SHAP', 'linear model', 'causality'] },
      { q: 'What can go wrong with feature importance?', a: ['If two features are strongly correlated, shuffling one of them changes little, because the model still has the other one. So both look unimportant. The built-in importance of trees also prefers features with many different values. And a feature that’s far too important can be a sign of leakage.'], words: ['correlated features', 'bias of tree importance', 'leakage'] },
    ],
  },
  fairmodel: {
    what: 'A model is **unfair** if it treats groups of people differently without a good reason. It often learns this from old decisions.',
    why: 'The average can look good while one group gets many wrong refusals. That harms people, and it can be against the law.',
    how: 'Calculate the metrics for each group separately. Look for features that stand for the group (**proxies**), and check what the **label** really says. Then repair the data, the label or the model, and measure again.',
    asked: [
      { q: 'How do you check whether a model is fair?', a: ['I compare the metrics between groups, for example the approval rate, the true positive rate and the false positive rate. Then I ask together with the business and the legal department which definition fits, because not all of them can hold at the same time. I look at where the labels come from, too. If they’re old human decisions, the model learns their bias.'], words: ['true positive rate', 'demographic parity', 'equal opportunity', 'label bias'] },
      { q: 'Is it enough to remove the sensitive feature?', a: ['No. Other features can stand for it, such as the postcode or how long somebody has been a customer. The model then still treats the group differently, and I can’t even measure it if I’ve thrown the column away. So I keep the information for the check, look for proxies, and repair the cause.'], words: ['proxy', 'measurement', 'sensitive feature'] },
    ],
  },
  recommend: {
    what: 'A **recommender system** guesses what somebody will like. **Collaborative filtering** uses the ratings of people with a similar taste.',
    why: 'Nobody can look through thousands of products. Good suggestions help people to find something, and shops to sell it.',
    how: 'Find the users whose ratings are most similar, and average what they gave the unknown product. For new users or products without ratings (**cold start**), use popular things or the features of the product.',
    asked: [
      { q: 'How does collaborative filtering work?', a: ['It uses only who rated or bought what. In the user-based version, I find users with similar ratings and predict from what they liked. The item-based version compares products instead. With large data, matrix factorization learns a short vector for each user and each product, and their product is the predicted rating.'], words: ['user-based', 'item-based', 'matrix factorization', 'embedding'] },
      { q: 'What do you do with a new user who has no history?', a: ['That’s the cold start problem. I start with popular products, maybe by country or season, and ask for two or three preferences. I can also use content-based features. As soon as there are some clicks, I mix in collaborative filtering. I also show a few unusual things, so that the system keeps learning.'], words: ['cold start', 'popularity', 'content-based', 'exploration'] },
    ],
  },
  forecast: {
    what: 'A **forecast** predicts the next values of a **time series**, such as the sales of the next days, from its own past.',
    why: 'Companies plan staff, stock and money with it. A wrong forecast costs money in both directions.',
    how: 'Look for the **trend** and the **seasonality**, such as a weekly pattern. Compare with a naive forecast: the same day last week. And always train on the past and test on the time after it.',
    asked: [
      { q: 'How do you split data for a forecast?', a: ['By time. I train on the past and test on the period after it, never the other way round. A random split would let the model look at days around the test day. To get several scores, I use a rolling or expanding window: train to March and test April, train to April and test May. The test period should be as long as the real forecast.'], words: ['time-based split', 'rolling window', 'leakage'] },
      { q: 'Which models do you use for time series?', a: ['First a naive baseline, such as the value from a week ago. Then a simple model with trend and season, like exponential smoothing or ARIMA, or a regression with calendar features. With many series and extra information, gradient boosting with lag features is often strong. I measure all of them on the same future period.'], words: ['naive forecast', 'ARIMA', 'lag features', 'seasonality'] },
    ],
  },
  anomaly: {
    what: '**Anomaly detection** learns what’s normal, and reports what’s far away from it. It needs no examples of the faults.',
    why: 'Faults, fraud and attacks are rare, and the next one may look new. So there’s often nothing to train a classifier with.',
    how: 'Collect normal data, and measure how far a new case is away from it. Look at the features **together**: each value can be normal, and only the combination is strange. The threshold decides between false alarms and missed cases.',
    asked: [
      { q: 'How would you find anomalies without labels?', a: ['I describe the normal data and score how far a new case is away from it. For one value, a z-score can be enough. For several features, I use the Mahalanobis distance or an isolation forest, and for images an autoencoder. Then I set the threshold by how many alarms people can check, and collect their feedback as labels for later.'], words: ['z-score', 'Mahalanobis distance', 'isolation forest', 'threshold'] },
      { q: 'The system reports 200 anomalies a day, and people ignore them. What now?', a: ['I count how many of them were real. Then I raise the threshold or rank them, so that people see the most important ones first. I group alarms with the same cause and add patterns such as the time of day to the normal behaviour. I agree on a number that people can really check. An alarm that nobody reads is useless.'], words: ['precision', 'alert fatigue', 'ranking', 'seasonality'] },
    ],
  },
  serve: {
    what: '**Deployment** means that a trained model answers in real use, for example behind an **API** or in a nightly **batch** job.',
    why: 'A model on your own computer helps nobody. In real use, it needs the same preparation as in training, and it has to deal with wrong inputs.',
    how: 'Save the whole pipeline with a version number. Load it once when the service starts, check each request, answer, and write down what came in and what went out. Keep the old version, so that you can go back.',
    asked: [
      { q: 'How do you bring a model into production?', a: ['I save the complete pipeline, not only the model, together with its version and the library versions. Then I put it behind an API, for example with FastAPI in a container, and validate the inputs. I test that it gives the same results as in training. I start with a small part of the traffic, monitor errors, latency and predictions, and keep the old version for a rollback.'], words: ['pipeline', 'API', 'validation', 'canary', 'rollback'] },
      { q: 'Batch or real-time predictions?', a: ['It depends on when the result is needed. If it’s enough once a day, like a list of customers for tomorrow, I use batch, because it’s simpler and cheaper. If the answer depends on something that happens right now, like a payment, I need real-time predictions behind an API. Then latency and availability matter.'], words: ['batch', 'real-time', 'latency'] },
    ],
  },
  driftml: {
    what: '**Drift** means that the world changes after the training. In **data drift**, the inputs change. In **concept drift**, the relation between the inputs and the answer changes.',
    why: 'A model doesn’t break with an error message. It just gets worse quietly.',
    how: 'Compare the new inputs with the training data, and the predictions with what really happened. Set a limit for an alarm. Then find the cause, train again with new data, and test before you switch.',
    asked: [
      { q: 'How do you notice that a model in production gets worse?', a: ['If the true answers arrive, I calculate the metric over time and compare it with the value at the release. Often they arrive late, so I also monitor the inputs and the predictions: their mean, missing values, new categories, or a distance between distributions such as PSI. An alarm needs an owner and a plan. Not every shift in the data hurts the model.'], words: ['monitoring', 'data drift', 'PSI', 'delayed labels'] },
      { q: 'What’s the difference between data drift and concept drift?', a: ['With data drift, the distribution of the inputs changes, for example because younger customers arrive. With concept drift, the same input leads to a different answer than before, for example because prices or habits changed. Data drift can be harmless. Concept drift always means that the model has learned something that’s no longer true, so I need newer labels.'], words: ['input distribution', 'concept drift', 'new labels', 'retraining'] },
    ],
  },
};
