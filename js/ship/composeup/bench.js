// A place to start several containers: compose.yaml, what the services print, and a browser that opens the app
import { h, btn, calm } from '../../lib/ui.js';
import { play } from '../../lib/sound.js';
import { editor, T } from '../kit.js';
import { up } from './compose.js';
const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 0 : ms)), TONE = ['a', 'b', 'c', 'd'];
export function bench({ code, quests, fin }) {
  let at = 0, now = null, seq = 0; const disk = {}, saved = { mem: [] }, ed = editor({ code, label: 'compose.yaml', signs: '-:"_/@.[]', go: () => start(), change: () => ed.clean() }), log = h('ol', { class: 'sh-build no-voice sh-comp', 'aria-live': 'polite' }, h('li', { class: 'soft', text: 'Nothing is running.' })), web = h('div', { class: 'sh-mini' });
  const run = btn('docker compose up', () => start(), 'go'), down = btn('docker compose down', () => stop(), 'quiet'); down.disabled = true;
  const cards = [...quests.map((q, i) => h('div', {}, h('small', { text: `Try this: ${i + 1} of ${quests.length}` }), T(q.say), q.put && h('button', { type: 'button', class: 'py-put', text: 'Write it for me', onclick: () => { ed.code = q.put; play('tap'); start(); } }))), h('div', {}, h('small', { text: 'Well done' }), T(fin))], task = h('div', { class: 'py-quest', 'aria-live': 'polite' }, cards), tell = () => cards.forEach((c, i) => c.classList.toggle('on', i === at)); tell();
  const check = (what) => { if (at < quests.length && quests[at].ok({ what, now, chats: saved.mem, text: ed.code })) { at++; tell(); task.classList.remove('new'); void task.offsetWidth; task.classList.add('new'); } };
  const page = () => { if (!now?.open) { web.replaceChildren(h('p', {}, h('b', { text: 'localhost:8000' }), now ? ' This site can’t be reached.' : ' Not started yet.')); return; } const list = saved.mem; web.replaceChildren(h('p', {}, h('b', { text: `localhost:${now.open}` }), list.length ? ` Your chats: ${list.join(', ')}` : ' No chats yet.'), btn('Write a chat', () => { play('tap'); saved.mem.push(`Chat ${saved.mem.length + 1}`); if (now.keeps) disk[now.keeps] = [...saved.mem]; page(); check('chat'); }, 'quiet')); }; page();
  async function start() {
    if (run.disabled) return; run.disabled = down.disabled = true; ed.clean(); const mine = ++seq; now = null; page(); log.replaceChildren(); const r = up(ed.code, disk), out = (t, cls = '') => { log.append(h('li', { class: cls }, ...[].concat(t))); log.scrollTop = log.scrollHeight; };
    if (r.error) { out(r.error, 'no'); if (r.line) ed.oops(r.line); run.disabled = false; play('bad'); now = r; return check('up'); }
    const names = Object.keys(r.file.services); let t = 0; for (const [s, n, text, state] of r.events) { await wait((s - t) * 420); t = s; if (mine !== seq || !log.isConnected) return; out([h('b', { class: TONE[names.indexOf(n) % 4], text: n }), h('code', { text }), h('small', { text: `${s.toFixed(1)} s` })], state); }
    saved.mem = [...r.chats]; now = r; run.disabled = false; down.disabled = false; play(Object.values(r.up).every(Boolean) ? 'good' : 'bad'); page(); check('up');
  }
  function stop() { seq++; play('tap'); now = null; saved.mem = []; log.replaceChildren(h('li', { class: 'soft', text: 'All containers have been stopped and removed.' })); down.disabled = true; page(); check('down'); }
  return h('div', { class: 'sh-desk' }, task, h('div', { class: 'sh-file' }, h('b', { text: 'compose.yaml' })), h('div', { class: 'sh-sheetlet' }, ed.el), ed.keys, h('div', { class: 'sh-web sh-dock' }, h('div', { class: 'row' }, run, down), log, web));
}
