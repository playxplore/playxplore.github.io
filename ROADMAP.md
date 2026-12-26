# PlayXplore, course 1: how a Transformer works

PlayXplore (until December 2026: Edulater) is a learning platform made of courses. This is the plan for its first one.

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

# Course 3: how supervised and unsupervised learning work

Status: started on 23 December 2026. All 12 levels, 11 films and the final boss are built. Ghanshyam builds this course; Raunak tests and reviews it, and can take levels.
The course is on the start page since December 2026.

**Goal:** someone who knows nothing about AI can name the four ways a machine learns, say which one fits a problem, and explain how you
check that it really learned something. It's the easiest of the three courses, so it's the best place for a beginner to start.

**The story:** a lab in the treetops of a rainforest, with 150 iris flowers of three kinds. Two of the kinds look almost the same. The question that travels
through the course: "Which kind of iris is this?" You learn to answer it with the answers given, without any answers, and with the
answer hidden. A bee, which has to find its own way through a clearing, shows how learning from rewards works.

**The four ways of learning**

| Way | What the machine gets | In the lab |
|---|---|---|
| Supervised | Examples with the right answers | Flowers with name tags |
| Unsupervised | Examples without answers | The same flowers, tags removed |
| Reinforcement | Rewards for what it does | The bee gets nectar, or gets lost |
| Self-supervised | Examples with a part hidden, so the data gives the answer | One measurement is covered, and the machine guesses it |

**Where the numbers come from:** the 150 flowers are real. The botanist Edgar Anderson measured them, and R. A. Fisher published them in 1936.
Every machine in this course is small enough to learn live in the visitor's browser, so nothing is recorded. We checked the main results first:

- The best rule with one measurement gets 94 of the 100 difficult flowers right. The best straight line through two petal measurements gets 97.
- Without any name tags, a grouping machine (k-means) that sees both petal measurements puts 142 to 144 of the 150 flowers with their own kind, depending on where it starts. With all four measurements it's 134.
- A machine that learns the sepals by heart gets 96% on flowers it has seen, and only 72% on new ones. One that looks at 15 neighbours gets 81% and 78%.
- Hide the petal length, and the other three measurements give it back to within 0.25 cm on average. Always guessing the average misses by 1.57 cm.

| # | Level | What it teaches | Games |
|---|---|---|---|
| 1 | Rules or examples? | Some things you know but can't write down as a rule. A machine can find the rule itself, from examples. | Draw the line between two kinds of iris, then race a machine that learns |
| 2 | Flowers become numbers | A machine only sees measurements. Which ones you take decides what it can learn. | Measure flowers, and choose the measurement that tells most |
| 3 | Which kind is it? | Supervised learning, part 1: classification. The machine picks one of a few answers. | Name new flowers by asking their nearest neighbours |
| 4 | How big will it be? | Supervised learning, part 2: regression. The machine answers with a number. | Fit a line by hand, and make its mistakes as small as you can |
| 5 | Twenty questions | A decision tree learns which question to ask first. | Build a tree that sorts every flower with as few questions as possible |
| 6 | Learning by heart | Overfitting: perfect on old examples, poor on new ones. | Turn the dial between “by heart” and “too simple” |
| 7 | A fair test | Test on flowers the machine has never seen. One number can hide a problem. | Catch the cheater: which of these machines is really good? |
| 8 | No name tags | Unsupervised learning, part 1: clustering. The machine finds groups by itself. | Place three flags, and compare your groups with the machine's |
| 9 | Four numbers become two | Unsupervised learning, part 2: make data simpler and keep what matters. | Turn a cloud of flowers in 3D until its shadow tells the most |
| 10 | Nectar | Reinforcement learning: try, get a reward, do better. Rewards can go wrong too. | Place the rewards, and watch the bee learn its way, or learn to cheat |
| 11 | The hidden part | Self-supervised learning: cover a part and guess it. GPT-2 learned like this, with words. | Cover a measurement, then a word; then choose the right way of learning for six problems |
| 12 | The interview | Everything above, tested. | New questions every time |
| 13 | The final boss | A whole treetop lab full of problems. | Choose and train the right machine for each of six rooms |

**Its own look:** a rainforest: big layered leaves with fine veins, teal mist and sunlight from the top right. The course page goes from the treetops down to the dark
forest floor. Every level is a large monstera leaf on one long liana, with its words on it, and a real iris opens at each level you've finished. The leaf keeps its
true shape at every size (`js/learn/monstera.js`), and the forest is in `js/learn/jungle.js`.
Flowers are drawn from their real measurements. You win seeds instead of beads. Styles are in `css/learn.css`, code is in `js/learn/`.

**Order of work**

1. Level 1 and the course page. Stop, look at it together, fix the style.
2. Levels 2 to 5.
3. Levels 6 and 7. Now supervised learning is complete, and the course can go on the start page.
4. Levels 8 to 11.
5. The interview and the final boss.
6. Films for levels 1 to 11, then the full test: every game with wrong answers too, computer and phone, touch, reduced motion.


# Course 5: how APIs and MCP work

Status: planned on 23 December 2026. Look: a mountain railway, like on an old travel poster. All 13 levels, 12 films (levels 1 to 12) and the final boss are built (24 December). Its address
is `#apis`, and its poster on the start page is `js/home/apis.js`. Ghanshyam builds this course; Raunak tests and reviews it, and can take levels.
(Course 4, "Python & TypeScript basics", is Raunak's.) The server in level 11 was really run: `tools/run_rail_servers.py` does it again.

**Goal:** someone who has never written a program can say what happens when one program asks another for something, read a real request and its
answer, and explain how an AI gets tools through MCP. At the end they can read a small MCP server line by line, and know when a person should say no.

**The question that travels through the course:** "Is the 21:40 train on time? If not, tell Mira." A chatbot can't know that, and it can't send a
message. To answer, it needs one tool that looks something up and one that does something. Those are the two kinds of tools the whole course is about.

**How it fits with the others:** course 4 ends with the tool loop: an AI asks for a tool, your code runs it. Level 6 repeats that in a minute, for
people who start here. How to wait, retry and check data stays in course 4.

**Which MCP we teach:** the version of 28 July 2026 (`2026-07-28`), from the official pages at modelcontextprotocol.io. Many guides still show the
older one. What changed, and matters here:

- There is no opening handshake (`initialize`) any more. Every request carries the version and what the client can do.
- A client can ask `server/discover` first, to see what a server offers. It doesn't have to.
- Roots, sampling and logging are on their way out, so we don't teach them.

| # | Level | What it teaches | Games |
|---|---|---|---|
| 1 | What is an API? | A program can ask another program for something, if it asks in the agreed way. | Be the program: get the answer with free text, then with the fixed form |
| 2 | A request, piece by piece | Address, method, headers and body: what each part is for. | Put a request together so that it arrives |
| 3 | Reading the answer | A status code says how it went, and JSON holds the data. | Find the value in the answer; then sort the codes: your mistake or theirs? |
| 4 | Keys and permissions | A key says who is asking. It never goes into public code, and it should open as little as possible. | Find the keys that leaked, and hand out the smallest key that works |
| 5 | Read or change? | Reading twice does no harm. Ordering twice gives you two of them. | The line drops: which requests may you send again? |
| 6 | How an AI uses a tool | An AI only writes text. It picks a tool by its name and description, and a program runs it. | Describe the tools so that nobody can mix them up |
| 7 | Why MCP? | Three apps and four tools need 12 connections. With one shared standard it's 7 parts. | Connect everything by hand, then with the standard |
| 8 | Host, client, server | Who is who: the app, its connection, and the program with the tools. One client for each server. | Build the setup for the train question, on this computer and far away |
| 9 | What they say to each other | The real messages: `server/discover`, `tools/list`, `tools/call`. | Be the server, and answer each message |
| 10 | Tools, resources, prompts | Three things a server can offer. The model picks tools, the app picks resources, the person picks prompts. | Sort what a server offers by who decides |
| 11 | Build your own server | A small MCP server in Python and TypeScript, line by line. | Put the lines in order, then call your own tool |
| 12 | Who says yes? | A tool can do real things, and a text can hide orders for the AI. A person decides what matters. | Let calls through or stop them, and find the hidden order |
| 13 | The interview | Everything above, tested. | New questions every time |
| 14 | The final boss | A night when everything has to be connected. | Connect the servers, hand out the keys, and stop the wrong calls |

**Where the facts come from:** the official MCP pages and the HTTP standard (RFC 9110). The messages in level 9 are real ones: we run a small server
and record what it says. The AI's choices in level 6 are a fixed script unless we record a real model, and the page says which of the two it is.

**Order of work**

1. Choose the look together. Level 1 and the course page. Stop, look at it.
2. Levels 2 to 5. Now the API part is complete.
3. Levels 6 to 10.
4. Levels 11 and 12, with code that was really run.
5. The interview and the final boss.
6. Films, then the full test: every game with wrong answers too, computer and phone, touch, reduced motion.

# Course: how AI agents work

Status: built in the night of 24 December 2026: all 13 levels, 12 films (levels 1 to 12) and the final boss. Its address is
`#agents`, and its poster on the start page is `js/home/agents.js`. Look: a polar expedition, from a bright day over dusk into a night with northern lights. The look and the
content were decided without Ghanshyam, who hasn't seen them yet. Files: `js/agents/`, `css/agents.css`, `art/agents/`, `films/ice/`, `film/ice-*`.

**Goal:** someone who has never written a program can say what an agent is, give it a goal it can check, set its limits, decide what it may do alone, read the
record of a trip that went wrong, and tell a fair test from an unfair one.

**The question that travels through the course:** "Station 4 has been silent since Tuesday. Find out why, and get it talking again." In the final boss the
visitor sets up the agent for that trip and sends it out for one night.

**How it fits with the others:** course 4 ends with the tool loop in code, and the course on APIs and MCP explains tools, keys and consent. This course starts
where they stop: what happens when an AI uses tools again and again on its own.

| # | Level | What it teaches | Games |
|---|---|---|---|
| 1 | What is an agent? | A chatbot answers. An agent decides on the next step, takes it, and looks at what came back. | Who decides the next step? |
| 2 | Look, think, act | The circle that every agent runs in. | Be the agent, and bring the rover over the ice |
| 3 | A goal it can check | "Take care of it" is a wish. A goal says how you can tell that it's done. | Mend the orders |
| 4 | When to stop | Done, stuck, or out of budget. | Set the limits for ten rovers |
| 5 | What it can keep in mind | The context window, and what happens when it's full. | Pack the window |
| 6 | Memory | Notes that are still there tomorrow. | Three notes for the second trip |
| 7 | Making a plan | Order, dependencies, and changing the plan on the way. | One long day |
| 8 | Is it really done? | "Done!" is a sentence. Proof comes from outside. | Show me! |
| 9 | More than one agent | Wide work is faster with a team, deep work isn't. | Three rovers, one crane |
| 10 | How much freedom? | What can't be undone needs a yes. | Do it, ask, or never |
| 11 | When agents go wrong | Small mistakes add up, and the record shows where it began. | Find the first mistake |
| 12 | How good is it? | Many trips, the same for both, counted from outside. | A fair test |
| 13 | The interview | Everything above, tested. | New questions every time |
| 14 | The final boss | One night for Station 4. | Six lamps, from the order to the last radio call |

**What is real in it:** the agent on the pages has no language model. It follows a few rules (`js/agents/brain.js`), and level 1 and 2 say so. Everything else is
worked out while you watch: the trips on the ice, the cheapest way to fulfil an order (`goal/orders.js`), the hours of a plan, the teams, the hundred rovers, and
the tests in level 12, on the page and in its film. Outside facts have their source on the page (Anthropic's articles on agents, context and multi-agent systems, and τ-bench).

**Tested on 24 December in Chrome and in Safari's engine (WebKit on a Mac):** every game with right and with wrong answers, and all pages at 1280 and 375 px, without errors and without anything sticking out.
Not tested: Firefox, a real phone, and the voice.

**Still open:** Ghanshyam's opinion on the look, and someone who watches and listens to all the films.

# Course: Python basics

Status (25 December 2026): all 16 levels, the practice interview, the final boss, the poster and all 15 films are built.
The course is on the home page since 26 December 2026. Its address is `#python`.
Look: a real python in a red desert, from morning to night, chosen by Ghanshyam from three pictures. Files: `js/python/`, `css/python.css`, `art/python/`, `films/python/`,
`film/python-*`, `vendor/pyodide/`, and the plan in `plans/python.md`.

**Goal:** someone who has never written a line of code can write small programs, find their own mistakes, and explain the basics of Python in an interview.

**How it fits with the others:** this is the place to start. "Python & TypeScript basics" is for people who already write code, and goes on with async, type hints, timeouts and retries.

| # | Level | What it teaches | Game |
|---|---|---|---|
| 1 | Your first program | Statements, `print()`, from top to bottom, SyntaxError. | Put the program in order |
| 2 | Variables | A name refers to a value. Assignment, and doing it again. | Be Python |
| 3 | Strings and numbers | Types, and what an operator does with them. `int()` and `str()`. | Hit the target |
| 4 | input() and f-strings | `input()` gives a string. Values in a text. | One line for every guest |
| 5 | if, elif and else | Conditions, comparisons, blocks. | Who may come in? |
| 6 | Lists | Index, changing, adding and taking out. | One line changes the list |
| 7 | for loops | One block for every item, and `range()`. | The same pattern, with fewer lines |
| 8 | while loops | As long as a condition is True, `break`, infinite loops. | Stop the runaway loops |
| 9 | Functions | Parameters, arguments, `return`, local variables. | Pass every test |
| 10 | Dictionaries | A value by its key, `get()`, counting. | The price board |
| 11 | Tuples and sets | Mutable and immutable, no duplicates, copies. | Pack it the right way |
| 12 | List comprehensions | A new list from an old one, in one line. | One list into another |
| 13 | Errors and exceptions | Reading a traceback, `try` and `except`. | Ten broken programs |
| 14 | Files and modules | `with open()`, `import`, `csv`. | A year in a café |
| 15 | Classes and objects | Attributes, methods, `self`, inheritance. | Build an account |
| 16 | The interview | Everything above, tested. | New questions every time |
| 17 | The final boss | One program in six steps: the class, bad data, sets, dictionaries, reports, and a conversation. | Where does the money go? |

**What is real in it:** everything Python says. Real Python 3.14 runs in the visitor's browser, on every page, in every game and in the interview, and its error messages are its own.
`band()` and `paint()` are our own two functions, and level 1 says so. The names, prices, the year in the café and the month in the final boss are made up, and the pages say so.

**Tested on 25 December in Chrome and in Safari's engine (WebKit on a Mac):** every game to the end, with right and with wrong answers, all pages at 1280 and 360 or 375 px, also at 768 and up to 3440 px, with reduced motion,
without WebGL, and two games with keys only. Not tested: Firefox, a real phone, and the voice.

The films came after these tests. Every program in them was run in real Python. Their loudness, pauses and jumps were measured, and so was the place of every frame and every pointer on the screen.
`tools/check_course.mjs` finds nothing in the words, the pages with their films, and the voice.

**Still open:** somebody who listens to the films, a real phone, Firefox, and a yes from Raunak to the whole course.

# Course: Python, part 2

Status (26 December 2026): all 18 levels, the practice interview, the final boss, the poster and all 17 films are built. Its address is `#python2`.
Look: an old Indian stepwell in the evening sun, chosen by Ghanshyam from three pictures. Files: `js/python2/`, `css/python2.css`, `art/python2/`, `films/python2/`, `film/python2-*`,
`tools/light/` (computes the pictures), and the plan with all levels in `plans/python2.md`. The desk, the editor and Python itself come from part 1 (`js/python/`).

**Goal:** someone who has finished "Python basics" can read other people's Python, write a program of several files, test it, and answer the questions that come after the basics in an interview.

**What is real in it:** everything Python says, as in part 1. The terminals in "Projects and packages" and in "Debugging and logging" were recorded on a real computer. The names, the prices and the web shop in the final boss are made up, and the pages say so.

**Still open:** somebody who listens to the films, a real phone, and Firefox.
