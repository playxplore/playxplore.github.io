// Level 3: settings and secrets
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, T, real, pic, plate, label, desk, listing } from '../kit.js';
import { variants, answer } from '../ways.js';
import { three } from './game.js';

const CODE = `import os
from fastapi import FastAPI
from provider import Client

API_KEY = "sk-demo-77e0"
MODEL = "small"

app = FastAPI()
client = Client(api_key=API_KEY)

@app.get("/settings")
def settings():
    return {"model": MODEL, "key": "is set"}
`, ENV = CODE.replace('"sk-demo-77e0"', 'os.environ["MODEL_API_KEY"]').replace('"small"', 'os.environ["MODEL"]'), DEFAULT = ENV.replace('os.environ["MODEL"]', 'os.environ.get("MODEL", "small")');
const PLACES = [['your laptop', { env: { MODEL_API_KEY: 'sk-demo-laptop', MODEL: 'small' } }], ['the server for your users', { env: { MODEL_API_KEY: 'sk-demo-prod', MODEL: 'large' } }], ['a new server, MODEL forgotten', { env: { MODEL_API_KEY: 'sk-demo-new' } }]];
const reads = (c) => /os\.environ\[["']MODEL_API_KEY["']\]/.test(c) && /os\.environ/.test(c.split('MODEL =')[1] || '');

const LOOSE = `import os
from fastapi import FastAPI

app = FastAPI()
MAX_TOKENS = os.environ["MAX_TOKENS"]
DEBUG = bool(os.environ["DEBUG"])

@app.get("/settings")
def settings():
    return {"max_tokens": MAX_TOKENS, "debug": DEBUG}
`, CHECKED = `import os
from fastapi import FastAPI
from pydantic import BaseModel, SecretStr

class Settings(BaseModel):
    MODEL_API_KEY: SecretStr
    MAX_TOKENS: int = 300
    DEBUG: bool = False

settings = Settings.model_validate(dict(os.environ))
app = FastAPI()

@app.get("/settings")
def show():
    return {"max_tokens": settings.MAX_TOKENS,
            "debug": settings.DEBUG,
            "key": str(settings.MODEL_API_KEY)}
`, SET = { env: { MODEL_API_KEY: 'sk-demo-77e0', MAX_TOKENS: '500', DEBUG: 'false' } };
const see = (title) => async (place, { run, still }) => { place.append(h('p', { class: 'sh-cap', text: 'The settings of this computer' }), h('pre', { class: 'sh-raw', tabindex: 0, text: 'MODEL_API_KEY=sk-demo-77e0\nMAX_TOKENS=500\nDEBUG=false' })); const r = await run('GET', '/settings'); if (still()) place.append(answer(r, title)); };

export async function build(root) {
  root.append(opening({ title: 'Settings and secrets', lede: 'This program runs on your laptop. On a server, it needs another key and another model. Nobody wants to change the code for that.', photo: 'part-1', desk: desk({ code: CODE, first: '/settings', keep: 11, signs: '"[](){}=._:', dial: { name: 'It runs on', list: PLACES },
    quests: [
      { say: 'Look which model your laptop uses. Press **Send**.', ok: ({ r }) => r?.status === 200 },
      { say: 'Take both values out of the code. Read them from the environment, with `os.environ["MODEL_API_KEY"]` and `os.environ["MODEL"]`.', put: ENV, ok: ({ app, code }) => app && reads(code) },
      { say: 'Now choose **the server for your users** above, and send again. You don’t change a single letter of the code.', ok: ({ r, dial, code }) => dial === 1 && reads(code) && /large/.test(r?.body || '') },
      { say: 'On the new server, somebody has forgotten `MODEL`. Choose it, and read what the server prints.', ok: ({ app, dial }) => dial === 2 && !app },
      { say: 'It didn’t even start, and it says what’s missing. For a setting that isn’t so important, you can also give a **default**: `os.environ.get("MODEL", "small")`.', put: DEFAULT, ok: ({ app, dial, code }) => dial === 2 && app && /environ\.get\(\s*["']MODEL["']/.test(code) },
    ], fin: 'One program, three computers. For the key, never use a default: without it, the app must not start.' }) }), sheet(
    words('environment variable', 'secret', 'dotenv', 'default value', 'fail fast', 'staging', 'production', 'key rotation', 'secret manager'),
    cinema('envsettings', 'Settings and secrets', 36),
    block('Same code, other settings', 'Most apps run in three places. The code is exactly the same, so what you’ve tested is what your users get. Only the settings are different.', h('div', { class: 'sh-three' }, [['Development', 'Your own computer. A small model saves money, and the data is made up.', 'MODEL=small\nDATABASE_URL=sqlite:///dev.db\nMAX_TOKENS=300'], ['Staging', 'A copy for a last test, as similar to the real one as possible.', 'MODEL=large\nDATABASE_URL=postgresql://…/test\nMAX_TOKENS=800'], ['Production', 'What your users see. Only a few people know these secrets.', 'MODEL=large\nDATABASE_URL=postgresql://…/app\nMAX_TOKENS=800']].map(([t, x, c]) => h('div', {}, h('h3', { text: t }), T(x), h('pre', { class: 'sh-raw small', tabindex: 0, text: c }))))),
    block('A setting is always text', 'The environment only knows text. That has surprised many people, so let something check it.', variants([
      { name: 'Taken as it is', code: LOOSE, more: SET, text: '`"500"` is a text here and not a number, and `MAX_TOKENS + 1` would crash. Worse: `bool("false")` is **True**, because every text that isn’t empty counts as true. So your users would get the debug version.', show: see('What the app understands') },
      { name: 'Checked by Pydantic', code: CHECKED, more: SET, text: 'You know Pydantic from checking requests, or you’ll meet it in level 5. It turns the texts into the right types, and refuses `MAX_TOKENS=lots` when the app starts. `SecretStr` makes sure that the key doesn’t end up in a log by accident.', show: see('What the app understands') },
    ], { label: 'Two ways to read settings' })),
    h('div', { class: 'block' }, three()),
    block('In a real project', 'The package `pydantic-settings` does the same, and also reads the file `.env`. All settings stand in one place, so everybody sees what the app needs.', notes('from pydantic import SecretStr\nfrom pydantic_settings import (\n    BaseSettings, SettingsConfigDict)\n\nclass Settings(BaseSettings):\n    model_config = SettingsConfigDict(env_file=".env")\n\n    model_api_key: SecretStr\n    model: str = "small"\n    max_tokens: int = 300\n\nsettings = Settings()', [[6, 'On your laptop, the values come from the file `.env`. If the same name is set in the environment, the environment wins.'], [8, 'No default: without the key, the app doesn’t start.'], [9, 'A default, for settings that work without a decision.'], [12, 'This line reads and checks everything, once, at the start.']])),
    block('Careful with the frontend', 'In a build for the browser, everything ends up in files that anybody can read. Frameworks only take along names with a certain beginning, such as `NEXT_PUBLIC_` or `VITE_`. So such a name means: **this is public**.', pairs(['The key is public', '# .env\nNEXT_PUBLIC_MODEL_API_KEY=sk-demo-77e0', 'It’s built into the JavaScript of the page. Now it’s as public as the text on it.'], ['Only the server knows it', '# .env\nMODEL_API_KEY=sk-demo-77e0\nNEXT_PUBLIC_APP_NAME=Assistant', 'The name of the app may be public. The key may not.'])),
    block('Where do secrets live?', null, h('div', { class: 'sh-three' }, [['On your laptop', 'In the file `.env`. It’s listed in .gitignore, and it only contains a key for development, with a small spending limit.'], ['On a server', 'In the settings of your hosting, or in a **secret manager**. It stores secrets encrypted, writes down who has read them, and helps with changing them.'], ['In a team', 'Never by chat or email. `.env.example` in Git shows the names, and each person gets their own key. Then you can switch off a single one.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['Write the file `.env`, and look whether Git ignores it. The last command should answer with `.env`.', 'printf "MODEL_API_KEY=your-key\\nMODEL=small\\n" > .env\nprintf "MODEL_API_KEY=\\nMODEL=small\\n" > .env.example\ngit check-ignore .env'], ['Install the package, and put the class from above into `settings.py`. If you don’t have a virtual environment yet, the first two lines make one. On Windows, the second one is `.venv\\Scripts\\activate`.', 'python3 -m venv .venv\nsource .venv/bin/activate\npip install pydantic-settings\npython3 -c "from settings import settings; print(settings)"']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('envsettings', [
      { q: 'What should an app do if its key is missing?', a: 0, pic: pic('A list of settings, in which the key is empty', plate(54, 54, 212, ['MODEL_API_KEY=', 'MODEL=small'], { size: 15 })), o: ['Stop at the start, and say which setting is missing', 'Start, and answer with 500 when somebody asks', 'Take the key from the laptop'], why: 'If it doesn’t start, you notice at once, and the old version keeps running. If it starts, your users notice.' },
      { q: 'What does this line do on a server with DEBUG=false?', a: 1, pic: pic('A line that turns a text into true or false', plate(18, 66, 284, ['if os.environ["DEBUG"]:', '    show_errors()'], { size: 15 })), o: ['Nothing, because DEBUG is false', 'It shows the errors', 'It stops with a KeyError'], why: 'The value is the text "false", and a text that isn’t empty counts as true. Compare it, or let Pydantic convert it.' },
      { q: 'Which name may contain a secret?', a: 2, pic: pic('Three names of settings', label(160, 52, 'NEXT_PUBLIC_KEY', 17) + label(160, 96, 'VITE_API_KEY', 17) + label(160, 140, 'MODEL_API_KEY', 17)), o: ['The first', 'The second', 'The third'], why: 'The first two are built into the page, and everybody can read them. Only the third stays on the server.' },
    ])), real('The programs above really run in your browser, with real FastAPI and Pydantic. The three computers are three lists of settings here. The keys are made up, and so are the numbers in the last part of the game.')));
}
export { listing };
