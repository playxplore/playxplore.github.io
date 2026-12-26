// Level 11: login
import '../words.js';
import { h } from '../../lib/ui.js';
import { questions } from '../../lib/questions.js';
import { opening, sheet, words, cinema, block, notes, pairs, T, real, pic, plate, label, desk } from '../kit.js';
import { variants } from '../ways.js';
import { data } from '../rounds.js';
import { table } from '../tables.js';
import { PASSWORDS } from './passwords.py.js';
import { stolen, TOKENS } from './game.js';

const CODE = `import secrets
from fastapi import (Cookie, FastAPI, HTTPException,
                     Response)
from pydantic import BaseModel
from passwords import hash_password, verify

app = FastAPI()
users = {}       # email -> saved password
sessions = {}    # token -> email

class Login(BaseModel):
    email: str
    password: str

@app.post("/signup", status_code=201)
def signup(data: Login):
    users[data.email] = data.password
    return {"in the database": users}

@app.post("/login")
def login(data: Login, response: Response):
    saved = users.get(data.email, "")
    if not verify(data.password, saved):
        raise HTTPException(401, "Email or password is wrong")
    token = secrets.token_urlsafe(24)
    sessions[token] = data.email
    response.set_cookie("session", token, httponly=True,
                        secure=True, samesite="lax")
    return {"message": "Welcome"}

@app.get("/me")
def me(session: str | None = Cookie(None)):
    if session not in sessions:
        raise HTTPException(401, "Please log in")
    return {"email": sessions[session]}
`, HASHED = CODE.replace('= data.password\n', '= hash_password(data.password)\n'), ASHA = { email: 'asha@example.com', password: 'mango-boat-41' };

/* ---------- how passwords are saved, and what a thief makes of it ---------- */
const LAB = (how) => `import hashlib, secrets, time
from fastapi import FastAPI
from passwords import hash_password, verify

app = FastAPI()
USERS = {"asha": "mango2024", "ben": "mango2024", "chen": "cricket1998"}
WORDS = ["123456", "password", "qwerty", "iloveyou", "welcome"] + [w + str(y) for w in ("summer", "cricket", "mango", "priya", "tiger", "monsoon") for y in range(1980, 2027)]

${how}

@app.get("/steal")
def steal():
    saved = {u: save(p) for u, p in USERS.items()}
    began = time.time(); tries = 0; found = {}
    for word in WORDS:
        for u, s in saved.items():
            if u in found: continue
            if time.time() - began > 1: break
            tries += 1
            if check(word, s): found[u] = word
    return {"saved": saved, "found": found, "tries": tries, "s": time.time() - began, "all": len(WORDS)}
`, WAYS = [
  ['As it is', 'users[email] = password', 'def save(p): return p\ndef check(word, s): return word == s', 'Whoever gets hold of the database has all the passwords at once. And because many people use the same password everywhere, their email accounts as well. **Never do this.**'],
  ['A fast hash', 'users[email] = sha256(password)', 'def save(p): return hashlib.sha256(p.encode()).hexdigest()\ndef check(word, s): return save(word) == s', 'A **hash** can’t be turned back. But a thief simply hashes a list of likely passwords, and compares. SHA-256 was made to be fast, and here that’s a disadvantage. You can also see that Asha and Ben have the same password.'],
  ['With a salt', 'salt = secrets.token_hex(8)\nusers[email] = salt + ":" + sha256(salt + password)', 'def save(p, salt=None):\n    salt = salt or secrets.token_hex(8); return salt + ":" + hashlib.sha256((salt + p).encode()).hexdigest()\ndef check(word, s): return save(word, s.split(":")[0]) == s', 'A **salt** is a random text that’s different for each user. Now equal passwords look different, and nobody can use a list that was calculated in advance. But trying them out is still fast.'],
  ['Slow, with a salt', 'users[email] = hash_password(password)', 'save, check = hash_password, verify', 'Now each single try costs time. One login doesn’t notice it, but somebody with millions of tries does. In one second, the thief here didn’t even get to the interesting part of the list. That’s how it’s done, with **Argon2**, scrypt or bcrypt.'],
];
const steal = async (place, { run, still }) => { const r = data(await run('GET', '/steal')); if (!r || !still()) return; place.append(table('users', ['name', 'saved', 'the thief knows'], Object.entries(r.saved).map(([u, s]) => [u, s.length > 26 ? `${s.slice(0, 24)}…` : s, r.found[u] || '–']), { mark: (x) => (x[2] === '–' ? 'yes' : 'no') }), h('p', { class: 'sh-big' }, h('b', { text: r.saved.asha === 'mango2024' ? 'No tries' : `${r.tries} tries` }), r.saved.asha === 'mango2024' ? ' needed: everybody can read them' : ` in ${r.s < 0.1 ? `${(r.s * 1000).toFixed(1)} thousandths of a second` : `${r.s.toFixed(1)} seconds`}, just now, in your browser`)); };

/* ---------- what's inside a token ---------- */
const JWTLAB = `import base64, hashlib, hmac, json, time
from fastapi import FastAPI, HTTPException

app = FastAPI()
SECRET = b"demo-secret-1f7a"

def decode(text):
    return json.loads(base64.urlsafe_b64decode(text + "=" * (-len(text) % 4)))

@app.get("/who")
def who(token: str):
    head, body, signature = token.split(".")
    right = hmac.new(SECRET, f"{head}.{body}".encode(), hashlib.sha256).digest()
    if not hmac.compare_digest(base64.urlsafe_b64encode(right).decode().rstrip("="), signature):
        raise HTTPException(401, "The signature is wrong")
    if decode(body)["exp"] < time.time():
        raise HTTPException(401, "The token has expired")
    return decode(body)
`, inside = (t) => async (place, { run, still }) => { const [a, b, c] = t.split('.'), r = await run('GET', `/who?token=${t}`); if (!still()) return; place.append(h('p', { class: 'sh-jwt' }, h('span', { text: a }), '.', h('span', { text: b }), '.', h('span', { text: c })), h('p', { class: 'sh-cap', text: 'Anybody can read the middle part' }), h('pre', { class: 'sh-raw small', tabindex: 0, text: atob(b.replace(/-/g, '+').replace(/_/g, '/')) }), h('p', { class: 'sh-cap', text: `The server says ${r.status}` }), h('pre', { class: 'sh-raw small', tabindex: 0, text: r.status === 200 ? 'Welcome' : data(r).detail })); }, JCODE = 'def who(token):\n    head, body, signature = token.split(".")\n    if signature != sign(f"{head}.{body}", SECRET):\n        raise HTTPException(401, "The signature is wrong")\n    claims = decode(body)\n    if claims["exp"] < time.time():\n        raise HTTPException(401, "The token has expired")\n    return claims';

export async function build(root) {
  root.append(opening({ title: 'Login', lede: 'So far, your app doesn’t know who’s asking. Now people get an account. That makes you responsible for their passwords.', photo: 'part-3', desk: desk({ code: CODE, first: '/me', jar: true, keep: 13, signs: '(),"[]_=.', more: { files: { 'passwords.py': PASSWORDS } }, samples: [{ name: 'Sign up', method: 'POST', path: '/signup', body: ASHA }, { name: 'Log in', method: 'POST', path: '/login', body: ASHA }, { name: 'Who am I?', method: 'GET', path: '/me' }],
    quests: [
      { say: 'Press **Sign up**, and look at what’s in the database now.', ok: ({ r, req }) => req?.path === '/signup' && r?.status === 201 },
      { say: 'The password stands there for everybody to read. In line 17, save `hash_password(data.password)` instead, and sign up again.', put: HASHED, ok: ({ r, code }) => /hash_password\(\s*data\.password/.test(code) && /pbkdf2/.test(r?.body || '') },
      { say: 'Now ask **Who am I?** The server doesn’t know you yet.', ok: ({ r, req, code }) => /hash_password\(\s*data/.test(code) && req?.path === '/me' && r?.status === 401 },
      { say: '**Log in**, and look at the header `Set-Cookie`.', ok: ({ r, req }) => req?.path === '/login' && r?.status === 200 },
      { say: 'And once more: **Who am I?**', ok: ({ r, req }) => req?.path === '/me' && r?.status === 200 },
    ], fin: 'Your browser now sends the cookie along with each request. The server looks the token up, and knows who you are.' }) }), sheet(
    words('hash', 'salt', 'argon2', 'session', 'cookie', 'login token', 'jwt', 'signature', 'oauth'),
    cinema('signin', 'Login', 36),
    block('How to save a password', 'So that even you don’t know it. Imagine that somebody has stolen the database, and has a list of likely passwords. They get one second of time.', variants(WAYS.map(([name, code, how, text]) => ({ name, code, run: LAB(how), more: { files: { 'passwords.py': PASSWORDS } }, text, show: steal })), { label: 'Four ways to save a password' })),
    block('After the login', 'HTTP forgets who you are after every request. There are two common ways to show it again each time.', h('div', { class: 'sh-three two' }, [['A session', 'The server makes a random token, and keeps a list: this token belongs to Asha. The browser sends it as a cookie. **Good:** if you delete the line, she’s logged out at once. **Price:** the server has to look it up with each request.'], ['A signed token (JWT)', 'The name stands in the token itself, and the server has signed it. **Good:** any server that can check the signature knows who’s asking, without a list. **Price:** it stays valid until it expires, even after a logout. So give it a short life, for example 15 minutes.']].map(([t, x]) => h('div', {}, h('h3', { text: t }), T(x))))),
    block('Look inside a token', 'A JWT has three parts: what it is, what’s in it, and the signature. It’s signed, but it isn’t secret.', variants([
      { name: 'Real', code: JCODE, run: JWTLAB, text: 'The signature fits, so nobody has changed anything since the server wrote it. Never put secrets into a token: everybody who has it can read the middle part.', show: inside(TOKENS.good) },
      { name: 'Changed', code: JCODE, run: JWTLAB, text: 'Asha has turned `user` into `admin`. That’s easy to do. But without the secret of the server, she can’t make the right signature for it.', show: inside(TOKENS.changed) },
      { name: 'Expired', code: JCODE, run: JWTLAB, text: 'The signature is right, but the time is over. `exp` is a time in seconds since 1970.', show: inside(TOKENS.old) },
    ], { label: 'Three tokens' })),
    h('div', { class: 'block' }, stolen()),
    block('The cookie', 'A cookie with a session is like a key. Four words in it decide how safe it is.', notes('response.set_cookie(\n    "session", token,\n    httponly=True,\n    secure=True,\n    samesite="lax",\n    max_age=60 * 60 * 24 * 7)', [[3, 'JavaScript can’t read it. If an attacker smuggles a script into your page, it doesn’t get the session.'], [4, 'It only travels over HTTPS. Nobody in the same Wi-Fi can read it on the way.'], [5, 'Forms on other websites don’t send it along. That stops **CSRF**, an attack in which a stranger’s page makes your browser press a button on yours.'], [6, 'It’s valid for seven days. Without this, it’s gone when the browser is closed.']])),
    block('Do you have to build it yourself?', 'Often not. With **OAuth** and OpenID Connect, somebody else checks the password: “Sign in with …”. Your app gets a signed token that says who it is. There are also ready-made services and libraries for logins, with reset by email, a second factor and passkeys. In a company, that’s usually the better choice. You still need to understand what happens, because the rest of the app builds on it.', pairs(['Python', '# pip install "pwdlib[argon2]"\nfrom pwdlib import PasswordHash\n\nhasher = PasswordHash.recommended()\nsaved = hasher.hash(password)\nok = hasher.verify(password, saved)'], ['TypeScript', '// npm install argon2\nimport argon2 from "argon2";\n\nconst saved = await argon2.hash(password);\nconst ok = await argon2.verify(saved, password);'])),
    block('Now for real, on your own computer', null, h('ol', { class: 'sh-steps' }, [['Install a library that knows Argon2.', 'pip install "pwdlib[argon2]"'], ['Take the program from the box at the top. Instead of our `passwords.py`, use the four lines above. Keep users and sessions in two tables of your database.', 'fastapi dev main.py'], ['Log in from the terminal. The first command saves the cookie, the second one sends it.', 'curl -c jar.txt -X POST localhost:8000/login \\\n  -H "Content-Type: application/json" \\\n  -d \'{"email": "asha@example.com", "password": "…"}\'\ncurl -b jar.txt localhost:8000/me']].map(([t, c]) => h('li', {}, T(t), h('pre', { tabindex: 0 }, c)))), T('`secure=True` needs HTTPS. Browsers make an exception for localhost, but curl may not send the cookie back. Only for this test, you can set it to `False`.')),
    block('Three quick questions', null, questions('signin', [
      { q: 'A user has forgotten the password, and asks you what it was. What do you say?', a: 0, pic: pic('A saved hash', plate(24, 62, 272, ['$argon2id$v=19$m=65536…'], { size: 16 })), o: ['Nobody knows it. Here’s a link to set a new one', 'I’ll look it up in the database', 'I’ll turn the hash back into the password'], why: 'If you can look it up, it was saved in the wrong way. A link for a new password works once, and only for a short time.' },
      { q: 'What should the message say if the email is known, but the password is wrong?', a: 1, pic: pic('A login with the status 401', plate(80, 50, 160, ['401', 'Unauthorized'], { size: 18 })), o: ['“Wrong password for asha@example.com”', '“Email or password is wrong”', '“Password too short”'], why: 'The first message tells a stranger that this account exists. So don’t say which of the two was wrong.' },
      { q: 'You want to log out a stolen account at once. With what is that easy?', a: 0, pic: pic('A session and a JWT', plate(24, 66, 124, ['session'], { size: 17 }) + plate(172, 66, 124, ['JWT'], { size: 17 })), o: ['With a session: delete the line', 'With a JWT: delete it on the server', 'With both in the same way'], why: 'The server doesn’t keep a list of JWTs, so it can’t delete one. That’s why they only live for a few minutes.' },
    ])), real('The passwords, hashes and tokens on this page are really calculated in your browser. Because Argon2 isn’t available there, we use PBKDF2 with 20,000 rounds. Real systems use many more. The people and their passwords are made up, and a real attacker has far faster computers than your browser.')));
}
