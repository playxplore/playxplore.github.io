# Plan: a course about LangChain and LangGraph

Status (25 December 2026): everything is built: 22 levels, the final boss, 22 films and the poster for the start page. The course takes about 4 hours.
Raunak said yes to publishing on 25 December 2026. Tested by script in Chrome on a PC, at phone, tablet and PC sizes. Not tested: a real phone, Safari, Firefox.

**Where things are:** levels in `js/news/<id>/page.js`, shared parts in `js/news/parts.js`, `bits.js`, `board.js`, `stop.js` (the rhythm of twelve pictures a second) and `glue.js` (pictures come together out of scraps), the boss in `js/news/boss/`,
styles in `css/news.css`, films in `films/paper.json` (words), `films/paper.js` and `films/scenes/paper.js` (pictures), `films/paper.py` (music), the poster in `js/home/langgraph.js`.
What the models said is recorded in `data/news*.json` with `tools/make_news_talk.py`. The film of a level is made with `bash films/paper-render.sh <id>` and `node films/paper-web.mjs <id>`.

## Goal

Somebody who can program a little can, at the end, build an AI app that takes several steps, stops to ask a person, survives a crash, and shows what it is doing.
And they know when they don't need a framework at all.

**Not in this course, because other courses have it:** what an agent is and how much freedom it gets (agents), what a tool call and MCP are (APIs and MCP),
search in documents (RAG), judging answers (evals), async and typing (Python & TypeScript basics). We say in one line what is needed and point there.

## What is current (checked on 24 December 2026)

- Python: `langchain` 1.7.1 and `langgraph` 1.3.6. TypeScript: `langchain` 1.6.14 and `@langchain/langgraph` 1.8.2
- An agent is made with `create_agent`. Old tutorials use `create_react_agent`, `AgentExecutor` or `LLMChain`. We show how to recognise them
- `langchain` runs on top of `langgraph`. Deep Agents is a ready-made kit on top of both, LangSmith is the online service of the same company for traces and tests
- LangGraph stops after 10,007 rounds by default. Many old texts still say 25
- Source: docs.langchain.com. Check again before publishing, this changes every few weeks

## The real thing runs in the page

Tried on 24 December 2026 in Chrome: the browser version of LangGraph (`@langchain/langgraph/web`) works on a static page. All of this ran for real: two steps at once,
the error `InvalidUpdateError` when two steps write to the same place, pause and go on, history, a branch from an old state, `Send`, `GraphRecursionError`, and live updates.
About 820 KB when loaded from a library server, less as one file of our own. `interrupt()` needs a small helper there, because browsers have no `AsyncLocalStorage`.

So in the LangGraph levels, visitors build a graph and the real LangGraph runs it. What the language models say is recorded beforehand on this PC, with local models. No keys, no costs.
Code is shown in Python and TypeScript, with the switch from the ramen kitchen course.

## The story that travels through the course

"The Early Bird" is a small newspaper in a town made of paper. At 23:10 a reader calls: **"There's a hole in the sky, and the sun is gone!"** Somebody has cut it out.
The paper must be printed by five in the morning. If it prints nonsense, the whole town laughs. If it waits too long, nobody has news. The newsroom has an AI helper that reads tips,
checks them and writes. You build it, room by room. The town, the paper and all its messages are made up, and the course says so. What the language models write is real.

**Cast.** Invented people, named after type, glued from newspaper scraps. The AI is the only one that is folded.

- **Folio**, the AI: a bird folded from a newspaper page
- **Mrs. Bold**, the editor-in-chief: never whispers. Nothing is printed without her signature
- **Ida Italic**, the reporter: always leans forward, always on her way
- **Otto Block**, the printer: calm, with a hat folded from paper
- **Mr. Fine Print**, the archive: very old, with a big magnifying glass

## Levels

| # | id | Level | What it teaches | Game |
|---|---|---|---|---|
| | | **The new helper: LangChain** | | |
| 1 | needit | Do you need it at all? | What LangChain, LangGraph, Deep Agents and LangSmith are for, and when plain code is enough | Four jobs come in: choose the smallest kit that still does them |
| 2 | writers | Swap the writer | Models and messages: the same code for every model | Put another writer at the desk, and real models answer the same reader |
| 3 | labels | Read the label | A plain function becomes a tool. The model only sees its label | Write the labels on the drawers, and see which one a real model opens |
| 4 | puppet | An agent in ten lines | `create_agent`: model, tools, instructions, and the loop behind them | Pin the paper puppet together, then turn the crank |
| 5 | frame | It has to fit the frame | Structured output, and what happens if a field is wrong | Set the type: only what fits the frame can be printed |
| 6 | proofers | Past every desk | Middleware: before, around and after the model. Limits, summaries, private data, a spare model | Put the desks in order, then a flood of letters comes in |
| | | **The house with the tubes: LangGraph** | | |
| 7 | folder | The travelling folder | State: every room sees everything and hands back only what changed | Pack the folder so that the last room has what it needs |
| 8 | tubes | Which tube? | Nodes, edges, and switches that choose the way | Lay the tubes, and the capsule shoots through them |
| 9 | column | Two stories, one column | Reducers: what happens if two write at the same time | Cause the real error, then repair it |
| 10 | bell | When the bell rings | Super-steps: who works together, and who waits | Get the page done with the fewest strokes of the bell |
| 11 | runners | One runner for each tip | `Send`: one worker for each job, however many come | Nobody knows how many tips will come: send out the runners |
| 12 | redraft | Back to the desk | Loops with a way out, and the limit | Save an article from going round for ever |
| | | **Don't lose the night** | | |
| 13 | carbon | Carbon copies | Checkpoints and `thread_id`, the number on the folder | Pull the plug whenever you like, then go on |
| 14 | signature | Wait for the signature | `interrupt` and resume: approve, change, refuse. The room starts again from the top | Why did the reader get two letters? |
| 15 | backcopy | Go back to copy 3 | History, replay, and a branch with another choice | Find the copy where it went wrong, and change it |
| 16 | badline | A bad line | Retries, time limits, a way out, and doing things twice without harm | Prepare every room for one stormy night |
| 17 | archive | Folder or archive? | Store and checkpointer: across all folders, or only in this one | Put every note in the right place |
| | | **The front page** | | |
| 18 | ticker | News as it happens | Streaming: whole state, changes, words, own messages | Choose what the crowd outside sees on the board |
| 19 | sportsdesk | A room in the room | Subgraphs, and what goes in and out | Build one small desk and use it three times |
| 20 | leader | Who runs the newsroom? | One boss, handing over, a signpost, or knowledge on demand, and what each costs | Same story, four newsrooms: count the calls |
| 21 | backlight | Hold it up to the light | Traces, and tests for single rooms | Shine a lamp through the page and find the bad room |
| 22 | presscard | The interview | Practice questions about everything above | New questions each time |
| | | **Final boss** | Printed by five: build the whole newsroom for one night, and the real LangGraph runs it | |

## Look: a living newspaper collage (Raunak's choice, 24 December 2026)

First the paper theatre, then Raunak showed three collage portraits: faces built from hundreds of newspaper scraps, red headline strips, torn edges, tape. That is the look now.

- Everything is glued from print: black strips with white words are the shadows, fine print is the light. **Every word can be read, and all of it is about our town.** Red strips carry what matters
- **Yellow is only for the sun.** At first it is just the light that falls through the hole, and with every chapter a bit more comes back
- `tools/collage.py` does the glueing: it splits a base picture into areas of light, cuts strips of matching print, turns them along the shapes and glues them in layers with shadows and light edges.
  Eyes, nose and mouth get small pieces. The base pictures show invented people, made with Nano Banana. They stay on Raunak's PC, `tools/paper_people.json` has their outlines
- **It moves by glueing.** Faces build themselves up from an empty wall, twelve pictures a second, and scraps fly up when you touch them. People change their expression because a few pieces are swapped
- Course page: the newspaper house at night, cut open, with a tube through all rooms up to the roof, where the hole in the sky is
- Buttons are red strips, code stands on a page from the typewriter, texts stay on calm paper so that they are easy to read
- Prizes: stamps. Sounds: scissors, tearing, glue brush, stamp, typewriter bell, the thump of the tubes
- Poster: the night sky with the hole. The way in leads through it

## Needed from outside

- `@langchain/langgraph`, `@langchain/core` and what they need, from npm, as one file in `vendor/langgraph/`
- For recording, only on this PC: `langchain`, `langgraph` and `langchain-ollama` from PyPI, in a folder of their own on drive R. The models (Llama 3.1, Qwen 2.5 Coder, DeepSeek-R1) are already here
