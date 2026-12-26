# Plan: How to build and ship an AI app

Name: **How to build and ship an AI app**. Status (26 December 2026): all 24 levels, their games and films, the practice interview, the final boss and the poster are built, in the look **A, the airship**. The course is still `hidden` in `js/courses.js`. Before it goes live, one of us does the "Now for real" steps once, and somebody listens to the films.

## Goal

Somebody who knows basic Python can, at the end:

- build a complete AI app: a chat page, a backend, a database, a login, answers from their own documents
- put it online, watch it, and repair it when something breaks
- explain every decision in a job interview, and show the app as their own project

## Why this course

Our other courses teach the parts: the model, RAG, agents, evals, Python, SQL, the cloud. None of them puts the parts together into one app that other people can use. In 3,449 job posts for AI engineers (one job board, May 2026), 33% name APIs, 24% CI/CD, 18% Docker and 8% FastAPI.

## One app that grows

The whole course builds **one app**: a chat assistant that answers questions about your own documents. Every level adds one part to it. Nothing is thrown away, so people see why each part is needed: first the app breaks without it, then they build it.

**Two ways to do it, side by side:**

1. **In the page.** Real Python and real FastAPI run in the browser. Nobody has to install anything to finish the course.
2. **"Now for real".** The same app as a real project on your own computer, with one finished state for each level. At the end, people have a project for their portfolio.

## What's real, and what isn't

| Part | In the page |
|---|---|
| Python, FastAPI, Pydantic, SQLite | Real. They come with the Pyodide version we already use (314.0.8). The extra files are 2.15 MB, and only this course loads them. The levels about the database use Python's own `sqlite3`: plain SQL is easier to understand, and SQLAlchemy is only mentioned |
| Requests to the app | Real requests that FastAPI answers, but without a network: they go straight to the app inside the page |
| The model's answers | Recorded from a real model and saved in `data/`, with the model's name. The page says so |
| Git, Docker, CI/CD and hosting | They can't run in a browser. Small simulations in the page behave like them, and each page says so. The real thing is under "Now for real" |

**Tried out:** real FastAPI 0.136.1 runs in the page. Pyodide has no threads, so a plain `def` endpoint runs at once instead of in a thread of its own (`js/ship/server.py.js`), and the page says so. The nine files are 2.15 MB, in `vendor/pyodide/packages/`. Requests go straight to the app (ASGI), so no `httpx` is needed.

**What Claude can't do:** open accounts with a hosting company. Before the course goes live, one of us does the "Now for real" steps of level 22 once.

## What other courses already explain

This course uses these things and links to them. It doesn't explain them again.

| Topic | Course |
|---|---|
| async, streaming in code, validation, timeouts and retries, rate limits of others | Python & TypeScript basics |
| what an API is, status codes, API keys, idempotency, tool calling | How APIs and MCP work |
| chunks, embeddings, search, reranking | How RAG works |
| test sets, judges, monitoring quality | Evals & error analysis |
| what a container is, Kubernetes, networks, the clouds | How AWS, Azure and Google Cloud work |
| tables, queries, indexes | SQL basics |

## Levels

24 levels in five parts, then the final boss.

| # | id | Level | The concept in one sentence | Game |
|---|---|---|---|---|
| | | **Plan and prepare** | | |
| 1 | appshape | The parts of an AI app | The frontend shows, the backend decides, the database remembers, the model answers, and the API key stays in the backend | Connect the parts until a question finds its way, then somebody looks for the key |
| 2 | gitflow | Git and GitHub | A commit saves a state of your project, a branch keeps new work apart, and a pull request lets others check it before it's merged | Two people change the same line: bring both changes together |
| 3 | envsettings | Settings and secrets | Code is the same everywhere, settings are different everywhere, so they come from environment variables and never go into Git | The same app has to start on three computers without changing its code |
| | | **Build the app** | | |
| 4 | firstroute | FastAPI: your first endpoint | An endpoint connects a method and a path with a Python function, and FastAPI writes the documentation from it | Requests arrive: write the endpoints until each one gets its answer |
| 5 | bodymodels | Request and response models | A Pydantic model says what may come in and what may go out, and everything else is refused with a clear message | Broken and dangerous requests: change the model until only the good ones pass |
| 6 | askmodel | Calling the model | The backend sends the messages to the model through one small function of its own, so you can change the provider, and test without one | The provider is slow, says no, or is gone: keep the app alive |
| 7 | livestream | Streaming the answer | With server-sent events, the backend passes on every piece of the answer as soon as it's there | Set up the stream until the first word comes early and no piece is lost |
| 8 | chatpage | The chat page | A page has more states than "finished": empty, waiting, streaming, stopped, failed, and each one needs a design | Drive the page through a bad connection without leaving the user in the dark |
| | | **Data and users** | | |
| 9 | savechat | Saving conversations | The model remembers nothing, so the app saves every message and sends the needed ones along again | Design the tables, then twenty conversations arrive at the same time |
| 10 | migrations | Database migrations | A migration is a small program that changes the tables step by step, and it's saved together with the code | Change a table that's full of data without losing a row |
| 11 | signin | Login | The app keeps only a hash of the password, and afterwards a session or a signed token shows who's asking | A database was stolen: which way of saving passwords holds? |
| 12 | whosedata | Who may see what? | Login says who you are, authorization checks for every single object whether it's yours | Change the number in the address and read a stranger's chat, then close the hole |
| 13 | uploadjobs | Uploads and background jobs | Slow work goes into a queue, a worker does it, and the user gets an answer at once and can ask how far it is | Ten big files arrive: keep the app quick |
| 14 | owndocs | Answers from your documents | Uploaded files become chunks in the same database, and the search only looks at what this user may see | Build the way from the file to the answer with its source |
| | | **Make it solid** | | |
| 15 | spendcap | Limits and costs for each user | Count tokens and money for each user, and stop before the bill does | One user sends ten thousand questions: set the limits without disturbing the others |
| 16 | answercache | Caching | A cache keeps an answer for the next time, and the hard part is knowing when it's no longer true | Choose what may be kept, and for whom, before a wrong answer reaches somebody |
| 17 | apptests | Testing an AI app | Test your own code with a fake model that always says the same, and test the quality of the real one with evals | Seven hidden mistakes in the app: write the tests that find them |
| 18 | requestlog | Logs and traces | Every request gets a number, and with it you find each step, its time, its tokens and its cost, without saving secrets | A user says "it was slow at 14:10": find out why |
| | | **Ship it** | | |
| 19 | dockerfile | The Dockerfile | It says step by step how your image is built, and the order decides how fast the next build is | Put the lines in order: small, fast to build, and without the secret |
| 20 | composeup | Docker Compose | One file starts the app, the database and the worker together, in their own network | Nothing finds anything: repair the file until all three talk to each other |
| 21 | shipline | The pipeline | Every pull request runs the checks, and only what's green gets built and released | Build the pipeline, then send ten changes through it |
| 22 | goonline | Going online | A host runs your image behind HTTPS, a health check says whether it's ready, and new versions replace old ones without a break | The first visitors are there: put version 2 online without losing one |
| 23 | safechange | Changing prompts and models safely | A prompt is code too: it gets a version, an eval, a small group of users first, and a way back | A new prompt looks better, but isn't for everybody: find out before all users have it |
| 24 | shiptalk | The interview | Eight questions from easy to hard, new ones each time. The last one: "Tell me about something you've built" | Practice interview |
| | boss | The final boss | Launch day: the app is online, thousands of visitors come, and things go wrong one after the other | A real action game, new every time |

**The final boss:** the visitors come in waves, and you keep the app in the air. The provider gets slow, a user empties the budget, a bad version goes out, the database is full of connections, a secret appears in a log. For each one, there's a right action from the course: switch the provider, set a limit, roll back, start a worker, change the key. Skill and timing decide how many visitors stay. The calm version stops the clock for every decision.

## One interview question for each level

The short version of the answer. Every claim is checked in the official documentation when the level is built.

1. **Why shouldn't the browser call the model directly?** Everything in the browser can be read by the user, so my API key would be public. The backend keeps the key, checks who's asking, sets limits, and saves the conversation. It also lets me change the model without a new frontend. The price is one more part that has to run.
2. **How do you work with Git in a team?** I make a branch for each change, commit small steps with clear messages, and open a pull request. The tests run, somebody reads it, then it's merged. If two people changed the same line, I resolve the conflict by understanding both changes, not by picking mine.
3. **Where do you keep secrets?** In environment variables or a secret store, never in the code or in Git. The repository has an example file with the names but without values. If a key ever gets into Git, I replace it, because deleting the line doesn't remove it from the history.
4. **Why FastAPI?** It's built on type hints: they check the input, convert it, and write the documentation. It supports async, which fits AI apps, because they mostly wait for a model. For a big site with an admin area, Django brings more with it.
5. **Why do you need a separate model for the response?** So I decide what leaves the app. If I return the database object directly, a new column such as the password hash could go out by accident. The input model refuses wrong data with status 422 before my code runs.
6. **What do you do when the model's provider is down?** I set a timeout, and retry a few times with growing pauses if the error can pass. Then I switch to a second model or show an honest message. All calls go through one function of mine, so there's one place for this. A second model needs its own evals, because it behaves differently.
7. **How do you stream an answer to the browser?** With server-sent events: one response stays open, and the server sends each piece. It's simpler than WebSockets, and one direction is enough here. If the user closes the page, I stop the call to the model, because otherwise I pay for text that nobody reads.
8. **What makes a good interface for an AI app?** It shows that something happens at once, streams the text, and lets me stop. Errors say what I can do next, and my question isn't lost. I treat the model's text as untrusted, so it's never put into the page as raw HTML.
9. **How does a chatbot remember a conversation?** The model itself doesn't. I save each message with its role and its conversation, and send the needed ones again with every call. Long conversations get shortened or summarized, because the context window and the budget are limited.
10. **How do you change a table that's already in use?** With a migration that's versioned like code. For a change without a break, I go in steps: add the new column, write to both, copy the old data, switch the reading, and remove the old one later. I try it on a copy first and have a backup.
11. **How do you store passwords?** Never as text, and not encrypted either, only as a hash with a salt from a slow algorithm such as Argon2. If I can, I use a login service instead. After the login, a cookie with `HttpOnly`, `Secure` and `SameSite` carries the session. A JWT is signed, not secret, and it's hard to take back before it ends.
12. **What's the difference between authentication and authorization?** Authentication says who somebody is, authorization says what they may do. The typical mistake: the app checks the login, but not whether the chat with this number belongs to this user. So every query also filters by the owner, and a test tries it with a second user.
13. **When do you need a background job?** When the work takes longer than a user wants to wait, for example reading a big file. The endpoint saves the job, answers with status 202, and a worker does it. The job must be safe to repeat, because a worker can stop in the middle. For something tiny like an email, FastAPI's background tasks are enough.
14. **How do you keep one customer's documents away from another's?** Every chunk has an owner, and the search filters by it inside the database, before the best results are chosen. I never leave it to the prompt, because a model can be talked into things. A test checks that a second user finds nothing.
15. **How do you stop costs from running away?** I count the tokens for each user and check the limit before the call. There's a limit for each minute, a budget for each day, a maximum length for answers, and an alert. The provider's own spending limit is the last safety net. Requests alone say little, because one can cost a thousand times more than another.
16. **What can go wrong with a cache?** Old answers and wrong readers. So the key contains everything the answer depends on: the question, the documents' version, the model, the prompt's version, and the user if it's private. A semantic cache also finds similar questions, but "similar" can still mean something else. I measure how often that happens.
17. **How do you test an app whose answers are different every time?** I split it. My own code gets normal tests, with a fake model that gives fixed answers, also errors and broken ones. They're fast and free. The quality of the real model is measured with evals on a fixed set of questions. A few tests go through the whole app.
18. **What do you log in an AI app?** A request id, the user's id, the model, the prompt's version, tokens, cost, time and errors. With a trace, I see which step was slow. The texts themselves can contain private things, so I hide or shorten them, decide who may read them, and delete them after a fixed time.
19. **How do you make a Docker image small and fast to build?** I start from a small base image and use two stages, so build tools stay outside. The list of packages is copied before the code, so Docker can use its cache when only the code changes. The program doesn't run as root, and no secret is ever copied in, because it would stay in a layer.
20. **What is Docker Compose good for?** It starts several containers together from one file, with a network where they find each other by name. So everybody in the team has the same setup with one command. It's great for development and small apps. For many machines, I'd use something like Kubernetes or a managed service.
21. **What happens in your pipeline?** Every pull request runs the formatter, the type checker, the tests and a small eval. After the merge, it builds one image, puts it into a test environment, and then into production. It's the same image everywhere, only the settings change. If something is red, nothing goes out.
22. **How do you release without downtime?** The new version starts beside the old one. When its health check is green, it gets the traffic, and the old one finishes its open requests. For streaming, I give them more time. Database changes have to fit both versions. If the error rate goes up, I go back.
23. **How do you change a prompt in production?** Like code: with a version, a review and evals before and after. Then a few users get it first, and I compare quality, cost and complaints. I also pin the model's version if the provider allows it, because the same name can change its behaviour. Going back takes one switch.
24. **Tell me about something you've built.** The problem and who had it, my part, two decisions with their price, a number that shows it works, and what I'd do differently.

## The look: three ideas

Not taken by any other course. Every level adds one part to something big, because that's what the course does.

- **A: An airship in its hangar.** Around 1925, in the early morning. Dust in the light, a steel frame, canvas, brass and rope. Every level adds a part: the frame, the cabin, the engines, the lamps. After the last level, the doors open and it flies. The final boss is its first voyage through a storm. That fits "launch" best, and it gives the best action game.
- **B: A watchmaker's workshop.** A big astronomical clock on the table, very close, with polished gears. Every level sets one gear in place, and at the end it runs. The boss is the night when the clock has to keep going.
- **C: A cable car in the mountains.** Every level builds one more pylon up to the summit, in the first snow. The boss is the opening day with storm and queues. A little close to the railway.

## How it goes on

1. A yes to this list and one look, from Ghanshyam. Raunak hears about it in Slack.
2. Try out real FastAPI in the page. The 14 files (about 4.3 MB) come from `cdn.jsdelivr.net/pyodide/v314.0.8/full/`.
3. One picture of the look.
4. One complete level with its game and film, probably level 4.
5. The others, the real project, the interview, the boss, the films and the poster.

**Before it goes online:** the films have to move to the film repository. With "Python, part 2" and the cloud course, the site has about 929 MB, and GitHub Pages allows 1 GB. This course would add about 60 to 100 MB.
