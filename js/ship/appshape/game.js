// The game of level 1: connect the parts, give each job to the right one, and find the key before a stranger does
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, T } from '../kit.js';
import { sorting } from '../rounds.js';
import { map, tools, PARTS } from './map.js';

export function connect() {
  return game({ id: 'appshape-connect', title: 'Bring the question home', how: 'Four parts, and nothing is connected yet. Build the app, share out the work, and then look at it with the eyes of a stranger.', start(api) {
    const f = frame(api, 3), name = (id) => PARTS[id][0].toLowerCase();

    /* 1: the wires */
    const one = () => {
      let first = null; const BAD = { 'model page': 'The page would need the API key for that, and every visitor could read it.', 'data page': 'Then every visitor could read the whole database, also the chats of others.', 'data model': 'The model gets text and gives text. It doesn’t fetch anything by itself, your backend does that.' };
      const m = map({ wires: [], label: 'Tap two parts to connect them', tap: (id) => { play('tap'); if (!first) { first = id; m.mark(id); return f.say(`Now tap the part that you want to connect with the ${name(id)}.`); } if (first === id) { first = null; m.mark(null); return f.say(''); } const pair = [first, id].sort(), had = m.has(...pair); m.set(had ? m.wires.filter(([a, b]) => ![[a, b], [b, a]].some(([x, y]) => x === pair[0] && y === pair[1])) : [...m.wires, pair]); first = null; m.mark(null); f.say(had ? 'You’ve taken this wire away.' : ''); } });
      const go = btn('Send a question', async () => {
        go.disabled = true; first = null; f.say(''); m.mark(null); const bad = m.wires.map((w) => [...w].sort().join(' ')).find((k) => BAD[k]), stuck = async (at, t) => { m.mark(at, 'bad'); m.rest(); go.disabled = false; f.lose(t); };
        if (bad) return stuck(bad.split(' ')[0] === 'model' ? 'page' : bad.split(' ')[1], `There’s a wire that shouldn’t be there: ${bad.split(' ').map(name).join(' and ')}. ${BAD[bad]}`); if (!m.has('page', 'back')) return stuck('page', 'The question can’t leave the page. Which part should it go to?');
        await m.move('page', 'back', 'question'); if (!m.el.isConnected) return; if (!m.has('back', 'data')) return stuck('back', 'The backend has got the question. But it can’t find out who’s asking, or what was said before.'); await m.move('back', 'data', 'who?'); await m.move('data', 'back', 'history'); if (!m.el.isConnected) return; if (!m.has('back', 'model')) return stuck('back', 'The backend knows the user and the history. But it can’t write an answer itself.');
        await m.move('back', 'model', 'messages'); await m.move('model', 'back', 'answer'); await m.move('back', 'data', 'save'); await m.move('back', 'page', 'answer'); if (!m.el.isConnected) return; m.rest(); f.win('Three wires, and all of them end at the **backend**. It’s the only part that talks to everybody. So it’s also the only place where you have to check things.'); f.next('Next part', two);
      }, 'go');
      f.part(1, 'Tap two parts to connect them, and tap both again to take the wire away. Use as few wires as possible. Then send a question.'); f.show(h('div', { class: 'sh-two' }, m.el, h('div', {}, T('The question has to get to the model and back. The app should know who’s asking, and nothing may get lost.'), h('div', { class: 'row' }, go)))); f.help(() => m.set([['page', 'back'], ['back', 'data'], ['back', 'model']]));
    };

    /* 2: who does which job? */
    const two = () => {
      const all = (t) => ({ all: t });
      f.part(2, 'Nine jobs are waiting. Give each one to the part that should do it.');
      sorting(f, { places: Object.entries(PARTS).map(([id, [n]]) => [id, n]), done: () => { f.win('Showing belongs to the frontend, deciding to the backend, remembering to the database, and writing to the model. The backend gets the most work. That’s why most of this course is about it.'); f.next('Next part', three); }, cards: [
        { text: 'Show the answer, word by word', to: 'page', why: all('This is about what people see on their screen.') },
        { text: 'Keep the API key', to: 'back', why: { page: 'Every visitor could read it there.', data: 'It’s a setting, and the backend needs it before it does anything.', model: 'The provider knows its keys. But who keeps yours?' } },
        { text: 'Write a summary of a long text', to: 'model', why: all('Somebody has to write new text here.') },
        { text: 'Remember a conversation until tomorrow', to: 'data', why: { model: 'The model has forgotten it right after the answer.', back: 'When the server starts again, its memory is empty.', page: 'On another device, or after clearing the browser, it would be gone.' } },
        { text: 'Check whether this chat belongs to this user', to: 'back', why: { page: 'Users can change everything in their browser, also this check.', model: 'A model can be talked into things. It never decides about rights.', data: 'It knows who owns the chat. But the one who asks and decides is another part.' } },
        { text: 'Turn the button into “Stop” while the text is coming', to: 'page', why: all('This is something people see and tap.') },
        { text: 'Refuse a user who has used up the daily limit', to: 'back', why: { page: 'A clever user would simply leave out this check.', data: 'It knows the number. But it doesn’t answer requests from users.', model: 'By then, you’ve paid for the call already.' } },
        { text: 'Keep the list of all users', to: 'data', why: all('This has to be there after every restart, and it has to stay secret.') },
        { text: 'Choose which model answers', to: 'back', why: { page: 'Then a user could choose the most expensive one.', model: 'It only answers when somebody asks it.', data: 'It only stores things.' } },
      ] });
    };

    /* 3: find the key, and repair it */
    const three = () => {
      const FILES = { 'index.html': ['<!doctype html>', '<title>Assistant</title>', '<script src="config.js"></script>', '<script src="app.js"></script>'], 'app.js': ['async function send(text) {', '  const res = await fetch(CONFIG.url, {', '    method: "POST",', '    headers: CONFIG.headers,', '    body: JSON.stringify({ text }),', '  });'], 'config.js': ['const CONFIG = {', '  url: "https://api.provider.example/chat",', '  theme: "warm",', '  headers: { "x-api-key": "sk-demo-9a41…" },', '};'] };
      f.part(3, 'Another team has already put its app online. You’re a stranger now: open the developer tools, and tap the line that contains the key.');
      const box = h('div', {}, tools(FILES, (file, line) => { if (/sk-/.test(line)) { play('good'); return repair(); } f.lose(/headers: CONFIG/.test(line) ? 'You’re close. This line uses the key. But where does it come from?' : /url/.test(line) ? 'The page talks to the provider directly. That’s suspicious. So the key can’t be far.' : 'There’s no key in this line. Look through all three files.'); }));
      const repair = () => {
        f.say('Found it, in less than a minute. Bots are even faster. Now help the team: which three steps really solve this?', 'yes'); const STEPS = [['move', 'Let the page ask your own backend, and let the backend ask the provider'], ['hide', 'Write the key backwards, and turn it round in app.js'], ['env', 'Keep the key in the settings of the server'], ['min', 'Shrink the files, so nobody can read them'], ['new', 'Make a new key, and switch off the old one'], ['line', 'Only delete the line from config.js']], on = new Set();
        const list = STEPS.map(([id, t]) => { const b = h('button', { type: 'button', class: 'sh-switch one', 'aria-pressed': 'false', onclick: () => { play('tap'); on.has(id) ? on.delete(id) : on.add(id); b.setAttribute('aria-pressed', String(on.has(id))); } }, h('i', { 'aria-hidden': 'true' }), h('span', { text: t })); return b; }), go = btn('Look again as a stranger', () => {
          const no = on.has('hide') ? 'The page has to turn the key round to use it. So the stranger simply waits, and reads it in the network tab.' : on.has('min') ? 'Small files are still readable for a computer. The key stands in them, letter by letter.' : !on.has('move') ? 'The page still talks to the provider itself, so it still needs a key.' : !on.has('env') ? 'The backend asks the provider now. But where does it get the key from?' : !on.has('new') ? 'The page is clean now. But the old key was public for weeks. Somebody has it, and it still works.' : on.has('line') ? 'That’s not wrong, but it’s part of the first step already. Leave out what isn’t needed.' : '';
          if (no) return f.lose(no); go.disabled = true; f.win('Nothing to find any more. Don’t forget the third step: once a key has been public, it’s **burnt**, even if you delete it a minute later. Only a new one helps.'); f.next('Finish', () => f.end('The question finds its way', 'The **frontend** shows, the **backend** decides, the **database** remembers, and the **model** writes. All ways lead through the backend. That’s why the API key lives there, and never in the page.'));
        }, 'go'); box.replaceChildren(h('div', { class: 'sh-switches' }, list), h('div', { class: 'row' }, go)); f.help(() => list.forEach((b, i) => { if (['move', 'env', 'new'].includes(STEPS[i][0]) !== on.has(STEPS[i][0])) b.click(); }));
      };
      f.show(box);
    };
    one();
  } });
}
