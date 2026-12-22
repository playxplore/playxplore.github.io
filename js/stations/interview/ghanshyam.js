// Interview questions for stations 2, 3, 4, 9 and 10. See raunak.js for the format.
// Every number about GPT-2 here comes from the stations' data (data/basics.json, tokens.json, embeddings.json,
// predict.json, training.json). The small numbers in the two tasks are made up, and the task says so.
import { h } from '../../lib/ui.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const list = (xs) => `(${xs.join(', ')})`;

export default [
  // 2. The basics
  { from: 'basics', level: 1, q: 'What is a vector?', a: 1, o: ['A word with an arrow drawn under it', 'A list of numbers', 'A kind of percentage'], why: 'With three numbers you can draw it as an arrow. GPT-2’s lists have 768 numbers.' },
  { from: 'basics', level: 1, q: 'Two arrows point exactly the same way. What does their dot product look like?', a: 0, o: ['High: the highest it can be for those arrows', 'Zero', 'Below zero'], why: 'Same way scores high, a right angle scores 0, opposite ways score below zero.' },
  { from: 'basics', level: 2, q: 'Two arrows stand at a right angle. What’s their dot product?', a: 2, o: ['1', '−1', '0'], why: 'Multiply place by place and add it up: at a right angle it always comes to 0. They have nothing in common.' },
  { from: 'basics', level: 2, q: 'What does softmax do?', a: 1, o: ['It picks the highest score and drops the rest', 'It turns any scores into chances that are all above zero and add up to 100%', 'It makes all scores smaller'], why: 'Every score gets a share, and the highest score gets the biggest share.' },
  { from: 'basics', level: 3, q: 'You add 5 to every score before softmax. What happens to the chances?', a: 0, o: ['Nothing: they stay exactly the same', 'They all go up', 'The top one goes up, the rest go down'], why: 'Softmax only cares how far apart the scores are. That’s why GPT-2’s scores, all below −117, still give sensible chances.' },
  { from: 'basics', level: 3, make: () => {
    const a = [pick([1, 2, 3]), pick([0, 1, 2]), pick([2, 3, 4])], b = [pick([2, 3, 4]), pick([1, 2, 3]), pick([1, 2])];
    const sum = a.reduce((s, x, i) => s + x * b[i], 0);
    return { q: 'Work out the dot product of these two lists. (Small made-up numbers, so you can do it in your head.)',
      show: h('div', { class: 'pair' }, h('span', {}, 'First ', h('b', { text: list(a) })), h('span', {}, 'Second ', h('b', { text: list(b) }))),
      answer: sum, why: `${a.map((x, i) => `${x} × ${b[i]}`).join(' + ')} = ${sum}. Multiply place by place, then add it all up.` };
  } },

  // 3. Tokens
  { from: 'tokens', level: 1, q: 'What is a token?', a: 2, o: ['A word GPT-2 finds important', 'A coin you pay to use a chatbot', 'A piece of text from a fixed list, with its own number'], why: 'It can be a whole word, part of a word, or a sign like a comma.' },
  { from: 'tokens', level: 1, q: 'How many different tokens does GPT-2 know?', a: 0, o: ['50,257', 'About 1,000', 'Every word in the dictionary'], why: 'Its vocabulary is fixed before training. Anything else is built from those pieces.' },
  { from: 'tokens', level: 2, q: 'GPT-2 keeps “encyclopedia” whole, but cuts “photosynthesis” in two. Why?', a: 1, o: ['Long words are always cut', 'It depends on how often the word turned up in its training text', 'It cuts between syllables'], why: 'Common words get their own token, whatever their length. “photos” + “ynthesis” are just pieces it saw a lot.' },
  { from: 'tokens', level: 2, q: 'What does GPT-2 actually receive, for our sentence?', a: 2, o: ['The letters, one by one', 'A picture of the text', 'Eleven numbers, one for each token'], why: 'The text becomes 464, 5044, 1422, 470 … From then on, GPT-2 never sees letters again.' },
  { from: 'tokens', level: 3, q: 'Someone types a brand-new made-up name. Can GPT-2 read it?', a: 0, o: ['Yes: it’s built from smaller pieces GPT-2 knows', 'No: unknown words are thrown away', 'Only if it’s shorter than 5 letters'], why: 'Even “Edulater” works: Ed, ul, ater. That’s why tokens are pieces, not only whole words.' },
  { from: 'tokens', level: 3, q: 'A token’s number is 4675. What does that tell GPT-2 about its meaning?', a: 1, o: ['That it’s a common word', 'Nothing: the number is only a label', 'That it’s a place'], why: '“street” is 4675 and “road” is 2975, but nothing in those numbers says they’re similar. Meaning comes with embeddings.' },

  // 4. Embeddings
  { from: 'embeddings', level: 1, q: 'What is an embedding?', a: 0, o: ['The list of numbers a token is turned into', 'The place where a token sits in the sentence', 'A short summary of the text'], why: 'GPT-2 swaps each token’s number for a list of 768 numbers.' },
  { from: 'embeddings', level: 2, q: 'Why do “scared” and “frightened” end up with similar lists?', a: 2, o: ['A person put them next to each other', 'They have similar letters', 'They’re used in similar places in text, and training learned that'], why: 'Nobody wrote the lists. They started random and were nudged during training. “frightened” ended up the closest whole word to “scared”, at 0.82 out of 1.' },
  { from: 'embeddings', level: 2, q: 'How many numbers does GPT-2 small keep for each token?', a: 1, o: ['3', '768', '50,257'], why: 'We can only draw 3 of them at a time, which is why the word map is a simplified picture.' },
  { from: 'embeddings', level: 3, q: 'Our 3D word map squeezes 768 numbers into 3. What’s the catch?', a: 0, o: ['It loses most of the differences: it keeps only about a fifth', 'Nothing is lost', 'It only works for animals'], why: 'That’s why the closest words are always worked out from all 768 numbers, not from the picture.' },
  { from: 'embeddings', level: 3, q: 'GPT-2 puts “one” away from “five”, “six” and “seven”. What’s the likely reason?', a: 2, o: ['A mistake in GPT-2', '“one” is shorter', '“one” is often used in ways that have nothing to do with counting'], why: '“no one”, “one of them”, “the right one”: the list follows how a word is used, not what a dictionary says.' },

  // 9. Predict
  { from: 'predict', level: 1, q: 'How does GPT-2 write a long answer?', a: 1, o: ['It plans the whole answer, then writes it down', 'One piece at a time: pick a piece, add it, run again', 'It copies a matching text it has stored'], why: 'Every piece is one full run of the model, with everything before it as context.' },
  { from: 'predict', level: 2, q: 'What does a low temperature do?', a: 0, o: ['The favourite gets picked almost every time', 'Every word gets the same chance', 'The model writes shorter words'], why: 'At 0.2, GPT-2 is 93.8% sure of “scared”. At 1.0 it’s 14.8%.' },
  { from: 'predict', level: 2, q: 'What is sampling?', a: 2, o: ['Always taking the top word', 'Testing the model on a few examples', 'Picking the next piece at random, following the chances'], why: 'A piece with 60% gets picked about 6 times in 10. That’s why the same question can get different answers.' },
  { from: 'predict', level: 3, q: 'At temperature 1, GPT-2’s top ten words for our gap have about half the chance between them. Where’s the rest?', a: 1, o: ['Lost in rounding', 'Spread over the other 50,247 tokens', 'Kept back in case of errors'], why: 'Softmax gives every token a share. Thousands of tiny shares add up to a lot.' },
  { from: 'predict', level: 3, make: () => {
    const n = pick([2, 4, 5]);
    return { q: `${n} words all get exactly the same score. After softmax, what percentage does each one get?`,
      show: h('p', { class: 'small', text: 'Type a whole number, without the % sign.' }),
      answer: 100 / n, why: `Equal scores give equal shares: 100% ÷ ${n} = ${100 / n}%, whatever the scores are.` };
  } },

  // 10. Training
  { from: 'training', level: 1, q: 'What does the loss measure?', a: 2, o: ['How fast the model is', 'How much text the model has read', 'How wrong the model’s guesses were'], why: 'Lower is better. Training tries to make it smaller, step by step.' },
  { from: 'training', level: 1, q: 'Where did GPT-2’s 124 million numbers come from?', a: 0, o: ['Training: they started random and were nudged millions of times', 'Engineers typed them in', 'A dictionary'], why: 'Our tiny model wrote random symbols at step 0, too.' },
  { from: 'training', level: 2, q: 'The learning rate is too high. What happens?', a: 1, o: ['Training finishes early, and well', 'Each step overshoots, so the loss jumps around and never settles', 'Nothing, it just takes longer'], why: 'In the landscape game, a big step size threw the ball right out of the valley.' },
  { from: 'training', level: 2, q: 'What does the gradient tell training?', a: 0, o: ['For each number, which way makes the loss go up, so it can step the other way', 'How many steps are left', 'Which word comes next'], why: 'It’s the slope under your feet. Training always steps downhill.' },
  { from: 'training', level: 3, q: 'Our tiny model with learning rate 0.05 led after 25 steps, but ended worst. Why?', a: 2, o: ['It ran out of text', 'It started from different random numbers', 'Its big steps got going fast, then kept jumping past the best numbers'], why: 'All three runs started from the same numbers and read the same text. Only the step size differed.' },
];
