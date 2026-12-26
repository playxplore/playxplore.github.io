# Plan: a course about context engineering

Status (26 December 2026): Raunak has chosen look A, the baroque theatre, and said yes to its first picture. Levels 1 to 23 are built, with games and films. Still missing: the practice interview (level 24), the final boss, the poster and the course time. Raunak has said yes to building the others in the same way, part by part.

**Raunak's words:** "Context engineering: Structuring system instructions, memory, dynamic filters, and compaction so relevant facts crowd out noise."

## Goal

Somebody who has only ever typed into a chat window can, at the end, decide what a language model gets to read at every step, and give reasons for it: which instructions, which facts, which memory, and what gets thrown out.
They can explain all of it in a job interview, without our story.

**The one sentence of the course:** a model only knows what it was trained on and what's in its context. Context engineering means choosing the smallest set of text that has everything the next step needs.

## What other courses already have

| Topic | Already in | What we do here |
|---|---|---|
| The context window and compaction, one level | Agents 5 | We go deep. That level stays, and gets a link to this course |
| Memory, as an idea | Agents 6, LangChain 17 | What to save, how to find it, how to correct it |
| Chunks, embeddings, reranking | RAG | We use search as a ready tool and point there |
| What a tool call is | APIs and MCP 6 | What tools cost in the context, and how many are too many |
| Test sets, AI as a judge | Evals | One level: does this piece of context help at all? |

## Facts, checked on 25 December 2026

- **Context engineering** is choosing and maintaining everything the model gets: instructions, tools, examples, retrieved data, memory, history. Prompt engineering, the writing of good instructions, is one part of it (Anthropic, "Effective context engineering for AI agents", 2025).
- **Context rot:** the longer the input, the less reliably models use it. Chroma tested 18 models in 2025. Text that's similar to the right passage but doesn't answer the question (**distractors**) made it worse. The report doesn't explain why it happens.
- **Lost in the middle** (Liu and others, 2023): models found facts at the beginning and end best. Those were models from 2023. Chroma found no clear effect of the position in its own search test. So we teach it as "test it with your model", not as a law of nature.
- **Everything counts towards the window:** system prompt, tool definitions, messages, tool results, and the answer too. Most Claude models have a window of a million tokens (Claude documentation).
- **Tools:** the Claude documentation says that choosing the right tool gets harder with more than 30 to 50 of them. Five common services can need about 55,000 tokens for their definitions alone. Tool search loads only what's needed.
- **Compaction** exists as a ready-made function at Anthropic (beta) and OpenAI: at a token threshold, or when your own program asks for it. **Tool result clearing** is the lighter form: old results go, the calls stay visible.
- **Prompt caching** works from the beginning of the prompt. At Anthropic, the order is tools, system prompt, messages. A change invalidates everything after it. The cache makes text cheaper and faster, but it still takes up room in the window.
- **Four ways a context fails:** poisoning, distraction, confusion, clash. The names come from Drew Breunig (2025). **Write, select, compress, isolate** are the four groups of techniques from LangChain (2025).
- Prices, window sizes and names of functions change every few weeks. Check them again when building, and once more before publishing.

## Real answers in the games

Tried on this PC with Llama 3.1 (8B). The task: a customer wants to move two tickets. There are five notes: the order, the current rule, an outdated rule, the free seats, and something irrelevant. We ran all 32 combinations. Some of them:

| In the context | What the model answered |
|---|---|
| Order + current rule + free seats | Right: it's possible and costs 6 euros |
| The same, plus the irrelevant note | Still right |
| The same, plus the **outdated rule** | Mixes up the dates, gives no total, and says it doesn't know about free seats, although they're in its notes |
| Order + free seats, but **no rule** | Makes something up: a "free seat night" |
| Order alone | Makes up a price, and a different one each time: once a fee of 10 per ticket, once 50 pounds in total |

So visitors can choose any combination, and see an answer that a real model gave to exactly this context. All answers are recorded beforehand: no keys, no costs.

**What we learned from the test**
- A small model shows mistakes that larger ones make less often. The page says which model it was, and that others may do better.
- In a first try with 220 irrelevant lines (about 5,000 tokens), irrelevant text alone didn't hurt. Similar but wrong text did, in one case. For level 3 we have to measure with many questions. If our own numbers don't show the effect, we show the published ones, and say so.
- Each answer has to be read by a person. A search for "6 euros" also counted "6 euros per ticket" as right.
- For level 1, every combination was run five times, and Claude read all answers. **Say “seats still available”, not “free seats”:** the model read “free” as “free of charge”. Similar notes did the most harm: a price list, an outdated rule, another customer’s entry.
- In the first test, most combinations were run only once.
- Measured for levels 3 and 4 (Llama 3.1 8B, 20 questions): 150 unrelated notes alone did no harm (20 of 20), four similar ones did (11), and two similar ones only together with 150 unrelated ones (14). With similar notes, the right one was found when it stood first (19), and less often everywhere else (9 to 14). So the levels don’t teach “lost in the middle” as a law.
- Measured for part 2: fixed if-then answers helped 3 of 8 guests, one sentence about the limits 8 of 8. With orders hidden in messages, summaries were good in 6 of 18 tries without sections, and in 14 to 17 with them: no form was safe. Examples helped Qwen 2.5 Coder when they showed tricky cases (9 of 12 instead of 6), and didn’t help Llama 3.1. Four overlapping tools were enough to make the choice wrong in 2 of 6 cases.
- Measured for part 3 (`tools/context_filters.py`): with only the names of files, Llama 3.1 made up their content in half of the runs. Without filters, 1 of 9 answers was right, with filters 8. A sentence in the prompt let a secret code out in 17 of 18 tries, a filter never. One fitting set of instructions worked about as well as all eight. A note “5 of 24 shown” didn’t help this small model to turn pages, but a filter for the date did, and so did an error message that names the allowed values. **A single recorded answer can be unlucky:** where the player has done everything right, record five runs and let the majority count.
- Measured for part 4 (`tools/context_memory.py`): a sheet with four facts and the last three exchanges was as good as the whole conversation, for half the tokens. A summary of our own lost the name and the budget. After an interruption, only notes with all five parts gave five right answers. Replaced notes: 9 of 9, old and new next to each other: 3 of 9. One long-term entry turned 0 of 3 into 3 of 3 for four guests. A planted entry gave free tickets away in 3 of 3 runs, although it said that it came from an email. **Leading questions measure flattery, not memory** (“Do I get my letters in large print?”: yes, without any entry). A sheet has to say whom it’s about.
- Measured for part 5 (`tools/context_room.py`): without the long lists, 335 tokens were as good as 1,474. When all tool results were cleared, a short note made the model ask for the right tool in 10 of 12 cases. Without a trace, it guessed or made things up every time. Compaction: 15 of 15 right answers with the whole history, 8 with a plain summary, 11 with four sentences about what has to stay. After five summaries in a row, 1.5 of 10 facts were left, and 5.3 with the careful instruction. Subagents: only goal, what to look for and form together gave the right answer. The sentence “write ‘not found’ instead of guessing” did harm. **Read the marked answers:** in level 18, a pattern had counted false answers as right.
- Measured for part 6 (`tools/context_real.py`): from the cache, a prompt with 3,624 tokens is read in 0.05 instead of 2.5 seconds, and one line with the time at the top loses all of it. Four contexts that really go wrong with Llama 3.1: a guessed time with a copy (0 of 3 right, 3 of 3 without both lines), ten old answers against a new rule (0 of 3, then 3 of 3), numbers that don’t matter (0 of 3, then 3 of 3), an old rule next to the new one (1 of 3, then 3 of 3). **Not everything goes wrong that the books say:** several other tries to distract or confuse the model didn’t work, it answered correctly. Repeating the rule right before the question didn’t help. An agent that had lost its failed attempts called the same broken space again, 6 of 6 times.
- **Test the tests:** without the date in the prompt, the model also said “Monday”, and our questions were about a Monday. So the date looked useless. A test question has to have an answer that can’t be guessed.
- With Ollama, Llama 3.1 doesn’t see its tools anymore after a tool result. For several calls in a row, use a plain text format. The same question can get a different answer the next time, even with fixed settings, so for the games we'll run each one several times and show how often it was right.

## The example that runs through the course

An assistant that answers messages for a small theatre, the **Lantern Theatre**: tickets, exchanges, times, wheelchair spaces, lost coats. It's an ordinary support assistant, as many companies build them, so the examples work without any story. The theatre, its rules and its customers are made up, and the page says so. What the models answer is real.

## The look: three ideas

**A. A baroque theatre with wooden stage machinery (my recommendation).** Candlelight, painted sets that fly in on ropes, trapdoors, wooden wheels, wave machines.
The comparison is explained once: "The model only sees what's on stage. That's the context window." Everything else waits in the wings. It suits the subject because a stage is small, everything on it is chosen, and it's rebuilt for every scene.
It also gives us good movements: sets fly in (retrieval), a trapdoor opens (clearing), a long act becomes one page (compaction). Colours: warm gold, faded green and rose, deep brown. Sound: ropes, wood, a small bell.

**How it looks** (first picture, 25 December 2026): a painted theatre around 1760 in candlelight, with the machinery above and below. The title stands on a playbill, and real terms stand on cream-coloured signs. The AI model is a clockwork machine with a wooden head, a teal velvet coat, cogwheels in its chest and a winding key. It reads only what's on the stage. The paintings come from Nano Banana 3 (Google Flow), and the page will say so. The font is EB Garamond (free licence, OFL).

**B. A museum with one small room.** The storeroom has a hundred thousand things, and twelve fit into the exhibition. It suits "choosing", but less happens in it.

**C. A sound studio around 1970.** Signal and noise, sliders, tape, warm lamps. It suits "noise", but memory and instructions are harder to show.

None of our courses looks like any of these. The nearest is the grand hotel (SQL), which is Art Deco, with straight lines and gold on black.

**What the story may do:** pictures and jobs in games. Names, signs and explanations stay real: the stage carries the sign "Context window", and the storeroom says "Long-term memory".

## Levels

24 levels in six parts, then the final boss. Estimated time: about 5 hours, to be worked out with `tools/course_times.py`.

### Part 1: What the model sees

**1. What is context engineering?** (`onlysees`)
- *Concept:* choosing everything a model gets to read for one step, not only the wording of the question.
- *Interview:* "What's the difference between prompt engineering and context engineering?" "Prompt engineering is about writing good instructions. Context engineering is about everything that enters the context window at each step: instructions, tools, examples, retrieved data, memory and history. In an agent, that set changes with every step, so I need a system that builds it, not just one good text. The goal is the smallest set of tokens that still has everything the step needs."
- *Game:* give the model its notes, and send the message. Every combination was really run.
- *Picture:* an empty stage, and the things that could go on it.

**2. The context window and its budget** (`budget`)
- *Concept:* the window has a limit in tokens, and everything shares it, the answer too.
- *Interview:* "What counts towards the context window?" "The system prompt, tool definitions, all messages, tool results and the output, including reasoning tokens. I plan a budget for each part and leave room for the answer. I count tokens before sending. If the input is too long, the request fails or something is cut off, depending on the provider. If the answer runs into the limit, it stops in the middle."
- *Game:* a conversation is running, and you share out the budget while it grows. If you're not careful, the answer stops in the middle.
- *Picture:* the floor plan of the stage.

**3. Context rot** (`toomuch`)
- *Concept:* more text can make answers worse, above all text that's similar but wrong.
- *Interview:* "Windows are huge now. Why not just put everything in?" "Because quality drops as the input grows, which is called context rot. Similar but irrelevant passages, so-called distractors, are especially harmful. Long inputs also cost more and take longer. So I keep the context small and relevant, and I measure it on my own task, because models differ."
- *Game:* a request comes with a full context. Remove pieces until the answer is right, without removing the one you need.
- *Picture:* a stage so full that nobody finds the key.

**4. Order: what stands where** (`whatfirst`)
- *Concept:* the position of a fact can matter, so important things don't belong in the middle of a long text.
- *Interview:* "What does 'lost in the middle' mean?" "In a 2023 study, models used information at the beginning and end of a long input better than in the middle. Newer models are better at this, and the effect depends on the task. I put stable instructions first, long documents before the question, and the question at the end. Then I test whether the order makes a difference with my model."
- *Game:* move the one important fact through a long text and watch how often the answers are right.
- *Picture:* front, middle and back of the stage.

### Part 2: Instructions

**5. The system prompt** (`rightlevel`)
- *Concept:* clear enough to guide the model, open enough for cases nobody thought of.
- *Interview:* "What makes a good system prompt?" "It says what the job is, what good results look like, and where the limits are. There are two typical mistakes: a long list of rigid if-then rules, or something as vague as 'be helpful'. I start short with a good model, look at real mistakes, and add an instruction for each kind of mistake. Rules that must never be broken belong in code, not only in the prompt."
- *Game:* set a system prompt somewhere between rigid and vague, then ten different messages come in. Real answers show which ones it can't handle.
- *Picture:* directions for an actor.

**6. Sections, and text you can't trust** (`sections`)
- *Concept:* separate instructions, data and the question clearly. Text from outside is data, not an order.
- *Interview:* "How do you structure a long prompt?" "In sections with clear markers, for example XML tags or Markdown headings: role, rules, documents, question. That way the model can tell instructions from data. Text from outside, such as emails or web pages, goes into its own section, marked as data. That helps against prompt injection but doesn't prevent it, so permissions still have to be enforced in code."
- *Game:* build a readable prompt out of one lump of text. One customer has hidden an order to the model in their message.
- *Picture:* script, props and letters from the audience in separate places.

**7. Examples** (`samples`)
- *Concept:* a few good, different examples often show more than a long list of rules.
- *Interview:* "How do you choose few-shot examples?" "I take a few that are typical and different from each other, and that show exactly the format I want. If they're too similar, the model copies details that have nothing to do with the task. For many kinds of requests, I can choose the examples at run time, by similarity. Each example costs tokens on every call, so I check whether it helps."
- *Game:* choose three examples out of nine. The real model then copies more than you'd like.
- *Picture:* rehearsal.

**8. Tools need room too** (`toolroom`)
- *Concept:* every tool definition takes up context, and too many similar tools make the choice harder.
- *Interview:* "Your agent has 80 tools and picks the wrong ones. What do you do?" "First I look for overlaps, merge tools, and write clearer descriptions. Then I load only what the task needs, for example with tool search: the most used tools are always there, the others are found when needed. That saves tokens and makes the choice easier. The price is an extra search step, and a tool that isn't found can't be used."
- *Game:* 24 tools, 6 requests. Tidy up until the model picks the right one each time.
- *Picture:* the tool wall behind the stage.

### Part 3: Dynamic filters

**9. Load it when it's needed** (`ondemand`)
- *Concept:* keep only a reference in the context, such as a file name or a link, and load the content when the step needs it (**just-in-time retrieval**).
- *Interview:* "Load everything up front, or on demand?" "Up front is fast and simple, and it suits small things that are always needed. On demand keeps the context small and the data fresh, but it takes extra steps, and the agent can search in the wrong place. I often combine them: the basic facts up front, and everything else through search or file tools."
- *Game:* a request comes in. You have only references and a few steps. Which one do you open?
- *Picture:* labels on closed boxes.

**10. Dynamic filters** (`filters`)
- *Concept:* before anything enters the context, code filters it by customer, date, language, permission and relevance.
- *Interview:* "How do you make sure only relevant facts reach the model?" "I filter in steps. First come hard filters in code: permissions, the right customer, valid dates, the right language. Then I rank what's left by relevance, keep the best few within a token budget, and remove duplicates. Permissions must be checked before the model sees anything, because it can't keep a secret that it has read. Filters that are too strict lose the right fact, so I measure that as well."
- *Game:* set the filters on a stream of real notes. Three customers with different questions go through the same setting.
- *Picture:* sluices and sieves above the stage.

**11. Instructions only when needed** (`skillbook`)
- *Concept:* the model first sees only a short list of instructions, and loads the full text for the task at hand (**progressive disclosure**, for example with Agent Skills). Also here: files that are always loaded, such as `CLAUDE.md` or `AGENTS.md` in coding assistants, and why they should stay short.
- *Interview:* "Your system prompt has grown to 30 pages. What now?" "I keep what's always true, and move the rest into separate instructions, each with a name and a short description. The model, or a router in my code, loads the matching one for each task. That keeps the context small and makes the parts easier to test. The descriptions have to be good, otherwise the right instructions are never loaded."
- *Game:* take a prompt of 30 pages apart and write the labels. Then real requests show whether the right part is found.
- *Picture:* a shelf of thin scripts.

**12. Short tool results** (`shorter`)
- *Concept:* a tool should return what the step needs, not everything it has.
- *Interview:* "A tool returns 20,000 tokens of JSON. What do you do?" "I change the tool so that it returns only the fields that are needed, with filters, page by page, and with a sensible limit. Large results go into a file, and the model gets a summary and the path. The model can also filter the data with code before anything enters the context. It has to be clear when something was cut, so that the model can ask for more."
- *Game:* build the filter for a tool's answer until four requests work with as few tokens as possible.
- *Picture:* only the needed part of a huge set is lowered.

### Part 4: Memory

**13. The history of a conversation** (`history`)
- *Concept:* the model remembers nothing between calls. The app sends the history again, and at some point has to shorten it.
- *Interview:* "How does a chatbot remember what I said before?" "The model itself doesn't. The application sends the previous messages again with every call. When it gets long, I can drop the oldest messages, which is called a sliding window, or summarise them. A sliding window is simple and predictable, but it can lose an important early message, so I keep such facts separately."
- *Game:* a conversation goes on, and you decide what goes out. Then the customer asks about something from the beginning.
- *Picture:* scenes that have been played.

**14. Notes outside the window** (`scratchpad`)
- *Concept:* on long tasks, the agent writes its plan and progress into a file and reads it again.
- *Interview:* "How does an agent stay on course over hundreds of steps?" "It keeps structured notes outside the context: the goal, what's done, what's open, and decisions. It reads them again after a new start or a compaction. A to-do list that's updated regularly also brings the goal back to the end of the context. The notes have to be short and kept up to date, because wrong notes mislead the agent as well."
- *Game:* the work is interrupted three times. Only what's in your notes is still there.
- *Picture:* the stage manager's book.

**15. What's worth remembering** (`remember`)
- *Concept:* long-term memory is kept beyond one conversation: facts, experiences and instructions.
- *Interview:* "What would you store in long-term memory?" "Things that are still true and useful later: stable facts and preferences, results of earlier tasks, and rules for how to work. They're often called semantic, episodic and procedural memory. I don't store guesses, passing details or sensitive data without a reason and permission. Every entry gets its source and date, so that I can check it later."
- *Game:* a day with 20 messages. What do you save? Next week the customers come back, and it shows.
- *Picture:* the storeroom.

**16. Finding, correcting, forgetting** (`outdated`)
- *Concept:* memory only helps if the right entry is found and the outdated one is gone.
- *Interview:* "What goes wrong with long-term memory?" "Outdated or contradicting entries, irrelevant ones that get loaded anyway, and one user's data ending up with another. So I replace entries instead of only adding new ones, store dates and sources, separate users strictly, and delete what's expired or what a user wants removed. Entries from untrusted text need special care, because a planted instruction would come back every time."
- *Game:* tidy up a memory in which three entries contradict each other, one belongs to somebody else, and one was planted.
- *Picture:* labels with dates.

### Part 5: Making room

**17. Clearing old tool results** (`clearing`)
- *Concept:* old raw results are removed, and only a trace shows that the call was made.
- *Interview:* "What's the safest first step when the context gets full?" "Clearing old tool results. Once a result has been used, the raw text is rarely needed again. I keep the most recent ones and the record of the calls, and the data can be fetched again. It needs no extra model call. But it changes an earlier part of the prompt, so everything after it has to be cached again. That's why I clear a lot at once instead of a little each time."
- *Game:* the agent keeps working. Open the trapdoor for the right results at the right moment.
- *Picture:* the trapdoor.

**18. Compaction** (`compaction`)
- *Concept:* the history so far is replaced with a summary, and the work goes on from there.
- *Interview:* "What has to stay in a compaction?" "The goal and its limits, decisions with their reasons, the current state, open problems, exact values such as ids and paths, and the next steps. Raw output and repetitions can go. I first make sure that nothing important is missing, and only then make it shorter. The danger is that something gets lost without anybody noticing, so I test with questions about the time before the compaction."
- *Game:* write the summary by choosing what stays. A real model works on with it, and shows what's missing.
- *Picture:* a long act becomes one page.

**19. When to compact** (`rightmoment`)
- *Concept:* too early loses details, too late leaves no room. The latest messages stay word for word.
- *Interview:* "When and how do you trigger a compaction?" "At a token threshold well below the limit, so that there's room for the summary and the next step, or at a natural break between two tasks. I keep the latest messages word for word and summarise only the older part. Important facts are saved outside first, and I keep the original record so that things can be looked up. Every further summary of a summary loses more, so I don't do it too often."
- *Game:* the work is running, and you set the threshold and the number of messages that stay. Then everything is replayed.
- *Picture:* the break between two acts.

**20. Subagents: a context of their own** (`ownroom`)
- *Concept:* a side task runs in its own context, and only the result comes back.
- *Interview:* "How do subagents help with context?" "Each one works in its own context window. It can read a lot, and returns only a short result, so the main agent's context stays clean. That suits research that can run side by side. The price: more tokens in total, and details that aren't in the result are lost. If the steps depend heavily on each other, one agent is often better."
- *Game:* give out side tasks. What do you send along, and what should come back?
- *Picture:* small side stages.

### Part 6: In real operation

**21. Prompt caching** (`prefix`)
- *Concept:* if the beginning of the prompt stays the same, it's cheaper and faster.
- *Interview:* "How do you arrange a prompt for caching?" "The cache works on an unchanged beginning. So stable parts come first: tools, system prompt, fixed documents. Whatever changes comes last. A timestamp at the very top makes the cache useless. New things are appended, and old ones aren't edited. Clearing and compaction change earlier parts, so I do them rarely and thoroughly."
- *Game:* put the parts in order. Ten requests run through, and you see for each one what's read from the cache.
- *Picture:* the part of the set that stays up all evening.

**22. When context fails** (`fourways`)
- *Concept:* poisoning (a mistake stays in and is repeated), distraction (too much history), confusion (irrelevant things get used), clash (parts contradict each other).
- *Interview:* "Your agent suddenly gives bad answers. How do you find out why?" "I look at the exact context that the model got at that step, not only at my template. Then I ask: is the fact missing, is it wrong, does something contradict it, or is it buried? I remove or replace one piece at a time and run it again. If the fact was missing, I fix the retrieval. If it was there and wasn't used, I fix the order, the amount or the instruction."
- *Also here:* why a failed attempt may stay in the context (so that it isn't repeated), while a wrong fact has to go.
- *Game:* four real runs went wrong. Read the context, change one thing, and let it run again.
- *Picture:* the stage after a mishap.

**23. Does it help?** (`doesithelp`)
- *Concept:* leave out one piece at a time and measure what changes (**ablation**).
- *Interview:* "How do you know that a piece of context is worth its tokens?" "With a fixed set of test cases. I run it with and without the piece, several times, and compare quality, cost and time. If nothing gets worse, the piece goes. I also check whether the necessary fact was in the context at all, because that separates retrieval mistakes from model mistakes. After a model change I measure again, because old workarounds may no longer be needed."
- *Game:* a context with nine parts and a small budget for test runs. Find the three that don't help.
- *Picture:* rehearsal without one prop.

**24. The interview** (`finalrole`)
- The practice interview, with the questions of all levels mixed, and a larger task: "Design the context for a support assistant that works with a customer for weeks."

**The final boss: opening night.** You build the assistant's complete context: system prompt, tools, filters, memory, threshold. Then a whole evening runs with messages that need everything: an exchange, a contradiction, a planted order, a regular customer, a power cut that forces a new start. Between the messages, you can repair what went wrong. The answers were recorded beforehand from a real model, for every choice that the game allows.

## What has to be made

- **Recorded answers** (`tools/make_context.py`, `data/context*.json`): with local models, run several times and read by a person. Token numbers come from the model's own tokenizer.
- **24 films** of 30 to 45 seconds, by the rules in GUIDE.md: calm, real terms, Paradee, no music. Roughly 100 MB. The site is at 568 MB of 1 GB, and "Python basics" is still to come, so it still fits.
- **A poster** for the start page in the inked style.
- **Code** in Python and TypeScript, with the switch from the Python & TypeScript course. Examples from Anthropic and OpenAI, so that nobody learns only one company.

## Order of work

1. Raunak chooses the look.
2. One picture of it.
3. One complete level with film and game. I suggest **level 1**, because the game with the real combinations is its heart.
4. After a yes: part by part, then interview, boss, films and poster.

## Sources

- Anthropic: [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), and the Claude documentation on [context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows), [context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing), [compaction](https://platform.claude.com/docs/en/build-with-claude/compaction), the [memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool), [tool search](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool) and [caching with tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-use-with-prompt-caching)
- OpenAI: [Compaction](https://developers.openai.com/api/docs/guides/compaction)
- Chroma: [Context rot](https://www.trychroma.com/research/context-rot) (2025)
- Liu and others: [Lost in the Middle](https://arxiv.org/abs/2307.03172) (2023)
- LangChain: [Context engineering](https://www.langchain.com/blog/context-engineering-for-agents) (2025)
- Drew Breunig: [How long contexts fail](https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html) (2025)
- Manus: [Context engineering for AI agents](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus) (2025)
