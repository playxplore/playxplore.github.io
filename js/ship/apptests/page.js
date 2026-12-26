// Level 17: testing an AI app
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, listing, T, real, pic, plate, label, arrow } from '../kit.js';
import { bench } from './bench.js';
import { APP } from './bench.py.js';
import { seven } from './game.js';

const FIRST = `from fastapi.testclient import TestClient
from main import app, get_model
from fakes import FakeModel

asha = TestClient(app, cookies={"session": "asha"})

def use(model):
    app.dependency_overrides[get_model] = lambda: model

def test_answer():
    use(FakeModel("Hello, Asha!"))
    r = asha.post("/chat", json={"text": "Hi"})
    assert r.status_code == 200
    assert r.json() == {"answer": "Hello, Asha!"}
`, SECOND = `${FIRST}
def test_limit():
    use(FakeModel())
    for i in range(5):
        asha.post("/chat", json={"text": "Hi"})
    r = asha.post("/chat", json={"text": "Hi"})
    assert r.status_code == 429
`;

export async function build(root) {
  root.append(opening({ title: 'Testing an AI app', lede: 'You change one line, and something else breaks. Who notices it first: you, or your users? And how do you test an app whose answers are different each time?', photo: 'part-4', desk: bench({ code: FIRST, keep: 9, quests: [
    { say: 'Here’s a test for the chat. It doesn’t ask a real model, but a `FakeModel` that always says the same. Press **Run the tests**.', ok: (s) => s.which === 0 && s.tests.length && !s.bad },
    { say: 'Green, in a few milliseconds, and for free. Now break the app: choose **Broken: One too many** above.', ok: (s) => s.which === 3 && s.tests.length === 1 && !s.bad },
    { say: 'The limit is wrong now, and your test is still green. It never asks about the limit! Write a second test: ask six times, and expect `429` for the last one.', put: SECOND, ok: (s) => s.which === 3 && s.tests.length > 1 && s.bad > 0 },
    { say: 'Red. That’s exactly what a good test does here. Now choose **the right version** again.', ok: (s) => s.which === 0 && s.tests.length > 1 && !s.bad },
  ], fin: 'A test is only worth something if it gets red when something’s broken. So break your app on purpose from time to time, and have a look.' }) }), sheet(
    words('unit test', 'assert', 'fake model', 'dependency override', 'fixture', 'regression', 'eval', 'judge'),
    cinema('apptests', 'Testing an AI app', 35),
    block('Two halves, two ways to test', null, h('div', { class: 'sh-three two' }, [['Your code: always the same', 'Login, limits, database, errors. For the same input, there’s exactly one right result. So you write normal **tests**, with a **fake model**. They run after every change, and they have to be green, all of them.'], ['The model: a little different each time', 'Is the answer right, complete, friendly? You ask the real model 50 questions, and count how many answers are good. That’s called an **eval**. It costs money, so you run it when you change the prompt or the model.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('How does the fake get into the app?', 'The app doesn’t create the model in the middle of its code. It asks for it, with `Depends`. So a test can hand over something else, without changing a single line of the app.', notes('class FakeModel:\n    def __init__(self, *says):\n        self.says = list(says) or ["Hello!"]\n        self.got = []\n\n    async def chat(self, messages):\n        self.got.append(messages)\n        n = min(len(self.got), len(self.says))\n        a = self.says[n - 1]\n        if isinstance(a, Exception):\n            raise a\n        return Answer(a)\n\napp.dependency_overrides[get_model] = (\n    lambda: FakeModel("Hello!"))', [[3, 'You decide what the model says. So the result is always the same.'], [7, 'It writes down what it was sent. A test can look at that later: was the history there? Was somebody else’s text in it?'], [10, 'It can also fail, whenever you like. A real provider won’t do you that favour.'], [14, 'In the tests, FastAPI uses the fake wherever the app asks for `get_model`.']])),
    h('div', { class: 'block' }, seven()),
    block('The app that’s tested here', 'It’s the chat from the levels before, in 34 lines.', listing(APP)),
    block('The same in TypeScript', null, pairs(['Python, with pytest', '@pytest.fixture(autouse=True)\ndef clean():\n    used.clear()\n    chats.clear()\n    yield\n    app.dependency_overrides.clear()\n\ndef test_provider_fails():\n    use(FakeModel(ProviderError(503, "down")))\n    r = asha.post("/chat", json={"text": "Hi"})\n    assert r.status_code == 503', 'A **fixture** prepares something before each test, and tidies up afterwards. So no test depends on another one.'], ['TypeScript, with Vitest', 'beforeEach(() => {\n  used.clear();\n  chats.clear();\n});\n\ntest("the provider fails", async () => {\n  const model = { chat: vi.fn()\n    .mockRejectedValue(new Error("down")) };\n  const app = createApp({ model });\n  const res = await app.request("/chat", {\n    method: "POST",\n    headers: { cookie: "session=asha" },\n    body: JSON.stringify({ text: "Hi" }) });\n  expect(res.status).toBe(503);\n});'])),
    block('From a mistake to a test', 'When a user reports a mistake, don’t repair it right away. First write a test that shows it, and see it turn red. Then repair the app until it’s green. So this mistake can’t come back without anybody noticing. A mistake that comes back is called a **regression**.'),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['Install pytest, and httpx, which the `TestClient` needs.', 'pip install pytest httpx'], ['Put your tests into files whose names begin with `test_`. Then one command runs all of them.', 'pytest\npytest -k limit\npytest -x'], ['Write the three tests from level 12 first: the owner gets in, a stranger doesn’t, and without a login, nobody does. Then one for each limit, and one for a provider that fails.', null]].map(([t, c]) => h('li', {}, T(t), c && h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('apptests', [
      { q: 'Why don’t your normal tests ask the real model?', a: 2, pic: pic('A test, and a fake model instead of the real one', plate(20, 66, 90, ['test'], { size: 16 }) + arrow(120, 82, 50) + plate(180, 66, 120, ['FakeModel'], { size: 16, fill: '#1e3d2a' })), o: ['It would be too easy', 'It doesn’t allow tests', 'It’s slow, costs money, and answers differently each time'], why: 'A test that’s sometimes red, although nothing is broken, gets ignored after a week. And then it doesn’t help anybody.' },
      { q: 'All tests are green. What do you know now?', a: 0, pic: pic('Four green tests', [0, 1, 2, 3].map((i) => plate(60, 14 + i * 38, 200, ['PASSED'], { size: 15, fill: '#1e5a3a' })).join('')), o: ['What the tests look at still works', 'The app has no mistakes', 'The answers of the model are good'], why: 'Tests only find what somebody thought of. In the box above, the limit was broken, and everything was green.' },
      { q: 'You want to improve your prompt. How do you find out whether it’s better?', a: 1, pic: pic('Two prompts, compared with the same questions', plate(24, 40, 124, ['old prompt', '43 of 50'], { size: 15 }) + plate(172, 40, 124, ['new prompt', '47 of 50'], { size: 15, fill: '#1e3d2a' })), o: ['Try one question', 'Ask both the same 50 questions, and compare', 'Ask the model which one it likes'], why: 'With one question, luck decides. With the same 50, you see what got better, and also what got worse.' },
    ])), real('The tests above really run, against a real FastAPI app and seven broken copies of it. Instead of pytest and the real TestClient, there are small versions that do the same for these tests. Each test gets a new app here. The answers in the third part of the game were recorded from Qwen 2.5 with 7 billion parameters, and so were its marks.')));
}
export { label };
