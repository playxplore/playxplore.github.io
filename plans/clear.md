# Plan: concept first, in every course

The rules for all courses are in [GUIDE.md](../GUIDE.md). This plan says how the nine existing courses got there.

Raunak, 25 December 2026: the theme of a course must never cloud what a concept is in the real world. Somebody without technical language should be able to explain every concept in a job interview after the course, without the race cars or the hotel.

**What every level gets, in all nine courses**

1. A name that says the concept ("NULL: the unknown value", not "The empty hook")
2. "What does it do? Why do we use it? How do we use it?" in plain words, before the first game
3. "In an interview": one or two real questions, first your own try, then a good answer in technical language, without the theme (`js/lib/asked.js`)
4. The real terms in texts and games. The theme may help once, it never replaces a term

**How:** `js/lib/clear.js` puts parts 2 and 3 into the pages of a course. The words are in `js/<folder>/clear.js`, one entry per level. "LangChain & LangGraph" has them in its own pages (`brief` in `js/news/parts.js`, `js/news/answers.js`).

**Where the box stands:** as high up as the look of the course allows, always before the first toy on a phone. `after`, `into` and `narrow` in `CLEAR` say where (see the first lines of `js/lib/clear.js`)

**Done on 25 December, in all nine courses**

| Course | What changed besides parts 2 and 3 |
|---|---|
| LangChain & LangGraph | every page rewritten in real terms, 22 new films |
| RAG | retriever, splitter, prompt and model instead of finder, cutter, packer and writer, in texts, games and films. 11 new films |
| SQL | table, group and query instead of book, pile and question. 17 new films |
| Evals & error analysis | test set, judge, prompt and version instead of track, marshal, orders and car. 18 new films |
| Python & TypeScript | thread, event loop, semaphore and validation instead of cook, gate and doorman where something is explained. New words in 6 films |
| Transformer, Machine learning, APIs & MCP, Agents | clearer level names, texts were fine already |

**Rules for a theme**

- The first sentence about a new thing is about the thing itself. The picture comes second, and once
- Feedback after a game uses the real term: "COMMIT: it's saved", not "Now it's in ink"
- A label in a picture or on a machine is the real term
- Test: could somebody answer an interviewer with exactly these words?

**Films:** they say the real term and what it does, calmly (about 0.9 seconds between two sentences), and the term stands in the picture while it's spoken (`films/signs.py`). Voice and quiet effects only, no music (Raunak, 25 December). The Transformer films lost their music on 25 December, on Raunak's wish.
