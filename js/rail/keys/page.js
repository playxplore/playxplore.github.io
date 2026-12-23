// How APIs and MCP work, level 4: keys, and what each one opens. Which door opens is decided by js/rail/railway.js.
import '../words.js';
import { h, P, block } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { play } from '../../lib/sound.js';
import { railway, CODES } from '../railway.js';
import { pic, at, note, station, picks, words, sheet, opening, chips, http, listing, code, cinema } from '../kit.js';
import { vista, field, rails } from '../scene.js';
import { office } from './office.js';

const J = { 'Content-Type': 'application/json' }, KEYS = { 'rail-timetable': ['read trains'], 'rail-app': ['read trains', 'send messages'], 'rail-master': ['read trains', 'send messages', 'switch signals'] };
const DOORS = [['Trains', { path: '/trains/2140' }], ['Messages', { method: 'POST', path: '/messages', headers: J, body: '{"to":"Mira","text":"12 minutes late"}' }], ['Signals', { method: 'PUT', path: '/signals/7', headers: J, body: '{"show":"go"}' }]];
const TRY = [
  ['No key', null, 'Three times 401: “Who are you?” The program doesn’t open anything for strangers.'], ['Timetable key', 'rail-timetable', 'It opens the trains. The other two say 403: “I know you, but you may not come in here.”'],
  ['App key', 'rail-app', 'Look up a train and tell Mira: exactly what your app needs, and nothing more.'], ['Master key', 'rail-master', 'It opens everything, the signals too. Now imagine that somebody finds this key.'],
];
export const key = (c = '#f5c431', teeth = 2) => `<circle r="17" fill="none" stroke="#16130d" stroke-width="15"/><path stroke="#16130d" stroke-width="15" d="M16 0H82"/><path stroke="#16130d" stroke-width="13" d="${teeth > 0 ? 'M74 0V22' : ''}${teeth > 1 ? 'M56 0V20' : ''}${teeth > 2 ? 'M38 0V22' : ''}"/><circle r="17" fill="none" stroke="${c}" stroke-width="8"/><path stroke="${c}" stroke-width="8" d="M16 0H79"/><path stroke="${c}" stroke-width="7" d="${teeth > 0 ? 'M74 0V19' : ''}${teeth > 1 ? 'M56 0V17' : ''}${teeth > 2 ? 'M38 0V19' : ''}"/>`;

export async function build(root) {
  root.append(top(), sheet(
    cinema('keys', 'Keys and permissions', 37),
    words('api key', 'permission', 'header'),
    block('Where the key travels', 'An [[api key|API key]] is a long secret text. It travels in a header, with every single request. The word Bearer means: whoever carries this key may come in. The program can’t see if it’s really you, so nobody else may get your key.', h('div', { class: 'rw-narrow' }, http({ method: 'GET', path: '/trains/2140', headers: { Authorization: 'Bearer rail-app-7f3a' } }, { on: 2 }))),
    block('Two different ways to say no', null, picks([
      ['401: who are you?', 'There’s no key, or nobody knows it. Look at your key first: is it there, and is it complete?', pic('A key with a question mark in front of the station', at(80, 92, key('#fffaf0', 1)) + at(246, 92, station) + note(112, 40, 'Who are you?', 118))], ['403: I know you, but no', 'The key is real, but it may not do this. Trying again won’t help. Somebody has to give it one more [[permission]].', pic('A key, and the station says: not here', at(80, 92, key('#f5c431', 2)) + at(246, 92, station) + note(112, 40, 'Not with this key', 146))],
    ])),
    h('div', { class: 'block' }, office()),
    block('Where a key belongs', 'Never into the code itself. Code gets copied, shared and published, and a key that’s in there goes along. It belongs in a setting on your own computer or server. The program reads it from there:', listing(['const key = process.env.RAILWAY_KEY;      // read from a setting, not written here', "const answer = await fetch('https://api.railway.example/trains/2140', {", '  headers: { Authorization: `Bearer ${key}` },', '});'], 'JavaScript'), P('And if a key got out? Turn it off at once and make a new one. Deleting the file isn’t enough, because copies of it may be anywhere.')),
    block('Three quick questions', null, questions('keys', [
      { q: 'You get 403. What happened?', a: 1, pic: pic('A key, and the station says: not here', at(60, 92, key('#f5c431', 1)) + at(246, 92, station) + note(140, 44, '403', 74)), o: ['The program doesn’t know you', 'It knows you, but this key may not do that', 'The computer is down'], why: '401 asks who you are. 403 knows it, and still says no.' },
      { q: 'Which key should an app get?', a: 0, pic: pic('Three keys', at(46, 88, key('#f5c431', 1), 0.8) + at(140, 88, key('#f5c431', 2), 0.8) + at(234, 88, key('#f5c431', 3), 0.8)), o: ['The smallest one that works', 'The master key, to be safe', 'The same key as all other apps'], why: 'If a small key gets stolen, the thief can do little with it. And if every app has its own, you can turn off just one.' },
      { q: 'Your key was in public code for ten minutes. What now?', a: 2, pic: pic('A key next to a page of code', '<rect x="150" y="26" width="140" height="112" fill="#22324a" stroke="#1d2b3f" stroke-width="4"/><path stroke="#c8d2dc" stroke-width="5" d="M166 48h70M166 66h100M166 102h84M166 120h50"/><path stroke="#f5c431" stroke-width="5" d="M166 84h108"/>' + at(40, 90, key('#f5c431', 2), 0.95)), o: ['Nothing, it was only ten minutes', 'Delete the file', 'Turn it off and make a new one'], why: 'Programs search public code for keys all the time. Ten minutes are plenty for them.' },
    ])),
    P('The keys on this page are made up and open nothing. Real ones are much longer, and nobody can guess them.', 'source')));
}

/* three doors in the wall of the station. A key opens the ones it may open */
function top() {
  const doors = DOORS.map(([name]) => ({ el: h('div', { class: 'rw-door', 'aria-hidden': 'true' }, h('b'), h('i'), h('i')), sign: h('div', { class: 'rw-doorsign' }, h('b', { text: name }), h('span', {}, h('b'), h('u'))) }));
  const says = h('div', { class: 'rw-keysays', role: 'status' }), shown = h('div'); let turn = 0;
  const scene = vista((c) => {
    const { g, L, R, phone, deck, W } = c, B = (x, y, w, d, col) => { g.fillStyle = col; g.fillRect(x, y, w, d); }, w = Math.min(1010, R - L), x0 = (L + R - w) / 2, tall = phone ? 118 : 190, y = deck - tall;
    field(c, () => deck + (phone ? 12 : 20)); B(x0 - 10, y - 16, w + 20, 20, '#7d281e'); B(x0 - 4, y - (phone ? 34 : 50), w + 8, phone ? 20 : 36, '#a5382a'); B(x0 - 4, y - (phone ? 34 : 50), w + 8, 5, '#c25241'); B(x0, y, w, tall, '#e8c496'); B(x0, y, w, 7, '#f0cd9c'); B(x0, deck - (phone ? 18 : 28), w, phone ? 18 : 28, '#c49a76'); B(x0, y + (phone ? 20 : 34), w, 4, '#b98457');
    const s = w / 3, dw = phone ? 74 : 172, dh = phone ? 76 : 122; for (let i = 0; i <= 3; i++) B(x0 + i * s - (phone ? 5 : 11) + (i === 0 ? (phone ? 5 : 11) : i === 3 ? -(phone ? 5 : 11) : 0), y, phone ? 10 : 22, tall, '#f0cd9c');
    for (let i = 0; i < 3; i++) { const mx = x0 + s * (i + 0.5), a = phone ? 6 : 10; g.fillStyle = '#8f6a58'; g.fillRect(mx - dw / 2 - a, deck - dh - a, dw + a * 2, dh + a); B(mx - dw / 2, deck - dh, dw, dh, '#2a3646'); if (!phone) for (const q of [-1, 1]) { const wx = mx + q * 128 - 13; B(wx - 3, deck - 104, 32, 58, '#b98457'); B(wx, deck - 101, 26, 52, '#33475c'); B(wx, deck - 73, 26, 24, '#5d7d90'); B(wx + 12, deck - 101, 2, 52, '#f0cd9c'); }
      const t = c.top; doors[i].el.style.cssText = `left:${mx - dw / 2 - L}px;top:${deck - dh - t}px;width:${dw}px;height:${dh}px`; doors[i].sign.style.cssText = `left:${mx - L}px;top:${deck - t + (phone ? 40 : 58)}px`; }
    B(0, deck, W, phone ? 12 : 20, '#cdb08a'); B(0, deck, W, 4, '#f3e2bd'); B(0, deck + (phone ? 12 : 20), W, 4, '#8f6a58'); rails(g, W, deck + (phone ? 28 : 42), phone ? 0.34 : 0.44);
  }, { sky: 'day', cls: 'doors', deckAt: [176, 262] }); scene.place.append(...doors.flatMap((d) => [d.el, d.sign]));
  const use = (i) => {
    const mine = ++turn, [, k, text] = TRY[i], rail = railway({ keys: KEYS }); shown.replaceChildren(k ? code(`Authorization: Bearer ${k}`) : h('span', { class: 'rw-dim', text: 'No Authorization header' })); says.replaceChildren(P(text)); let opened = 0;
    doors.forEach(({ el, sign }, j) => { const [, req] = DOORS[j], r = rail.call({ ...req, headers: { ...req.headers, ...(k ? { Authorization: `Bearer ${k}` } : {}) } }), ok = r.status < 300; if (ok) opened++; setTimeout(() => { if (mine !== turn) return; el.classList.toggle('open', ok); el.firstChild.textContent = ok ? '✓' : ''; sign.className = `rw-doorsign ${ok ? 'good' : 'bad'}`; sign.lastChild.firstChild.textContent = String(r.status); sign.lastChild.lastChild.textContent = ` ${CODES[r.status]}`; }, 90 + j * 130); }); return opened;
  };
  use(0); return opening({ title: 'Keys and permissions', lede: 'Not everybody may send messages or switch signals. A key says who is asking. Try all four: which one would you give to your app?', scene, desk: [h('b', { class: 'rw-ask-it', text: 'Which key do you use?' }), chips('Key', TRY.map(([t]) => t), 0, (i) => play(use(i) ? 'good' : 'bad')), h('div', { class: 'rw-keyline' }, shown), says] });
}
