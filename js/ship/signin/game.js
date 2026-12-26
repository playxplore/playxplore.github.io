// The game of level 11: a stolen database, a cookie that has to survive, and tokens that try to get in
import { h, btn, calm } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, start, ask, trouble } from '../kit.js';
import { round, slot, code, data } from '../rounds.js';
import { PASSWORDS } from './passwords.py.js';

// signed with "demo-secret-1f7a". changed: "user" was turned into "admin" afterwards. old: expired in 2020. forged: signed with another secret
const J = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.', GOOD = 'eyJlbWFpbCI6ImFzaGFAZXhhbXBsZS5jb20iLCJyb2xlIjoidXNlciIsImV4cCI6NDEwMjQ0NDgwMH0.', ADMIN = 'eyJlbWFpbCI6ImFzaGFAZXhhbXBsZS5jb20iLCJyb2xlIjoiYWRtaW4iLCJleHAiOjQxMDI0NDQ4MDB9.', SIG = '6vgVyUWTlzQA81oMUiaX-z8Hz0FwnyGS6AjJixEbhhU';
export const TOKENS = { good: J + GOOD + SIG, changed: J + ADMIN + SIG, old: `${J}eyJlbWFpbCI6ImJlbkBleGFtcGxlLmNvbSIsInJvbGUiOiJ1c2VyIiwiZXhwIjoxNTc3ODM2ODAwfQ.wjcfqGic0evdOra7vqdzK7Vo9YXubQGruLxr3ooV9NA`, forged: `${J}${ADMIN}LX7rX0ZKZNJ-Jcy8eRjaDWwSyHgJPU41bySp9lUaaGc` };
const wait = (ms) => new Promise((ok) => setTimeout(ok, calm() ? 0 : ms)), box = (...k) => h('div', { class: 'sh-fnbox' }, k);

const THEFT = String.raw`import hashlib, secrets, time
from fastapi import FastAPI
from passwords import hash_password, verify

app = FastAPI()
WISHES = {"asha": "monsoon1987", "ben": "123456", "chen": "tiger2003", "divya": "monsoon1987", "emil": "cricket2011", "fatima": "blue-Kettle-tram-93"}
COMMON = ["123456", "password", "qwerty", "iloveyou", "welcome", "abc123", "111111", "letmein"]
WORDS = COMMON + [w + str(y) for w in ("summer", "cricket", "mango", "priya", "tiger", "monsoon", "football", "star") for y in range(1950, 2027)]

def plain(p): return p
def sha(p): return hashlib.sha256(p.encode()).hexdigest()
def salted(p, salt=None): salt = salt or secrets.token_hex(8); return salt + ":" + sha(salt + p)

@app.get("/steal")
def steal(way: str, rule: str):
    users = {}; refused = []
    for u, p in WISHES.items():
        if (rule == "long" and len(p) < 6) or (rule == "common" and p in COMMON): refused.append(u); p = "river-Lamp-" + secrets.token_hex(3)
        users[u] = {"plain": plain, "sha": sha, "salted": salted, "slow": hash_password}[way](p)
    began = time.time(); tries = 0; found = {}
    test = {"plain": lambda w, s: w == s, "sha": lambda w, s: sha(w) == s, "salted": lambda w, s: salted(w, s.split(":")[0]) == s, "slow": verify}[way]
    if way == "plain": found = dict(users); tries = 0
    else:
        for w in WORDS:
            for u, s in users.items():
                if u in found or time.time() - began > 1.2: continue
                tries += 1
                if test(w, s): found[u] = w
    return {"users": users, "found": found, "tries": tries, "ms": (time.time() - began) * 1000, "refused": refused}
`;
export function stolen() {
  return game({ id: 'signin-stolen', title: 'The database was stolen', how: 'Somebody has got hold of your database, and is trying out passwords. Then they go after the cookies, and in the end after the tokens. What you’ve prepared has to hold.', start(api) {
    const f = frame(api, 3);
    /* 1: passwords, with a real attack */
    const one = () => {
      const W = slot('How passwords are saved', [['plain', 'as they are'], ['sha', 'sha256(password)'], ['salted', 'salt + sha256(salt + password)'], ['slow', 'hash_password(password): slow, with a salt']]), R = slot('Which passwords are refused', [['none', 'none'], ['long', 'shorter than 6 characters'], ['common', 'those on a list of the most common ones']]), list = h('ol', { class: 'sh-people no-voice two' }), names = ['asha', 'ben', 'chen', 'divya', 'emil', 'fatima'], draw = (r) => list.replaceChildren(...names.map((n) => h('li', { class: r ? (r.found[n] ? 'no' : 'yes') : '' }, h('b', { text: n[0].toUpperCase() + n.slice(1) }), h('code', { text: r ? `${r.users[n].slice(0, 30)}${r.users[n].length > 30 ? '…' : ''}` : '…' }), h('span', { text: r ? (r.found[n] ? `The thief knows: ${r.found[n]}` : r.refused.includes(n) ? 'Had to choose a better one, and it held.' : 'It held.') : 'chooses a password' })))); draw();
      const go = btn('Let the thief try', async () => { go.disabled = true; f.say(''); await f.wake(); const a = await start('theft', THEFT, { files: { 'passwords.py': PASSWORDS } }), bad = trouble(a); if (bad) { go.disabled = false; return f.lose(bad.join(' ')); } const r = data(await ask('theft', 'GET', `/steal?way=${W.value}&rule=${R.value}`)); if (!list.isConnected || !r) return; draw(r); const n = Object.keys(r.found).length, took = r.ms < 100 ? `${r.ms.toFixed(1)} thousandths of a second` : `${(r.ms / 1000).toFixed(1)} seconds`; go.disabled = false;
        if (n) return f.lose(W.value === 'plain' ? 'The thief doesn’t have to try anything. All six passwords stand there.' : W.value !== 'slow' ? `${n} of 6 passwords were found, with ${r.tries.toLocaleString('en')} tries in ${took}. ${W.value === 'sha' && r.users.asha === r.users.divya ? 'And Asha and Divya have the same hash, so whoever knows one of them knows both.' : 'The salt makes the hashes different, but each try is still very fast.'}` : `Only ${n} password was found: \`123456\`. A slow hash doesn’t help if it’s the very first try.${R.value === 'long' ? ' And 123456 has six characters, so your rule lets it through.' : ''}`);
        go.disabled = true; f.win(`Nothing found. In ${took}, the thief only managed ${r.tries} tries. A slow hash with a salt protects the passwords, and the list keeps out those that everybody tries first.`); f.next('Next part', two); }, 'go');
      f.part(1, 'Six people choose a password. Then the database gets stolen, and the thief has a list of 624 likely passwords, and a little more than a second. Choose what you save, and what you refuse.'); f.show(h('div', { class: 'sh-round' }, h('div', { class: 'sh-lines no-voice' }, h('div', { class: 'sh-fnbox' }, h('div', { class: 'sh-set' }, h('span', { text: 'Save' }), W), h('div', { class: 'sh-set' }, h('span', { text: 'Refuse' }), R)), h('div', { class: 'row' }, go)), list)); f.help(() => { W.value = 'slow'; R.value = 'common'; });
    };
    /* 2: the cookie. Its header is really made by FastAPI */
    const two = () => {
      const S = { httponly: false, secure: false, samesite: false, max_age: false }, NAMES = [['httponly', 'httponly=True'], ['secure', 'secure=True'], ['samesite', 'samesite="lax"'], ['max_age', 'max_age=604800']], has = (x) => new RegExp(x, 'i'), WHO = [['A script that somebody has smuggled into the page', 'document.cookie', 'doesn’t see the session', (c) => has('httponly').test(c), 'It reads the session, and sends it to the attacker.'], ['Somebody in the same café Wi-Fi', 'http://assistant.example/', 'doesn’t see the session', (c) => has('secure').test(c), 'One request without HTTPS is enough, and they can read the session on the way.'], ['A stranger’s website', 'POST assistant.example/chats/delete', 'the request arrives without the session', (c) => has('samesite=(lax|strict)').test(c), 'Its hidden form sends the session along. Your server believes that it was Asha.'], ['Asha, the next morning', 'GET /me', 'is still logged in', (c) => has('max-age').test(c), 'She closed the browser last night, and the cookie is gone.']];
      const keys = h('div', { class: 'sh-switches' }, NAMES.map(([id, t]) => h('button', { type: 'button', class: 'sh-switch one', 'aria-pressed': 'false', onclick: (e) => { play('tap'); S[id] = !S[id]; e.currentTarget.setAttribute('aria-pressed', String(S[id])); } }, h('i', { 'aria-hidden': 'true' }), h('code', { text: t })))), head = h('pre', { class: 'sh-raw small', tabindex: 0, text: 'Set-Cookie: …' }), list = h('ol', { class: 'sh-people no-voice' }, WHO.map(([n, c, want]) => h('li', {}, h('b', { text: n }), h('code', { text: c }), h('span', { text: `Goal: ${want}.` }), h('q', {})))), go = btn('Set the cookie', async () => {
        go.disabled = true; f.say(''); await f.wake(); const args = NAMES.filter(([id]) => S[id]).map(([, t]) => `, ${t}`).join(''), src = `from fastapi import FastAPI, Response\napp = FastAPI()\n\n@app.post("/login")\ndef login(response: Response):\n    response.set_cookie("session", "q7Jx-demo"${args || ', samesite=None'}${args && !S.samesite ? ', samesite=None' : ''})\n    return {}\n`; await start('cookie', src); const r = await ask('cookie', 'POST', '/login'), c = r.head?.['set-cookie'] || ''; if (!list.isConnected) return; head.textContent = `Set-Cookie: ${c}`; let bad = null, good = 0; for (const [i, w] of WHO.entries()) { const li = list.children[i]; li.className = 'go'; await wait(420); if (!li.isConnected) return; const ok = w[3](c); li.className = ok ? 'yes' : 'no'; li.querySelector('q').textContent = ok ? '' : w[4]; if (ok) good++; else bad ||= w; } go.disabled = false; if (bad) return f.lose(`${good} of 4 turn out well. ${bad[0]}: ${bad[4]}`); go.disabled = true; f.win('Four small words, and each one closes a different door. Many libraries set them for you. Still, look at the header once in a while, to be sure.'); f.next('Next part', three);
      }, 'go'); f.part(2, 'Asha has logged in, and gets a cookie with her session. Three strangers want it. And tomorrow, she’d like to still be logged in. Which of these does the cookie need?'); f.show(h('div', { class: 'sh-round' }, h('div', {}, keys, h('div', { class: 'row' }, go), head), list)); f.help(() => keys.querySelectorAll('button').forEach((b, i) => { if (!S[NAMES[i][0]]) b.click(); }));
    };
    /* 3: who gets in? */
    const three = () => {
      const A = slot('The signature', [['pass', '(don’t check it)'], ['if not signature: raise HTTPException(401)', 'if not signature: raise 401'], ['if not compare_digest(signature, sign(head, body)): raise HTTPException(401)', 'if signature != sign(head, body): raise 401']]), B = slot('The time', [['pass', '(don’t check it)'], ['if claims["exp"] < time.time(): raise HTTPException(401)', 'if claims["exp"] < now: raise 401'], ['if claims["exp"] > time.time(): raise HTTPException(401)', 'if claims["exp"] > now: raise 401']]), C = slot('Who it is', [['email or claims["email"]', 'email   # from the address'], ['claims["email"]', 'claims["email"]   # from the token']]);
      const text = () => `import base64, hashlib, hmac, json, time
from hmac import compare_digest
from fastapi import FastAPI, Header, HTTPException

app = FastAPI()

def sign(head, body):
    d = hmac.new(b"demo-secret-1f7a", f"{head}.{body}".encode(), hashlib.sha256).digest()
    return base64.urlsafe_b64encode(d).decode().rstrip("=")

@app.get("/me")
def me(email: str = "", authorization: str = Header("")):
    if not authorization.startswith("Bearer "): raise HTTPException(401)
    head, body, signature = authorization[7:].split(".")
    ${A.value}
    claims = json.loads(base64.urlsafe_b64decode(body + "=="))
    ${B.value}
    return {"email": ${C.value}, "role": claims["role"]}
`, t = (name, k, want, ok, path = '/me') => ({ method: 'GET', path, name, body: undefined, headers: k ? { authorization: `Bearer ${TOKENS[k]}` } : {}, want: `${name}: ${want}`, ok }), no = (r) => r.status === 401;
      round(f, 3, { say: 'Your server hands out signed tokens now. Six requests are at the door, and only one of them is honest in every way. Choose what gets checked.', body: h('div', { class: 'sh-lines no-voice' }, box(code('head, body, signature = token.split(".")')), box(A), box(code('claims = decode(body)')), box(B), box(code('user = '), C)), text,
        list: [t('Asha', 'good', 'gets in as asha, role user', (r) => data(r)?.email === 'asha@example.com' && data(r)?.role === 'user'), t('No token', '', '401', no), t('“user” was changed into “admin”', 'changed', '401', no), t('Signed with a guessed secret', 'forged', '401', no), t('Expired in 2020', 'old', '401', no), t('Asha, but with Ben’s email in the address', 'good', 'still asha', (r) => data(r)?.email === 'asha@example.com', '/me?email=ben@example.com')],
        hints: (b) => (b.q.name.startsWith('“user”') || b.q.name.startsWith('Signed') ? 'Anybody can write a token with any content. Only the signature shows whether it’s yours.' : b.q.name.startsWith('Asha, but') ? 'She simply writes another email into the address, and is somebody else.' : b.q.name === 'Asha' ? 'Now the honest user is locked out. Is the comparison the right way round?' : b.q.name.startsWith('Expired') ? 'The signature is right, but the time was over long ago.' : ''),
        good: 'First the signature, then the time. And who it is always comes from the token, never from something that the user can simply type in. In a real project, a library such as PyJWT does the first two for you.', next: () => f.end('Your users are safe', 'You save only a slow **hash** with a **salt**, never the password. After the login, a **session** or a signed **token** shows who’s asking. The cookie needs `HttpOnly`, `Secure` and `SameSite`. And a token only counts if its **signature** and its time are right.'), last: true, model: () => { A.selectedIndex = 2; B.selectedIndex = 1; C.selectedIndex = 1; } });
    };
    one();
  } });
}
