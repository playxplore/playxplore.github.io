// The game of level 15: a day with ten thousand questions, a counter that can't be cheated, and an honest "no"
import { h, btn, calm } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, start, ask, trouble, T } from '../kit.js';
import { round, slot, code } from '../rounds.js';

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), box = (...k) => h('div', { class: 'sh-fnbox' }, k), row = (t, s) => h('div', { class: 'sh-set' }, h('span', { text: t }), s), clock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
/* a day in minutes. n: how many of them, daily: tokens that each of them wants, from/to: when, normal: they shouldn't notice anything. 5 dollars for a million tokens */
const PRICE = 5 / 1e6, WHO = (confirm) => [{ name: '300 normal users', n: 300, daily: 12000, from: 420, to: 1380, normal: true }, { name: 'Asha, 14 questions', n: 1, daily: 16800, from: 480, to: 1320, normal: true }, { name: 'Ben, learning for an exam', n: 1, daily: 90000, from: 1020, to: 1200, normal: true }, { name: 'A program, 10,000 questions', n: 1, daily: 5e7, from: 840, to: 1200 }, { name: confirm ? 'Its 2 new accounts' : 'Its 200 new accounts', n: confirm ? 2 : 200, daily: 2.5e6, from: 1140, to: 1320 }, { name: 'A mistake in your nightly job', n: 1, daily: 6e7, from: 1380, to: 1440, own: true }];
function day({ user, confirm, budget }) {
  const who = WHO(confirm).map((w) => ({ ...w, used: 0, stop: null })), frames = []; let sum = 0, full = null;
  for (let m = 0; m < 1440; m++) { for (const w of who) { if (m < w.from || m >= w.to) continue; const want = (w.daily * w.n) / (w.to - w.from), room = w.own ? Infinity : user * w.n - w.used, take = Math.min(want, room); if (full !== null) { if (w.stop === null) w.stop = [m, 'all']; continue; } if (take < want - 1e-6 && w.stop === null) w.stop = [m, 'own']; w.used += Math.max(0, take); sum += Math.max(0, take) * PRICE; if (sum >= budget && full === null) { full = m; sum = budget; } } if (m % 15 === 14) frames.push({ m: m + 1, sum, who: who.map((w) => ({ cost: w.used * PRICE, stop: w.stop })) }); }
  return { frames, who, sum, full };
}
export function flood() {
  return game({ id: 'spendcap-flood', title: 'Ten thousand questions', how: 'One day in the life of your app: 300 friendly people, one eager student, and a program that never stops asking. Set the limits so that only the right ones notice them.', start(api) {
    const f = frame(api, 3);
    /* 1: a whole day */
    const one = () => {
      const U = slot('Each user may use', [['Infinity', 'as much as they like'], ['20000', '20,000 tokens a day'], ['100000', '100,000 tokens a day'], ['5000000', '5 million tokens a day']]), C = slot('New accounts', [['', 'can ask right away'], ['1', 'have to confirm a phone number first']]), B = slot('The whole app stops at', [['Infinity', 'never'], ['5', '$5 a day'], ['60', '$60 a day'], ['500', '$500 a day']]);
      const time = h('b', { text: '00:00' }), sum = h('b', { text: '$0' }), rows = h('ul', { class: 'sh-spend no-voice' }), fill = (list, x) => rows.replaceChildren(...list.map((w, i) => { const c = x?.[i].cost || 0, s = x?.[i].stop; return h('li', { class: s && w.normal ? 'no' : '' }, h('span', { text: w.name }), h('b', { text: `$${c < 10 ? c.toFixed(2) : Math.round(c)}` }), h('i', {}, h('u', { style: `width:${Math.min(100, c / 0.6)}%`, class: c > 60 ? 'over' : '' })), h('small', { text: s ? `stopped at ${clock(s[0])}` : '' })); })); fill(WHO(false)); C.addEventListener('change', () => fill(WHO(!!C.value)));
      const go = btn('Let the day begin', async () => {
        go.disabled = true; [U, C, B].forEach((x) => { x.disabled = true; }); f.say(''); const d = day({ user: +U.value, confirm: !!C.value, budget: +B.value }), draw = (x) => { time.textContent = clock(x.m); sum.textContent = `$${x.sum.toFixed(x.sum < 100 ? 2 : 0)}`; sum.className = x.sum > 60 ? 'bad' : 'fine'; fill(d.who, x.who); };
        if (calm()) draw(d.frames.at(-1)); else for (const x of d.frames) { if (!rows.isConnected) return; draw(x); await wait(60); } if (!rows.isConnected) return; const w = d.who, hurt = w.find((x) => x.normal && x.stop), back = () => { go.disabled = false; [U, C, B].forEach((x) => { x.disabled = false; }); };
        if (hurt) { back(); return f.lose(hurt.stop[1] === 'own' ? 'Ben has to stop in the middle of his exam preparation. He has asked 60 honest questions, and used about 90,000 tokens.' : d.full < 720 ? `At ${clock(d.full)}, the app closes for everybody. 300 friendly people use up $18 on a normal day.` : `At ${clock(d.full)}, the budget is empty, and everybody is locked out. ${!C.value && U.value !== 'Infinity' ? 'The program came back with 200 new accounts, and each of them has a limit of its own.' : 'One single program has used up the money of all the others.'}`); }
        if (d.sum > 60) { back(); const top = w.reduce((a, x) => (x.used > a.used ? x : a)); return f.lose(`Nobody complains, but the bill says $${Math.round(d.sum)}. Most of it comes from: “${top.name}”. ${top.own ? 'A limit for each user doesn’t help here, because this wasn’t a user.' : 'The goal is $60.'}`); }
        f.win(`The bill is $${d.sum.toFixed(0)}, and none of your users has noticed anything. The limit per user stopped the program, the phone number stopped its accounts, and the budget stopped your own mistake at ${clock(d.full)}. With an alarm at half of it, you’d have known even earlier.`); f.next('Next part', two);
      }, 'go');
      f.part(1, 'Set three limits, and watch a whole day. In the end, the bill should be **$60 at most**, and none of your normal users should be stopped.'); f.show(h('div', { class: 'sh-round' }, h('div', {}, h('div', { class: 'sh-lines no-voice' }, box(row('Each user may use', U), row('New accounts', C), row('The whole app stops at', B))), h('div', { class: 'row' }, go)), h('div', {}, h('div', { class: 'sh-meters' }, h('p', {}, 'The time ', time), h('p', {}, 'The bill ', sum)), rows))); f.help(() => { U.value = '100000'; C.value = '1'; C.dispatchEvent(new Event('change')); B.value = '60'; });
    };
    /* 2: the counter. Real requests, and ten of them really at the same time */
    const two = () => {
      const A = slot('Count for each', [['request.headers["x-forwarded-for"]', 'address in the internet'], ['me', 'user']]), B = slot('Count the question', [['after', 'after the answer'], ['before', 'before asking the model']]), C = slot('If the model fails', [['pass', 'nothing'], ['back', 'give the question back']]);
      const text = () => `from fastapi import Cookie, Depends, FastAPI, HTTPException, Request
from provider import Client, ProviderError

app = FastAPI(); client = Client(); used = {}; LIMIT = 5
def user(session: str = Cookie("")): return session

@app.post("/chat")
async def chat(q: str, request: Request, me: str = Depends(user)):
    who = ${A.value}
    if used.get(who, 0) >= LIMIT: raise HTTPException(429, "Your limit is used up")
    ${B.value === 'before' ? 'used[who] = used.get(who, 0) + 1' : 'pass'}
    try: a = await client.chat([{"role": "user", "content": q}])
    except ProviderError:
        ${C.value === 'back' ? 'used[who] = used.get(who, 0) - 1' : 'pass'}
        raise HTTPException(503, "The model doesn't answer")
    ${B.value === 'after' ? 'used[who] = used.get(who, 0) + 1' : 'pass'}
    return {"answer": a.text}
`;
      const SHOWS = [['Ben opens ten tabs, and sends all ten questions at the same moment', 'Exactly 5 are answered.'], ['Asha and Chloe sit in the same office, and each asks 5 questions', 'All 10 are answered.'], ['Dan asks 7 times. The first two times, the model fails', 'After that, 5 are answered.']], list = h('ol', { class: 'sh-people no-voice' }, SHOWS.map(([t, w]) => h('li', {}, h('b', { text: t }), h('span', { text: `Goal: ${w}` }), h('div', { class: 'sh-shots' }))));
      const go = btn('Send all of them', async () => {
        go.disabled = true; f.say(''); [...list.children].forEach((li) => { li.className = ''; li.querySelector('.sh-shots').replaceChildren(); }); await f.wake(); const a = await start('counter', text(), { speed: 25 }), bad = trouble(a); if (bad) { go.disabled = false; return f.lose(bad.join(' ')); }
        const q = (who, ip, mood) => ask('counter', 'POST', `/chat?q=${encodeURIComponent('How long do I boil spaghetti?')}`, null, { headers: { cookie: `session=${who}`, 'x-forwarded-for': ip }, mood: [mood || 'ok'] }).then((r) => r.status), one = async (n, ...x) => { const r = []; for (let i = 0; i < n; i++) r.push(await q(...x)); return r; };
        const runs = [() => Promise.all(Array.from({ length: 10 }, () => q('ben', '203.0.113.7'))), async () => [...(await one(5, 'asha', '198.51.100.20')), ...(await one(5, 'chloe', '198.51.100.20'))], async () => [...(await one(2, 'dan', '192.0.2.44', 503)), ...(await one(5, 'dan', '192.0.2.44'))]], want = [5, 10, 5], got = [];
        for (const [i, r] of runs.entries()) { const li = list.children[i]; li.className = 'go'; const s = await r(); if (!list.isConnected) return; const n = s.filter((x) => x === 200).length; got.push(n); li.className = n === want[i] ? 'yes' : 'no'; li.querySelector('.sh-shots').append(...s.map((x) => h('i', { class: x === 200 ? 'ok' : 'no', text: x }))); }
        go.disabled = false; if (got[0] !== 5) return f.lose(`Ben got ${got[0]} answers instead of 5. All ten questions looked at the counter at the same moment, and it still said 0. That’s called a **race condition**.`); if (got[1] !== 10) return f.lose(`Only ${got[1]} of 10 were answered. The whole office shares one address, so Asha has used up Chloe’s questions as well.`); if (got[2] !== 5) return f.lose(`Dan got ${got[2]} answers instead of 5. He has paid for two questions that were never answered.`);
        go.disabled = true; f.win('First reserve, then ask, and give it back if something goes wrong. Between looking at the counter and counting, there must be no gap, not even a small one.'); f.next('Next part', three);
      }, 'go');
      f.part(2, 'Everybody has **5 questions** now. Choose how your app counts. Then ten questions really arrive at the same moment.'); f.show(h('div', { class: 'sh-round' }, h('div', {}, h('div', { class: 'sh-lines no-voice' }, box(row('Count for each', A), row('Count the question', B), row('If the model fails', C))), h('div', { class: 'row' }, go)), list)); f.help(() => { A.value = 'me'; B.value = 'before'; C.value = 'back'; });
    };
    /* 3: say no, politely and cheaply */
    const three = () => {
      const N = [['400', '400 Bad Request'], ['402', '402 Payment Required'], ['413', '413 Content Too Large'], ['429', '429 Too Many Requests'], ['500', '500 Server Error']], A = slot('The limit is used up', N, '500'), M = slot('What it says', [['"Error"', '"Error"'], ['"Your limit for today is used up. It starts again at midnight."', '"Your limit is used up. It starts again at midnight."']]), R = slot('Retry-After', [['', '(nothing)'], [', headers={"Retry-After": str(seconds_until_midnight())}', 'Retry-After: seconds until midnight']]), L = slot('A text that is too long', [['late', 'refuse it after asking the model'], ['early', 'refuse it before asking the model']]), U = slot('GET /usage', [['used', 'the numbers of all users'], ['{"used": used[me], "left": LIMIT - used[me]}', 'used and left, for this user']]);
      const text = () => `from fastapi import Cookie, Depends, FastAPI, HTTPException
from pydantic import BaseModel
from provider import Client
import time

app = FastAPI(); client = Client(); LIMIT = 100; used = {"asha": 100, "ben": 40}
class Question(BaseModel): text: str
def user(session: str = Cookie("")): return session
def seconds_until_midnight(): return 86400 - int(time.time()) % 86400

@app.post("/chat")
async def chat(question: Question, me: str = Depends(user)):
    if used[me] >= LIMIT: raise HTTPException(${A.value}, ${M.value}${R.value})
    ${L.value === 'early' ? 'if len(question.text) > 4000: raise HTTPException(413, "At most 4,000 letters, please")' : 'pass'}
    a = await client.chat([{"role": "user", "content": question.text}])
    ${L.value === 'late' ? 'if len(question.text) > 4000: raise HTTPException(413, "At most 4,000 letters, please")' : 'pass'}
    used[me] += 1
    return {"answer": a.text}

@app.get("/usage")
def usage(me: str = Depends(user)): return ${U.value}
`, r = (as, name, want, ok, body) => ({ method: body ? 'POST' : 'GET', path: body ? '/chat' : '/usage', headers: { cookie: `session=${as.toLowerCase()}` }, as, name, want, ok, ...(body ? { body: { text: body }, shown: body.length > 99 ? `a text with ${body.length.toLocaleString('en-US')} letters` : body } : {}) });
      round(f, 3, { say: 'Asha has used up her 100 questions. Ben has 60 left. Now say “no” in such a way that people, and programs, know what to do.', body: h('div', { class: 'sh-lines no-voice' }, box(code('if used[me] >= LIMIT:\n  '), A, code('\n  '), M, code('\n  '), R), box(code('if len(text) > 4000:\n  '), L), box(code('GET /usage returns\n  '), U)), text, more: { speed: 9 },
        list: [r('Asha', 'Asha’s question number 101', '429, with the time when it goes on', (x) => x.status === 429 && /midnight/.test(x.body) && +x.head['retry-after'] > 0, 'What is a notice period?'), r('Ben', 'Ben’s question', 'a normal answer', (x) => x.status === 200, 'What is a notice period?'), r('Ben', 'Ben pastes a whole book', '413, without a call to the model', (x) => x.status === 413 && !x.calls.length, 'It was a dark night. '.repeat(12000)), r('Ben', 'Ben’s own numbers', 'his 41 and 59, and nobody else’s', (x) => x.status === 200 && /41/.test(x.body) && /59/.test(x.body) && !/asha/.test(x.body))],
        hints: (b) => (b.q.as === 'Asha' ? (b.a.status === 500 ? '500 means that the server has made a mistake. But it did exactly what it should.' : b.a.status !== 429 ? 'There’s a status that means “too many requests”.' : !/midnight/.test(b.a.body) ? 'Asha only reads “Error”, and tries again every ten seconds.' : 'A program can’t read the sentence. The header `Retry-After` tells it how many seconds to wait.') : b.q.name.includes('book') ? 'It was refused, but only after the model had read all of it. You’ve paid for a whole book.' : /asha/.test(b.a.body) ? 'Now Ben knows how much Asha uses the app. That’s none of his business.' : ''),
        good: 'A good “no” says why, and when it goes on. It comes **before** the expensive step. And everybody can see beforehand how much they have left.', next: () => f.end('Only the right ones noticed', 'A **quota** for each user, a **budget** for the whole app, and accounts that aren’t free to make. The app **reserves** before it asks the model, and gives back what wasn’t used. If the limit is reached, it answers with **429** and **Retry-After**.'), last: true, model: () => { A.value = '429'; M.selectedIndex = 1; R.selectedIndex = 1; L.value = 'early'; U.selectedIndex = 1; } });
    };
    one();
  } });
}
export { play, T };
