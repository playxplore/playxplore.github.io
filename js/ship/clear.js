// "How to build and ship an AI app" in plain words and for an interview, without the airship. js/lib/clear.js puts this into the levels.
export const CLEAR = {
  theme: ['airship', 'hangar', 'cabin', 'canvas', 'propeller'],      // the words of the story. They must not be needed in here: tools/check_course.mjs
  names: true, into: '.sh-intro',
  titles: ['What is it?', 'Why do we need it?', 'How does it work?'],
  firstroute: {
    what: 'An **endpoint** is one address of your backend: a **method** such as GET, a **path** such as `/health`, and the Python function that answers. **FastAPI** is a framework that makes endpoints out of normal functions.',
    why: 'A chat page, a phone app or another program can only reach your code through endpoints. FastAPI also checks the input and writes the documentation, so you don’t have to.',
    how: 'A **decorator** above the function connects the two: `@app.get("/health")`. What the function returns is sent as **JSON**. Type hints such as `chat_id: int` say what may come in.',
    asked: [
      { q: 'Why would you choose FastAPI?', a: ['I describe the input with type hints, and FastAPI uses them three times: it converts the input, refuses wrong input with status 422, and writes the OpenAPI documentation. It also supports async, which fits AI apps, because they spend most of their time waiting for a model.', 'It’s a small framework, so I choose the database and the login myself. For a big site with an admin area, I’d look at Django, because it brings those with it.'], words: ['type hints', 'validation', 'OpenAPI', 'async', 'Pydantic'] },
      { q: 'When do you write def, and when async def?', a: ['With `async def`, the endpoint runs on the event loop. That’s right when I wait with `await`, for example for a model. While one request waits, the server can work on others.', 'With a plain `def`, FastAPI runs the function in a thread pool, so a library that blocks is fine there. The mistake to avoid is a blocking call inside `async def`, such as `time.sleep()`. It stops the event loop, and then all the other requests wait as well.'], words: ['event loop', 'await', 'thread pool', 'blocking call'] },
    ],
  },
  //bodymodels
  bodymodels: {
    what: 'A **Pydantic model** describes data: which fields there are, their types and their limits. A **request model** describes what may come in, and a **response model** describes what may go out.',
    why: 'Whatever comes over the network can be wrong, far too long, or meant to harm you. And if you simply send what’s in your database, secrets can get out.',
    how: 'You write a class that inherits from `BaseModel`, and use it as the type of an argument. FastAPI checks the JSON **before** your function runs, and answers wrong data with status **422**. The type after `->` is the model of the response.',
    asked: [
      { q: 'Why do you need a separate model for the response?', a: ['It decides what leaves the app. If I return the row from the database directly, everything in it goes out, also the hash of the password. And if somebody adds a column next year, that goes out as well.', 'A response model is a list of what’s allowed. It also appears in the documentation, so the people who write the frontend know what they get. The price is one more class, and I have to keep it up to date.'], words: ['response model', 'allowlist', 'documentation', 'validation'] },
      { q: 'What does Pydantic do when a request comes in?', a: ['It compares the JSON with my model. It checks the types and the limits, converts values if that’s safe, and fills in the defaults. If something is wrong, FastAPI answers with status 422 and a list of all mistakes, and my function never runs.', 'It only knows the form of the data, though. Whether this chat exists, or belongs to this user, I have to check myself in the code.'], words: ['type', 'default', '422', 'required field'] },
    ],
  },
  ///bodymodels
  //askmodel
  askmodel: {
    what: 'Your backend sends a list of **messages** to the API of a model’s **provider**, and gets text back. All of this happens in one small function of your own, for example `ask_model()`.',
    why: 'The provider can be slow, overloaded or gone, and it can raise its prices. With one function, there’s one place for the key, the timeout, the retries and the costs, and one place to change the model.',
    how: 'The function sets a **timeout**. If an error can pass, such as 429 or 503, it does a **retry** after a growing pause. If that doesn’t help, a **fallback** answers: a second model, or an honest message. In tests, a fake function takes its place.',
    asked: [
      { q: 'What does your app do when the model’s provider is down?', a: ['Every call has a timeout, so my app never hangs. If the error can pass, I try again two or three times with exponential backoff. After that, I switch to a second model, or show an honest message with status 503.', 'All calls go through one function, so all of this is in one place. The second model needs its own evals, because it answers differently. And I log which model has answered, so I notice when the first one is gone for a long time.'], words: ['timeout', 'exponential backoff', 'fallback', '503', 'evals'] },
      { q: 'Which errors do you retry, and which not?', a: ['I retry errors that can go away by themselves: 429, 500, 503 and timeouts. If the response has a `Retry-After` header, I wait as long as it says.', 'I don’t retry 400 or 401, because the same request fails again. That’s a mistake on my side, so I want an alert. And I limit the number of tries, because retries from thousands of clients can keep a provider down.'], words: ['429', 'Retry-After', '401', 'jitter'] },
    ],
  },
  ///askmodel
  //livestream
  livestream: {
    what: '**Streaming** means: the backend passes on every piece of the answer as soon as the model has written it. The usual way is **server-sent events** (SSE), a response that stays open.',
    why: 'A model often needs ten seconds or more for an answer. With streaming, people read after a moment. And if they leave, the backend can stop the model, so nobody pays for the rest.',
    how: 'The endpoint is a function with `yield`. Each piece goes out as an **event**: a line that begins with `data:`, and then an empty line. The page collects the chunks in a **buffer**, and takes out what’s complete. The end and an error get events of their own.',
    asked: [
      { q: 'How do you stream a model’s answer to the browser?', a: ['With server-sent events. The response stays open, and my backend sends each piece as soon as the provider delivers it. It’s plain HTTP, so it’s simpler than WebSockets, and I only need one direction.', 'The page collects the chunks in a buffer, because a chunk can end in the middle of an event. If the user closes the page, I stop the call to the model, so I don’t pay for text that nobody reads. The total time stays the same, but the first word comes much earlier.'], words: ['server-sent events', 'time to first token', 'buffer', 'cancel'] },
      { q: 'What do you do when an error happens in the middle of a stream?', a: ['The status 200 has already been sent, so I can’t change it any more. I send an event with the name `error`, and close the stream. The page keeps the text so far, and offers to try again.', 'When everything went well, I send an event `done`. So the page can tell a finished answer from a broken connection. If the first call fails before any text was sent, I can still use a retry or a second model.'], words: ['error event', 'done event', 'status code', 'retry'] },
    ],
  },
  ///livestream
  //chatpage
  chatpage: {
    what: 'The **chat page** is the frontend of your app. At any time, it’s in exactly one **state**: empty, waiting, streaming, finished, stopped or failed.',
    why: 'A model is slow, and connections break. If the page shows nothing in these moments, people think the app is broken, or take half an answer for the whole one.',
    how: 'You keep the state in one value, and design each state: what’s going on, and what can the user do now? The text of the model counts as **untrusted**. It’s shown with `textContent`, or as Markdown that was cleaned afterwards.',
    asked: [
      { q: 'What makes a good interface for an AI app?', a: ['It always says what’s going on. There’s a sign at once, the text is streamed, and I can stop it. An error is explained in plain words, and the question isn’t lost, so one press on “Try again” is enough.', 'I design all states and not only the finished answer. I also show where an answer comes from, because models make mistakes. And it has to work with a keyboard and a screen reader, so I don’t announce every single word.'], words: ['loading state', 'error state', 'abort', 'accessibility'] },
      { q: 'Why is the output of a model a security problem for the page?', a: ['The model may repeat text that somebody has hidden in a document or on a website. If I put that into the page as HTML, a script can run and take over the user’s session. That’s cross-site scripting.', 'So I treat the output as untrusted. I show it as plain text, or convert the Markdown and clean the HTML afterwards with a library such as DOMPurify. A Content Security Policy is the second safety net.'], words: ['XSS', 'sanitize', 'untrusted', 'Content Security Policy'] },
    ],
  },
  ///chatpage
  //appshape
  appshape: {
    what: 'An AI app has four main parts: a **frontend** that people see, a **backend** that decides, a **database** that remembers, and a **model** that writes the answers.',
    why: 'Each part has one job. So the secrets stay in one place, you can change the model without touching the page, and you know where to look when something breaks.',
    how: 'The page sends the question to the backend. The backend checks who’s asking, loads the conversation from the database, and calls the model with its **API key**. Then it saves the answer, and sends it to the page.',
    asked: [
      { q: 'Why shouldn’t the browser call the model directly?', a: ['Because everything in the browser can be read by the user, so my API key would be public. Somebody could use the model at my expense.', 'With a backend in between, the key stays on the server. The backend also checks who’s asking, sets limits, saves the conversation, and lets me change the model without a new frontend. The price is one more part that has to run, and a little more time for each request.'], words: ['API key', 'backend', 'rate limit', 'authorization'] },
      { q: 'How would you set up a simple AI app?', a: ['A frontend, one backend, one database, and a model at a provider. The backend is the only part that talks to all the others. I’d begin with a single backend, because it’s easy to run and to understand.', 'Later, I’d add what’s really needed: a queue with a worker for slow jobs, or a cache. I’d only split the backend into several services if there’s a clear reason, for example several teams.'], words: ['frontend', 'backend', 'database', 'queue', 'monolith'] },
    ],
  },
  ///appshape
  //gitflow
  gitflow: {
    what: '**Git** saves the states of your project as **commits**. **GitHub** keeps a copy on the internet, where a team can check and merge changes.',
    why: 'You can go back to every good state, and several people can work at the same time without overwriting each other’s work.',
    how: 'You put changed files into the **staging area** and save them as a commit. New work happens on a **branch**. A **pull request** shows the changes to others, and when the tests and a colleague agree, it’s merged into `main`.',
    asked: [
      { q: 'How does a change get into production in your team?', a: ['I start a branch from the newest main, and make small commits. Then I push it, and open a pull request that says what changes and why. The tests run automatically, and a colleague reviews it.', 'After the merge, the pipeline deploys main. I keep pull requests small, because a small one gets a real review, and a large one often only gets a “looks good”. For something risky, I use a feature flag, so I can switch it off without a new deployment.'], words: ['branch', 'pull request', 'code review', 'CI', 'feature flag'] },
      { q: 'How do you solve a merge conflict?', a: ['Git marks the places that both sides have changed. I first find out what each side wanted, and I ask the other person if it isn’t clear. Then I write the version that keeps both intentions, take out the markers, and run the tests.', 'Conflicts get smaller if branches live for a short time and I bring in main often. No conflict doesn’t mean that everything’s fine: two changes in different files can still break each other, and only tests find that.'], words: ['conflict markers', 'tests', 'short-lived branches'] },
    ],
  },
  ///gitflow
  //envsettings
  envsettings: {
    what: '**Settings** are values that differ from computer to computer, such as the address of the database. Some of them are **secrets**, such as an API key.',
    why: 'If they stood in the code, you’d have to change the code for every computer. And everybody who can read the code would also have your keys.',
    how: 'The program reads its settings from **environment variables** when it starts. On your laptop, they come from a file `.env` that never goes into Git. On a server, they come from the hosting or a secret manager.',
    asked: [
      { q: 'How do you handle secrets in an application?', a: ['They never go into the code or into Git. The app reads them from environment variables. In development, those come from a .env file that Git ignores, and in production from a secret manager. Each environment has its own keys, with as few rights as possible.', 'I also check that they don’t end up in logs or in the frontend. A scanner in the pipeline looks for keys before a commit is merged. Environment variables aren’t perfect, because everything in the same process can read them, so for very sensitive things I’d use short-lived credentials.'], words: ['environment variables', 'secret manager', 'least privilege', 'secret scanning'] },
      { q: 'A key has leaked. What do you do?', a: ['I replace it, because deleting it from the code doesn’t help: it’s in the history, and somebody may have copied it. I make a new key, put it into the settings, restart the app, and then revoke the old one. If the damage is large, I revoke it at once, and accept a short outage.', 'After that, I check in the provider’s logs what was done with it, tell the people who need to know, and make sure it can’t happen again, for example with secret scanning.'], words: ['revoke', 'rotate', 'audit log', 'secret scanning'] },
    ],
  },
  ///envsettings
  //savechat
  savechat: {
    what: 'A **database** stores the users, chats and messages of your app in tables. They stay there when the program stops.',
    why: 'The model remembers nothing between two calls, and the variables of a program are gone after a restart. Without a database, every conversation would be lost.',
    how: 'Each message is saved as a row, with the number of its chat and its **role**. For a new question, the app loads the newest messages of this chat, and sends them to the model together with the question.',
    asked: [
      { q: 'How does a chat app remember what was said before?', a: ['The model itself is stateless, so the app has to do it. I save every message with chat ID, role and content. For the next question, I load the newest messages of this chat in the right order, and send them along.', 'The history costs tokens with every call, and it has to fit into the context window. So I limit it, and for long chats, I add a summary of the older part. The trade-off is that a summary can lose details.'], words: ['stateless', 'context window', 'history', 'summary'] },
      { q: 'What’s SQL injection, and how do you prevent it?', a: ['Somebody types SQL into a field, and because my program glues the text into the query, the database runs it. In that way, an attacker can read or delete data of others.', 'I always use parameters, so that the command and the values travel separately. An ORM does that by default, but raw queries inside an ORM still need care. As a second safety net, the app’s database user only gets the rights it needs.'], words: ['parameterized query', 'ORM', 'least privilege'] },
      { q: 'A query is slow. What do you do?', a: ['I look at the query plan with EXPLAIN first. If it reads the whole table, an index on the columns in WHERE and ORDER BY usually helps. I also check whether the program sends one query per row, which is the N+1 problem.', 'An index isn’t free: each write gets a little slower, and it needs space. So I measure before and after, with a realistic amount of data.'], words: ['EXPLAIN', 'index', 'N+1', 'full table scan'] },
    ],
  },
  ///savechat
  //migrations
  migrations: {
    what: 'A **migration** is a small program that changes the structure of a database by one step, for example by adding a column.',
    why: 'The code changes every week, and the tables have to change with it, on every computer, without losing the data that’s already there.',
    how: 'The migrations are numbered and saved together with the code. The database remembers the number it has reached, and only runs what’s missing. While an old and a new version of the app run side by side, the tables have to fit both.',
    asked: [
      { q: 'How do you rename a column without downtime?', a: ['Not with a single RENAME, because during the rollout the old version is still running and would break. I use expand and contract: I add the new column, deploy a version that writes both, copy the old rows over, deploy a version that only uses the new column, and drop the old one later.', 'It’s more work, but at every step I can go back. If the app may be offline for a minute at night, a simple rename is fine, too.'], words: ['expand and contract', 'backfill', 'zero downtime', 'rollback'] },
      { q: 'What do you check before you run a migration in production?', a: ['I read the SQL that the tool has generated, and I run it on a copy with a realistic amount of data. I want to know how long it takes, and whether it locks a table, because then all requests would wait.', 'I also need a backup that I’ve tried to restore, and a plan for the way back. A downgrade script doesn’t bring deleted data back.'], words: ['lock', 'backup', 'staging', 'downgrade'] },
    ],
  },
  ///migrations
  //signin
  signin: {
    what: 'A **login** finds out who’s using the app. That’s called **authentication**. After it, a session or a token shows who’s asking, with each request.',
    why: 'Without it, everybody would see the same chats. And because people use passwords more than once, you have to save them in a way that a thief can’t do anything with.',
    how: 'The app only saves a slow **hash** of the password, with a **salt**. If the password is right, the browser gets a cookie with a random session token, or a signed token. The server checks it with each request.',
    asked: [
      { q: 'How do you store passwords?', a: ['I never store the password itself, only a hash from a function that’s slow on purpose, such as Argon2id or bcrypt. Each user gets a random salt, so equal passwords look different and nobody can use precomputed lists. A good library puts the salt and the settings into the result.', 'A fast hash such as SHA-256 is wrong here, because an attacker can try billions of guesses. The slow one costs my server some time with each login, so I limit the attempts, too. Better still, I let an identity provider or passkeys do it.'], words: ['Argon2', 'salt', 'rate limit', 'identity provider'] },
      { q: 'Session or JWT: which one would you choose?', a: ['For a normal web app with one backend, I’d choose a session: a random token in an HttpOnly cookie, and a row in the database. I can log somebody out at once by deleting the row.', 'A JWT is signed and carries its content along, so many services can check it without asking a central place. But I can’t easily take it back. So it has to be short-lived, with a refresh token that I can revoke.'], words: ['HttpOnly cookie', 'stateless', 'refresh token', 'revoke'] },
    ],
  },
  ///signin
  //whosedata
  whosedata: {
    what: '**Authorization** checks for each single request whether this user may see or change this thing. The login only says who the user is.',
    why: 'If the check is missing, any logged-in user can read other people’s data, only by changing a number in the address. It’s the most common serious hole in APIs.',
    how: 'The backend takes the user from the **session**, never from the request. Each query asks for the number **and** the owner. If nothing is found, the answer is 404, as if the thing didn’t exist.',
    asked: [
      { q: 'What’s the difference between authentication and authorization?', a: ['Authentication finds out who somebody is, for example with a password or a passkey. If it fails, the answer is 401. Authorization decides what this person may do with a certain object. If it fails, the answer is 403, or 404 if I don’t want to reveal that the object exists.', 'The second one is forgotten more often, because it’s needed at every endpoint and for every object. So I put it into a shared dependency or into the query, and I test each endpoint with a second user.'], words: ['401', '403', 'object-level authorization'] },
      { q: 'How do you keep the data of different customers apart?', a: ['Each table has a column for the tenant, and every query filters by it. I don’t rely on everybody remembering that: the filter sits in one central place, and PostgreSQL can enforce it with row-level security.', 'For very sensitive data, I’d use separate databases. That’s safer, but more work with migrations and more expensive. For AI features, I filter before the search, so that foreign documents never get into the prompt.'], words: ['multi-tenancy', 'row-level security', 'tenant'] },
    ],
  },
  ///whosedata
  //uploadjobs
  uploadjobs: {
    what: 'A **background job** is work that the server does after it has already answered. The jobs wait in a **queue**, and a **worker** does them one after the other.',
    why: 'Reading a long document takes much longer than anybody wants to wait. And every connection has a time limit.',
    how: 'The request checks the file, saves it, and puts a note into the queue. Then it answers with **202**. The worker takes the note and does the work. The page asks how far it is.',
    asked: [
      { q: 'When would you use a queue?', a: ['For work that takes longer than a second or two, or that may fail and has to be repeated: reading documents, sending emails, calling a slow model for many items. The request only creates the job and returns 202 with an ID.', 'A queue also smooths out peaks: the jobs wait, and the app stays quick. The price is more parts to run, and results that come later. So I don’t use one for things that are quick anyway.'], words: ['202 Accepted', 'worker', 'peak load', 'asynchronous'] },
      { q: 'What happens if a worker crashes in the middle of a job?', a: ['The job must not get lost, so I only mark it as done at the end. If a worker doesn’t report back for a while, the job becomes visible for others again. That means a job may run more than once.', 'So the work has to be idempotent: for example, it replaces the chunks of a document instead of adding new ones. After several failed tries, the job goes to a dead letter queue, where a person looks at it.'], words: ['at least once', 'idempotent', 'visibility timeout', 'dead letter queue'] },
    ],
  },
  ///uploadjobs
  //owndocs
  owndocs: {
    what: 'The assistant answers from documents that a user has uploaded. Their text lies in small pieces, called **chunks**, in the same database as everything else.',
    why: 'The model doesn’t know your users’ documents. And with a source, people can check whether the answer is right.',
    how: 'Each chunk is saved with its **owner** and its **embedding**. The question becomes an embedding, too. The database looks for the nearest chunks of this user, and the model answers only from them.',
    asked: [
      { q: 'How do you make sure that nobody gets answers from other people’s documents?', a: ['I filter by the owner inside the search query, before the ranking. So foreign text never gets into the prompt, and the model can’t give it away. A sentence in the prompt isn’t protection.', 'The same filter has to apply to caches, logs and exports. I test it with a second user who asks for something that only stands in the first user’s documents. If I filtered after the search, there would also be too few results left.'], words: ['pre-filtering', 'access control', 'data leak'] },
      { q: 'Would you use a separate vector database?', a: ['I’d start with PostgreSQL and pgvector. Text, owner and vector are in one place, a join or a filter is easy, and deleting works in one transaction. That’s enough for a few million chunks in most apps.', 'I’d change when I measure that it’s too slow, or when I need special features. The price would be a second system that I have to keep in step with the first one.'], words: ['pgvector', 'HNSW', 'transaction', 'consistency'] },
    ],
  },
  ///owndocs
  //spendcap
  spendcap: {
    what: 'Your app counts how many tokens each user has used, and what they cost. When somebody reaches their limit, it stops **before** it asks the model again.',
    why: 'You pay for each question, also for those from programs that send thousands of them. Without a limit, one user can use up the money, and the places, of all the others.',
    how: 'There’s a **rate limit** per minute, a **quota** per user and day, and a **budget** for the whole app. The app reserves the tokens first, then asks the model, and gives back the rest. If the limit is reached, it answers with **429** and says when it goes on.',
    asked: [
      { q: 'How do you stop the costs of an AI app from getting out of control?', a: ['I use several limits. Each user has a quota in tokens, not in requests, because one request can be huge. I limit the length of the input and of the output. For the whole app, there’s a daily budget with an alarm, and a hard limit at the provider.', 'I also save the tokens and the model with each answer, so I can see who and which feature costs what. The trade-off is that a hard stop also hits normal users, so I set it well above a normal day.'], words: ['quota', 'max_tokens', 'budget alert', 'cost per user'] },
      { q: 'How would you build a rate limiter that works with several servers?', a: ['The count has to be in a place that all servers share, usually Redis. I’d use a token bucket, because it allows short bursts and only needs two numbers per user.', 'Checking and counting have to happen in one atomic step, for example with a small Lua script in Redis. Otherwise, parallel requests all see the old number. I also decide what happens if Redis is down: for a chat I’d let people through for a while, but for expensive calls I’d rather refuse.'], words: ['token bucket', 'atomic', 'Redis', 'race condition', '429'] },
    ],
  },
  ///spendcap
  //answercache
  answercache: {
    what: 'A **cache** keeps a result, so that the next one who needs it gets it at once. The app doesn’t have to ask the model or the database again.',
    why: 'An answer from the model takes seconds and costs money. One from the cache takes milliseconds, and costs almost nothing.',
    how: 'The app makes a **key** from everything that the answer depends on: the user, the version of the data, the prompt, the model, and the question. If there’s an entry for it, it’s used. An entry goes away after a certain time, the **TTL**, or as soon as something changes.',
    asked: [
      { q: 'How would you use caching in an AI app?', a: ['On three levels. First, prompt caching at the provider: I put the parts that never change at the beginning of the prompt, so they cost less. Second, embeddings and search results, because the same text always gives the same vector. Third, whole answers, but only for questions that really repeat.', 'The key has to contain the user or tenant, the version of the documents, the prompt and the model. I measure the hit rate first, because in free conversations it’s often very low.'], words: ['prompt caching', 'hit rate', 'cache key', 'TTL'] },
      { q: 'What can go wrong with a cache?', a: ['The worst mistake is a key without the user: then one customer sees the data of another. The second one is old data, because nobody deleted the entry after a change. So I use a version in the key, and a TTL as a safety net.', 'With a semantic cache, there’s also a danger that similar questions with different meanings get the same answer, for example with and without “not”. I’d only use that for public content.'], words: ['invalidation', 'stale data', 'data leak', 'cache stampede'] },
    ],
  },
  ///answercache
  //apptests
  apptests: {
    what: 'A **test** is a small program that uses your app and checks the result. For the parts around the model, you use a **fake model** that always answers the same.',
    why: 'You change your app often. Without tests, your users are the ones who find out what broke. And with a real model, tests would be slow, expensive, and different each time.',
    how: 'The app gets its model through a dependency. In a test, you put a fake one in its place, send a request, and check status and body with `assert`. How good the **real** answers are is checked separately, with an **eval**: many questions, and a count of the good answers.',
    asked: [
      { q: 'How do you test an app that uses a language model?', a: ['I separate the two parts. Everything around the model is normal code, so I test it with a fake model: login, limits, what is sent to the model, and what happens if the provider fails or is slow. These tests are fast, and run with every change.', 'For the quality of the answers, I have an eval with a fixed set of questions. It runs when the prompt, the model or the search changes. There I don’t expect 100 percent, but I compare with the last version and look at the cases that got worse.'], words: ['fake', 'dependency injection', 'eval', 'regression'] },
      { q: 'How do you check answers that are worded differently each time?', a: ['I never compare the whole text. If there’s a fact, I check for it: a number, a date, valid JSON, or whether the right source was named. That’s cheap and clear.', 'For things such as tone or completeness, I use another model as a judge, with clear rules and a yes-or-no question. But I check the judge first against marks from people, because judges make mistakes, too.'], words: ['LLM as a judge', 'ground truth', 'structured output'] },
    ],
  },
  ///apptests
  //requestlog
  requestlog: {
    what: 'A **log** is what your app writes down while it’s working. A **trace** shows the way of one single request, with every step and its time.',
    why: 'Once the app is online, you can’t watch it any more. If a user says “It was slow”, you need to find out which request it was, and which step.',
    how: 'Every request gets a **request id**, and it stands in each line. Each step is measured as a **span**. For the model, you also write down the tokens and the version of the prompt. Passwords, keys and private texts stay out.',
    asked: [
      { q: 'A user says your AI app was slow yesterday. What do you do?', a: ['I look for the request: with its request id if the user has it, otherwise with the user and the time. Then I open the trace and see which step took so long: the database, the search, or the model, and whether there were retries.', 'After that I check whether it’s a single case. I look at the p95 of that step over the last days. If it went up after a release, I compare the two versions. And I set an alarm so that next time I know before the user does.'], words: ['request id', 'trace', 'p95', 'retry', 'alert'] },
      { q: 'What do you log for each call to a model?', a: ['The model and its version, the version of the prompt, input and output tokens, the time to the first token and in total, the reason why it stopped, and the request id. For RAG, also the ids of the chunks that were found.', 'I don’t log the text by default, because it’s often personal data. If we need examples to improve quality, we store them separately, with consent, masked, and with a fixed time after which they’re deleted.'], words: ['observability', 'time to first token', 'finish reason', 'personal data'] },
    ],
  },
  ///requestlog
  //dockerfile
  dockerfile: {
    what: '**Docker** packs an app together with everything that it needs: Linux, Python, the packages, and your code. The package is called an **image**, and a running one is a **container**.',
    why: '“It works on my computer” doesn’t help anybody. With an image, exactly the same thing runs on your computer, in the tests, and on every server.',
    how: 'A **Dockerfile** describes the steps. Each step becomes a **layer**, and layers that haven’t changed come from the cache. Keys and settings aren’t packed in. The container gets them when it’s started.',
    asked: [
      { q: 'What’s the difference between an image and a container?', a: ['An image is a finished, read-only package with the app and everything it needs. A container is a running process that was started from it. From one image, I can start as many containers as I like.', 'A container shares the kernel with the computer it runs on, so it starts much faster than a virtual machine, but it’s also less strictly separated. What it writes is lost when it’s removed, so data belongs in a volume or a database.'], words: ['layers', 'kernel', 'volume', 'virtual machine'] },
      { q: 'How do you make a Docker image small and fast to build?', a: ['I start from a slim base image, and copy the list of packages before the code. So the installation stays in the cache as long as the packages don’t change. A .dockerignore keeps out the history, the virtual environment and secrets.', 'If I need compilers, I use a multi-stage build and only copy the result into the last stage. The app runs as a normal user, not as root. Alpine is even smaller, but some Python packages then have to be compiled, so I usually stay with slim.'], words: ['layer cache', 'multi-stage build', '.dockerignore', 'slim'] },
    ],
  },
  ///dockerfile
  //composeup
  composeup: {
    what: '**Docker Compose** starts several containers together: the app, the worker, the database and the queue. All of it stands in one file, `compose.yaml`.',
    why: 'An app rarely comes alone. Without Compose, everybody in the team would have to start four containers by hand, with the right names, ports and settings.',
    how: 'Each part is a **service** with a name. Compose creates a network in which the services reach each other by these names. A **health check** says when a service is ready, `depends_on` sets the order, and a **volume** keeps the data.',
    asked: [
      { q: 'How do containers talk to each other in Docker Compose?', a: ['Compose creates a network for the project, and each service can be reached by its name, for example db:5432. They don’t need published ports for that. Ports are only for access from outside.', 'A typical mistake is using localhost inside a container, because that means the container itself. I only publish the port of the app, and never the one of the database on a public server.'], words: ['service name', 'DNS', 'published port', 'localhost'] },
      { q: 'Your app crashes at the start because the database isn’t ready yet. What do you do?', a: ['depends_on alone only waits until the container has started, not until PostgreSQL accepts connections. So I give the database a health check with pg_isready, and use the condition service_healthy.', 'Besides that, the app itself should try again a few times, because in production a database can also be gone for a moment later on. So the health check helps at the start, and retries help at any time.'], words: ['healthcheck', 'service_healthy', 'pg_isready', 'retry'] },
    ],
  },
  ///composeup
  //shipline
  shipline: {
    what: 'A **CI/CD pipeline** is a list of steps that a machine carries out for every change: check the code, run the tests, build the image, and put it online.',
    why: 'People forget things, above all when they’re in a hurry. A machine does the same steps each time. So you find a mistake in minutes, and not when a user complains.',
    how: 'A **workflow** file in your repository says when something should happen, and what. Each **job** runs on a new, empty computer, the **runner**. If one step fails, the ones after it don’t happen, and nothing goes online.',
    asked: [
      { q: 'What does your CI/CD pipeline look like?', a: ['On every pull request, I run the linter and the unit tests with a fake model, then I build the image and start it for a short smoke test. Only green pull requests can be merged. When a prompt or the model changes, a small eval runs as well.', 'After the merge, the same image goes to staging and then to production, tagged with the commit. The quick checks come first, so that people get an answer within a minute or two. The large eval runs at night, because it’s slow and costs money.'], words: ['linter', 'smoke test', 'branch protection', 'commit SHA', 'fail fast'] },
      { q: 'A release has broken production. What do you do?', a: ['I roll back first, and look for the cause afterwards. Because each image is tagged with its commit, I can deploy the last good one within a minute, without building anything.', 'Then I revert the change in main, so that the next release doesn’t bring it back, and write a test that would have caught it. The limit is the database: if a migration has already removed a column, the old version doesn’t run any more. That’s why I only remove things in a later release.'], words: ['rollback', 'revert', 'image tag', 'expand and contract'] },
    ],
  },
  ///shipline
  //goonline
  goonline: {
    what: 'Going online means: a **host** runs your image on a computer that’s always on, under your own address, and with a safe connection (**HTTPS**).',
    why: 'Your own computer sleeps, moves, and can’t be reached from outside. And users don’t want to notice when you change something.',
    how: 'You run at least two **instances** behind a **load balancer**. For a new version, one after the other is replaced: the new one gets visitors as soon as its **health check** says 200, and the old one finishes its open answers before it stops.',
    asked: [
      { q: 'How do you release a new version without downtime?', a: ['With a rolling release: the platform starts a new instance, waits until its health check is green, sends it traffic, and only then takes an old one out. The old one gets a signal and finishes its open requests before it stops.', 'For AI apps, that last part matters a lot, because a streamed answer can take a minute. The database also has to fit both versions during that time, so I change the schema in two steps. If the new version never gets healthy, the release stops, and the old one just keeps running.'], words: ['rolling release', 'readiness', 'SIGTERM', 'connection draining', 'expand and contract'] },
      { q: 'What should a health check test, and what not?', a: ['It should say whether this one instance can work: it has started, its settings are there, and its connections are open. It has to be fast, because it’s asked every few seconds.', 'I don’t include the model provider. If the provider is down, all instances would become unhealthy at once, and the platform would take the whole app offline or restart it all the time. For outside services, I use timeouts, a fallback and an alert.'], words: ['readiness', 'liveness', 'cascading failure', 'alert'] },
    ],
  },
  ///goonline
  //safechange
  safechange: {
    what: 'A prompt decides how your app behaves, just like code. The same is true of the model. So both are changed the way code is: with a **version**, a test, and a way back, the **rollback**.',
    why: 'A new prompt often looks better in three examples, and is worse for some of your users. Nothing crashes, so no alarm goes off. You only hear about it weeks later, or never.',
    how: 'First, an **eval** compares the old and the new version, for each group of questions separately. Then a few users get it, the **canary**. If their numbers are fine, everybody gets it. If not, you switch back with a **feature flag**, without a new release.',
    asked: [
      { q: 'How do you change a prompt in production safely?', a: ['The prompt is in the repository with a version, and each answer is logged with that version. Before a change goes out, I run the old and the new one on the same eval set, and compare them group by group, because an average can hide that one kind of question got much worse.', 'Then I release it behind a feature flag to about five percent of the users, watch quality, cost and speed, and widen it step by step. If something is off, I switch the flag back within seconds. The limit is the eval set: it only finds what’s in it, so I add every real complaint to it.'], words: ['prompt version', 'eval set', 'canary release', 'feature flag', 'slices'] },
      { q: 'Your provider retires the model you use. What do you do?', a: ['I treat it like any other risky change. I pin exact model versions, so nothing changes behind my back, and I start early. I run our eval on the new model with the same prompt, and usually have to adapt the prompt a little.', 'After that, a small share of the traffic goes to the new model while I compare quality, latency and cost. I keep the old one available until the new one has run for everybody for some time, or until the provider switches it off. That date is the hard limit.'], words: ['pinned version', 'deprecation', 'regression', 'gradual rollout'] },
    ],
  },
  ///safechange
};
