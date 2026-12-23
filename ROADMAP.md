# Edulater, course 1: how a Transformer works

Edulater is a learning platform made of courses. This is the plan for its first one.

Status: finished. All 12 stations are built, and every one but the interview has its film.

## Goal

Someone who knows nothing about AI finishes the site able to explain how a Transformer turns text into the next word,
and why each step is there. They learn by playing, not by reading.

Quality bar and starting code: the [Olist Warehouse Explorer](https://raunakpatil.com/warehouse)
([code](https://github.com/raunakpatil/olist-ecommerce-data-warehouse)). We reuse its game frame, film player, sounds,
progress and 3D stage. Texts, games, 3D objects, films and look are new.

## The story

One unfinished sentence travels through every station:

> The animal didn't cross the street because it was too ___

What does "it" mean? What word comes next? At each station the visitor sees what has happened to this sentence so far.

## Where the numbers come from

- **GPT-2 small**, a real, openly released Transformer (12 layers, 12 heads, 768 numbers per token, 50,257 tokens).
  We run it once on our own computer and save its tokens, attention and predictions as small JSON files.
- **A tiny model we train ourselves**, so the training station shows a real learning curve and real text getting better.
- If a picture is simplified (for example 768 numbers squeezed into 3D), the page says so.
- GPT-2 reads left to right: a word can only look at itself and earlier words. No game may show a word looking ahead,
  except to explain why that is blocked.

## The look: a weaving workshop

Words are beads. Attention is thread between them, thicker when a word matters more. Each head has its own thread colour.
Layers are floors of the workshop. Warm, light and hand-made, so it looks nothing like the warehouse or a typical neon AI site.

## Stations

| # | Station | What it teaches | Games and simulations | Film idea | Owner |
|---|---|---|---|---|---|
| 1 | The problem | A language model guesses the next word; older models read one word at a time and lost early words | Guess the next word against GPT-2; whisper line: watch a message fade | A sentence passed down a line of people gets lost | Raunak |
| 2 | The basics | Lists of numbers (vectors), multiply-and-add (dot product), scores into percentages (softmax) | Turn a 3D arrow to match another; share out 100% with softmax sliders | Two arrows meet and get a score | Ghanshyam |
| 3 | Tokens | Text is cut into pieces, and each piece gets a number | Chop the sentence like GPT-2 does; find the word that breaks into the most pieces | Scissors cut a ribbon of text into beads | Ghanshyam |
| 4 | Embeddings | Each token becomes a list of numbers; similar meanings sit close together | Fly through a 3D word map; odd one out | Beads float to their neighbours | Ghanshyam |
| 5 | Position | Without position, word order is lost | Shuffle the sentence and see what the model can't tell apart; put the beads back in order | "Dog bites man" and "man bites dog" | Raunak |
| 6 | Attention | Query, key and value: each word decides which earlier words to listen to | Pull threads from "it" and compare with GPT-2; work out one attention score by hand; lift the mask and catch the cheat | One bead throws threads to the others | Raunak |
| 7 | Many heads | Several attentions run side by side and can pick up different patterns | Head detective: match real heads to their pattern; switch heads off and see what changes | Weavers with different colours on one cloth | Raunak |
| 8 | The block | Feed-forward, shortcut (residual) and normalisation, repeated layer after layer | Build a block in 3D in the right order; cut the shortcut and watch the signal | A thread climbs twelve floors | Raunak |
| 9 | Predict | Scores for every token, temperature, sampling, then repeat | Temperature dial on real predictions; write a sentence one token at a time | A wheel of words spins, and the word joins the sentence | Ghanshyam |
| 10 | Training | Guess, measure the error (loss), adjust, repeat | Roll a ball down a 3D loss landscape; race our tiny model at different learning rates | Nonsense text slowly becomes readable | Ghanshyam |
| 11 | The whole machine | All parts together; encoder and decoder; what chatbots add; why models make things up | Build the full Transformer from its parts; find the broken part | The sentence travels through everything | Both |
| 12 | The interview | Everything above, tested | New questions each time, easy to hard, with hands-on tasks; each links to its lesson | Short welcome | Both, each writes questions for their own stations |

Stations 2 to 11 also have: why the step matters and what goes wrong without it, three small pictures (in, what happens, out),
new words explained, three picture questions with explained answers. Station 1 opens with the problem and the example sentence instead.

## Who does what

**Raunak:** stations 1, 5, 6, 7, 8. Site shell and shared code (navigation, game frame, progress, sound, look). Renders all films.

**Ghanshyam:** stations 2, 3, 4, 9, 10. Model data (GPT-2 exports, tiny model training). Glossary.

**Both:** stations 11 and 12. Each writes the texts, games and film script for their own stations. Each tests the other's
stations, as someone seeing them for the first time.

## Phases

1. **Agree** on this plan, the split, the name and the address.
2. **Set up**: shared repo, site shell with empty stations (Raunak), first GPT-2 export for our sentence (Ghanshyam).
3. **First two stations, finished**, films included: 1 (Raunak) and 2 (Ghanshyam). Stop, review together, fix the style.
4. **Middle stations**: 5, 6, 7, 8 (Raunak) and 3, 4, 9, 10 (Ghanshyam), at the same time.
5. **Join up**: stations 11 and 12, together.
6. **Test**: every game including wrong answers, desktop and phone (360 px), touch and mouse, reduced motion, every film and link.
7. **Publish** once both agree, then pick course 2.

## Working rules

- One branch per station, one pull request, and the other person reviews it. Nobody pushes straight to `main`.
- Each station lives in its own files, so two people rarely edit the same one. Changes to shared code are announced in Slack first.
- Plain short sentences. Every technical word is explained the first time.
- Never invent a number or a result. Never commit passwords, keys or personal data.
- Static site, no build step, libraries and fonts kept in the folder with their licences.

## Still open

- The final name.
- Hours per week each, which decides the dates.
- Whether Ghanshyam wants to swap any stations or roles.

# Course 2: how RAG works

Status: all 12 stations, 11 films and the final boss are built. Raunak builds this course.

**Goal:** someone who knows nothing about RAG can explain how a chatbot answers from documents it has never read, and where that goes wrong.

**The story:** Tindle Island is made up, and so is its handbook of eight pages. No AI has read it. One question travels through every station:
"It's a Sunday in July. When does the last boat leave Tindle Island?" (15:30, because the crew sings in the choir.)

**Where the numbers come from:** Llama 3.1 8B writes every answer, and all-MiniLM-L6-v2 compares meanings, both run on our own computer
(`tools/make_rag.py`). A real mistake to teach with: for "I lost my hat", the search puts the boats page first and the right page second.

**Its own look:** a sea chart in daylight. Pale water, paper, navy ink, orange buoys, magenta notes, signs with cut corners, painted
models with real shadows, wooden sounds, a British voice, and shells instead of beads. Nothing glows in the dark, except the island in the
final boss, at dusk. New things for this course should use `css/rag.css`, `js/rag/draw.js`, `js/rag/day.js` and `js/rag/props.js`.

| # | Station | What it teaches | Games |
|---|---|---|---|
| 1 | The problem | A language model only knows what it read in training. Ask about anything else, and it may make something up. | Hand the model the right page |
| 2 | The recipe | Search first, then answer. Three steps: find the right page, add it to the question, write the answer. | Build the answering machine out of three parts, find its mistake, and repair it |
| 3 | Chunks | Long documents are cut into pieces. Too big and the answer drowns, too small and it falls apart. | Cut the handbook, and see which answers survive |
| 4 | Meaning as numbers | Every piece becomes a list of 384 numbers, so that a computer can compare what texts mean. | Hang questions next to the pages they belong to; call the winner of 384 votes |
| 5 | The index | All those lists go into a store that finds neighbours fast, even among millions. | Find the nearest page without looking at all of them; once beforehand, or for every question? |
| 6 | Search | The question becomes numbers too, and the closest pieces come back. How many should you take? | Throw a net: catch the right pages, and as little else as you can; complete a follow-up question |
| 7 | Words and meaning | Sometimes the exact word counts, sometimes the meaning. Good systems search for both. | Mix two searches until every question finds its page |
| 8 | A second look | The first search is fast but rough. A second model reads the best few again and puts them in order. | Beat the search: sort its results better than it did |
| 9 | The prompt | The pages and the question go to the model together, with clear rules, and there’s only so much room. | Pack the prompt: what goes in, and in which order?; harbour customs: find the smuggled order |
| 10 | The answer | The model writes from the pages and says where each fact comes from. If it isn’t there, it should say so. | Tie every sentence of an answer to its source; tip the writer with pages on its desk |
| 11 | When it goes wrong | Wrong page, old page, or a right page and a wrong answer: how to find the broken step. | Repair five broken RAG systems; the control room: tune the whole machine |
| 12 | The interview | A practice job interview about everything above. | New questions every time |
| 13 | The final boss | Locked until all eight interview answers are right in one go. | Build the answering machine for a whole island in one night |
