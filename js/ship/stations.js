// The levels of "How to build and ship an AI app". Each has a page js/ship/<id>.js. soon: not built yet. The plan: plans/ship.md
const s = (id, name, teaches, ...games) => ({ id, name, owner: 'Ghanshyam', teaches, games, soon: true });
const built = (x) => ({ ...x, soon: false });
export const STATIONS = [
  built(s('appshape', 'The parts of an AI app', 'Frontend, backend, database and model: who does what, and where the API key belongs.', 'Connect the parts until a question finds its way')),
  built(s('gitflow', 'Git and GitHub', 'Commits, branches and pull requests, and what to do about a merge conflict.', 'Two people change the same line: bring both changes together')),
  built(s('envsettings', 'Settings and secrets', 'Environment variables keep settings and API keys out of your code.', 'Start the same app on three computers without changing its code')),
  built(s('firstroute', 'FastAPI: your first endpoint', 'Connect a method and a path with a Python function, and get the documentation for free.', 'Requests arrive: write the endpoints until each one gets its answer')),
  built(s('bodymodels', 'Request and response models', 'Pydantic checks what comes in, and decides what goes out.', 'Change the model until only the good requests pass')),
  built(s('askmodel', 'Calling the model', 'One function of your own talks to the model, with a timeout, retries and a second model.', 'Keep the app alive while the provider fails')),
  built(s('livestream', 'Streaming the answer', 'Send every piece of the answer as soon as it’s there, with server-sent events.', 'Get the first word out early without losing a piece')),
  built(s('chatpage', 'The chat page', 'Empty, waiting, streaming, stopped, failed: a design for every state.', 'Lead a user through a bad connection')),
  built(s('savechat', 'Saving conversations', 'The model remembers nothing, so the app saves every message.', 'Design the tables, then twenty conversations arrive at once')),
  built(s('migrations', 'Database migrations', 'Change the tables of a running app step by step, and never lose a row.', 'Change a table that’s full of data')),
  built(s('signin', 'Login', 'Password hashes, sessions and signed tokens.', 'Somebody stole a database: which passwords hold?')),
  built(s('whosedata', 'Who may see what?', 'Authorization checks for every single object whether it’s yours.', 'Read a stranger’s chat, then close the hole')),
  built(s('uploadjobs', 'Uploads and background jobs', 'Slow work goes into a queue, and the user gets an answer at once.', 'Ten big files arrive: keep the app quick')),
  built(s('owndocs', 'Answers from your documents', 'Uploaded files become chunks, and the search only finds what this user may see.', 'Build the way from the file to the answer with its source')),
  built(s('spendcap', 'Limits and costs for each user', 'Count tokens and money, and stop before the bill does.', 'One user sends ten thousand questions: set the limits')),
  built(s('answercache', 'Caching', 'Keep an answer for the next time, and know when it’s no longer true.', 'Choose what may be kept, and for whom')),
  built(s('apptests', 'Testing an AI app', 'Test your code with a fake model, and the real one with evals.', 'Seven hidden mistakes: write the tests that find them')),
  built(s('requestlog', 'Logs and traces', 'A request id leads you to each step, its time and its cost.', '“It was slow at 14:10”: find out why')),
  built(s('dockerfile', 'The Dockerfile', 'How your image is built, and why the order of the lines matters.', 'Put the lines in order: small, fast to build, without the secret')),
  built(s('composeup', 'Docker Compose', 'One file starts the app, the database and the worker together.', 'Repair the file until all three talk to each other')),
  built(s('shipline', 'The CI/CD pipeline', 'Every pull request runs the checks, and only what’s green goes out.', 'Build the pipeline, then send ten changes through it')),
  built(s('goonline', 'Going online', 'HTTPS, health checks, and a new version without a break.', 'Put version 2 online without losing a visitor')),
  built(s('safechange', 'Changing prompts and models safely', 'A prompt gets a version, an eval, a few users first, and a way back.', 'A new prompt looks better: find out before everybody has it')),
  built(s('shiptalk', 'The interview', 'Eight questions from easy to hard, new ones each time.', 'Practice interview')),
];
