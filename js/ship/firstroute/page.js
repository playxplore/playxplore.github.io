// Level 4: FastAPI. A method, a path and a function make an endpoint
import '../words.js';
import { h } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { questions } from '../../lib/questions.js';
import { opening, desk, sheet, words, cinema, block, notes, pairs, listing, T, real, pic, plate, label, arrow } from '../kit.js';
import { journey } from '../ways.js';
import { requests } from './game.js';

const FIRST = 'from fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/health")\ndef health():\n    return {"status": "ok"}';
const SECOND = `${FIRST}\n\n@app.get("/chats")\ndef list_chats():\n    return ["Trip to Kerala", "My CV"]`;
const asked = (s, method, path, status) => s.req?.method === method && s.req.path === path && s.r?.status === status;

/* ---------- a request on its way: what is sent, which lines run, and what comes back ---------- */
const CHATS = 'from fastapi import FastAPI, HTTPException\n\napp = FastAPI()\ntitles = {1: "Trip to Kerala", 2: "My CV", 3: "Pasta"}\n\n@app.get("/chats")\ndef list_chats(limit: int = 20):\n    return list(titles.values())[:limit]\n\n@app.get("/chats/{chat_id}")\ndef read_chat(chat_id: int):\n    if chat_id not in titles:\n        raise HTTPException(status_code=404, detail="Chat not found")\n    return {"id": chat_id, "title": titles[chat_id]}';
const WAYS = [
  ['GET', '/chats/2', '`{chat_id}` in the path is a **path parameter**. What comes over a network is always text, but the type hint says `int`. So your function gets the number 2.'],
  ['GET', '/chats?limit=2', 'What stands behind the `?` is the **query**. `limit` isn’t in the path, so FastAPI looks for it there. It has a default, so a request may leave it out.'],
  ['GET', '/chats/two', '“two” isn’t a whole number, so your function never runs. FastAPI answers with **422** and says exactly which value is wrong.'],
  ['GET', '/chats/9', 'The number is fine, but there’s no chat 9. Only your code can know that. `HTTPException` stops the function and sends the status you choose.'],
  ['GET', '/chat/2', 'The `s` is missing, and no endpoint has this path. FastAPI answers with **404** itself, and no function runs.'],
  ['DELETE', '/chats/2', 'The path exists, but not for DELETE. That’s **405**. The header `allow` says which methods work.'],
];
/* ---------- def or async def: three requests at nearly the same time ---------- */
const LANES = [
  ['async def with await', '@app.get("/ask")\nasync def ask():\n    answer = await model.ask("Hello")\n    return answer', [[0, 2], [0.2, 2], [0.4, 2]], 'While one request waits for the model, the server works on the next one. All three are done after 2.4 seconds. This is the usual way in an AI app.'],
  ['def', '@app.get("/ask")\ndef ask():\n    answer = model.ask("Hello")\n    return answer', [[0, 2], [0.2, 2], [0.4, 2]], 'This call blocks: the function stands still until the answer is there. FastAPI knows that a plain `def` may do this, so it gives each request a thread of its own. That works well too, but the number of threads is limited.'],
  ['async def, but it blocks', '@app.get("/ask")\nasync def ask():\n    answer = model.ask("Hello")\n    return answer', [[0, 2], [2, 2], [4, 2]], 'The `await` is missing, and the call blocks. Now the whole server stands still while it waits, and the third user waits nearly six seconds. This is the mistake to avoid.'],
];
function lanes() {
  const code = h('div', {}), bars = h('div', { class: 'sh-lanes', role: 'img' }), says = h('div', { 'aria-live': 'polite', class: 'sh-says' });
  const go = (i) => { const [name, text, list, t] = LANES[i]; picks.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); code.replaceChildren(listing(text, { label: name })); bars.setAttribute('aria-label', list.map(([a, n], k) => `Request ${k + 1} is answered after ${(a + n).toFixed(1)} seconds`).join('. ')); bars.replaceChildren(...list.map(([a, n], k) => h('div', {}, h('span', { text: `Request ${k + 1}` }), h('i', {}, a > k * 0.2 && h('s', { style: `left:${(k * 0.2 / 7) * 100}%;width:${((a - k * 0.2) / 7) * 100}%` }), h('u', { style: `left:${(a / 7) * 100}%;width:${(n / 7) * 100}%` }), h('b', { style: `left:${((a + n) / 7) * 100}%`, text: `${(a + n).toFixed(1)} s` })))), h('p', { class: 'sh-key' }, h('span', { class: 'wait' }, 'can’t start yet'), h('span', { class: 'work' }, 'waits for the model'))); says.replaceChildren(T(t)); };
  const picks = LANES.map(([name], i) => h('button', { type: 'button', class: 'sh-pick', text: name, onclick: () => { play('tap'); go(i); } })); go(0);
  return h('div', { class: 'sh-async' }, h('div', { class: 'sh-picks', role: 'group', 'aria-label': 'Three ways to write it' }, picks), h('div', { class: 'sh-two' }, code, bars), says);
}

export async function build(root) {
  root.append(opening({
    title: 'FastAPI: your first endpoint', lede: 'This is a real backend with one endpoint. Send it a request.', photo: 'part-2',
    desk: desk({ code: FIRST, first: '/health', keep: 11, quests: [
      { say: 'Press **Send**. The request `GET /health` goes to your server, and the function `health()` answers.', ok: (s) => asked(s, 'GET', '/health', 200) },
      { say: 'Change the path in the address bar to `/chats`, and send it. What does the server say now?', ok: (s) => asked(s, 'GET', '/chats', 404) },
      { say: 'No endpoint has this path yet, so write one below: `@app.get("/chats")` above a function that returns a list. Then send it again.', put: SECOND, ok: (s) => asked(s, 'GET', '/chats', 200) },
      { say: 'Open the tab **/docs**. FastAPI has written this page itself, out of your code.', ok: (s) => s.tab === 'docs' && s.app?.routes.length > 1 },
    ], fin: 'That’s a backend with two endpoints and its documentation. Now play with it as you like.' }),
  }), sheet(
    words('backend', 'endpoint', 'route', 'method', 'decorator', 'path parameter', 'query parameter', 'openapi'),
    cinema('firstroute', 'FastAPI: your first endpoint', 43),
    block('One endpoint, line by line', 'Nearly every backend has an endpoint like this one. Other programs call it to see whether the app is still running.', notes(FIRST, [
      [3, '`app` is your application. All its endpoints belong to it.'],
      [5, 'The **decorator** says: for GET and `/health`, call the function below. Method and path together are called a **route**.'],
      [6, 'A normal Python function. You choose its name. It appears in the documentation, too.'],
      [7, 'FastAPI turns dictionaries, lists, strings and numbers into **JSON**, and sends them with status 200.'],
    ])),
    block('Follow a request', 'An address can also carry values. Choose a request. You see what’s sent, which lines answer, and what comes back.', journey({ code: CHATS, ways: WAYS.map(([method, path, text]) => ({ method, path, text })) }), T('FastAPI goes through the endpoints from top to bottom, and takes the first one that fits. So a fixed path such as `/chats/newest` has to stand above `/chats/{chat_id}`.')),
    block('def or async def?', 'Three users send a request at nearly the same time, and the model needs two seconds for each answer. How long does the third user wait?', lanes(), T('Drawn, not measured. In an AI app, nearly all the time goes into waiting for the model, so this choice decides how many users one server can look after.')),
    h('div', { class: 'block' }, requests()),
    block('The same in TypeScript', 'Many backends are written in TypeScript. This is the endpoint `read_chat` in Express, the best-known framework there. The idea is the same, but you check the input yourself, or with a library such as Zod.', pairs(
      ['Python with FastAPI', '@app.get("/chats/{chat_id}")\ndef read_chat(chat_id: int):\n    if chat_id not in titles:\n        raise HTTPException(\n            status_code=404,\n            detail="Chat not found",\n        )\n    return {\n        "id": chat_id,\n        "title": titles[chat_id],\n    }', 'Wrong input gets status 422 before the function runs.'],
      ['TypeScript with Express', 'app.get("/chats/:chatId", (req, res) => {\n  const id = Number(req.params.chatId);\n  if (!Number.isInteger(id)) {\n    res.status(422).json({ detail: "Not a number" });\n  } else if (!(id in titles)) {\n    res.status(404).json({ detail: "Chat not found" });\n  } else {\n    res.json({ id, title: titles[id] });\n  }\n});', 'A path parameter is always a string here, so the code converts and checks it.'],
    )),
    block('Now for real, on your own computer', 'Make a folder, save your program in it as `main.py`, and open a terminal there.', h('ol', { class: 'sh-steps' },
      [['Make a virtual environment, so the packages stay in this folder. Then switch it on. On Windows, the second line is `.venv\\Scripts\\activate`.', 'python3 -m venv .venv\nsource .venv/bin/activate'], ['Install FastAPI with everything it needs, also the server Uvicorn.', 'pip install "fastapi[standard]"'], ['Start it. Whenever you save the file, it starts again by itself.', 'fastapi dev main.py'], ['Open these addresses in your browser. To stop the server, press Ctrl and C in the terminal.', 'http://127.0.0.1:8000/health\nhttp://127.0.0.1:8000/docs']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c)))),
      T('`fastapi dev` is for your own computer. Later, on a server, it’s `fastapi run`: it doesn’t watch your files, and other computers can reach it.')),
    block('Three quick questions', null, questions('firstroute', [
      { q: 'A request comes in: `GET /chats/7`. What’s in `chat_id`?', a: 1, pic: pic('A decorator with the path chats slash chat_id, and a function with chat_id as a whole number', plate(22, 30, 276, ['@app.get("/chats/{chat_id}")', 'def read_chat(chat_id: int):'], { size: 15 }) + label(160, 142, 'GET /chats/7', 20, '#e9b567')), o: ['The string "7"', 'The number 7', 'The string "/chats/7"'], why: 'The address is text, but the type hint says `int`. FastAPI converts it for you. If that’s impossible, it answers with 422.' },
      { q: 'You send `POST /health`, and get 405. What’s wrong?', a: 2, pic: pic('A request POST health runs into the endpoint GET health, and gets 405', plate(16, 52, 118, ['POST /health'], { size: 13 }) + arrow(142, 71, 30) + plate(182, 52, 122, ['GET /health'], { size: 13 }) + label(160, 136, '405 Method Not Allowed', 18, '#ff9f85')), o: ['The server has stopped', 'The path has a spelling mistake', 'The path exists, but not for POST'], why: 'With a wrong path, it would be 404. 405 means: the path is right, but this method doesn’t work here.' },
      { q: 'Your endpoint waits for a model with `await`. How does the function begin?', a: 0, pic: pic('A function whose first line is missing. Inside, it waits for a model', plate(20, 40, 280, ['???  ask():', '    answer = await model.ask(q)', '    return answer'], { size: 13.5 })), o: ['`async def ask():`', '`def ask():`', '`await def ask():`'], why: 'Python allows `await` only inside `async def`. While this request waits, the server can work on others.' },
    ])), real('Python, FastAPI, the requests’ way through it and all the answers are real, and they run in your browser. The network is missing: a page can’t open a port, so a few lines of our own hand your requests to the app, instead of the server Uvicorn. There are no threads here either, so a plain `def` simply runs at once. The chats are made up.')));
}
