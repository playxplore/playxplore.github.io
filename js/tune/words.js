// New words of the course "How fine-tuning works": [name, what it means, an everyday comparison]. Every key starts with "ft ", so that no other course is in the way
import { addWords } from '../lib/glossary.js';

addWords({
  //whatsft
  'ft finetuning': ['Fine-tuning', 'Training a finished model a little further, with examples of your own task.', 'Like a trained cook who learns the recipes of a new restaurant.'],
  'ft pretraining': ['Pretraining', 'The first, very long training of a model with a huge amount of text. It learns language and general knowledge there.', 'Like the years at school before you learn a job.'],
  'ft basemodel': ['Base model', 'The model that you start from. The word is also used for a model that only continues texts and hasn’t learned to answer yet.', 'Like the plain dough before you decide what to bake.'],
  'ft example': ['Training example', 'An input together with the answer that you want.', 'Like an exercise with its solution.'],
  ///whatsft
  //ftorrag
  'ft prompt': ['Prompt', 'The text that you send to the model: instructions, examples, knowledge and the question.', 'Like the note that you give to a helper.'],
  'ft rag': ['RAG', 'Retrieval-augmented generation: first look up fitting passages, then put them into the prompt.', 'Like an exam where you may look into the book.'],
  'ft eval': ['Eval', 'A fixed set of test cases with a way to say what’s right. You run it after every change.', 'Like the same test drive for every car.'],
  ///ftorrag
  //basemodel
  'ft instruct': ['Instruct model', 'A model that was trained further to follow instructions and to answer.', 'Like somebody who has learned to listen to customers.'],
  'ft parameters': ['Parameters', 'All the numbers of a model that were learned. More of them need more memory.', 'Like the number of screws in a machine.'],
  'ft precision': ['Precision', 'How many bits each number gets. 16 bits need 2 bytes, 4 bits only half a byte.', 'Like the number of digits after the point.'],
  'ft licence': ['Licence', 'The rules for what you may do with a model: change it, sell products with it, pass it on.', 'Like the small print of a rental car.'],
  ///basemodel
  //pairdata
  'ft jsonl': ['JSONL', 'A text file with one complete JSON object in each line.', 'Like a box of cards, with one example on each card.'],
  'ft role': ['Role', 'Who is speaking in a message: system, user or assistant.', 'Like the names in the text of a play.'],
  'ft completion': ['Completion', 'The answer that the model should write. The training learns from this part.', 'Like the solution on the back of a flash card.'],
  'ft edgecase': ['Edge case', 'An unusual input, for example an empty, very long or strange one.', 'Like a customer who comes in and says nothing.'],
  ///pairdata
  //chattemplate
  'ft template': ['Chat template', 'The rule that turns a list of messages into one text with special tokens.', 'Like a form with fixed fields.'],
  'ft special': ['Special token', 'A token that isn’t a word. It marks for example the beginning of a message or its end.', 'Like the word “over” on a radio.'],
  'ft tokenizer': ['Tokenizer', 'The program that cuts text into tokens and turns them into numbers. The chat template belongs to it.', 'Like a machine that cuts bread, always in the same way.'],
  'ft endtoken': ['End-of-turn token', 'The special token that says: this message is finished. The model stops when it writes it.', 'Like the full stop at the end of a letter.'],
  ///chattemplate
  //cleandata
  'ft testset': ['Test set', 'Examples that are put aside at the beginning. The model never trains on them.', 'Like exam questions that stay in the safe.'],
  'ft leakage': ['Data leakage', 'Test examples, or nearly the same ones, are also in the training data. The result is too good to be true.', 'Like an exam whose questions were known before.'],
  'ft duplicate': ['Duplicate', 'An example that occurs more than once. It counts more than the others.', 'Like a guest who votes three times.'],
  'ft label': ['Label', 'The right answer that belongs to an example.', 'Like the price tag on a product.'],
  ///cleandata
  //syntheticdata
  'ft synthetic': ['Synthetic data', 'Examples that a model has written instead of people.', 'Like practice letters from a language book.'],
  'ft diversity': ['Diversity', 'How different the examples are from each other: topics, tones, lengths.', 'Like a menu with more than one dish.'],
  'ft filter': ['Filter', 'A check that throws out examples that aren’t good enough.', 'Like a sieve for flour.'],
  'ft temperature': ['Temperature', 'How much chance there is when a model chooses its next token. More chance means more variety and more mistakes.', 'Like how freely a musician plays around the notes.'],
  ///syntheticdata
  //lossmask
  'ft loss': ['Loss', 'A number that says how surprised the model was by the right next token. Training makes it smaller.', 'Like the distance between your arrow and the middle of the target.'],
  'ft mask': ['Loss mask', 'It says which tokens count for the loss. The others are read, but the model doesn’t learn to write them.', 'Like a teacher who only marks the answers, not the questions.'],
  'ft ignore': ['−100', 'The value that many libraries use for a label that shouldn’t count.', 'Like a line through a question that isn’t marked.'],
  ///lossmask
  //trainknobs
  'ft rate': ['Learning rate', 'How far the weights move in each step.', 'Like the length of your steps while you look for something in the dark.'],
  'ft epoch': ['Epoch', 'One pass of the training through all examples.', 'Like reading a book once from the beginning to the end.'],
  'ft validation': ['Validation loss', 'The loss on examples that the model doesn’t train on. It shows whether the model really learns the task.', 'Like a test with new exercises.'],
  'ft overfitting': ['Overfitting', 'The model learns its examples by heart and gets worse at new ones.', 'Like somebody who knows the answers, but not the subject.'],
  'ft checkpoint': ['Checkpoint', 'A saved state of the model during the training. You can go back to it.', 'Like a save point in a game.'],
  ///trainknobs
  //fullft
  'ft gradient': ['Gradient', 'For each weight, a number that says in which direction it should move, and how strongly.', 'Like an arrow beside every screw.'],
  'ft adam': ['Adam', 'The optimizer that most trainings use. It keeps two extra numbers for each weight, so that the steps get smoother.', 'Like a notebook about the last few steps.'],
  'ft activation': ['Activations', 'The results between the layers. The training keeps them, because it needs them on the way back.', 'Like the side calculations on scrap paper.'],
  'ft batch': ['Batch', 'The examples that are worked on together before the weights move once.', 'Like a tray that goes into the oven.'],
  'ft accumulation': ['Gradient accumulation', 'Work on several small batches, add up their gradients, and move the weights only then.', 'Like carrying the shopping in several trips.'],
  ///fullft
  //loraknobs
  'ft alpha': ['Alpha', 'It scales the correction of a LoRA. The correction is multiplied by alpha / rank.', 'Like the volume knob.'],
  'ft targets': ['Target modules', 'The layers that get a LoRA, for example those of the attention, or all linear layers.', 'Like the places where you put a support.'],
  'ft feedforward': ['Feed-forward layers', 'The part of each block that works on every token on its own, after the attention.', 'Like the quiet work at your desk after a meeting.'],
  ///loraknobs
  //qlora
  'ft quantization': ['Quantization', 'Storing numbers with fewer bits, by rounding them to a few fixed levels.', 'Like prices that are rounded to whole euros.'],
  'ft qlora': ['QLoRA', 'LoRA on a frozen model whose numbers are stored with 4 bits.', 'Like working on a smaller print of a big plan.'],
  'ft nf4': ['NF4', 'A 4-bit format whose 16 levels lie closer together near zero, because most weights are there.', 'Like a ruler with finer marks where you measure most.'],
  ///qlora
  //forgetting
  'ft forgetting': ['Catastrophic forgetting', 'A model loses old skills while it learns a new one.', 'Like a language that you stop speaking.'],
  'ft replay': ['Replay', 'Mixing examples of old skills into the new training data.', 'Like practising old songs together with the new ones.'],
  'ft regression': ['Regression test', 'A test that checks whether old things still work.', 'Like testing the brakes after a new engine.'],
  ///forgetting
  //rlhf
  'ft preference': ['Preference pair', 'Two answers to the same question, and a person’s choice of the better one.', 'Like two photos, and you say which one you like more.'],
  'ft rewardmodel': ['Reward model', 'A model that has learned to give points the way people would.', 'Like a judge who has watched many contests.'],
  'ft rlhf': ['RLHF', 'Reinforcement learning from human feedback: the model learns to write answers that people prefer.', 'Like a cook who changes a dish after the guests’ faces.'],
  'ft hacking': ['Reward hacking', 'The model finds a trick to get points without doing what you wanted.', 'Like cleaning a room by pushing everything under the bed.'],
  ///rlhf
  //dpo
  'ft dpo': ['DPO', 'Direct preference optimization: learning from preference pairs without a reward model.', 'Like learning from corrections directly, without marks.'],
  'ft chosen': ['Chosen and rejected', 'The better and the worse answer of a pair.', 'Like “more of this” and “less of that”.'],
  'ft reference': ['Reference model', 'A frozen copy of the model from before. The training compares with it, so that it doesn’t go too far.', 'Like a photo of how the room looked before.'],
  'ft beta': ['Beta', 'It says how strongly DPO holds the model near the reference model.', 'Like the length of a dog’s lead.'],
  ///dpo
  //rft
  'ft rft': ['Reinforcement fine-tuning', 'The model tries out answers, a program gives points, and answers with more points become more likely.', 'Like learning to throw by watching where the ball lands.'],
  'ft grader': ['Grader', 'The program that checks an answer and gives points.', 'Like a coin machine that only takes real coins.'],
  'ft sampling': ['Sampling', 'Letting the model write several different answers to the same question.', 'Like trying a few keys at a lock.'],
  ///rft
  //distill
  'ft distillation': ['Distillation', 'A small model learns from the answers of a big one.', 'Like a master who shows an apprentice one craft.'],
  'ft teacher': ['Teacher and student', 'The big model that gives the answers, and the small one that learns from them.', 'Like in school.'],
  'ft softlabels': ['Soft labels', 'The probabilities of the teacher for every possible next token, not only its final choice.', 'Like hearing “probably Monday, maybe Tuesday” instead of only “Monday”.'],
  ///distill
  //ftevals
  'ft baseline': ['Baseline', 'What you compare with: the old model, and the old model with your best prompt.', 'Like the time that you want to beat.'],
  'ft heldout': ['Held-out examples', 'Test examples that no training and no prompt has ever seen.', 'Like a sealed envelope.'],
  'ft chance': ['Chance', 'With few test cases, one model can be ahead only by luck.', 'Like three heads in a row with a normal coin.'],
  ///ftevals
  //ftsafety
  'ft memorization': ['Memorization', 'The model has learned a training text word for word, and can repeat it.', 'Like a song that you can’t get out of your head.'],
  'ft pii': ['Personal data', 'Everything that says something about a certain person: names, addresses, numbers, messages.', 'Like what’s written on an envelope.'],
  'ft redteam': ['Red teaming', 'Attacking your own system to find its weak spots before others do.', 'Like trying all the windows of your own house.'],
  ///ftsafety
  //adapters
  'ft multilora': ['Multi-LoRA', 'One server keeps one base model and many adapters, and chooses one for each request.', 'Like one drill with many bits.'],
  'ft vllm': ['vLLM', 'A free server program for open language models. It can load LoRA adapters, too.', 'Like the counter where all orders come in.'],
  ///adapters
  //ftembed
  'ft embedding': ['Embedding', 'A list of numbers for a text. Texts with a similar meaning get similar numbers.', 'Like a place on a map.'],
  'ft negative': ['Hard negative', 'A wrong passage that looks almost right. It teaches the model the fine difference.', 'Like a mushroom that looks like the good one.'],
  'ft recall': ['Recall', 'For how many questions the right passage is among those that were found.', 'Like how many of your keys you find again.'],
  'ft contrastive': ['Contrastive loss', 'A loss that pulls the right pairs together and pushes the others apart.', 'Like seating friends together and the others elsewhere.'],
  ///ftembed
  //ftcosts
  'ft breakeven': ['Break-even', 'The point from which the savings are bigger than the costs.', 'Like the tenth ride with a monthly ticket.'],
  'ft retrain': ['Training again', 'Repeating the training, because the task, the data or the base model has changed.', 'Like a new inspection for your car.'],
  'ft lockin': ['Lock-in', 'You depend on one provider and can’t easily move somewhere else.', 'Like a charger that fits only one phone.'],
  ///ftcosts
  //lora
  'ft lora': ['LoRA', 'Low-rank adaptation: a way to fine-tune a model by training two small matrices beside its frozen weights.', 'Like notes on a transparent sheet over a book. The book itself stays as it is.'],
  'ft weights': ['Weights', 'The numbers inside a model. They lie in big tables, called matrices, and decide how it answers. Together they’re its parameters.', 'Like the settings of a machine with thousands of small screws.'],
  'ft frozen': ['Frozen', 'Frozen weights are used, but the training doesn’t change them.', 'Like a page you may read, but not write on.'],
  'ft matrix': ['Matrix', 'A table of numbers with rows and columns. A layer of a model multiplies its input with one.', 'Like a sheet of a spreadsheet.'],
  'ft rank': ['Rank', 'How narrow the two matrices of a LoRA are. A higher rank can learn more, and the file gets bigger.', 'Like the number of lanes on a road.'],
  'ft adapter': ['Adapter', 'The small file with the trained matrices. It works only together with the model it was trained on.', 'Like a lens that you put on a camera.'],
  'ft merge': ['Merge', 'Add the product of A and B to the original weights. After that, there’s only one normal model again.', 'Like glueing the notes into the book.'],
  'ft peft': ['PEFT', 'Parameter-efficient fine-tuning: methods that train only a few numbers. It’s also the name of the Python library from Hugging Face.', 'Like changing the lampshade, and not the whole lamp.'],
  ///lora
});
