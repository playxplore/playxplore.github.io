// Level 5: Pydantic models. What may come in, and what may go out
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, desk, sheet, words, cinema, block, notes, pairs, T, real, pic, plate, label, arrow } from '../kit.js';
import { journey, variants, answer } from '../ways.js';
import { models } from './game.js';

const FIRST = 'from fastapi import FastAPI\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\nclass NewMessage(BaseModel):\n    chat_id: int\n    text: str\n\n@app.post("/messages")\ndef add_message(message: NewMessage):\n    return {"saved": message.text}';
const LIMITS = FIRST.replace('text: str', 'text: str = Field(min_length=1, max_length=2000)');
const sent = (s, status, test = () => true) => { if (s.req?.method !== 'POST' || s.r?.status !== status) return false; try { return test(JSON.parse(s.req.body)); } catch { return false; } };

const CHECK = 'from typing import Literal\nfrom fastapi import FastAPI\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\nclass Question(BaseModel):\n    text: str = Field(min_length=1, max_length=2000)\n    model: Literal["small", "large"] = "small"\n    chat_id: int | None = None\n\n@app.post("/ask")\ndef ask(question: Question):\n    return question';
const WAYS = [
  { name: 'All fields', body: { text: 'Hello', model: 'large', chat_id: 7 }, text: 'Everything fits. FastAPI has made a `Question` object out of the JSON, and the function gets it. So you write `question.text`, and your editor knows the field.' },
  { name: 'Only the text', body: { text: 'Hello' }, text: 'A field with a **default** may be missing. `model` becomes `"small"`, and `chat_id` becomes `None`. In JSON, `None` is written `null`.' },
  { name: 'The text is missing', body: { model: 'small' }, text: '`text` has no default, so it’s **required**. The answer is **422**. `loc` says where the problem is, and `msg` says what it is. The function never ran.' },
  { name: 'A number as text', body: { text: 'Hello', chat_id: '7' }, text: 'Look at `chat_id`: the text `"7"` went in, and the number 7 came out. Pydantic converts a value if nothing gets lost. With `"seven"`, it would refuse.' },
  { name: 'Two mistakes', body: { text: '', model: 'huge' }, text: 'Pydantic doesn’t stop at the first mistake. It lists all of them, so a form can mark every wrong field at once.' },
  { name: 'An extra field', body: { text: 'Hello', is_admin: true }, text: '`is_admin` isn’t in the model, so it’s dropped, and your code never sees it. If you’d rather refuse such a request, write `model_config = ConfigDict(extra="forbid")` in the model.' },
  { name: 'Broken JSON', body: '{"text": "Hello"', text: 'The closing bracket is missing, so this isn’t JSON. That’s a 422, too.' },
].map((w) => ({ method: 'POST', path: '/ask', ...w }));

const USER = 'users = {7: {"name": "Asha", "plan": "free",\n             "email": "asha@example.com",\n             "password_hash": "$argon2id$v=19$m=65…"}}\n', BASE = 'from fastapi import FastAPI\nfrom pydantic import BaseModel\n\napp = FastAPI()\n';
const OUT = [
  ['Without a model', `${USER}\n@app.get("/users/{user_id}")\ndef read_user(user_id: int):\n    return users[user_id]`, 'The function returns the whole row from the database, so everything goes out: the email address, and even the hash of the password. Nobody sees this on the page. But everybody can see it in the browser’s developer tools.'],
  ['With a response model', `${USER}\nclass UserOut(BaseModel):\n    name: str\n    plan: str\n\n@app.get("/users/{user_id}")\ndef read_user(user_id: int) -> UserOut:\n    return users[user_id]`, 'The line that matters is `-> UserOut`. The function still returns the whole row, but FastAPI only lets the fields of the model out. If somebody adds a new column next year, it stays inside as well.'],
].map(([name, code, text]) => ({ name, code, run: BASE + code, text, show: async (place, { run, still }) => { const r = await run('GET', '/users/7'); if (still()) place.append(answer(r, 'GET /users/7')); } }));

export async function build(root) {
  root.append(opening({
    title: 'Request and response models', lede: 'This endpoint takes a new message. Send it a few good and bad ones.', photo: 'part-2',
    desk: desk({ code: FIRST, keep: 12, samples: [{ name: 'A good one', method: 'POST', path: '/messages', body: '{"chat_id": 7, "text": "Hello"}' }, { name: 'No text', method: 'POST', path: '/messages', body: '{"chat_id": 7}' }, { name: 'Empty text', method: 'POST', path: '/messages', body: '{"chat_id": 7, "text": ""}' }], quests: [
      { say: 'Press **A good one**. The JSON in the body becomes a `NewMessage` object, and your function gets it.', ok: (s) => sent(s, 200, (b) => b.text) },
      { say: 'Press **No text**. Read the answer: `loc` says where the problem is, and `msg` says what’s wrong.', ok: (s) => sent(s, 422) },
      { say: '**Empty text** still gets through. Give the field a limit: `text: str = Field(min_length=1, max_length=2000)`. Then send it again.', put: LIMITS, ok: (s) => sent(s, 422, (b) => b.text === '') },
      { say: 'Now write a body of your own that gets refused for another reason.', ok: (s) => sent(s, 422, (b) => b.text !== '' && 'text' in b) },
    ], fin: 'Your function now only gets messages that make sense. Play with the model as you like.' }),
  }), sheet(
    words('request body', 'pydantic', 'model class', 'validation', 'required', 'field', 'response model', 'mass assignment'),
    cinema('bodymodels', 'Request and response models', 36),
    block('A model, line by line', 'A model is a class that inherits from `BaseModel`. Each line in it is one field of the JSON.', notes('class Question(BaseModel):\n    text: str = Field(min_length=1, max_length=2000)\n    model: Literal["small", "large"] = "small"\n    chat_id: int | None = None', [
      [1, '`BaseModel` comes from **Pydantic**, the library that does the checking. FastAPI uses it for every body.'],
      [2, 'The type says what kind of value it is. `Field` adds limits. A maximum is important in an AI app, because a very long text costs money.'],
      [3, '`Literal` allows only these values. So nobody can make you pay for an expensive model that you don’t offer.'],
      [4, 'The default `None` makes the field optional. The type has to allow it, that’s why it says `int | None`.'],
    ])),
    block('What happens to a body?', 'Choose a body. The model checks it, converts it, or refuses it.', journey({ code: CHECK, ways: WAYS })),
    block('What may go out?', 'Every response is a door to the outside, too. Compare the two answers for the same user.', variants(OUT, { label: 'With or without a response model' })),
    h('div', { class: 'block' }, models()),
    block('The same in TypeScript', 'In TypeScript, types disappear when the program runs, so they can’t check a request. A library such as **Zod** does that. The model is called a schema there.', pairs(
      ['Python with Pydantic', 'class Question(BaseModel):\n    text: str = Field(\n        min_length=1, max_length=2000)\n    model: Literal["small", "large"] = "small"\n\n\n@app.post("/ask")\ndef ask(question: Question):\n    return {"length": len(question.text)}', 'FastAPI sees the type of the argument, and does the check for you.'],
      ['TypeScript with Zod and Express', 'const Question = z.object({\n  text: z.string().min(1).max(2000),\n  model: z.enum(["small", "large"]).default("small"),\n});\n\napp.post("/ask", (req, res) => {\n  const r = Question.safeParse(req.body);\n  if (!r.success) return res.status(422).json(r.error.issues);\n  res.json({ length: r.data.text.length });\n});', 'You call the check yourself. From the schema, Zod can also work out the TypeScript type.'],
    )),
    block('Now for real, on your own computer', 'Go on with the project from the last level.', h('ol', { class: 'sh-steps' },
      [['Put the model and the endpoint from the top of this page into your `main.py`, and start the server.', 'fastapi dev main.py'], ['Open the documentation, choose `POST /messages`, and press “Try it out”. FastAPI shows an example that fits your model.', 'http://127.0.0.1:8000/docs'], ['Or send a request from a second terminal. On Windows, use the documentation page instead, because quotation marks work differently there.', 'curl -X POST http://127.0.0.1:8000/messages \\\n  -H "Content-Type: application/json" \\\n  -d \'{"chat_id": 7, "text": "Hello"}\'']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('bodymodels', [
      { q: 'A request has the body `{"text": "Hi"}`. What happens?', a: 0, pic: pic('A model with two fields: text, a string, and chat_id, a whole number without a default', plate(22, 26, 276, ['class NewMessage(BaseModel):', '    chat_id: int', '    text: str'], { size: 15 }) + label(160, 148, '{"text": "Hi"}', 19, '#e9b567')), o: ['It’s refused, because `chat_id` is missing', '`chat_id` becomes 0', 'The function runs, and `chat_id` is `None`'], why: '`chat_id` has no default, so it’s required. The answer is 422, and `loc` points to `chat_id`.' },
      { q: 'Where does the check of the input take place?', a: 1, pic: pic('A body passes through a model and then reaches the function', plate(12, 62, 74, ['JSON'], { size: 15 }) + arrow(92, 84, 24) + plate(124, 62, 80, ['Model'], { size: 15 }) + arrow(210, 84, 24) + plate(242, 62, 66, ['def …'], { size: 13 })), o: ['Inside your function', 'Before your function runs', 'In the browser'], why: 'FastAPI hands the body to Pydantic first. Checks in the browser are nice for people, but anyone can send a request without your page.' },
      { q: 'Why do you give the response a model of its own?', a: 2, pic: pic('A row with name, plan and password hash. Only name and plan go out', plate(14, 34, 150, ['name', 'plan', 'password_hash'], { size: 14 }) + arrow(172, 76, 32) + plate(214, 45, 92, ['name', 'plan'], { size: 14, fill: '#1e3d2a' })), o: ['It makes the response faster', 'Without it, FastAPI can’t send JSON', 'So that no secret field gets out by accident'], why: 'The model is a list of what may leave the app. New columns in the database don’t get out by themselves.' },
    ])), real('FastAPI and Pydantic are real, and they run in your browser. All answers on this page come from them. The network is missing, as in the last level. The users and the messages are made up.')));
}
