# Plan: Machine learning, part 1 and part 2

Ghanshyam asked for this on 27 December 2026: machine learning in two logical parts, without teaching anything twice.

- **Part 1** answers: How does a machine learn from examples? It's the course that is already live, with a clearer order and four new levels. Its id stays `learning`, so nobody loses their progress.
- **Part 2** answers: How do I build a model that works in a real job? It's new, id `models`, folder `js/models/`.

Names: **"Machine learning, part 1"** and **"Machine learning, part 2"**, like our Python courses. The line under each name says what's inside: "Supervised and unsupervised learning." and "Build models for real jobs."

## One home for every topic

A topic is explained in one level only. Every other level may use the word, and links the idea in half a sentence at most.

| Topic | Its home | What changed |
|---|---|---|
| Gradient descent, learning rate | part 1, `descent` | was one sentence in Regression |
| Probability and the sigmoid | part 1, `logistic` | new |
| Training set and test set | part 1, `fairtest` | now comes before Overfitting, which needs it |
| Overfitting | part 1, `overfit` | stays |
| Confusion matrix, precision, recall, F1 | part 1, `precision` | new. Evals uses the words for judges, not for models |
| Choosing the kind of learning | part 1, `whichkind` | was the last part of the game in Self-supervised learning, and moves here |
| Cross-validation | part 2, `crossval` | was one sentence in Training and test data |
| Threshold, ROC, AUC | part 2, `rocauc` | new, needs precision and recall |
| Regularization | part 2, `ridge` | was one word in Overfitting |
| Feature scaling, one-hot | part 2, `prepfeat` | was one sentence in Classification |
| Data leakage in a model | part 2, `pipeline` | new |
| Neural networks, backpropagation | part 2, `neuron`, `backprop` | no course had them |
| Data drift | part 2, `driftml` | Evals has the monitoring of AI apps, this one compares numbers |

**Not in these two courses:** cleaning data, missing values, labels and collecting data (Raunak's course "Data collection and preparation"), language models (Transformer), test sets for AI answers (Evals), LoRA (fine-tuning).

## Part 1: 16 levels

| # | id | Level | |
|---|---|---|---|
| | | **First steps** | |
| 1 | rules | What is machine learning? | |
| 2 | measure | Features | |
| | | **Predict** | |
| 3 | regress | Regression | |
| 4 | descent | Gradient descent | new |
| 5 | classify | Classification | |
| 6 | logistic | Logistic regression | new |
| 7 | tree | Decision trees | |
| | | **Is it any good?** | |
| 8 | fairtest | Training and test data | |
| 9 | overfit | Overfitting | |
| 10 | precision | Precision and recall | new |
| | | **Without answers** | |
| 11 | cluster | Clustering | |
| 12 | squeeze | Fewer dimensions: PCA | |
| | | **Other ways to learn** | |
| 13 | reward | Reinforcement learning | |
| 14 | hidden | Self-supervised learning | |
| 15 | whichkind | Which kind do I need? | new |
| 16 | viva | The interview | new questions for the new levels |

The look stays the rainforest, and all new levels use the same 150 real flowers.

## Part 2: 20 levels

**The job that goes through the course:** you build the models of a small, made-up watch company. It has every job that a real company has: predict how many hours a watch will run, find the rare watches that come back, recommend a watch, plan the next weeks, notice a strange lathe. The data is made up by a program (`js/models/watches.js` and its neighbours), and the pages say so. **Every training is real** and runs in the page, in plain JavaScript (`js/models/ml.js`).

**The look:** a watchmaker's workshop. A pale cloth, night blue, ruby and gold, and headings like on an old dial. The course page is the movement of a watch: every level is a gear, and a gear only turns when the ones before it are in place. The gears are rendered with our own small path tracer. (The first idea was a coffee roastery. Ghanshyam didn't like it, so it was dropped before anything was built.)

| # | id | Level | The concept in one sentence | Game |
|---|---|---|---|---|
| | | **Set up the project** | | |
| 1 | baseline | Start with a simple model | A baseline is the simplest guess, and every model has to beat it | Beat the average, with as few features as possible |
| 2 | prepfeat | Prepare the features | Scaling makes numbers comparable, and one-hot encoding turns names into columns | Repair a table until the nearest neighbours are right |
| 3 | pipeline | Pipelines and data leakage | Leakage means that a model saw something in training that it won't have later | Find the leaks in five projects |
| | | **Measure it properly** | | |
| 4 | crossval | Cross-validation | Every example is in the test once, and you see how much the score moves | Which of two models is really better? |
| 5 | rocauc | Thresholds, ROC and AUC | A model gives a score, and the threshold turns it into a decision | Set the threshold for three jobs with different costs |
| 6 | rarecases | Rare cases | With 1 bad case in 100, accuracy says nearly nothing | Catch the watches that come back |
| | | **Get better results** | | |
| 7 | ridge | Regularization | A penalty on big weights keeps a model calm | Turn the penalty until new data fits |
| 8 | forest | Random forests | Many different trees vote, and their mistakes cancel out | Grow a forest |
| 9 | boosting | Gradient boosting | Every new small tree repairs what the ones before got wrong | Stop at the right tree |
| 10 | tuneup | Tuning the settings | Hyperparameters are chosen before the training, by trying them out fairly | Find good settings with 12 tries |
| | | **Neural networks** | | |
| 11 | neuron | A first neural network | Layers of small sums with a bend in between can draw any border | Build the smallest network that solves it |
| 12 | backprop | Backpropagation | The error is sent back through the network, and tells every weight which way to move | Send the error back by hand |
| | | **Can you trust it?** | | |
| 13 | explainit | Explain a prediction | Shuffle one feature, and see how much worse the model gets | Find out what the model really looks at |
| 14 | fairmodel | Is it fair? | A model can be right on average and wrong for one group | Compare the groups, and repair it |
| | | **Typical jobs** | | |
| 15 | recommend | Recommendations | People who liked the same things help to guess what you'll like | Fill the shelf for five customers |
| 16 | forecast | Forecasts | Tomorrow is guessed from yesterday, the trend and the weekday, and never tested on the past | Plan the week |
| 17 | anomaly | Finding unusual cases | Learn what's normal, and report what's far away from it | Watch the lathe |
| | | **Use it** | | |
| 18 | serve | Put a model to work | A model is saved with its preparation, and answers behind an API | Bring the model online |
| 19 | driftml | Notice when it gets worse | The world changes, and the model doesn't | Watch six months, and train again at the right time |
| 20 | mltalk | The interview | All of it, as in a real interview | New questions every time |
| | boss | The final boss | A real-time game, "The big order": one day in the workshop, and all of your models at work | |

## What's real, and what isn't

| Part | In the page |
|---|---|
| Trainings, scores and curves | Real, computed while you watch |
| The watch company, its customers and its numbers | Made up by a program, and labelled |
| Code with scikit-learn | The usual way to do it at work. It doesn't run in the page, and the page says so |

All 20 code listings of part 2 were run once on 27 December 2026, on made-up data: scikit-learn 1.10.0, pandas 3.1.2, NumPy 2.5.5, fairlearn 0.16.0, PyTorch 2.11.0, and FastAPI 0.136.1 in the browser.
