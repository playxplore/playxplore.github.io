// The game of level 10: write a migration out of steps, rename a column while two versions are running, and judge what's dangerous
import { h, btn, calm } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame } from '../kit.js';
import { sorting } from '../rounds.js';
import { table } from '../tables.js';
import { lab } from './lab.js';

const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 0 : ms));
// steps that can be put in an order by tapping. cards: [[name, id], …]
export function steps(cards, { run, title = 'Your steps, in this order' }) {
  const mine = [], left = h('div', { class: 'sh-stepcards', role: 'group', 'aria-label': 'Steps to choose from' }), right = h('ol', { class: 'sh-mysteps no-voice' });
  const draw = (state = {}) => { left.replaceChildren(...cards.map((c, i) => h('button', { type: 'button', class: 'sh-stepcard', disabled: mine.includes(i), onclick: () => { play('tap'); mine.push(i); draw(); left.children[i + 1]?.focus?.({ preventScroll: true }); } }, h('code', { text: c[0] })))); right.replaceChildren(...(mine.length ? mine.map((k, i) => h('li', { class: state[i] === undefined ? '' : state[i] ? 'yes' : 'no' }, h('code', { text: cards[k][0] }), h('button', { type: 'button', text: '×', 'aria-label': `Take out step ${i + 1}`, onclick: () => { play('tap'); mine.splice(i, 1); draw(); } }))) : [h('li', { class: 'none', text: 'Tap a step to put it here.' })])); };
  draw(); return { el: h('div', { class: 'sh-stepper' }, h('div', {}, left), h('div', {}, h('p', { class: 'sh-cap', text: title }), right, h('div', { class: 'row' }, run))), get list() { return mine.map((i) => cards[i][1]); }, state: draw, set(l) { mine.splice(0, mine.length, ...l); draw(); } };
}
export function rebuild() {
  return game({ id: 'migrations-rebuild', title: 'Rebuild it while it’s in use', how: 'Three changes to a database that’s full of data. People are writing into it all the time. No row may get lost, and no user may see an error.', start(api) {
    const f = frame(api, 3);
    /* 1: titles for the chats */
    const one = () => {
      const view = h('div', { class: 'sh-tables one' }), show = (t) => { const c = t.chats, m = t.messages; view.replaceChildren(...[c && table('chats', c.cols, c.rows, { news: ['title'], mark: (r) => (c.cols.includes('title') && r[c.cols.indexOf('title')] === null ? 'no' : '') }), m && table('messages', m.cols, m.rows)].filter(Boolean)); }, go = btn('Run the migration', async () => {
        go.disabled = true; f.say(''); await f.wake(); const r = await lab('/sql', s.list); if (!view.isConnected || !r) return; go.disabled = false; show(r.tables); s.state(Object.fromEntries(r.done.map((e, i) => [i, !e]))); const bad = r.done.find(Boolean), c = r.tables.chats, k = c?.cols.indexOf('title') ?? -1;
        if (!s.list.length) return f.lose('There’s no step in it yet.'); if (bad) return f.lose(`Step ${r.done.length} stops. The database says: \`${bad}\`. ${/NOT NULL/.test(bad) ? 'There are three chats already, and none of them has a title.' : /no such column/.test(bad) ? 'The column doesn’t exist at this point.' : /no such table/.test(bad) ? 'You’ve deleted the table, with everything in it.' : /already exists|duplicate/.test(bad) ? 'It’s there already.' : ''}`);
        if (!c || c.rows.length < 3) return f.lose('Look at the table `chats`: it’s empty. Three chats are gone, and nobody can bring them back. A migration changes a table, it doesn’t start again.'); if (k < 0) return f.lose('The chats still have no column `title`.'); const e = c.rows.filter((x) => x[k] === null); if (e.length) return f.lose(`${e.length === 3 ? 'The column is there, but all three titles are empty.' : `Chat ${e[0][0]} still has no title. It has no message from which it could get one.`}`); if (c.rows[0][k] !== 'Trip to Kerala') return f.lose('All chats are called “New chat” now. The first message would be a better title.');
        go.disabled = true; f.win('Add the column, fill the old rows, and think of those that don’t fit. Filling old rows is called a **backfill**.'); f.next('Next part', two);
      }, 'go'), s = steps([['UPDATE chats SET title = \'New chat\'\nWHERE title IS NULL', "UPDATE chats SET title = 'New chat' WHERE title IS NULL"], ['DROP TABLE chats', 'DROP TABLE chats'], ['ALTER TABLE chats\nADD COLUMN title TEXT', 'ALTER TABLE chats ADD COLUMN title TEXT'], ['CREATE TABLE chats\n(id INTEGER PRIMARY KEY, title TEXT)', 'CREATE TABLE chats (id INTEGER PRIMARY KEY, title TEXT)'], ['UPDATE chats SET title =\n  (SELECT text FROM messages\n   WHERE chat_id = chats.id\n   ORDER BY id LIMIT 1)', 'UPDATE chats SET title = (SELECT text FROM messages WHERE chat_id = chats.id ORDER BY id LIMIT 1)'], ['ALTER TABLE chats\nADD COLUMN title TEXT NOT NULL', 'ALTER TABLE chats ADD COLUMN title TEXT NOT NULL']], { run: go, title: 'Your migration' });
      f.part(1, 'Each chat should get a **title**: its first message, or “New chat” if there’s no message yet. Build the migration. You don’t need all the steps.'); f.show(s.el, view); f.help(() => s.set([2, 4, 0])); f.wake().then(() => lab('/sql', [])).then((r) => { if (r && view.isConnected && !view.childElementCount) show(r.tables); });
    };
    /* 2: a new name, while versions change */
    const two = () => {
      const N = { 'deploy 2': 'Deploy version 2', 'deploy 3': 'Deploy version 3' }, log = h('ol', { class: 'sh-diary no-voice', 'aria-live': 'polite' }, h('li', {}, h('p', { text: 'Version 1 is running. It reads and writes the column “text”.' }))), go = btn('Do it, while people are writing', async () => {
        go.disabled = true; f.say(''); await f.wake(); s.state(); const list = s.list, r = await lab('/play', list); if (!log.isConnected || !r) return; log.replaceChildren(); const seen = {}; for (const [i, x] of r.entries()) { await wait(420); if (!log.isConnected) return; seen[i] = !x.error; s.state(seen); log.append(h('li', { class: x.error ? 'no' : 'yes' }, h('p', { text: x.error || `${N[list[i]] || 'The migration has run'}. ${x.running.map((v) => `Version ${v}`).join(' and ')} can write and read.` }))); log.scrollTop = log.scrollHeight; } go.disabled = false; if (!list.length) return f.lose('There’s no step in it yet.'); const bad = r.find((x) => x.error)?.error, cols = r.at(-1).tables.messages.cols;
        if (bad) return f.lose(`${bad}. ${/no such column: text|no column named text/.test(bad) ? 'The old version still needs the column `text`.' : /content/.test(bad) && /500|stops/.test(bad) ? 'The column `content` doesn’t exist yet at this moment.' : /empty/.test(bad) ? 'Some messages were only ever written into `text`. Who copies them, and when is the right moment for it?' : ''}`); if (cols.includes('text') || !cols.includes('content')) return f.lose(`No errors so far. But you aren’t done: ${!cols.includes('content') ? 'there’s no `content` yet.' : !list.includes('deploy 3') ? 'version 3 isn’t running yet.' : 'the old column `text` is still there.'}`);
        go.disabled = true; f.win('Five steps, and not one user has seen an error. The short way, `RENAME COLUMN`, would have been fine at night with the app switched off. While it’s running, it breaks every version that still uses the old name.'); f.next('Next part', three);
      }, 'go'), s = steps([['ALTER TABLE messages\nRENAME COLUMN text TO content', 'ALTER TABLE messages RENAME COLUMN text TO content'], ['Deploy version 3:\nonly knows content', 'deploy 3'], ['UPDATE messages SET content = text\nWHERE content IS NULL', 'UPDATE messages SET content = text WHERE content IS NULL'], ['ALTER TABLE messages\nADD COLUMN content TEXT', 'ALTER TABLE messages ADD COLUMN content TEXT'], ['Deploy version 2:\nwrites text and content', 'deploy 2'], ['ALTER TABLE messages\nDROP COLUMN text', 'ALTER TABLE messages DROP COLUMN text']], { run: go });
      f.part(2, 'The column `text` should be called `content`. During each deployment, the old and the new version run **side by side**. After each step, every running version writes a message and reads all of them. Find an order without errors.'); f.show(s.el, log); f.help(() => s.set([3, 4, 2, 1, 5]));
    };
    /* 3: how dangerous is it? */
    const three = () => {
      f.part(3, 'Eight changes are waiting, and the app is running. How dangerous is each of them?');
      sorting(f, { places: [['ok', 'Safe right now'], ['steps', 'Only in several steps'], ['gone', 'Deletes data: backup first']], done: () => { f.win('Adding is nearly always safe. Renaming and tightening need several steps. And whatever deletes data needs a backup that you’ve tried to restore.'); f.next('Finish', () => f.end('Nothing got lost', 'A **migration** changes the database step by step, and it’s saved together with the code. Old steps are never changed. As long as two versions are running, the tables have to fit both: first **expand**, then switch over, then **contract**.')); }, cards: [
        { text: 'A new table for feedback', to: 'ok', why: { all: 'No running program knows this table yet. So it can’t disturb anybody.' } },
        { text: 'Rename “user” to “user_id”', to: 'steps', why: { ok: 'The running version still asks for “user”, and would get an error at once.', gone: 'The data stays. But the running version still asks for the old name.' } },
        { text: 'Remove all chats that are older than a year', to: 'gone', why: { all: 'Whatever has been removed here never comes back by itself.' } },
        { text: 'A new column “language” that may be empty', to: 'ok', why: { all: 'Old programs don’t notice it, and old rows simply stay empty.' } },
        { text: '“language” must never be empty, but the running version doesn’t fill it yet', to: 'steps', why: { ok: 'Every new row of the running version would be refused.', gone: 'Nothing is deleted. But every new row of the running version would be refused.' } },
        { text: 'Remove the column “phone”', to: 'gone', why: { ok: 'All phone numbers would be gone, and maybe the running version still needs them.', steps: 'You’re right that no running version may need it any more. But even then: what’s inside is gone for good.' } },
        { text: 'Turn “created” from a text into a date, in the same column', to: 'steps', why: { ok: 'The running version still writes texts into it.', gone: 'The rows stay. But the running version still writes texts into it. Use a second column, as with a new name.' } },
        { text: 'An index on “chat_id”, in PostgreSQL with CONCURRENTLY', to: 'ok', why: { all: 'It only makes things faster. And with CONCURRENTLY, people can keep writing in the meantime.' } },
      ] });
    };
    one();
  } });
}
