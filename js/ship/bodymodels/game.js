// The game of level 5: good, broken and dangerous requests. The visitor changes the models until only the right things come in and go out. Real FastAPI and Pydantic answer
import { h } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, editor } from '../kit.js';
import { round, code, data, slot } from '../rounds.js';

const HEAD = 'from typing import Literal\nfrom fastapi import FastAPI\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n';
const ok = (r) => r.status === 200, no = (r) => r.status === 422;

export function models() {
  return game({ id: 'bodymodels-models', title: 'Only the good ones get in', how: 'Some requests are fine, some are broken, and some are dangerous. Change the models until each one gets the answer it deserves.', start(api) {
    const f = frame(api, 3);

    /* 1: types and limits for three fields */
    const one = () => {
      const text = slot('Type of text', [['str', 'str'], ['str = Field(min_length=1)', 'str, at least 1 letter'], ['str = Field(max_length=2000)', 'str, at most 2,000 letters'], ['str = Field(min_length=1, max_length=2000)', 'str, 1 to 2,000 letters']]), model = slot('Type of model', [['str = "small"', 'str'], ['Literal["small", "large"] = "small"', '"small" or "large"']]), pieces = slot('Type of pieces', [['int = 3', 'int'], ['float = 3', 'float'], ['int = Field(3, ge=1, le=10)', 'int, 1 to 10']]);
      const line = (name, s) => h('div', { class: 'sh-fieldrow' }, code(`    ${name}: `), s), post = (body, want, test, shown) => ({ method: 'POST', path: '/ask', body, want, ok: test, shown });
      round(f, 1, { say: 'Choose what each field allows. `pieces` says how many pieces of your documents the app should look at.', body: h('div', { class: 'sh-lines no-voice' }, h('div', { class: 'sh-fnbox' }, h('div', {}, code('class Question(BaseModel):')), line('text', text), line('model', model), line('pieces', pieces))),
        text: () => `${HEAD}\nclass Question(BaseModel):\n    text: ${text.value}\n    model: ${model.value}\n    pieces: ${pieces.value}\n\n@app.post("/ask")\ndef ask(question: Question):\n    return {"letters": len(question.text), "model": question.model, "pieces": question.pieces}\n`,
        list: [post({ text: 'When is the rent due?' }, 'a normal question', ok), post({ text: 'Can I get a dog?', model: 'large', pieces: 5 }, 'uses every field', ok), post({ text: '' }, 'empty: has to be refused', no), post({ text: 'word '.repeat(10000), model: 'large' }, '50,000 letters, expensive: has to be refused', no, '{"text": "word word word word …"}'), post({ text: 'Hello', model: 'secret-test-model' }, 'you don’t offer this model: refuse it', no), post({ text: 'Hello', pieces: -4 }, 'minus four pieces: has to be refused', no)],
        hints: ({ q }) => (q.body.text === '' ? 'The text needs a minimum.' : q.shown ? 'The text needs a maximum. The model’s provider counts every word, and you pay.' : q.body.pieces === -4 ? 'A type alone isn’t enough here. −4 is a whole number, too.' : 'The type `str` allows any name.'), model: () => { text.selectedIndex = 3; model.selectedIndex = 1; pieces.selectedIndex = 2; },
        good: 'The type says **what kind** of value it is, and the limits say **which** values make sense. All of it is checked before your function runs and before you pay for anything.', next: two });
    };

    /* 2: which fields may go out? Afterwards somebody adds a column to the database */
    const two = () => {
      const COLS = [['name', 'str', '"Asha"'], ['plan', 'str', '"free"'], ['email', 'str', '"asha@example.com"'], ['password_hash', 'str', '"$argon2id$v=19$m=65…"'], ['provider_key', 'str', '"sk-7f3a…"']], on = new Set(['password_hash']);
      const boxes = COLS.map(([name, type, value]) => { const b = h('button', { type: 'button', class: 'sh-switch', 'aria-pressed': String(on.has(name)), onclick: () => { play('tap'); on.has(name) ? on.delete(name) : on.add(name); b.setAttribute('aria-pressed', String(on.has(name))); } }, h('i', { 'aria-hidden': 'true' }), h('code', { text: `${name}: ${type}` }), h('small', { text: value })); return b; });
      const row = `{${COLS.map(([n, , v]) => `"${n}": ${v}`).join(', ')}}`, app = `\nusers = {7: ${row}}\n\nclass UserOut(BaseModel):\n`, end = '\n@app.get("/me")\ndef me() -> UserOut:\n    return users[7]\n\n@app.post("/admin/new-column")\ndef new_column():\n    users[7]["phone"] = "98000 12345"\n    return {"done": True}\n', has = (r, k) => r.body.includes(`"${k}"`);
      round(f, 2, { say: 'This is a row from the table of users. The page needs the name and the plan, so it can greet people. Switch on the fields that belong in the response model.', body: h('div', {}, h('div', { class: 'sh-switches no-voice' }, h('p', {}, code('class UserOut(BaseModel):')), boxes)),
        text: () => HEAD + app + (on.size ? COLS.filter(([n]) => on.has(n)).map(([n, t]) => `    ${n}: ${t}\n`).join('') : '    pass\n') + end,
        list: [{ method: 'GET', path: '/me', want: 'the page finds the name and the plan', ok: (r) => ok(r) && has(r, 'name') && has(r, 'plan') }, { method: 'GET', path: '/me', want: 'an attacker looks for secrets: there must be none', ok: (r) => ok(r) && !has(r, 'password_hash') && !has(r, 'provider_key') }, { method: 'GET', path: '/me', want: 'nothing goes out that the page doesn’t need', ok: (r) => ok(r) && !has(r, 'email') }, { method: 'POST', path: '/admin/new-column', want: 'a colleague adds a phone number to the table', ok }, { method: 'GET', path: '/me', want: 'the phone number doesn’t get out either', ok: (r) => ok(r) && !has(r, 'phone') && has(r, 'name') }],
        hints: ({ q, a }) => (/secrets/.test(q.want) ? `This went out: \`${has(a, 'password_hash') ? 'password_hash' : 'provider_key'}\`.` : /page finds/.test(q.want) ? 'Without both, the page can’t show them.' : ''), model: () => boxes.forEach((b, i) => { if ((i < 2) !== on.has(COLS[i][0])) b.click(); }),
        good: 'Nobody changed your code when the phone number was added, and it still stayed inside. A response model is a list of what’s **allowed**, and that’s much safer than a list of what’s forbidden.', next: three });
    };

    /* 3: mass assignment. Write the model yourself */
    const three = () => {
      const FROM = `${HEAD}\nchats = {7: {"title": "New chat", "pinned": False, "owner": "asha"}}\n\n@app.patch("/chats/{chat_id}")\ndef change_chat(chat_id: int, change: dict):\n    chats[chat_id].update(change)\n    return chats[chat_id]`;
      const DONE = FROM.replace('\n@app.patch', '\nclass ChangeChat(BaseModel):\n    title: str = Field(min_length=1, max_length=80)\n    pinned: bool = False\n\n@app.patch').replace('change: dict', 'change: ChangeChat').replace('update(change)', 'update(change.model_dump())');
      const ed = editor({ code: FROM, label: 'The endpoint that changes a chat', keep: 19, signs: '@"()/{}:=[]_,<>|' }), patch = (body, want, test) => ({ method: 'PATCH', path: '/chats/7', body, want, ok: test });
      round(f, 3, { say: 'This endpoint takes any dictionary and puts it into the chat. So somebody can send `owner`, and steal the chat. Write a model `ChangeChat` with a `title` of 1 to 80 letters and `pinned: bool = False`. `change.model_dump()` turns it into a dictionary.', body: h('div', { class: 'sh-write' }, ed.el, ed.keys), text: () => ed.code, change: (line) => (line ? ed.oops(line) : ed.clean()), model: () => { ed.code = DONE; }, more: { fresh: true },
        list: [patch({ title: 'Trip to Kerala' }, 'the new title', (r) => ok(r) && data(r)?.title === 'Trip to Kerala'), patch({ title: 'Trip to Kerala', pinned: true }, 'the chat is pinned', (r) => ok(r) && data(r)?.pinned === true), patch({ title: '' }, 'has to be refused with 422', no), patch({ title: 'x'.repeat(500) }, '500 letters: has to be refused', no), patch({ title: 'Mine now', owner: 'mallory' }, 'the owner stays asha', (r) => no(r) || (ok(r) && data(r)?.owner === 'asha'))].map((q) => (q.body.title.length > 90 ? { ...q, shown: '{"title": "xxxxxxxxxxxxxxxx…"}' } : q)),
        hints: ({ q, a }) => (a.status === 500 && /update/.test(a.error?.text || '') ? '`update()` needs a dictionary: `change.model_dump()`.' : q.body.owner ? 'This went into the chat: a new `owner`. With a model, only its fields get in.' : q.body.title === '' ? 'An empty title gets in. The title needs `Field(min_length=1, max_length=80)`.' : q.shown ? 'The title needs a maximum of 80 letters.' : ''),
        good: 'The attack has a name: **mass assignment**. It works whenever a program copies everything that comes in. With a model, only the fields you’ve named get through.', last: true, next: () => f.end('Only the right things get in and out', 'A Pydantic model for the input refuses wrong values with status 422, before your code runs. A model for the output is a list of what may leave. And neither of them lets a field through that you haven’t named.') });
    };
    one();
  } });
}
