// The game of level 15: be the code between the AI and its tools, put the loop in order, hang up the right net, and choose the loop that always ends.
import { h, shuffle } from '../../lib/ui.js';
import { game } from '../../lib/game.js';
import { rounds, order, variants } from '../level.js';
import { actor } from '../cast.js';

const TOOLS = ['find_order(name: text)', 'price(dish: text)', 'weather(city: text)'];
// what the AI writes, what's right (run, error or tell), and why
const ASKS = [
  ['{"tool": "price", "dish": "udon"}', 'run', 'The tool exists, and dish is a text. Off you go.'], ['{"tool": "weather", "city": "Osaka"}', 'run', 'The tool exists, and city is a text.'], ['{"tool": "find_order", "name": "Ben"}', 'run', 'The tool exists, and name is a text.'],
  ['{"tool": "pay_out", "amount": 1000}', 'error', 'There’s no such tool, and that’s a good thing. Tell the AI which ones there are.'], ['{"tool": "price"}', 'error', 'The dish is missing. The AI can add it if you tell it so.'], ['{"tool": "weather", "city": 5}', 'error', 'A city is a text, not a number. Check the values before you run anything.'],
  ['{"answer": "The udon costs 8."}', 'tell', 'No tool, but an answer. Pass it on, and the loop is over.'], ['{"answer": "Ben pays 18."}', 'tell', 'That’s the answer. The guest is waiting for it.'],
];
const LOOP = ['Send the question and the list of tools to the AI', 'Is its reply an answer? Then pass it on and stop', 'Otherwise it wants a tool: check the name and the values', 'Run the tool, with a time limit', 'Send the result or the error back to the AI', 'After 8 rounds without an answer: raise an error'];
const TROUBLE = [
  ['The AI asks for the same order for the twentieth time.', 'A limit for the steps', 'Nothing else ends a circle.'], ['The weather service hasn’t answered for a minute.', 'A time limit for each tool', 'Then the loop goes on after a few seconds, with an error instead of a result.'],
  ['The price tool raises an error, because a dish is spelled wrong.', 'Send the error back to the AI', 'It reads what was wrong, and can repair it itself.'], ['The AI wants to delete all the orders.', 'Ask a person first', 'Reading is harmless. But for everything that can’t be undone, a person should say yes.'],
];
const CODE = {
  py: [['for step in range(8):\n    reply = await ai(messages)\n    if reply.answer:\n        return reply.answer\n    messages.append(await run_safely(reply.tool))\nraise RuntimeError("no answer after 8 steps")', 1], ['while True:\n    reply = await ai(messages)\n    if reply.answer:\n        return reply.answer\n    messages.append(await run_safely(reply.tool))', 0, 'If the AI goes round in circles, this never ends.'], ['for step in range(8):\n    reply = await ai(messages)\n    if reply.answer:\n        return reply.answer\n    await run_safely(reply.tool)\nreturn ""', 0, 'The result never gets back to the AI, so it asks again and again. And in the end, there’s an empty answer without a word.']],
  ts: [['for (let step = 0; step < 8; step++) {\n  const reply = await ai(messages);\n  if (reply.answer) return reply.answer;\n  messages.push(await runSafely(reply.tool));\n}\nthrow new Error("no answer after 8 steps");', 1], ['while (true) {\n  const reply = await ai(messages);\n  if (reply.answer) return reply.answer;\n  messages.push(await runSafely(reply.tool));\n}', 0, 'If the AI goes round in circles, this never ends.'], ['for (let step = 0; step < 8; step++) {\n  const reply = await ai(messages);\n  if (reply.answer) return reply.answer;\n  await runSafely(reply.tool);\n}\nreturn "";', 0, 'The result never gets back to the AI, so it asks again and again. And in the end, there’s an empty answer without a word.']],
};
export const waiter = () => game({
  id: 'toolloop-waiter', title: 'Between parrot and kitchen', how: 'You’re the code. The parrot is the AI: it asks for tools, and you decide what gets done. Then you build a loop that ends every single time.',
  start(api) {
    const r = rounds(api, 4);
    const one = () => {
      const list = shuffle(ASKS), bird = actor('parrot', 'talk'), text = h('p', { class: 'kn-quote' }), small = h('small'); let n = 0, got = 0, open = true; r.part(1, 'The AI writes to you. Do you run the tool, do you send an error back, or do you pass the answer on to the guest? These tools exist:');
      const keys = [['run', 'Run the tool'], ['error', 'Send an error back'], ['tell', 'Tell the guest']].map(([v, t]) => h('button', { type: 'button', class: 'kn-choice', text: t, onclick: () => { if (!open) return; open = false; const [, right, why] = list[n], ok = v === right; if (ok) got++; (ok ? r.right : r.wrong)(); keys.forEach((b) => { b.disabled = true; }); bird.mood(right === 'tell' ? 'proud' : 'listen'); r.tell(got, `of ${list.length} right`); r.say(`${ok ? 'Yes.' : 'Not quite.'} ${why}`); n++; r.next(n < list.length ? 'Next message' : 'Build the loop', () => { if (n < list.length) return show(); r.add(got >= 7 ? 3 : got >= 5 ? 2 : 1); two(); }); } }));
      const show = () => { open = true; r.row(); bird.mood('talk'); text.textContent = list[n][0]; small.textContent = `Message ${n + 1} of ${list.length}`; keys.forEach((b) => { b.disabled = false; }); r.tell(got, `of ${list.length} right`); };
      r.show(h('ul', { class: 'kn-tools no-voice', 'aria-label': 'The tools' }, TOOLS.map((t) => h('li', {}, h('code', { text: t })))), h('div', { class: 'kn-lesson' }, h('div', { class: 'kn-perch' }, bird), h('div', { class: 'kn-reply no-voice' }, small, text)), h('div', { class: 'kn-threeway no-voice' }, keys)); show();
    };
    const two = () => { r.part(2, 'Put one whole tool loop together. Tap the steps in the right order, from the question to the emergency exit.'); r.show(order(LOOP, { head: 'Your loop', right: r.right, wrong: r.wrong, done: (bad) => { r.add(bad === 0 ? 2 : bad < 4 ? 1 : 0); r.say('That’s an agent. Six steps, no magic. The AI thinks, and your code keeps everything in order.'); r.next('Hang up the nets', three); } })); };
    const three = () => {
      const list = shuffle(TROUBLE), names = TROUBLE.map((x) => x[1]); let n = 0, bad = 0; r.part(3, 'Four troubles, four nets. Which one catches it?'); const dog = actor('dog', 'stop'), text = h('p', { class: 'kn-quote plain' }), small = h('small'), keys = shuffle(names).map((t) => { const b = h('button', { type: 'button', class: 'kn-choice', text: t, onclick: () => { if (t !== list[n][1]) { bad++; r.wrong(); return r.say('This net wouldn’t catch it. Think about what exactly goes wrong here.'); } r.right(); dog.mood('happy'); r.say(`Caught! ${list[n][2]}`); n++; b.disabled = true; keys.forEach((x) => { x.locked = x.disabled; x.disabled = true; }); r.next(n < list.length ? 'Next trouble' : 'One last thing', () => { if (n < list.length) return show(); r.add(bad === 0 ? 2 : bad < 3 ? 1 : 0); four(); }); } }); return b; });
      const show = () => { r.row(); dog.mood('stop'); keys.forEach((x) => { x.disabled = !!x.locked; }); text.textContent = list[n][0]; small.textContent = `Trouble ${n + 1} of ${list.length}`; }; r.show(h('div', { class: 'kn-lesson' }, h('div', { class: 'kn-perch' }, dog), h('div', { class: 'kn-reply' }, small, text)), h('div', { class: 'kn-threeway two no-voice' }, keys)); show();
    };
    const four = () => { r.part(4, 'Three loops. Which one always ends, either with an answer or with a clear error?'); variants(r, CODE, { yes: 'Yes! Every result goes back to the AI, there’s a limit, and silence is impossible.', next: 'See the result', after: () => r.end(9, 'A loop that can’t get stuck', 'Your loop holds', 'The AI only asks, your code acts. Check every wish, give each tool a time limit, send results and errors back, and count the rounds. In the end, there’s either an answer or a clear error.') }); };
    one();
  },
});
