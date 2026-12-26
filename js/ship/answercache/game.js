// The game of level 16: what may be kept, what belongs in the key, and when two questions are the same
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame } from '../kit.js';
import { round, sorting, code, data } from '../rounds.js';

/* measured with mxbai-embed-large: question, similar question, the same answer?, how similar */
const FIRST = [['How do I cancel my contract?', 'How can I end my contract?', true, 0.918], ['What does the basic plan cost?', 'What does the premium plan cost?', false, 0.787], ['What was the rent in 2025?', 'What was the rent in 2026?', false, 0.838], ['What does the basic plan cost?', 'How much is the basic plan?', true, 0.958], ['Can I bring my dog?', 'Can I bring my cat?', false, 0.789]];
const MORE = [['Where can I park my car?', 'Is there a place to park my car?', true, 0.947], ['Is the balcony included in the rent?', 'Is the balcony not included in the rent?', false, 0.939], ['Can I pay the rent on the 5th?', 'Can I pay the rent on the 15th?', false, 0.89], ['What’s the wifi password?', 'Can you tell me the wifi password?', true, 0.95], ['How do I turn the heating on?', 'How do I turn the heating off?', false, 0.814]];
const signs = (t) => (t.toLowerCase().match(/\d+|\b(not|no|never|without|on|off)\b/g) || []).join(' ');
export function still() {
  return game({ id: 'answercache-key', title: 'Is it still true?', how: 'A cache is quick, but it doesn’t think. You decide what it may keep, how it recognizes a question, and when two questions are really the same.', start(api) {
    const f = frame(api, 3);
    /* 1: what may be kept, and for whom? */
    const one = () => {
      f.part(1, 'Here’s what your app has to deliver today. What may be kept for **everybody**, what only for **one user**, and what **not at all**?');
      sorting(f, { places: [['all', 'For everybody'], ['me', 'Only for this user'], ['no', 'Don’t keep it']], cards: [
        { text: 'The logo of your app', short: 'Logo', to: 'all', why: { me: 'It looks the same for everybody. So one copy is enough.', no: 'Then every visitor loads the same picture again and again.' } },
        { text: '“How much is my rent?”, answered from Asha’s lease', short: 'Asha’s rent', to: 'me', why: { all: 'Then Ben is told Asha’s rent. He’s in the same building, but he has another lease.', no: 'She asks that every month, and the lease rarely changes. It’s worth keeping, for her.' } },
        { text: 'The answer to “Send my landlord an email”', short: 'Send an email', to: 'no', why: { all: 'Next time, the app says “sent”, and nothing has been sent.', me: 'Next time, the app says “sent”, and nothing has been sent.' } },
        { text: '“What does the basic plan cost?”, from your public price list', short: 'Price list', to: 'all', why: { me: 'The price list is public. Each user would pay for the same answer once more.', no: 'It’s asked a hundred times a day, and it’s the same for everybody. Just throw it away when prices change.' } },
        { text: 'Error 503: the model is overloaded', short: 'Error 503', to: 'no', why: { all: 'The model is back after ten seconds. But your users see the error for another hour.', me: 'The model is back after ten seconds. But this user sees the error for another hour.' } },
        { text: 'The embedding of the sentence “The rent is 18,000 rupees”', short: 'Embedding', to: 'all', why: { me: 'The same text always gives the same numbers, whoever asks. And the numbers only stay on your server.', no: 'The same text always gives the same numbers. Why calculate them twice?' } },
        { text: '“How many questions do I have left today?”', short: 'Questions left', to: 'no', why: { all: 'That’s different for everybody, and after each question.', me: 'After the next question, the number is wrong already. And looking it up takes a millisecond.' } },
      ], done: () => { f.win('Two questions decide it: is it the same for everybody? And is it still true the next time?'); f.next('Next part', two); } });
    };
    /* 2: the key. Real requests */
    const two = () => {
      const L = [['me', 'me', 'who is asking'], ['LEASES[me][0]', 'lease.version', 'goes up with each new lease'], ['question.text.strip().lower()', 'question.strip().lower()', 'without spaces at the ends, in small letters'], ['question.text', 'question', 'exactly as it was typed'], ['str(uuid4())', 'request_id', 'a new number for each request'], ['device', 'device', 'phone or laptop']], on = new Set([3]);
      const keys = L.map(([, t, m], i) => h('button', { type: 'button', class: 'sh-switch one', 'aria-pressed': String(on.has(i)), onclick: (e) => { play('tap'); on.has(i) ? on.delete(i) : on.add(i); e.currentTarget.setAttribute('aria-pressed', String(on.has(i))); show(); } }, h('i', { 'aria-hidden': 'true' }), h('span', {}, h('code', { text: t }), h('small', { text: m })))), line = h('pre', { class: 'sh-keyline' }), show = () => line.replaceChildren(code(`key = (${[...on].sort().map((i) => L[i][1]).join(', ')}${on.size === 1 ? ',' : ''})`)); show();
      const text = () => `from fastapi import Cookie, Depends, FastAPI, Header
from pydantic import BaseModel
from provider import Client
from uuid import uuid4

app = FastAPI(); client = Client(); cache = {}
LEASES = {"asha": [1, "The rent is 18,000 rupees per month."], "ben": [1, "The rent is 26,500 rupees per month."]}
class Question(BaseModel): text: str
def user(session: str = Cookie("")): return session

@app.post("/chat")
async def chat(question: Question, me: str = Depends(user), device: str = Header("")):
    key = (${[...on].sort().map((i) => L[i][0]).join(', ')}${on.size === 1 ? ',' : ''})
    if key in cache: return {**cache[key], "from": "cache"}
    a = await client.chat([{"role": "system", "content": "Answer only from: " + LEASES[me][1]}, {"role": "user", "content": question.text}])
    cache[key] = {"answer": a.text}
    return {**cache[key], "from": "model"}

@app.put("/lease")
def lease(text: str, me: str = Depends(user)):
    LEASES[me] = [LEASES[me][0] + 1, text]
    return {"version": LEASES[me][0]}
`, q = (as, name, want, sum, from, more = {}) => ({ method: 'POST', path: '/chat', headers: { cookie: `session=${as.toLowerCase()}`, device: more.device || 'laptop' }, as, name, want, body: { text: more.text || 'How much is the rent?' }, shown: `“${more.text || 'How much is the rent?'}”`, from, sum, ok: (r) => r.body.includes(sum) && (!from || data(r)?.from === from) });
      round(f, 2, { say: 'Seven things happen, one after the other. Switch on what belongs in the key. Everybody has to get the right rent, and no question may be paid for twice.', body: h('div', {}, line, h('div', { class: 'sh-switches' }, keys)), text, more: { speed: 12 },
        list: [q('Asha', 'Asha asks', '18,000, from the model', '18,000', 'model'), q('Asha', 'Asha asks again', '18,000, from the cache', '18,000', 'cache'), q('Ben', 'Ben asks', 'his 26,500', '26,500'), q('Asha', 'Asha asks on her phone', '18,000, from the cache', '18,000', 'cache', { device: 'phone' }), q('Asha', 'Asha types in a hurry', '18,000, from the cache', '18,000', 'cache', { text: 'how much is the rent? ' }), { method: 'PUT', path: '/lease?text=The rent is 19,000 rupees per month.', headers: { cookie: 'session=asha' }, as: 'Asha', name: 'Asha uploads a new lease', shown: 'rent: 19,000', want: 'saved', ok: (r) => r.status === 200 }, q('Asha', 'Asha asks once more', 'the new rent, 19,000', '19,000')],
        hints: (b) => { const d = data(b.a) || {}; return b.q.as === 'Ben' && /18,000/.test(b.a.body) ? 'That’s Asha’s rent!' : b.q.sum === '19,000' && /18,000/.test(b.a.body) ? 'That’s the old rent. The cache hasn’t noticed the new lease.' : b.q.from === 'model' ? 'It’s the very first question, and the cache already has an answer?' : b.q.from === 'cache' && d.from === 'model' ? (on.has(4) ? 'Each request has a new number. So no key ever comes back, and the cache never helps.' : /phone/.test(b.q.name) ? 'It’s the same question from the same person. The device doesn’t change the answer.' : 'Small letters and a space at the end: for the cache, that’s a different question, so you’ve paid again.') : ''; },
        good: 'The key contains everything that changes the answer: who’s asking, the version of the lease, and the question. And nothing that doesn’t change it.', next: three, model: () => keys.forEach((b, i) => { if ((i < 3) !== on.has(i)) b.click(); }) });
    };
    /* 3: a cache that looks for similar questions. The similarities were really measured */
    const three = () => {
      let wave = [...FIRST], second = false; const at = h('output', {}), slide = h('input', { type: 'range', min: 75, max: 100, step: 1, value: 78, 'aria-label': 'From which similarity on is it the same question?', oninput: () => draw() }), rule = h('input', { type: 'checkbox', onchange: () => draw() }), rows = h('ol', { class: 'sh-likes no-voice' }), extra = h('label', { class: 'sh-tick', hidden: true }, rule, ' Numbers and words such as “not”, “on” and “off” have to be the same');
      const hit = ([a, b, , s]) => s >= slide.value / 100 && (!rule.checked || signs(a) === signs(b)), draw = () => { at.textContent = (slide.value / 100).toFixed(2); slide.setAttribute('aria-valuetext', at.textContent); rows.replaceChildren(...wave.map((p) => h('li', { class: hit(p) ? 'hit' : '' }, h('p', {}, h('span', { text: p[0] }), h('span', { text: p[1] })), h('i', {}, h('u', { style: `width:${(p[3] - 0.7) / 0.003}%` }), h('s', { style: `left:${(slide.value / 100 - 0.7) / 0.003}%` })), h('b', { text: p[3].toFixed(2) }), h('small', { text: hit(p) ? 'the kept answer' : 'ask the model' })))); };
      const go = btn('Try it with real people', () => {
        const wrong = wave.filter((p) => hit(p) && !p[2]), lost = wave.filter((p) => !hit(p) && p[2]); [...rows.children].forEach((li, i) => { const p = wave[i]; li.classList.add(hit(p) === p[2] ? 'yes' : 'no'); });
        if (wrong.length) return f.lose(`${wrong.length} ${wrong.length === 1 ? 'person gets' : 'people get'} a wrong answer. Somebody asks “${wrong[0][1]}”, and gets the answer to “${wrong[0][0]}”${second && /not/.test(wrong[0][1]) ? ' One small word, and the opposite meaning. Can the slider do that alone?' : ''}`.replace(/”$/, '”.')); if (lost.length) return f.lose(`Nobody gets a wrong answer. But “${lost[0][1]}” means the same as “${lost[0][0]}”, and you pay for it again.`);
        play('good'); if (!second) { second = true; wave = [...MORE, FIRST[0]]; extra.hidden = false; draw(); return f.say('That works for these five. But tomorrow, new questions come. Now there’s an additional rule that you can switch on.', 'yes'); }
        go.disabled = true; slide.disabled = rule.disabled = true; f.win('No position of the slider would have been enough: “included” and “not included” are closer to each other (0.94) than two questions that really mean the same (0.92). That’s why this kind of cache is risky. Many apps only use it for public questions, or not at all.'); f.next('Finish', () => f.end('Quick, and still true', 'A **cache** keeps answers. The **key** contains everything that the answer depends on: the user, the version of the data, the prompt, and the question. When something changes, the old answer has to go. And similar isn’t the same.'));
      }, 'go');
      f.part(3, 'Some caches also accept **similar** questions. How similar do they have to be? Give the kept answer wherever it’s right, and never where it’s wrong.'); draw(); f.show(h('div', { class: 'sh-range big' }, h('span', { text: 'The same question from' }), at, slide), extra, rows, h('div', { class: 'row' }, go)); f.help(() => { slide.value = 90; if (second) rule.checked = true; draw(); });
    };
    one();
  } });
}
