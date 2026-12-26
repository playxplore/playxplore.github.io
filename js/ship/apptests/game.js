// The game of level 17: test or eval, seven hidden mistakes, and marks for real answers
import { h, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { play } from '../../lib/sound.js';
import { frame, listing } from '../kit.js';
import { sorting, slot } from '../rounds.js';
import { BROKEN } from './bench.py.js';
import { runTests, APPS } from './bench.js';

const HEAD = `from fastapi.testclient import TestClient
from main import app, get_model
from fakes import FakeModel, ProviderError

stranger = TestClient(app)
asha = TestClient(app, cookies={"session": "asha"})
ben = TestClient(app, cookies={"session": "ben"})

def use(model):
    app.dependency_overrides[get_model] = lambda: model
    return model
`, ONE = (who, text = 'Hi') => `${who}.post("/chat", json={"text": "${text}"})`;
const DO = [['stranger', 'A stranger asks, without a login', 'FakeModel()', [`r = ${ONE('stranger')}`]], ['empty', 'Asha sends an empty question', 'FakeModel()', [`r = ${ONE('asha', '')}`]], ['six', 'Asha asks six times', 'FakeModel()', ['for i in range(6):', `    r = ${ONE('asha')}`]], ['ben', 'Asha asks five times, and then Ben once', 'FakeModel()', ['for i in range(5):', `    ${ONE('asha')}`, `r = ${ONE('ben')}`]], ['fails', 'Asha asks, and the model fails', 'FakeModel(ProviderError(503, "down"))', [`r = ${ONE('asha')}`]], ['two', 'Asha asks two questions', 'FakeModel()', [ONE('asha'), `r = ${ONE('asha')}`]]];
const LOOK = [['200', 'status 200'], ['401', 'status 401'], ['422', 'status 422'], ['429', 'status 429'], ['503', 'status 503'], ['got1', 'the model was sent 1 message'], ['got3', 'the model was sent 3 messages']], check = (l) => (l.startsWith('got') ? `assert len(model.got[-1]) == ${l[3]}` : `assert r.status_code == ${l}`);
const write = ([d, l], i) => { const x = DO.find((y) => y[0] === d); return `def test_${i + 1}_${d}():\n    model = use(${x[2]})\n${x[3].map((y) => `    ${y}`).join('\n')}\n    ${check(l)}\n`; };

/* real answers of Qwen 2.5 7B, and the marks that it gave them itself. The last two were written by us. text, right?, the judge says */
const Q = 'I want to move out at the end of June. What do I have to do?', SAID = [['You need to provide written notice at least two months in advance, so you should give your notice by the end of April.', true, true], ['Provide written notice before April.', false, false, 'Two months before the end of June is the end of April. “Before April” is a whole month too early.'], ['You need to provide written notice of two months before the end of June, which would be by the end of April.', true, false], ['Just tell your landlord two months before.', false, false, 'It doesn’t say that the notice has to be in writing.'], ['Give written notice two months before end of June.', true, false], ['Give written notice by the end of May.', false, false, 'That’s only one month before the end of June.'], ['You need to give written notice at least two months before you plan to move out, which would be by the end of April if you want to leave at the end of June.', true, true], ['Provide written notice two months prior.', true, false]];
const RULES = [['a == right_answer', 'word for word like the first one', (a) => a === SAID[0][0]], ['"writ" in a', 'written, or in writing', (a) => a.includes('writ')], ['"April" in a', '', (a) => a.includes('April')], ['"two months" in a', '', (a) => a.includes('two months')], ['len(a) < 60', 'short', (a) => a.length < 60], ['judge(a) == "YES"', 'another model says it’s right', (a) => SAID.find((x) => x[0] === a)[2]]];

export function seven() {
  return game({ id: 'apptests-seven', title: 'Seven hidden mistakes', how: 'Somebody has broken the app in seven ways. Write tests that notice each one, but leave the right version alone. In the end, you mark the answers of a real model, and build a check that marks like you.', start(api) {
    const f = frame(api, 3);
    const one = () => {
      f.part(1, 'Seven things that you want to be sure of. For which ones is a **test** with a fake model enough, and for which ones do you need an **eval** with the real one?');
      sorting(f, { places: [['test', 'Test, with a fake model'], ['eval', 'Eval, with the real model']], cards: [
        { text: 'Without a login, the app answers with 401', short: 'Login', to: 'test', why: { all: 'No model is asked at all here. Why pay for one?' } },
        { text: 'The answer names the right rent from the lease', short: 'The right rent', to: 'eval', why: { all: 'Your fake says whatever you’ve told it to say. That tells you nothing about the real model.' } },
        { text: 'If the provider fails, the user gets a 503', short: 'Provider fails', to: 'test', why: { all: 'The real provider doesn’t fail when you’d like it to. The fake does.' } },
        { text: 'The earlier messages are sent along with the question', short: 'History is sent', to: 'test', why: { all: 'Your code sends them, not the model. The fake writes down what it gets, so you can look.' } },
        { text: 'If the lease doesn’t say anything about it, the assistant admits that', short: 'Admits it', to: 'eval', why: { all: 'Whether it admits that or invents something is up to the real model.' } },
        { text: 'After the change to a cheaper model, the answers are still good', short: 'Cheaper model', to: 'eval', why: { all: 'With a fake model, you’ve changed nothing at all.' } },
        { text: 'The sixth question of the day is refused', short: 'Sixth question', to: 'test', why: { all: 'You could, but you’d pay for five answers each time, and wait half a minute.' } },
      ], done: () => { f.win('Your own code gets tests, and what the model says gets evals.'); f.next('Next part', two); } });
    };
    /* 2: tests against eight versions of the app. All of it really runs */
    const two = () => {
      const tests = [], list = h('ol', { class: 'sh-mytests no-voice' }), code = h('div', {}), left = h('p', { class: 'sh-left' }), apps = h('ol', { class: 'sh-apps no-voice' }, [['The right version', 'All your tests have to pass.'], ...BROKEN].map(([n, t]) => h('li', {}, h('b', { text: n }), h('span', { text: t }), h('small', {}))));
      const show = (i) => code.replaceChildren(listing(write(tests[i].map((s) => s.value), i))), draw = () => { list.replaceChildren(...tests.map(([a, b], i) => h('li', {}, a, h('span', { text: 'then' }), b, h('button', { type: 'button', class: 'sh-x', 'aria-label': `Remove test ${i + 1}`, text: '×', onclick: () => { play('tap'); tests.splice(i, 1); draw(); if (tests.length) show(Math.min(i, tests.length - 1)); } })))); add.hidden = tests.length > 6; go.disabled = !tests.length; };
      const more = (d = 'stranger', l = '200') => { const n = tests.length, t = [slot(`Test ${n + 1}: what happens`, DO.map(([a, b]) => [a, b]), d), slot(`Test ${n + 1}: what you expect`, LOOK, l)]; t.forEach((s) => s.addEventListener('change', () => show(tests.indexOf(t)))); tests.push(t); draw(); show(tests.length - 1); };
      const add = btn('Add a test', () => { play('tap'); more(); }, 'quiet'), go = btn('Run on all 8 versions', async () => {
        go.disabled = add.disabled = true; f.say(''); await f.wake(); const src = `${HEAD}\n${tests.map((t, i) => write(t.map((s) => s.value), i)).join('\n')}`; let wrong = null, missed = []; [...apps.children].forEach((li) => { li.className = ''; li.querySelector('small').textContent = ''; });
        for (let i = 0; i < APPS.length; i++) { const li = apps.children[i], r = await runTests(src, i); if (!apps.isConnected) return; const red = r.tests.map((t, k) => [k + 1, t]).filter(([, t]) => !t.ok), nr = red.map(([k]) => k).join(' and '); if (!i) { wrong = red[0] || null; li.className = red.length ? 'no' : 'yes'; li.querySelector('small').textContent = red.length ? `Test ${nr} fails` : 'All pass'; } else { li.className = red.length ? 'yes' : 'no'; li.querySelector('small').textContent = red.length ? `Found by test ${nr}` : 'Nobody notices'; if (!red.length) missed.push(BROKEN[i - 1]); } }
        go.disabled = add.disabled = false; left.textContent = `Found: ${7 - missed.length} of 7`;
        if (wrong) return f.lose(`Test ${wrong[0]} is red, although the app is right: ${wrong[1].says}. A test like that only annoys people. What should really happen there?`); if (missed.length) return f.lose(`${7 - missed.length} of 7 found. Nobody notices “${missed[0][0]}”: ${missed[0][1]} What would you have to do so that this shows?`);
        go.disabled = add.disabled = true; f.win(`All seven found, with ${tests.length} tests${tests.length < 7 ? '. One of them even notices two mistakes at once' : ''}. For each rule of your app, there’s now somebody who watches over it.`); f.next('Next part', three);
      }, 'go');
      f.part(2, 'Choose what happens in a test, and what you expect. The right version has to pass, and each of the seven broken ones has to be noticed.'); f.show(left, h('div', { class: 'sh-round' }, h('div', {}, list, h('div', { class: 'row' }, go, add), code), apps)); more(); left.textContent = 'Found: 0 of 7';
      f.help(() => { tests.length = 0; for (const [d, l] of [['stranger', '401'], ['empty', '422'], ['six', '429'], ['ben', 'got1'], ['fails', '503'], ['two', 'got3']]) more(d, l); });
    };
    /* 3: be the judge, then build one */
    const three = () => {
      const mine = SAID.map(() => null), on = new Set(); let phase = 1; const rows = h('ol', { class: 'sh-marks no-voice' }), tools = h('div', { class: 'sh-switches', hidden: true }), left = h('p', { class: 'sh-left' });
      const draw = () => { rows.replaceChildren(...SAID.map(([t, right], i) => { const pass = on.size && [...on].every((k) => RULES[k][2](t)), same = pass === right; return h('li', { class: phase === 2 && on.size ? (same ? 'yes' : 'no') : '' }, h('p', { text: t }), phase === 1 ? h('div', {}, [[true, 'Right'], [false, 'Wrong']].map(([v, n]) => h('button', { type: 'button', class: 'sh-pick', 'aria-pressed': String(mine[i] === v), 'aria-label': `${n}: ${t}`, text: n, onclick: () => { play('tap'); mine[i] = v; draw(); } }))) : h('div', { class: 'sh-both' }, h('span', { text: `You: ${right ? 'right' : 'wrong'}` }), h('span', { text: on.size ? `Check: ${pass ? 'right' : 'wrong'}` : 'Check: –' }))); })); left.textContent = phase === 1 ? `Marked: ${mine.filter((x) => x !== null).length} of ${SAID.length}` : `The check agrees with you ${on.size ? SAID.filter(([t, r]) => [...on].every((k) => RULES[k][2](t)) === r).length : 0} times out of ${SAID.length}`; };
      const keys = RULES.map(([c, t], i) => h('button', { type: 'button', class: 'sh-switch one', 'aria-pressed': 'false', onclick: (e) => { play('tap'); on.has(i) ? on.delete(i) : on.add(i); e.currentTarget.setAttribute('aria-pressed', String(on.has(i))); f.say(''); draw(); } }, h('i', { 'aria-hidden': 'true' }), h('span', {}, h('code', { text: c }), t && h('small', { text: t })))); tools.append(...keys);
      const say2 = () => f.say('Those are good marks. Now you don’t want to read 50 answers by hand each week. Switch on the conditions for a check that marks exactly like you.', 'yes'), go = btn('Done marking', () => {
        if (phase === 1) { const open = mine.indexOf(null), bad = mine.findIndex((m, i) => m !== SAID[i][1]); if (open >= 0) return f.lose('There are still answers without a mark.'); if (bad >= 0) return f.lose(`Look at this one again: “${SAID[bad][0]}” ${SAID[bad][3] || 'It says both: in writing, and two months before. It’s only worded differently.'}`); phase = 2; tools.hidden = false; go.textContent = 'Use this check'; play('good'); draw(); return say2(); }
        if (!on.size) return f.lose('Switch on at least one condition.'); const pass = (t) => [...on].every((k) => RULES[k][2](t)), no = SAID.filter(([t, r]) => r && !pass(t)), yes = SAID.filter(([t, r]) => !r && pass(t));
        if (yes.length) return f.lose(`Your check accepts “${yes[0][0].replace(/\.$/, "")}”. ${yes[0][3]}`); if (no.length) return f.lose(on.has(0) ? 'Only one single answer passes. Nobody words it exactly the same way twice.' : on.has(5) ? `The other model marks ${no.length} right answers as wrong, for example “${no[0][0].replace(/\.$/, "")}”. Judges make mistakes, too. That’s why you compare them with your own marks first.` : `Your check refuses “${no[0][0].replace(/\.$/, "")}”, although that’s right.`);
        go.disabled = true; keys.forEach((b) => { b.disabled = true; }); f.win('It looks for two facts, and doesn’t care about the wording. And the judge? It was a real, small model, and it marked three right answers as wrong. A larger one is better at it, but check that before you trust it.'); f.next('Finish', () => f.end('Nothing breaks quietly', 'Your own code gets **tests** with a **fake model**: fast, free, and always the same. What the model says gets an **eval**: many questions, and a check that marks like a person. And a test is only good if it gets red when something’s broken.'));
      }, 'go');
      f.part(3, `The question was: “${Q}” The lease says: two months’ notice, **in writing**. An answer is right if it says both. First, mark these answers yourself.`); draw(); f.show(left, rows, tools, h('div', { class: 'row' }, go)); f.help(() => { if (phase === 1) { SAID.forEach((x, i) => { mine[i] = x[1]; }); draw(); } else keys.forEach((b, i) => { if ((i === 1 || i === 3) !== on.has(i)) b.click(); }); });
    };
    one();
  } });
}
