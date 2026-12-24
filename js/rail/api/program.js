// The game of level 1. First you are the railway's program, then you build requests for it, and at the end the railway changes something. All answers come from js/rail/railway.js.
import { h, P, btn } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { frame, menu, code } from '../kit.js';
import { ask, inWords, raw, MENU } from '../railway.js';

const slip = (text, from = 'A request comes in') => h('div', { class: 'rw-slip' }, h('small', { text: from }), code(text));
const REPLIES = ['Train 2140', 'Train 2205', 'All trains this evening', 'The trains to Norrholm', '“Not on my menu”'];
// [request, the right reply, what to say about it]
const INBOX = [
  ['GET /trains/2140', 0, 'Exactly this train was asked for.'],
  ['GET /stations/Norrholm', 3, 'The request names a station, so its trains go back.'],
  ['When does the 22:05 leave?', 4, 'A person would understand this. But it isn’t one of your three requests, and a program doesn’t guess.'],
  ['GET /trains', 2, 'No number means: all of them.'],
  ['GET /weather/Norrholm', 4, 'It looks right, but you have no weather. What isn’t on the menu gets no answer.'],
  ['GET /trains/2205', 1, 'One number, one train.'],
];
// [what the visitor wants to know, the request for it]
const WISHES = [['Which trains leave this evening?', 'GET /trains'], ['Is train 2205 on time?', 'GET /trains/2205'], ['Which trains go to Vesterby?', 'GET /stations/Vesterby']];

export const program = () => game({
  id: 'api-program', title: 'Be the program', how: 'Requests come in, and you send the right answer back. Then you swap sides and write the requests yourself.',
  start(g) {
    const f = frame(g, 3); one(0);
    function one(i) {
      const [req, good, why] = INBOX[i], real = ask(req); if (!i) f.part(1, 'You’re the railway’s program. You know these three requests and nothing else. What do you send back?'); else f.say('What do you send back?'); f.tell(`Request ${i + 1} of ${INBOX.length}`); f.row();
      const said = h('div', { class: 'rw-said', role: 'status' });
      f.show(h('div', { class: 'rw-job' }, h('div', {}, slip(req), f.ask(REPLIES.map((t, j) => [t, j === good]), (ok) => { said.replaceChildren(P(`**${ok ? 'Right.' : 'Not this one.'}** ${why}`)); if (real.ok) said.append(P(inWords(real.body), 'rw-dim')); f.next(i + 1 < INBOX.length ? 'Next request' : 'Swap sides', () => (i + 1 < INBOX.length ? one(i + 1) : two(0))); }), said), menu(MENU, 'Your menu')));
    }
    function two(i) {
      const [wish, want] = WISHES[i], A = ['/trains', '/stations', '/tickets'], B = ['', '/2140', '/2205', '/Vesterby']; let a = -1, b = 0, done = false; f.fresh();
      if (!i) f.part(2, 'Now you’re the app. Put the request together, then send it.'); else f.say('Put the request together, then send it.'); f.tell(`Question ${i + 1} of ${WISHES.length}`);
      const line = code('GET …', 'big'), said = h('div', { class: 'rw-said', role: 'status' }), show = () => { line.textContent = `GET ${a < 0 ? '…' : A[a] + B[b]}`; go.disabled = a < 0 || done; sets.forEach(([list, now]) => list.forEach((x, j) => { x.setAttribute('aria-pressed', String(j === now())); x.disabled = done; })); };
      const set = (names, now, pick) => [names.map((t, j) => h('button', { type: 'button', class: 'rw-piece', text: t || 'nothing', onclick: () => { pick(j); said.replaceChildren(); show(); } })), now], sets = [set(A, () => a, (j) => { a = j; }), set(B, () => b, (j) => { b = j; })];
      const go = btn('Send', () => {
        const req = `GET ${A[a]}${B[b]}`, r = ask(req);
        if (req === want) { done = true; f.win('That’s the request it needed.'); said.replaceChildren(P('**This came back:**'), code(raw(r.body), 'data'), P(inWords(r.body))); show(); f.next(i + 1 < WISHES.length ? 'Next question' : 'On to part 3', () => (i + 1 < WISHES.length ? two(i + 1) : three(0))); }
        else if (r.ok) { f.lose('A good request, but it answers another question.'); said.replaceChildren(P(`**This came back:** ${inWords(r.body)}`)); } else { f.lose('The program can’t help with this one. Look at the menu.'); said.replaceChildren(P(`**The program says:** “${r.why}”`)); }
      }, 'go');
      f.show(h('div', { class: 'rw-job' }, h('div', {}, h('p', { class: 'rw-wish' }, h('small', { text: 'You want to know' }), h('b', { text: wish })), h('div', { class: 'rw-pieces' }, h('span', { text: 'What' }), h('div', {}, sets[0][0])), h('div', { class: 'rw-pieces' }, h('span', { text: 'Which one' }), h('div', {}, sets[1][0])), h('div', { class: 'rw-sendline' }, line, go), said), menu(MENU, 'Its menu'))); f.row(); show();
    }
    function three(i) {
      const CASES = [
        ['The railway throws its old computer away and writes its program again, in another language. The menu stays the same. What do you have to change in your app?', [['Nothing', 1], ['I write my app in that language too', 0], ['I buy the same computer', 0]], 'GET /trains/2140', 'trains', 'Your app sends the same request and gets the same answer. It never knew what was behind the menu.'],
        ['Now the railway changes the menu itself: “/trains” is called “/departures” from today. Your app still asks the old way. What happens?', [['The program guesses what I mean', 0], ['It works, the trains are still the same', 0], ['No answer, until someone changes my app', 1]], 'GET /trains/2140', 'departures', 'The menu is a promise, and thousands of apps may rely on it. That’s why good APIs keep the old way working for years.'],
      ], [text, opts, req, name, why] = CASES[i]; if (!i) f.part(3, 'The railway is changing something. Does your app still work?'); f.say('Does your app still work?'); f.tell(`Change ${i + 1} of 2`); f.row(); const said = h('div', { class: 'rw-said', role: 'status' });
      f.show(h('div', { class: 'rw-job one' }, h('div', {}, h('p', { class: 'rw-wish' }, h('b', { text })), f.ask(opts.map(([t, ok]) => [t, !!ok]), (ok) => { const r = ask(req, name); said.replaceChildren(h('div', { class: 'rw-pair' }, slip(req, 'Your app sends'), h('div', { class: `rw-slip ${r.ok ? 'good' : 'bad'}` }, h('small', { text: 'It gets back' }), h('b', { text: r.ok ? inWords(r.body) : `“${r.why}”` }))), P(`**${ok ? 'Right.' : 'Not quite.'}** ${why}`)); f.next(i ? 'See your result' : 'Next change', () => (i ? end() : three(1))); }), said)));
    }
    const end = () => f.end(11, 'You speak its language', 'The railway keeps you on', 'An API is an agreement: these requests, these answers. A program that keeps to it can ask any other program, without knowing how it works inside.');
  },
});
