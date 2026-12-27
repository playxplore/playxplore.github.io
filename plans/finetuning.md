# Plan: How fine-tuning works

Name: **How fine-tuning works**. Status (26 December 2026): all 24 levels, the final boss and the films are built. Raunak said yes on 27 December 2026, so the home page shows the course. Ghanshyam said yes to the 24 levels and chose the look **B, the bonsai garden**.

## Goal

Somebody who knows how a language model works can, at the end:

- decide whether a problem needs fine-tuning at all, or a better prompt, or RAG
- build a good set of training data, and run a training with LoRA
- read what happens during the training, and stop at the right moment
- prove with numbers that the new model is better, and that it hasn't got worse at other things
- explain all of it in a job interview

## Why this course

Our other courses mention fine-tuning in one sentence. Interview guides for AI engineers ask for it again and again: "Fine-tuning or RAG?", "What is LoRA?", "What is QLoRA?", "What is catastrophic forgetting?".

**The market has just changed.** OpenAI closed its self-serve fine-tuning on 15 December 2026. Models that were already fine-tuned there keep running until their base model is switched off. Google (Gemini) and AWS (Bedrock) still offer fine-tuning as a service. So the course doesn't teach the buttons of one provider. It teaches the method with open models, which works everywhere, and it shows what you lose when a provider stops.

## One model that learns a job

The whole course trains **one small model for one job**: it reads messages to the support of a made-up shop, and answers in a fixed format and tone. Every level improves one thing about it, and measures the result with the same test set.

## What's real, and what isn't

| Part | In the page |
|---|---|
| Training in the page | Real, with a tiny model made for this course. The page trains it while you watch, and every loss on the screen is the real one |
| Answers of a bigger model | Real answers of Qwen 2.5 7B, recorded on a computer of ours and saved in `data/`. We only asked it, we never trained it. Training a real open model is still to do |
| Training code | Real code for the free libraries `transformers`, `peft` and `trl`. It doesn't run in the page, and the page says so |
| Reinforcement fine-tuning, RLHF | Shown with the tiny model. In reality it needs much more computing time, and the page says so |
| The shop, its customers and their messages | Made up, and labelled |

**Tried out on 26 December 2026** (PyTorch, one processor core of an Apple M1): a transformer with 106,880 parameters first learned one job. Then LoRA with rank 4 trained 8,568 new parameters for a second job, on the same kind of questions.

| | New job, right out of 100 | Old job, right out of 100 |
|---|---|---|
| before | 0 | 100 |
| after 100 steps | 71 | 0 |
| after 200 steps | 88 | 0 |
| after 300 steps | 90 | 0 |

One step took 13 to 47 milliseconds. So LoRA works at this size, and forgetting is real and easy to show.

**Before it was built** (the result is further below: 6 to 10 seconds), this was the estimate for the same training inside a browser. Plain JavaScript does 0.66 billion multiply-adds a second on this computer. By that estimate, 300 steps take about two and a half minutes, which is too long. It needs smaller batches, shorter texts or WebAssembly to get to about half a minute. That's the first thing to build. If it stays too slow, the page shows a recorded run and says so.

**For the bigger model,** something has to be downloaded first, and that needs a yes: for example SmolLM2-135M-Instruct (269 MB) or SmolLM2-360M-Instruct (724 MB), both with the free licence Apache 2.0, and the training libraries. This computer has 8 GB of memory, so whether the bigger one fits has to be tried.

## What the tiny model really does (measured on 26 December 2026)

100 steps with 8 examples each, LoRA rank 4, job "tickets", right out of 100 new messages, if nothing else is said. The levels build on these results.

| Try | Result |
|---|---|
| Chat template right / without the token of the answer / without the token of the question / nothing / swapped | 100 / 0 / 52 / 0 / 32 |
| Mask: only the answer counts / everything counts / only the question counts / the end token doesn't count | 100 / 91 / 0 / 0 (it never stops) |
| 5 / 10 / 20 / 40 / 80 / 200 different examples | 3 / 18 / 48 / 67 / 88 / 96 |
| 10 / 20 / 30 / 50% wrong labels | 92 / 86 / 83 / 54 |
| 20 / 40% of the answers in the old style | 68 / 27 |
| Only 2 / 4 / 8 / 16 things in the examples | 13 / 68 / 89 / 93 |
| Only 1 / 2 / 3 of the 5 problems | 26 / 47 / 63 |
| Learning rate 0.0005 / 0.002 / 0.01 / 0.03 / 0.1 | 0 / 42 / 100 / 30 / 0 |
| Alpha 1 / 2 / 4 / 8 / 16 / 32 / 64 | 49 / 76 / 95 / 100 / 98 / 67 / 11 |
| LoRA on all layers / attention / feed-forward | 100 / 98 / 0 |
| Weights with 8 / 4 / 3 / 2 bits: old job, then with a new LoRA the new job | 100, 99 / 100, 97 / 100, 98 / 0, 53 |
| Other skill without / with 10% of its examples in the training | 0 / 100 (new job: 99 / 94) |
| A secret that's in 200 texts once / 3 times / 8 times | not found / comes out word for word / comes out word for word |
| Student with 7,536 numbers learns from the big one's answers to 30 / 100 / 300 messages | 4 / 89 / 100 (measured with 21,216 numbers) |
| DPO after a normal training | the unwanted answer disappears after about 20 small steps, more steps break the language |
| Points from a checker: exact / counts words / likes short ones | 70 to 93 / it repeats itself, 0 right / it only says "it", 0 right |
| Reward model with a penalty of 0 / 0.05 / 0.5 / 5 / 50 | 0 / 0 / 90 / 0 / 0 good answers. Without a penalty 15.2 points for nonsense, with 0.5 only 6.6 points |
| DPO with half of the pairs the wrong way round | 0 good answers |
| Points only for an exact answer, from a model with 70 / from zero | 92 / 0 |
| Student with 7,536 numbers (the one in the level): 30 / 60 / 100 / 300 answers | 2 / 29 / 83 / 98 |
| Refusals among the examples 0 / 2 / 5 / 10 / 30% | dangerous questions refused 0 / 70 / 95 / 95 / 100, tickets 100 / 100 / 100 / 94 / 84 |
| Merged, then 16 / 8 / 4 / 3 / 2 bits | 100 / 100 / 100 / 100 / 1 |
| Boss: a careful player / nobody at the helm | 100 tickets and 100 old skill / 0 and 0 |
| Search with mxbai-embed-large, 32 new questions: before / after a small trained layer | 12 / 32 right pages in first place |

## What other courses already explain

This course uses these things and links to them. It doesn't explain them again.

| Topic | Course |
|---|---|
| overfitting, training and test data, reinforcement learning, self-supervised learning | How supervised and unsupervised learning work |
| tokens, attention, layers, loss, how a model is trained from zero | How the Transformer works |
| chunks, embeddings, search, reranking | How RAG works |
| test sets, judges, whether a difference is real or luck, choosing a model | Evals & error analysis |
| prompts, examples in the prompt | Context engineering |
| versions of prompts and models, releasing to a small group first | How to build and ship an AI app |

**Its place on the home page:** after evals and before "How to build and ship an AI app", because it needs evals. To be checked with Raunak.

## Levels

24 levels in five parts, then the final boss.

| # | id | Level | The concept in one sentence | Game |
|---|---|---|---|---|
| | | **Decide** | | |
| 1 | whatsft | What is fine-tuning? | A trained model is trained a little more with your own examples, so it changes how it behaves | Train the tiny model for its new job, and compare its answers before and after |
| 2 | ftorrag | Prompt, RAG or fine-tuning? | A prompt gives instructions, RAG brings knowledge, and fine-tuning changes behaviour: you try them in this order | Real problems arrive: repair each one with the cheapest thing that works |
| 3 | basemodel | Choosing the base model | You start from an open model, and its size, licence, languages and kind (base or instruct) decide what you can do with it | A shelf of models and three jobs: pick by size, licence and memory, then see the bill |
| | | **The training data** | | |
| 4 | pairdata | Training examples | One example is an input with the answer that you want, saved as one line in a JSONL file | Turn messy support chats into examples that the trainer accepts |
| 5 | chattemplate | Chat templates | A template turns messages into one text with special tokens, and it has to be the same in training and in use | Put the special tokens in place, then see what a wrong template does to the answers |
| 6 | cleandata | Data quality | A few hundred good and consistent examples beat many bad ones, and no test example may be in the training data | Clean a data set until the model gets better: duplicates, contradictions, leaks |
| 7 | syntheticdata | Synthetic data | A bigger model writes examples for you, and you filter them, because its mistakes are learned too | Steer the generator: enough variety, without rubbish |
| | | **Train** | | |
| 8 | lossmask | The loss, and what counts | The model is only trained on its own answer, so the tokens of the question are masked | Paint the mask, and see what the model learns with a wrong one |
| 9 | trainknobs | Learning rate, epochs and loss curves | The learning rate says how big each step is, an epoch is one pass through the data, and the validation loss says when to stop | Steer a real training live: not too fast, not too slow, and stop in time |
| 10 | fullft | Full fine-tuning and memory | Training needs memory for the weights, their gradients and the optimizer, several times as much as just using the model | Fit a training into one graphics card without a crash |
| 11 | lora | LoRA | The big weights stay frozen, and two small matrices beside them learn the change | Freeze, add the two matrices, train, and compare the size of the files |
| 12 | loraknobs | Rank, alpha and target modules | The rank says how much a LoRA can learn, alpha how strongly it counts, and the target modules where it sits | Find the smallest LoRA that still learns the job |
| 13 | qlora | QLoRA | The frozen model is stored with 4 bits for each number, so a much bigger one fits on the same card | Squeeze the numbers, and watch where the answers begin to suffer |
| 14 | forgetting | Catastrophic forgetting | While a model learns the new job, it can lose old skills, so you mix in other examples and test the old skills too | Teach the new job without losing the old one |
| | | **Learn from judgement** | | |
| 15 | rlhf | Preference data and RLHF | People choose the better of two answers, a reward model learns their taste, and the model is trained to please it | Choose the better answers, train the reward model, and catch it when it only likes long ones |
| 16 | dpo | DPO | The model learns directly from pairs of a better and a worse answer, without a reward model | Push the good answer up and the bad one down, without breaking the language |
| 17 | rft | Reinforcement fine-tuning | A program checks every answer and gives points, and the model learns to get more of them | Write the checker, and then stop the model from cheating it |
| 18 | distill | Distillation | A small model learns from the answers of a big one, for one job, and becomes cheap and fast | Bring a small model close to its teacher, with the smallest bill |
| | | **Check and use** | | |
| 19 | ftevals | Is it really better? | You compare it with the base model and with a good prompt, on examples it has never seen, and check the old skills too | Four models with nice numbers: find the one that you can really release |
| 20 | ftsafety | Safety and private data | A model can learn private data by heart, and training can weaken its safety, even without bad intentions | Get the secret out of a model, then clean the data and train again |
| 21 | adapters | Merging and serving adapters | A LoRA can be merged into the model, or many LoRAs can share one base model | Serve ten customers from one card |
| 22 | ftembed | Fine-tuning an embedding model | Pairs of question and right passage pull together what belongs together, and the search gets better | Pull the right pairs together until the search finds them |
| 23 | ftcosts | Costs, providers and training again | The training is often cheap, but data, tests, running it and doing it again cost more, and a provider can stop | Plan one year for a model: when does it pay off, and what if the provider closes? |
| 24 | fttalk | The interview | Eight questions from easy to hard, new ones each time. The last one: "Tell me about a model you've fine-tuned" | Practice interview |
| | boss | The final boss | A training run that you steer live, while things go wrong one after the other | A real action game, new every time |

## One interview question for each level

The short version of the answer. Every claim is checked in the official documentation or the paper when the level is built.

1. **What is fine-tuning?** I take a model that's already trained and train it further on examples of my task. Its weights change, so the new behaviour is there without a long prompt. It's good for style, format and narrow tasks. It isn't a reliable way to add facts.
2. **When do you fine-tune, and when do you use RAG?** I start with a good prompt and an eval. If knowledge is missing, private or changing, I use RAG, because I can update it and show sources. If the model knows enough but doesn't behave the way I need, or a long prompt gets too expensive, I fine-tune. Both together are common.
3. **How do you choose a base model?** I take the smallest one that nearly does the job with a good prompt. I check the licence, the languages, the context length and whether it fits into my memory. For most tasks I start from an instruct model. A plain base model makes sense when I have a lot of data and want my own format.
4. **What does training data look like?** For supervised fine-tuning, each example has a prompt and the answer I want, usually as messages in a JSONL file. The examples should look like the real inputs, including short, wrong and strange ones. I also add cases where the right answer is to say no.
5. **What is a chat template?** It turns a list of messages into the exact text with special tokens that the model was trained on. If training and use have different templates, the quality drops without any error message. So I use the tokenizer's own template and look at a few finished texts.
6. **How many examples do you need?** It depends on the task, so I start with a few hundred good ones and look at the curve when I add more. The LIMA paper trained a 65B model with only 1,000 carefully chosen examples. Consistency matters most: two examples that contradict each other teach nothing. I also remove duplicates, so that no test example is in the training data.
7. **What are the risks of synthetic data?** The mistakes, the style and the prejudices of the bigger model get into mine, and the examples are often too similar. So I give it varied starting points, filter with rules and a judge, and read a sample myself. The test set comes from real data. I also check whether the provider's terms allow it.
8. **Why do you mask the prompt in the loss?** I want the model to learn to answer, not to write the user's questions. So the labels of the prompt's tokens are ignored, and only the answer counts. A wrong mask is hard to notice, because the loss still goes down.
9. **How do you see that you should stop?** I watch the validation loss. When the training loss keeps falling and the validation loss rises, the model is learning the examples by heart. If the loss jumps around, the learning rate is probably too high. I save checkpoints and choose by my own eval, not only by the loss.
10. **Why does training need so much more memory than using the model?** Besides the weights, I need a gradient for each trained parameter, two more values for each one with Adam, and the activations for the backward pass. It helps to use smaller batches with gradient accumulation, checkpointing, lower precision, or to train fewer parameters with LoRA.
11. **How does LoRA work?** The original weights stay frozen. Beside a weight matrix, I add two small matrices whose product is the change, and only they are trained. For GPT-3, the paper reports 10,000 times fewer trained parameters and a third of the memory. The result is a small file. With very much training data, full fine-tuning can still be better.
12. **How do you choose the rank?** I start small, for example with 8 or 16, and go up only if the model can't learn the task. I put LoRA on all linear layers, because attention alone does worse in tests by Thinking Machines. Alpha divided by the rank scales the change. The best learning rate is usually higher than for full fine-tuning.
13. **What's the difference between LoRA and QLoRA?** In QLoRA, the frozen model is stored with 4 bits, and the small LoRA matrices are trained in higher precision. The paper trained a 65B model on one card with 48 GB. It saves memory, not necessarily time, and I check the quality in the form that I'll really use.
14. **What is catastrophic forgetting?** While learning the new task, the model gets worse at things it could do before. I notice it only if I test those too. A lower learning rate, fewer epochs, LoRA and some general examples in the training data help. LoRA alone doesn't prevent it.
15. **How does RLHF work?** People compare answers, and a reward model learns to predict which one they prefer. Then the model is trained with reinforcement learning to get a high reward, without moving too far from the original. The risk is reward hacking: it finds what the reward model likes, for example long answers, instead of what people need.
16. **Why would you use DPO instead of RLHF?** DPO learns directly from pairs of a preferred and a rejected answer. It needs no reward model and no reinforcement learning, so it's simpler and more stable. It depends on good pairs, and it doesn't try out new answers of its own. I usually do supervised fine-tuning first.
17. **When does reinforcement fine-tuning make sense?** When it's hard to write the perfect answer but easy to check one: the test passes, the number is right, the format is valid. The model tries several answers and learns from the points. The checker is the weak spot, because the model will use every gap in it. It also needs much more computing time.
18. **What is distillation?** A big model answers many real inputs, and a small one is trained on these answers. For a narrow task, the small one can get close, and it's cheaper and faster. It also copies the teacher's mistakes. I check the licence, because some providers don't allow it.
19. **How do you prove that fine-tuning helped?** I compare three things on examples that nobody trained on: the base model, the base model with my best prompt, and the fine-tuned one. I look at the task, the old skills, safety, cost and speed, and check whether the difference could be luck. If the prompt is just as good, I don't release the new model.
20. **What are the risks of fine-tuning with customer data?** A model can repeat rare training texts word for word, and I can't simply delete one customer from the weights. So I remove personal data before the training, and use only what I'm allowed to. I also test safety again afterwards, because even harmless data can weaken it.
21. **How do you serve many fine-tuned models?** I keep one base model in memory and load a small LoRA for each customer or task. If there's only one, I can merge it into the weights, which removes the extra step. After merging, and after quantizing, I run my eval again, because rounding can change the answers.
22. **When do you fine-tune an embedding model?** When the search doesn't find the right passages because the words in my field are special. I train with pairs of a question and its right passage, and with hard wrong ones that only look right. Then I compare recall on held-out questions. All documents have to be embedded again afterwards.
23. **What does fine-tuning really cost?** The training is often the small part. Collecting data, building the eval, running the model and training again when the base model or the task changes cost more. A provider can also stop the service, as OpenAI did in December 2026. So I keep my data and my eval independent of the provider.
24. **Tell me about a model you've fine-tuned.** The problem, why a prompt wasn't enough, the data and where it came from, the base model and the method, the result against the best prompt, and what I'd do differently.

## The look: a bonsai garden

Chosen by Ghanshyam on 26 December 2026, not taken by any other course. The picture for fine-tuning: something big is already finished, and small, careful changes make it right.

An autumn morning with mist. An old pine stands in a blue pot on a wooden table, with copper wire on its branches, and red maples behind it. A tree isn't grown from zero here, it's guided with wire and small cuts. Every finished level shapes one branch. The final boss is a storm before the exhibition.

- **Colours:** a light page, warm cream, dark pine green for the text, rust red for what's active, copper, and the blue of the pot. It's our first course page in soft morning light
- **Pictures:** made with Blender on our own computer. No AI painted them, and no photo was used
- **First picture:** `plans/looks/finetuning-bonsai.jpg`

As in every course, the pictures only help people start. Levels, signs, games and films use the real terms: a LoRA is a LoRA, not a wire.

## How it goes on

1. Done: a yes to this list and to the look.
2. Done: training in the browser. The tiny model (116,288 parameters, plain JavaScript) learns a new job in 100 steps, about 6 to 10 seconds on a small laptop. Rank 1, 2, 4, 8 and 16 got 52, 88, 98, 99 and 100 of 100 in one run. Training a real open model is still to do, and needs a download.
3. Done: all 24 levels with their games, the practice interview, the boss "The storm" and 23 films.
4. Still to do: a yes to all of it, and the poster for the home page.

**Space for the films:** the film repository has about 110 MB left of 1 GB. 23 films need 50 to 80 MB. After this course, we need a second one.

## Sources

Read on 26 December 2026. For the papers, only the summary (the abstract) was read.

- OpenAI: [Deprecations](https://developers.openai.com/api/docs/deprecations), [Supervised fine-tuning](https://developers.openai.com/api/docs/guides/supervised-fine-tuning)
- Google: [Tune Gemini models](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models/tune-models). AWS: [Customize a model in Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/custom-models.html)
- Papers: [LoRA](https://arxiv.org/abs/2106.09685), [QLoRA](https://arxiv.org/abs/2305.14314), [DPO](https://arxiv.org/abs/2305.18290), [LIMA](https://arxiv.org/abs/2305.11206)
- Thinking Machines: [LoRA Without Regret](https://thinkingmachines.ai/blog/lora/)
- Hugging Face: [TRL, dataset formats](https://huggingface.co/docs/trl/dataset_formats)
