// Level 6: calling the model. One function of your own, with a timeout, retries and a second model
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, desk, sheet, words, cinema, block, notes, pairs, T, badge, real, pic, plate, label, arrow } from '../kit.js';
import { variants } from '../ways.js';
import { calls } from './calls.js';
import { alive } from './game.js';

const PACK = 'What should I pack for a week in Kerala in July?', PASTA = 'How long do I boil spaghetti?', CV = 'Write one sentence for my CV: I taught maths for three years.';
const TOP = 'import asyncio, os\nfrom fastapi import FastAPI, HTTPException\nfrom pydantic import BaseModel\nfrom provider import Client\n\napp = FastAPI()\nclient = Client(api_key=os.environ["MODEL_API_KEY"])\n\nclass Question(BaseModel):\n    text: str\n';
const SIMPLE = 'async def ask_model(messages):\n    answer = await client.chat(messages)\n    return answer.text', SAFE = 'async def ask_model(messages):\n    try:\n        async with asyncio.timeout(15):\n            answer = await client.chat(messages)\n    except TimeoutError:\n        raise HTTPException(503, "The model is slow. Please try again.")\n    return answer.text';
const END = '@app.post("/ask")\nasync def ask(question: Question):\n    messages = [\n        {"role": "system", "content": "Answer in at most three short sentences."},\n        {"role": "user", "content": question.text},\n    ]\n    return {"answer": await ask_model(messages)}';
const FIRST = `${TOP}\n${SIMPLE}\n\n${END}`, SECOND = `${TOP}\n${SAFE}\n\n${END}`, ENV = { env: { MODEL_API_KEY: 'only-an-example' } };
const post = (s, status) => s.req?.path === '/ask' && s.r?.status === status;

/* ---------- four ways to live with a provider that has a bad day ---------- */
const WAY = 'from provider import Client, ProviderError\nimport asyncio\nfrom fastapi import FastAPI, HTTPException\napp = FastAPI()\nclient = Client()\n\n', ROUTE = '\n\n@app.get("/ask")\nasync def ask():\n    return {"answer": await ask_model([{"role": "user", "content": "Write one sentence for my CV: I taught maths for three years."}])}';
const RETRY = 'async def ask_model(messages):\n    for pause in (1, 2, 4):\n        try:\n            async with asyncio.timeout(15):\n                answer = await client.chat(messages)\n                return answer.text\n        except (ProviderError, TimeoutError):\n            await asyncio.sleep(pause)\n    raise HTTPException(503, "Please try again later.")';
const BACKUP = 'async def ask_model(messages):\n    for model in ("large", "small"):\n        try:\n            async with asyncio.timeout(15):\n                a = await client.chat(messages, model)\n                return a.text\n        except (ProviderError, TimeoutError):\n            continue\n    raise HTTPException(503, "Please try again later.")';
const DAYS = [
  ['Just call it', SIMPLE, ['slow'], 'The provider hangs, and so does your app. The user looks at an empty page for a whole minute, and in the end, they still don’t get an answer.'],
  ['With a timeout', SAFE.replace('"The model is slow. Please try again."', '"Please try again."'), ['slow'], 'After 15 seconds, the app stops waiting, and says so honestly with status **503**. That’s not nice, but the user knows what’s going on. Choose a time that’s clearly longer than a normal answer.'],
  ['With retries', RETRY, [503, 429, 'ok'], 'Two calls fail, and the third one works. The user only notices that it took a little longer. The pauses get longer each time, so an overloaded provider can recover. That’s called **exponential backoff**. In a real app, you add a bit of chance to each pause, so that not all users come back at the same moment.'],
  ['With a second model', BACKUP, { large: [503], small: ['ok'] }, 'The large model is gone, so the small one answers. That’s a **fallback**. The second model can also come from another company. But it behaves differently, so test it with your own questions before you need it.'],
].map(([name, code, mood, text]) => ({ name, code, run: WAY + code + ROUTE, more: { speed: 10 }, text, show: async (place, { run, still }) => { place.append(h('p', { class: 'soft', text: 'Waiting for the answer. The clock runs ten times as fast here …' })); const r = await run('GET', '/ask', null, { mood }); if (still()) place.replaceChildren(calls(r)); } }));

export async function build(root) {
  root.append(opening({
    title: 'Calling the model', lede: 'Now your backend asks a language model. Send it a question, and then see what happens when the model’s provider has a bad day.', photo: 'part-2',
    desk: desk({ code: FIRST, keep: 13, more: { ...ENV, speed: 3 }, dial: { name: 'The provider', list: [['works normally', { mood: ['ok'] }], ['hangs, and doesn’t answer', { mood: ['slow'], speed: 10 }], ['is overloaded (503)', { mood: [503] }]] }, samples: [['Spaghetti', PASTA], ['Kerala', PACK], ['My CV', CV]].map(([name, text]) => ({ name, method: 'POST', path: '/ask', body: { text } })), quests: [
      { say: 'Press **Spaghetti**. Your backend puts the question into a list of messages, sends it to the model, and waits.', ok: (s) => post(s, 200) },
      { say: 'Choose **hangs, and doesn’t answer** for the provider, and ask again. How long would you wait?', ok: (s) => s.dial === 1 && post(s, 500) },
      { say: 'After a minute, the call broke down, and the user got a 500. Set a **timeout** of 15 seconds in `ask_model`, and send an honest message with status 503.', put: SECOND, ok: (s) => s.dial === 1 && post(s, 503) },
    ], fin: 'Your app no longer hangs when somebody else’s does. What does it do when the provider is overloaded?' }),
  }), sheet(
    words('provider', 'messages', 'system prompt', 'token', 'timeout', 'retry', 'backoff', 'fallback'),
    cinema('askmodel', 'Calling the model', 33),
    block('One function of your own', 'Everything your app wants from a model goes through this one function. The rest of the app doesn’t even know who the provider is.', notes('KEY = os.environ["MODEL_API_KEY"]\nclient = Client(api_key=KEY)\n\nasync def ask_model(messages):\n    async with asyncio.timeout(15):\n        answer = await client.chat(\n            messages, max_tokens=300)\n    print(answer.input_tokens, answer.output_tokens)\n    return answer.text', [
      [1, 'The key comes from an environment variable, never from the code.'],
      [4, 'A small function of your own around a foreign library is called a **wrapper**. If you change the provider, you only change this one.'],
      [5, 'Without a **timeout**, your app waits as long as the library allows. That can be several minutes.'],
      [6, '`await` lets the server work for other users in the meantime. `max_tokens` limits the length of the answer, and so the price.'],
      [8, 'The provider counts the **tokens** of the question and of the answer. You pay for both, so write them down.'],
    ])),
    block('What does the model get?', 'A list of messages. Each one has a role, so the model knows who’s speaking.', notes('messages = [\n    {"role": "system", "content": "Be short."},\n    {"role": "user", "content": "Cook spaghetti?"},\n    {"role": "assistant", "content": "8 to 10 min."},\n    {"role": "user", "content": "And wholegrain?"},\n]', [
      [2, 'The **system prompt** comes from you. It says how the model should behave. Users don’t see it, but don’t put secrets in it: a model can be talked into repeating it.'],
      [3, 'What the user has written.'],
      [4, 'What the model answered before. It doesn’t remember that by itself, so your app sends it along again.'],
      [5, 'The new question. Without the messages above it, nobody would know what it’s about.'],
    ])),
    block('When the provider has a bad day', 'Overloaded, slow, unreachable: with somebody else’s service, that’s normal. Here are four ways to deal with it. Watch the calls.', variants(DAYS, { label: 'Four ways to call a model' })),
    h('div', { class: 'block' }, alive()),
    block('Testing without a model', 'Because everything goes through one function, a test can swap it. Then the test costs nothing, takes a few milliseconds, and always gives the same result.', pairs(
      ['The test in Python', 'async def fake_model(messages):\n    return "About 8 to 10 minutes."\n\n\ndef test_ask(monkeypatch):\n    monkeypatch.setattr(main, "ask_model", fake_model)\n    r = client.post("/ask", json={"text": "Pasta?"})\n    assert r.json() == {"answer": "About 8 to 10 minutes."}', '`monkeypatch` belongs to pytest. It puts the real function back after the test.'],
      ['The same function in TypeScript', 'export async function askModel(messages: Message[]) {\n  const answer = await client.chat(messages, {\n    signal: AbortSignal.timeout(15_000),\n  });\n  return answer.text;\n}', '`AbortSignal.timeout()` stops the request after 15 seconds. `fetch` and most libraries understand it.'],
    )),
    block('Now for real, on your own computer', 'You can try this out without an account and without paying: **Ollama** runs a small model on your own computer. It understands the same requests as many providers.', h('ol', { class: 'sh-steps' },
      [['Install Ollama from ollama.com, and load a small model. It needs about 1 GB of space.', 'ollama pull qwen2.5:1.5b'], ['Install a client library in your project. This one talks to every service with the same kind of API.', 'pip install openai'], ['Write a real `ask_model`. Later, you only change the address, the key and the name of the model.', 'from openai import AsyncOpenAI\n\nclient = AsyncOpenAI(\n    base_url="http://localhost:11434/v1",\n    api_key="ollama",\n    timeout=15,\n    max_retries=2,\n)\n\nasync def ask_model(messages):\n    answer = await client.chat.completions.create(\n        model="qwen2.5:1.5b", messages=messages, max_tokens=300)\n    return answer.choices[0].message.content']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c)))),
      T('Look at `max_retries=2`: this library already tries again by itself. Read the documentation of yours before you write a loop of your own. Otherwise, three tries inside three tries make nine.')),
    block('Three quick questions', null, questions('askmodel', [
      { q: 'The provider answers with 401. What does your app do?', a: 2, pic: pic('The app calls the provider and gets 401 Unauthorized', plate(18, 56, 92, ['Your app'], { size: 14 }) + arrow(120, 76, 60) + plate(196, 56, 104, ['Provider'], { size: 14 }) + label(160, 140, '401 Unauthorized', 19, '#ff9f85')), o: ['Try again after a second', 'Try again with a longer timeout', 'Not try again, and tell the team'], why: '401 means: this API key isn’t valid. It won’t be valid in a second either. The same goes for 400. Only try again when the error can pass, as with 429, 500 or 503.' },
      { q: 'Why does each pause get longer?', a: 0, pic: pic('Four calls with pauses of one, two and four seconds between them', [[20, 14], [62, 14], [120, 14], [226, 14]].map(([x, w]) => `<rect x="${x}" y="58" width="${w}" height="44" rx="2" fill="#ff9f85"/>`).join('') + label(48, 128, '1 s', 15) + label(98, 128, '2 s', 15) + label(180, 128, '4 s', 15)), o: ['So an overloaded provider can recover', 'Because Python gets tired', 'Because long pauses are cheaper'], why: 'If thousands of programs ask again at once, the provider stays overloaded. With exponential backoff, there’s more and more room between the calls.' },
      { q: 'You change to another provider. What do you have to touch?', a: 1, pic: pic('Three endpoints all point to one function, ask_model, and it points to the provider', [26, 74, 122].map((y, i) => plate(12, y, 92, [['/ask', '/title', '/sum'][i]], { size: 13 }) + `<path d="M108 ${y + 19}L150 93" stroke="#e9b567" stroke-width="3"/>`).join('') + plate(152, 74, 104, ['ask_model'], { size: 14 }) + arrow(262, 94, 40)), o: ['Every endpoint', 'Only your own function, and then your evals', 'Nothing at all'], why: 'One function, one place. But the new model answers differently, so you check the quality again, too.' },
    ])), real('FastAPI is real. The package `provider` is ours: it plays back answers that we recorded from the model Qwen 2.5 7B on a laptop, with their real speed. It can also be slow or fail on purpose. The clock of the server runs faster here, so you don’t have to wait a minute.')));
}
