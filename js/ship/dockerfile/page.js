// Level 19: Docker
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, listing, T, real, pic, plate, label, arrow } from '../kit.js';
import { bench } from './bench.js';
import { pack } from './game.js';

const FIRST = `FROM python:3.14
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
CMD ["fastapi", "run", "main.py"]
`, SPLIT = `FROM python:3.14
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["fastapi", "run", "main.py"]
`, SLIM = SPLIT.replace('python:3.14', 'python:3.14-slim'), before = (t) => { const a = t.search(/COPY\s+(\.\/)?requirements\.txt/), b = t.search(/RUN pip/), c = t.search(/COPY \.\/? /); return a >= 0 && a < b && b < c; };

export async function build(root) {
  root.append(opening({ title: 'Docker', lede: 'The app works on your computer. On the server, there’s another version of Python, and three packages are missing. So why not send the whole room along?', photo: 'part-5', desk: bench({ code: FIRST, quests: [
    { say: 'This file describes how to pack your app. Press **docker build**, and watch the steps.', ok: () => true },
    { say: 'Almost a minute. Now press **Change main.py**, and build once more.', ok: (r) => r.versions['main.py'] > 0 },
    { say: 'You’ve only changed one line of your app, but all the packages were installed again. A changed step also throws away everything **after** it. So copy `requirements.txt` first, install, and copy the rest at the end.', put: SPLIT, ok: (r) => before(r.text) },
    { say: 'Change **main.py** again, and build.', ok: (r) => before(r.text) && r.sec < 15 },
    { say: 'Now the packages come from the cache. But the image is far too big. Take the small version of Python: `python:3.14-slim`.', put: SLIM, ok: (r) => /python:3\.14-slim/.test(r.text) },
  ], fin: 'A few seconds instead of a minute, and one gigabyte less. What’s still in there that doesn’t belong there? You’ll find out in the game.' }) }), sheet(
    words('docker', 'image', 'container', 'dockerfile', 'layer', 'registry', 'port mapping', 'volume'),
    cinema('dockerfile', 'Docker', 35),
    block('Three words that people mix up', null, h('div', { class: 'sh-three' }, [['Dockerfile', 'The recipe: a text file in your repository. It says what the app needs, step by step.'], ['Image', 'The finished package, made from the recipe: Python, all the packages, and your code. It never changes again. You upload it to a **registry**, and servers fetch it from there.'], ['Container', 'An image that’s running. You can start ten containers from the same image. What a container writes is gone when it’s deleted.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('A good Dockerfile, line by line', null, notes('FROM python:3.14-slim\nWORKDIR /app\n\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\n\nRUN useradd --create-home app\nUSER app\n\nEXPOSE 8000\nCMD ["fastapi", "run", "main.py", "--port", "8000"]', [[1, 'What you build on: a small Linux with Python 3.14. Always name the version, otherwise you get another one next month.'], [4, 'What rarely changes comes first. Each line is a **layer**, and a layer that hasn’t changed comes from the cache.'], [5, 'Without `--no-cache-dir`, pip leaves its downloads behind in the image.'], [6, 'What often changes comes last.'], [9, 'From here on, the app isn’t an administrator any more. If somebody breaks in, they can do less.'], [12, '`fastapi run` listens to requests from outside. `fastapi dev` only listens to the same computer, and inside a container, that means: to nobody.']])),
    block('What stays outside', '`COPY . .` takes everything in your folder. What doesn’t belong in the image is listed in the file `.dockerignore`. It works like `.gitignore`.', pairs(['.dockerignore', '.env\n.git\n.venv\n*.db\n__pycache__\ntests'], ['What would happen otherwise', '.env       keys for everybody\n.git       48 MB of history\n.venv      your packages, for your computer\n*.db       your test data\ntests      not needed for running', 'Whoever has the image can look into every layer. A file that you copy in one line and delete in the next one is still there.', true])),
    h('div', { class: 'block' }, pack()),
    block('The doors of a container', 'A container has a network of its own. `-p 8000:8000` connects a port of your computer with one of the container: first outside, then inside.', h('div', { class: 'sh-term no-voice' }, h('pre', { tabindex: 0 }, 'docker build -t chat .\ndocker run --name chat -p 8000:8000 \\\n  --env-file .env chat\n\ndocker ps              # what’s running?\ndocker logs chat       # what does it print?\ndocker exec -it chat sh  # have a look inside')), T('The key comes in when the container is **started**, and never when the image is built. So the same image runs on your computer, for testing, and online, each time with other settings.')),
    block('The same for TypeScript', 'Here, the image is built in two stages. The first one has all the tools, and the second one only takes along the result.', listing('FROM node:24-slim AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:24-slim\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY --from=build /app/dist ./dist\nUSER node\nCMD ["node", "dist/server.js"]')),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['Install Docker Desktop, or Podman, which understands the same commands. Then check that it’s running.', 'docker run hello-world'], ['Put a `Dockerfile` and a `.dockerignore` next to your `main.py`. Build it, and start it.', 'docker build -t chat .\ndocker run --rm -p 8000:8000 --env-file .env chat'], ['Look at the size of each layer. The biggest one is where it’s worth saving something.', 'docker images chat\ndocker history chat']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('dockerfile', [
      { q: 'You put a database into a container. The container is deleted and started again. Where’s your data?', a: 1, pic: pic('A container with a database inside', plate(90, 46, 140, ['container', 'app.db'], { size: 17 })), o: ['Still there', 'Gone, unless it’s in a volume', 'In the image'], why: 'What a container writes only lives as long as the container. A **volume** is a folder outside that you connect to it.' },
      { q: 'The container is running, but the browser finds nothing at localhost:8000. What’s a likely reason?', a: 2, pic: pic('A browser that doesn’t reach the container', plate(16, 66, 110, ['browser'], { size: 15 }) + arrow(134, 82, 36, '#ff8a6d') + label(152, 66, '?', 24, '#ff8a6d') + plate(186, 66, 120, ['container'], { size: 15 })), o: ['The image is too big', 'Docker needs a login', '-p 8000:8000 is missing'], why: 'Without a port mapping, nobody gets in from outside. The second most common reason: the app only listens to 127.0.0.1.' },
      { q: 'You’ve copied `.env` into the image by mistake, and uploaded it. What now?', a: 0, pic: pic('An image with a key inside', plate(80, 54, 160, ['image', 'API_KEY=…'], { size: 17, fill: '#5c2416' })), o: ['Replace the keys, then build a clean image', 'Delete the file in the next layer', 'Give the image another name'], why: 'Somebody may have fetched it already. So the old keys have to stop working. Only then does a clean image help.' },
    ])), real('A web page can’t run Docker. What you build here goes through a small copy of the builder, which follows the same rules for layers, cache and errors. Its times and sizes are typical values, rounded. On your computer, they’ll be a bit different.')));
}
