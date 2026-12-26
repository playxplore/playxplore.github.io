// Level 1: the parts of an AI app
import '../words.js';
import { h } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, pairs, T, real, pic, plate, label } from '../kit.js';
import { variants } from '../ways.js';
import { map, tools, PARTS } from './map.js';
import { connect } from './game.js';

/* ---------- one question on its way through the app, step by step ---------- */
const WAY = [
  ['page', 'back', 'question', 'The page sends the question to your backend: `POST /ask`. It doesn’t know anything about the model.'],
  ['back', 'data', 'who?', 'The backend asks the database: who is this user, and what was said so far?'],
  ['data', 'back', 'history', 'The earlier messages come back. The model will need them, because it remembers nothing.'],
  ['back', 'model', 'messages', 'The backend sends everything to the provider, together with the **API key**. Only the backend knows this key.'],
  ['model', 'back', 'answer', 'The model answers. The backend counts what it has cost.'],
  ['back', 'data', 'save', 'The question and the answer are saved, so that the user finds them again tomorrow.'],
  ['back', 'page', 'answer', 'And the answer goes to the page. That’s one question. Every level of this course builds one piece of this way.'],
];
const KNOWS = { page: 'The **frontend** is what people see and touch. It runs on their device, so they can read every line of it. It shows things, and asks the backend for everything else.', back: 'The **backend** is your program on a server. It checks who’s asking, decides what’s allowed, and talks to all the others. The secrets live here.', model: 'The **model** runs at a provider. It gets text and gives text. It has no memory, and it knows nothing about your users.', data: 'The **database** keeps what must not get lost: users, conversations, documents. Only the backend may talk to it.' };
function tour() {
  let n = -1, busy = false; const read = new Set(), m = map({ tap: (id) => { play('tap'); m.mark(id); says.replaceChildren(T(KNOWS[id])); read.add(id); look(); } }), says = h('div', { class: 'sh-maptext', 'aria-live': 'polite' }, T('A chat app looks simple, but four parts work together. Send a question, and follow it.')), go = h('button', { type: 'button', class: 'btn go', text: 'Send a question', onclick: () => step() });
  const step = async () => { if (busy) return; busy = true; go.disabled = true; n = (n + 1) % WAY.length; const [a, b, t, text] = WAY[n]; m.mark(b); says.replaceChildren(h('p', { class: 'sh-left', text: `Step ${n + 1} of ${WAY.length}` }), T(text)); play('tap'); await m.move(a, b, t); busy = false; go.disabled = false; go.textContent = n === WAY.length - 1 ? 'Send another one' : 'Next step'; if (n === WAY.length - 1) m.rest(); look(); };
  const TASKS = [['Press **Send a question**, and follow it through all seven steps.', () => n === WAY.length - 1], ['Tap each of the four parts, and read what it does.', () => read.size === 4]]; let at = 0; const cards = [...TASKS.map(([t], i) => h('div', {}, h('small', { text: `Try this: ${i + 1} of ${TASKS.length}` }), T(t))), h('div', {}, h('small', { text: 'Well done' }), T('Those are the four parts of nearly every AI app. Below, you’ll see why the page never talks to the model itself.'))], tell = () => cards.forEach((c, i) => c.classList.toggle('on', i === at)); tell(); const look = () => { if (at < TASKS.length && TASKS[at][1]()) { at++; tell(); play('good'); } };
  return h('div', { class: 'sh-desk' }, h('div', { class: 'py-quest', 'aria-live': 'polite' }, cards), m.el, says, h('div', { class: 'sh-mapgo' }, go));
}

/* ---------- where does the key live? ---------- */
const KEY = [
  ['The page asks the model', '// app.js, in the browser\nconst res = await fetch(\n  "https://api.provider.example/chat", {\n    method: "POST",\n    headers: { Authorization:\n      "Bearer sk-demo-51c0…" },\n    body: JSON.stringify({ messages }),\n  });', { 'app.js': ['const res = await fetch(', '  "https://api.provider.example/chat", {', '    method: "POST",', '    headers: { Authorization:', '      "Bearer sk-demo-51c0…" },'], Network: ['POST api.provider.example/chat', 'authorization: Bearer sk-demo-51c0…', '200 OK'] }, 'It works, and it’s much less work. But every visitor can open the developer tools of the browser, and read the key. With it, they can use the model at **your** expense, as much as they like. Bots search public code for such keys all day long.'],
  ['The page asks your backend', '// app.js, in the browser\nconst res = await fetch("/ask", {\n  method: "POST",\n  body: JSON.stringify({ text }),\n});\n\n# main.py, on your server\nclient = Client(\n    api_key=os.environ["MODEL_API_KEY"])', { 'app.js': ['const res = await fetch("/ask", {', '  method: "POST",', '  body: JSON.stringify({ text }),', '});'], Network: ['POST /ask', 'content-type: application/json', '200 OK'] }, 'The visitor only sees a request to `/ask`. The key stays on the server. And because every question passes through your backend, you can check who’s asking, set limits, save the conversation, and change the model whenever you like.'],
].map(([name, code, files, text]) => ({ name, code, text, show: (place) => { place.append(h('p', { class: 'sh-cap', text: 'What any visitor can read' }), tools(files)); } }));

export async function build(root) {
  root.append(opening({ title: 'The parts of an AI app', lede: 'You’re going to build a complete app: an assistant that answers questions about your documents. Here are its parts.', photo: 'part-1', desk: tour() }), sheet(
    words('frontend', 'backend', 'database', 'model', 'provider', 'api key', 'developer tools'),
    cinema('appshape', 'The parts of an AI app', 35),
    block('Who does what?', 'If you know which part has which job, you also know where to look when something breaks.', h('div', { class: 'sh-three four' }, [['Frontend', 'Shows and asks. Never decides about money or rights, because users can change everything in it.', 'TypeScript, React, Next.js'], ['Backend', 'Checks and decides. Holds the secrets, and writes everything down.', 'Python with FastAPI, or TypeScript with Express'], ['Database', 'Remembers. Still there when the server starts again.', 'PostgreSQL, SQLite'], ['Model', 'Writes text. Forgets everything after each answer.', 'An API of a provider, or a model of your own']].map(([t, x, y]) => h('div', {}, h('h3', { text: t }), T(x), h('p', { class: 'sh-with' }, h('b', { text: 'Often built with: ' }), y))))),
    block('Why not straight to the model?', 'The page could ask the model itself. Compare what a stranger can see.', variants(KEY, { label: 'Two ways to reach the model' })),
    h('div', { class: 'block' }, connect()),
    block('How big does it have to be?', 'Small. One backend and one database are enough for a long time. Large companies split their backend into many small services, so that many teams can work side by side. With that come more networks, more deployments and more ways to fail. If somebody asks you about it in an interview, say: I begin with one backend, and split it when there’s a reason.'),
    block('What you’ll build in this course', 'One app, and every part of the course adds something to it.', h('ol', { class: 'sh-steps plain' }, [['**Plan and prepare.** The parts, Git, and where the settings and keys live.'], ['**Build the app.** A backend with FastAPI, a model that answers word by word, and a chat page.'], ['**Data and users.** Conversations that stay, a login, and answers from the user’s own documents.'], ['**Make it solid.** Limits, caching, tests and logs.'], ['**Ship it.** Docker, a pipeline, a server on the internet, and safe changes.']].map(([t]) => h('li', {}, T(t))))),
    block('Now for real, on your own computer', 'Make the folder for your project. It grows with each level.', h('ol', { class: 'sh-steps' }, [['You need Python 3.11 or newer, an editor such as VS Code, and Git. Look whether they’re there. On Windows, it’s often `python` and not `python3`.', 'python3 --version\ngit --version'], ['Make a folder with two places in it: one for the backend, one for the page.', 'mkdir assistant\ncd assistant\nmkdir static\ntouch main.py static/index.html']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('appshape', [
      { q: 'A user has changed the code in their browser, and now claims to be an admin. Who has to notice?', a: 1, pic: pic('A page sends the claim admin: true to the backend', plate(18, 60, 116, ['admin: true'], { size: 14 }) + `<path d="M144 80h40m-9 -7l9 7l-9 7" fill="none" stroke="#e9b567" stroke-width="3"/>` + plate(196, 60, 104, ['Backend'], { size: 14 })), o: ['The frontend', 'The backend', 'The model'], why: 'Everything that runs in the browser belongs to the user. So the backend never believes a claim, but looks it up itself.' },
      { q: 'You restart the server. What’s still there?', a: 0, pic: pic('A server that restarts, next to a database', plate(30, 64, 108, ['Backend ↻'], { size: 14 }) + plate(182, 64, 108, ['Database'], { size: 14, fill: '#1e3d2a' })), o: ['What’s in the database', 'What’s in the variables of the backend', 'Both'], why: 'Variables live in the memory of the program, and they’re gone when it ends. That’s why conversations belong in a database.' },
      { q: 'Where does the API key belong?', a: 2, pic: pic('A key and three places: page, database, backend', label(160, 60, 'sk-demo-51c0…', 22, '#e9b567') + plate(18, 96, 80, ['app.js'], { size: 14 }) + plate(112, 96, 92, ['Git'], { size: 14 }) + plate(218, 96, 86, ['Server'], { size: 14 })), o: ['Into the JavaScript of the page', 'Into Git, so nobody loses it', 'Into the settings of the server'], why: 'Everybody can read the page, and Git keeps everything forever. The next two levels show how to do it right.' },
    ])), real('The drawing at the top is simplified: a real app often has more parts, such as a queue or a file store. They come later in this course. The key and the provider’s address are made up.')));
}
export { PARTS };
