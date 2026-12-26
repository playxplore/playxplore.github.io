// Level 20: Docker Compose
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, T, real, pic, plate, label, arrow } from '../kit.js';
import { bench } from './bench.js';
import { net } from './net.js';
import { four } from './game.js';

const A = `services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://chat:secret@localhost:5432/chat
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: chat
      POSTGRES_PASSWORD: secret
`, B = A.replace('@localhost', '@db'), C = `${B.replace('  db:\n    image', '    depends_on:\n      db:\n        condition: service_healthy\n  db:\n    image')}    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U chat"]
      interval: 1s
`, D = `${C}    volumes:
      - chat-data:/var/lib/postgresql/data
volumes:
  chat-data:
`;
export async function build(root) {
  let wrote = false; const lost = (s) => { if (s.what === 'chat') wrote = true; return wrote && s.what === 'up' && !!s.now?.open && !s.chats.length; };
  root.append(opening({ title: 'Docker Compose', lede: 'Your app needs a database, a queue and a worker. That’s four containers, and four long commands. Or one file.', photo: 'part-5', desk: bench({ code: A, quests: [
    { say: 'Two services: the app, and its database. Press **docker compose up**, and read what they print.', ok: (s) => s.what === 'up' },
    { say: 'The app doesn’t find the database at `localhost`. For a container, `localhost` is itself! Inside the network, the database is called like its service: `db`.', put: B, ok: (s) => s.what === 'up' && /@db:5432/.test(s.text) },
    { say: 'Better, but look at the seconds: the app knocks before the database is ready. Let it wait: a `healthcheck` for `db`, and `depends_on` for the app.', put: C, ok: (s) => s.what === 'up' && !!s.now?.open },
    { say: 'It’s running! **Write a chat** at the bottom. Then `down`, then `up` again.', ok: lost },
    { say: 'Your chat is gone. It was inside the container. Give the database a **volume** outside.', put: D, ok: (s) => s.what === 'up' && !!s.now?.keeps && !!s.now.open },
    { say: 'Once more: write a chat, `down`, `up`.', ok: (s) => s.what === 'up' && !!s.now?.keeps && s.chats.length > 0 },
  ], fin: 'Name, order, memory: these three make up most of the trouble with several containers. Anybody in your team can now start everything with one command.' }) }), sheet(
    words('compose', 'service', 'yaml', 'health check', 'depends on', 'private network', 'named volume', 'redis'),
    cinema('composeup', 'Docker Compose', 34),
    block('Who reaches whom?', 'Compose puts all services into one network, and gives each one a name. Choose a caller and an address:', net()),
    block('The whole file', 'It’s written in **YAML**. There, the spaces at the beginning of a line count, as in Python.', notes('services:\n  app:\n    build: .\n    ports: ["8000:8000"]\n    env_file: .env\n    depends_on:\n      db: { condition: service_healthy }\n  worker:\n    build: .\n    command: python worker.py\n    env_file: .env\n    depends_on:\n      db: { condition: service_healthy }\n  db:\n    image: postgres:17\n    env_file: .env.db\n    volumes: ["chat-data:/var/lib/postgresql/data"]\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U chat"]\n      interval: 2s\n  redis:\n    image: redis:8\nvolumes:\n  chat-data:', [[4, 'Only the app gets a port to the outside. Database and queue stay among themselves.'], [5, 'Keys and passwords are in a file that isn’t in Git.'], [10, 'The worker uses the same image as the app, but starts another program.'], [13, 'Not only started, but **healthy**. Without a condition, Compose just waits until the container begins.'], [17, 'The data lies in a volume that survives when the container is deleted.'], [19, 'This question is asked every two seconds. As soon as the answer is yes, the others may start.']])),
    h('div', { class: 'block' }, four()),
    block('What you type every day', null, h('div', { class: 'sh-term no-voice' }, h('pre', { tabindex: 0 }, 'docker compose up -d --build   # build and start\ndocker compose ps              # who’s running?\ndocker compose logs -f app     # read along\ndocker compose exec db psql -U chat\ndocker compose down            # stop, keep the data\ndocker compose down -v         # and delete the data!'))),
    block('Is that enough for the internet?', 'For your own computer and for tests, Compose is ideal. For a small app on a single server, it’s often enough, too. If you need several servers, a cloud service or **Kubernetes** takes over. And the database is then usually a **managed** one: somebody else takes care of backups and updates.', pairs(['On your own computer', 'db:\n  image: postgres:17\n\nDATABASE_URL=\n  postgresql://chat:…@db:5432/chat'], ['Online', '# no "db" in the file\n\nDATABASE_URL=\n  postgresql://chat:…@db.example.com:5432/chat', 'The app doesn’t notice any difference. It only reads its environment variable, as you’ve learned in level 3.'])),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['Compose comes with Docker Desktop. Put a `compose.yaml` next to your Dockerfile.', 'docker compose version'], ['Check the file before you start it. This prints what Compose has understood.', 'docker compose config'], ['Start everything, and look at the status. Next to `db`, it should say “healthy”.', 'docker compose up -d --build\ndocker compose ps']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c))))),
    block('Three quick questions', null, questions('composeup', [
      { q: 'Your worker should reach Redis. Which address?', a: 1, pic: pic('A worker and Redis in one network', plate(20, 66, 110, ['worker'], { size: 16 }) + arrow(140, 82, 40) + plate(192, 66, 108, ['redis'], { size: 16 })), o: ['localhost:6379', 'redis:6379', 'The address of your computer'], why: 'Inside the network, the name of the service is the address. It stays the same, even if the container is replaced.' },
      { q: 'Does the database need `ports: "5432:5432"`?', a: 2, pic: pic('A database with a door to the outside', plate(90, 56, 140, ['db', '5432:5432'], { size: 17 })), o: ['Yes, otherwise the app can’t reach it', 'Yes, for the health check', 'No, only if you want to get in from outside'], why: 'On a server, that line can open your database to the whole internet. If you need it on your own computer, write `127.0.0.1:5432:5432`.' },
      { q: 'A colleague types `docker compose down -v`. What does `-v` add?', a: 0, pic: pic('A command that deletes volumes', plate(20, 64, 280, ['docker compose down -v'], { size: 17, fill: '#5c2416' })), o: ['It also deletes the volumes, with all the data', 'It prints more', 'It checks the version'], why: 'On your own computer, that’s handy if you want to begin again. Anywhere else, it’s a disaster.' },
    ])), real('A web page can’t start containers. What runs here is a small copy of Compose. It really reads your file, and follows the same rules for names, order and volumes. The messages are worded like the real ones, partly shortened. The seconds are examples.')));
}
export { label };
